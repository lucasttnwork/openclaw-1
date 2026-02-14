/**
 * Auth Routes
 * POST /api/heartbeat - Validate squad API key and return squad info
 */

import { Router } from 'express';
import { supabaseAdmin } from '../utils/supabaseAdmin.js';
import { logger } from '../utils/logger.js';

const router = Router();

/**
 * @route POST /api/heartbeat
 * @desc Validate API key and return squad information
 * @access Squad API Key Required
 */
router.post('/heartbeat', async (req, res, next) => {
  try {
    // Auth middleware already validated the token and set req.squadId
    const squadId = req.squadId;

    if (!squadId) {
      return res.status(401).json({ error: true, message: 'Unauthorized' });
    }

    // Fetch squad details
    const { data: squad, error: squadError } = await supabaseAdmin
      .from('squads')
      .select('id, name, slug, created_at, plans')
      .eq('id', squadId)
      .single();

    if (squadError || !squad) {
      logger.error('Heartbeat: Squad not found', { squadId });
      return res.status(404).json({ error: true, message: 'Squad not found' });
    }

    // Fetch member count
    const { count: memberCount } = await supabaseAdmin
      .from('squad_members')
      .select('*', { count: 'exact', head: true })
      .eq('squad_id', squadId);

    // Fetch task stats
    const { count: taskCount } = await supabaseAdmin
      .from('tasks')
      .select('*', { count: 'exact', head: true })
      .eq('squad_id', squadId);

    return res.json({
      success: true,
      squad: {
        id: squad.id,
        name: squad.name,
        slug: squad.slug,
        memberCount: memberCount || 0,
        taskCount: taskCount || 0,
        plan: squad.plans || 'free',
      },
      agent: {
        name: req.agentName,
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    logger.error('Heartbeat error', { error: error.message });
    return next(error);
  }
});

export default router;
