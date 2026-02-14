/**
 * Auth Middleware
 * Verifies API key using Supabase squads table
 * Format: Authorization: Bearer mc_<prefix>_<secret>
 * Header: X-Agent-Name: agent-name
 */

import bcrypt from 'bcrypt';
import { supabaseAdmin } from '../utils/supabaseAdmin.js';
import { logger } from '../utils/logger.js';

export async function authMiddleware(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: true, message: 'Missing or invalid Authorization header' });
    }

    const token = authHeader.substring(7); // Remove 'Bearer '
    const agentName = req.headers['x-agent-name'] || 'unknown';

    // Format: mc_<prefix>_<secret>
    // Example: mc_abc123def456ghi789jkl012mno345pqr678stu901vwx234
    const parts = token.split('_');
    if (parts.length < 3 || parts[0] !== 'mc') {
      return res.status(401).json({ error: true, message: 'Invalid token format' });
    }

    const prefix = parts[1];
    // The secret is everything after the second underscore
    const secret = token.substring(`mc_${prefix}_`.length);

    if (!prefix || !secret) {
      return res.status(401).json({ error: true, message: 'Invalid token structure' });
    }

    // Find squad by api_key_prefix
    const { data: squad, error: squadError } = await supabaseAdmin
      .from('squads')
      .select('id, name, api_key_hash')
      .eq('api_key_prefix', prefix)
      .single();

    if (squadError || !squad) {
      logger.warn('Auth failed: Squad not found for prefix', { prefix, agentName });
      return res.status(401).json({ error: true, message: 'Invalid API key' });
    }

    // Verify secret against hash
    const isValid = await bcrypt.compare(secret, squad.api_key_hash);

    if (!isValid) {
      logger.warn('Auth failed: Invalid secret for squad', { squadId: squad.id, agentName });
      return res.status(401).json({ error: true, message: 'Invalid API key' });
    }

    // Set RLS context - call RPC to set current_squad_id
    try {
      await supabaseAdmin.rpc('set_current_squad_id', { squad_id: squad.id });
    } catch (rpcError) {
      logger.warn('Failed to set RLS context', { error: rpcError.message });
      // Continue anyway - might be RLS not required
    }

    // Attach squad info to request
    req.squadId = squad.id;
    req.squadName = squad.name;
    req.agentName = agentName;

    logger.debug('Auth successful', { squadId: squad.id, agentName });
    next();
  } catch (error) {
    logger.error('Auth middleware error', { error: error.message });
    return res.status(500).json({ error: true, message: 'Authentication error' });
  }
}
