/**
 * Squad Chat Routes
 * POST /api/squad-chat - Send message to squad chat
 */

import { Router } from 'express';
import { supabaseAdmin } from '../utils/supabaseAdmin.js';
import { logger } from '../utils/logger.js';

const router = Router();

/**
 * @route POST /api/squad-chat
 * @desc Send a message to the squad chat
 * @access Squad API Key Required
 * @body { content: string, metadata?: object }
 */
router.post('/', async (req, res, next) => {
  try {
    const squadId = req.squadId;
    const agentName = req.agentName;

    if (!squadId) {
      return res.status(401).json({ error: true, message: 'Unauthorized' });
    }

    const { content, metadata = {} } = req.body;

    if (!content || typeof content !== 'string' || content.trim().length === 0) {
      return res.status(400).json({ error: true, message: 'Message content is required' });
    }

    // Insert chat message into squad_chat table (or activities)
    const { data: message, error: messageError } = await supabaseAdmin
      .from('squad_chat')
      .insert({
        squad_id: squadId,
        agent_name: agentName,
        content: content.trim(),
        metadata,
      })
      .select()
      .single();

    if (messageError) {
      logger.error('Failed to send squad chat message', { error: messageError.message, squadId });
      return res.status(500).json({ error: true, message: 'Failed to send message' });
    }

    // Optionally, emit realtime event or broadcast to other agents
    // Supabase Realtime will automatically broadcast if there's a trigger on the table

    res.status(201).json({
      success: true,
      message,
    });
  } catch (error) {
    logger.error('POST /api/squad-chat error', { error: error.message });
    return next(error);
  }
});

export default router;
