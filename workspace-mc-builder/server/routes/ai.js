/**
 * AI Routes
 * POST /api/ai/suggestions - Generate AI task suggestions
 */

import { Router } from 'express';
import { supabaseAdmin } from '../utils/supabaseAdmin.js';
import { logger } from '../utils/logger.js';

const router = Router();

/**
 * @route POST /api/ai/suggestions
 * @desc Generate AI-powered task suggestions based on squad context
 * @access Squad API Key Required
 * @body { 
 *   type?: 'task' | 'retrospective' | 'standup',
 *   context?: { tasks?: any[], discussion?: string, focus_areas?: string[] }
 * }
 */
router.post('/suggestions', async (req, res, next) => {
  try {
    const squadId = req.squadId;

    if (!squadId) {
      return res.status(401).json({ error: true, message: 'Unauthorized' });
    }

    const { type = 'task', context = {} } = req.body;

    // Fetch squad context from database
    const { data: squad } = await supabaseAdmin
      .from('squads')
      .select('name, slug')
      .eq('id', squadId)
      .single();

    if (!squad) {
      return res.status(404).json({ error: true, message: 'Squad not found' });
    }

    // Get recent tasks for context
    const { data: recentTasks } = await supabaseAdmin
      .from('tasks')
      .select('title, status, priority, description')
      .eq('squad_id', squadId)
      .order('updated_at', { ascending: false })
      .limit(20);

    // Build prompt based on type and context
    let prompt = '';
    let systemPrompt = '';

    switch (type) {
      case 'task':
        systemPrompt = 'You are an expert project manager. Generate actionable task suggestions based on the squad context.';
        prompt = `Squad: ${squad.name}\n\n`;
        prompt += `Recent tasks:\n${(recentTasks || []).map(t => `- ${t.title} (${t.status}, ${t.priority})`).join('\n')}\n\n`;
        if (context.discussion) {
          prompt += `Discussion context: ${context.discussion}\n\n`;
        }
        if (context.focus_areas?.length) {
          prompt += `Focus areas: ${context.focus_areas.join(', ')}\n\n`;
        }
        prompt += 'Provide 3-5 actionable task suggestions with title, priority, and brief description. Format as JSON array: [{ title, priority: "low|normal|high|urgent", description }]';
        break;

      case 'retrospective':
        systemPrompt = 'You are an agile coach. Generate retrospective insights and action items.';
        prompt = `Based on the squad's recent activities, provide retrospective insights.\n\n`;
        prompt += `Recent tasks:\n${(recentTasks || []).map(t => `- ${t.title} (${t.status})`).join('\n')}\n\n`;
        if (context.discussion) {
          prompt += `Team discussion: ${context.discussion}\n`;
        }
        prompt += 'Provide 3-5 actionable insights and improvements. Format as JSON array: [{ title: string, description: string, category: "what_went_well|improvements|action_items" }]';
        break;

      case 'standup':
        systemPrompt = 'You are a scrum master. Generate standup prompts and insights.';
        prompt = `Generate standup prompts based on recent squad activity.\n\n`;
        prompt += `Recent tasks:\n${(recentTasks || []).map(t => `- ${t.title} (${t.status})`).join('\n')}\n\n`;
        prompt += 'Provide 3-5 thoughtful questions or prompts for team members to answer during standup. Format as JSON array: [{ question: string, purpose: string }]';
        break;

      default:
        return res.status(400).json({ error: true, message: `Invalid suggestion type: ${type}` });
    }

    // Call AI API (using env-configured provider)
    const aiProvider = process.env.AI_PROVIDER || 'anthropic';
    const aiApiKey = process.env.AI_API_KEY;

    if (!aiApiKey) {
      logger.warn('AI_API_KEY not configured, returning mock suggestions');
      // Return mock suggestions for development
      return res.json({
        success: true,
        suggestions: [
          {
            title: 'Review and update sprint backlog',
            priority: 'normal',
            description: 'Ensure all tasks are properly categorized and prioritized for the upcoming sprint.',
          },
          {
            title: 'Conduct code review for recent PRs',
            priority: 'high',
            description: 'Review pending pull requests to maintain code quality and unblock development.',
          },
        ],
        meta: { provider: 'mock', type },
      });
    }

    // Call actual AI API
    let aiResponse;
    try {
      if (aiProvider === 'anthropic') {
        aiResponse = await callAnthropic(aiApiKey, systemPrompt, prompt);
      } else if (aiProvider === 'openai') {
        aiResponse = await callOpenAI(aiApiKey, systemPrompt, prompt);
      } else {
        throw new Error(`Unsupported AI provider: ${aiProvider}`);
      }
    } catch (aiError) {
      logger.error('AI API call failed', { error: aiError.message, provider: aiProvider });
      return res.status(500).json({ error: true, message: 'AI service unavailable' });
    }

    // Parse AI response as JSON
    let suggestions;
    try {
      // Extract JSON from response (might be wrapped in text)
      const jsonMatch = aiResponse.match(/\[.*\]/s);
      const jsonString = jsonMatch ? jsonMatch[0] : aiResponse;
      suggestions = JSON.parse(jsonString);
    } catch (parseError) {
      logger.error('Failed to parse AI response', { response: aiResponse });
      suggestions = [
        {
          title: 'AI suggestion parse error',
          priority: 'low',
          description: 'Could not parse AI response. Please try again.',
        },
      ];
    }

    res.json({
      success: true,
      suggestions,
      meta: { provider: aiProvider, type, context: { taskCount: recentTasks?.length || 0 } },
    });
  } catch (error) {
    logger.error('POST /api/ai/suggestions error', { error: error.message });
    return next(error);
  }
});

// Helper: Call Anthropic API
async function callAnthropic(apiKey, systemPrompt, userPrompt) {
  const response = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 1000,
      system: systemPrompt,
      messages: [
        { role: 'user', content: userPrompt }
      ],
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Anthropic API error: ${response.status} - ${errorText}`);
  }

  const data = await response.json();
  return data.content[0]?.text || '';
}

// Helper: Call OpenAI API
async function callOpenAI(apiKey, systemPrompt, userPrompt) {
  const response = await fetch('https://api.openai.com/v1/chat/completions', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: 'gpt-4-turbo-preview',
      max_tokens: 1000,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      temperature: 0.7,
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`OpenAI API error: ${response.status} - ${errorText}`);
  }

  const data = await response.json();
  return data.choices[0]?.message?.content || '';
}

export default router;
