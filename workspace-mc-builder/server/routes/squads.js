/**
 * Squads Routes
 * GET /api/squads - List squads for the authenticated squad (or all if admin)
 * GET /api/squads/:id - Get squad details
 * POST /api/squads - Create new squad (admin only via service role)
 * POST /api/squads/:id/members - Add member to squad
 */

import { Router } from 'express';
import { supabaseAdmin } from '../utils/supabaseAdmin.js';
import { logger } from '../utils/logger.js';

const router = Router();

/**
 * @route GET /api/squads
 * @desc List squads
 * @query my: boolean - If true, only return the authenticated squad (based on API key)
 */
router.get('/', async (req, res, next) => {
  try {
    // If API key auth, return only the authenticated squad
    if (req.squadId) {
      const { data: squad, error: squadError } = await supabaseAdmin
        .from('squads')
        .select('id, name, slug, created_at, plans')
        .eq('id', req.squadId)
        .single();

      if (squadError || !squad) {
        return res.status(404).json({ error: true, message: 'Squad not found' });
      }

      return res.json({
        success: true,
        squads: [squad],
        total: 1,
      });
    }

    // If no auth, return empty or error depending on policy
    // For now, require auth
    return res.status(401).json({ error: true, message: 'Authentication required' });
  } catch (error) {
    logger.error('GET /api/squads error', { error: error.message });
    return next(error);
  }
});

/**
 * @route GET /api/squads/:id
 * @desc Get squad details by ID or slug
 */
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    const isSlug = !/^[a-zA-Z0-9_-]+$/.test(id) || id.includes('-');

    let query = supabaseAdmin
      .from('squads')
      .select(`
        id,
        name,
        slug,
        created_at,
        updated_at,
        plans,
        owner_id,
        squad_members (
          id,
          user_id,
          role,
          joined_at,
          profiles (
            id,
            email,
            full_name,
            avatar_url
          )
        )
      `);

    if (isSlug) {
      query = query.eq('slug', id);
    } else {
      query = query.eq('id', id);
    }

    const { data: squad, error: squadError } = await query.single();

    if (squadError) {
      if (squadError.code === 'PGRST116') {
        return res.status(404).json({ error: true, message: 'Squad not found' });
      }
      logger.error('Failed to fetch squad', { error: squadError.message, id });
      return res.status(500).json({ error: true, message: 'Failed to fetch squad' });
    }

    res.json({
      success: true,
      squad,
    });
  } catch (error) {
    logger.error('GET /api/squads/:id error', { error: error.message });
    return next(error);
  }
});

/**
 * @route POST /api/squads
 * @desc Create a new squad (admin/service role required)
 */
router.post('/', async (req, res, next) => {
  try {
    // This endpoint might be restricted to service role or admin
    // For now, we'll allow if squadId is set (means authenticated via API key)
    // But typically squad creation is done via Supabase Auth callback

    const { name, slug } = req.body;

    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      return res.status(400).json({ error: true, message: 'Squad name is required' });
    }

    if (!slug || typeof slug !== 'string' || !/^[a-z0-9-]+$/.test(slug)) {
      return res.status(400).json({ error: true, message: 'Valid slug is required (lowercase, numbers, hyphens)' });
    }

    // Check if slug already exists
    const { data: existing, error: existingError } = await supabaseAdmin
      .from('squads')
      .select('id')
      .eq('slug', slug)
      .single();

    if (existing && !existingError) {
      return res.status(409).json({ error: true, message: 'Squad slug already exists' });
    }

    // Create squad
    const { data: squad, error: squadError } = await supabaseAdmin
      .from('squads')
      .insert({
        name: name.trim(),
        slug: slug.trim(),
        owner_id: req.squadId || null, // Could be user ID from auth
      })
      .select()
      .single();

    if (squadError) {
      logger.error('Failed to create squad', { error: squadError.message });
      return res.status(500).json({ error: true, message: 'Failed to create squad' });
    }

    res.status(201).json({
      success: true,
      squad,
    });
  } catch (error) {
    logger.error('POST /api/squads error', { error: error.message });
    return next(error);
  }
});

/**
 * @route POST /api/squads/:id/members
 * @desc Add a member to a squad
 * @body { user_id: string, role?: 'admin'|'member' }
 */
router.post('/:id/members', async (req, res, next) => {
  try {
    const { id: squadId } = req.params;
    const { user_id, role = 'member' } = req.body;

    if (!user_id) {
      return res.status(400).json({ error: true, message: 'user_id is required' });
    }

    // Validate role
    const validRoles = ['admin', 'member', 'viewer'];
    if (!validRoles.includes(role)) {
      return res.status(400).json({ error: true, message: `Invalid role. Must be one of: ${validRoles.join(', ')}` });
    }

    // Check if squad exists
    const { data: squad, error: squadError } = await supabaseAdmin
      .from('squads')
      .select('id')
      .eq('id', squadId)
      .single();

    if (squadError || !squad) {
      return res.status(404).json({ error: true, message: 'Squad not found' });
    }

    // Check if member already exists
    const { data: existingMember } = await supabaseAdmin
      .from('squad_members')
      .select('id')
      .eq('squad_id', squadId)
      .eq('user_id', user_id)
      .single();

    if (existingMember) {
      return res.status(409).json({ error: true, message: 'User is already a member of this squad' });
    }

    // Add member
    const { data: member, error: memberError } = await supabaseAdmin
      .from('squad_members')
      .insert({
        squad_id: squadId,
        user_id,
        role,
      })
      .select()
      .single();

    if (memberError) {
      logger.error('Failed to add squad member', { error: memberError.message, squadId, userId: user_id });
      return res.status(500).json({ error: true, message: 'Failed to add member' });
    }

    res.status(201).json({
      success: true,
      member,
    });
  } catch (error) {
    logger.error('POST /api/squads/:id/members error', { error: error.message });
    return next(error);
  }
});

export default router;
