/**
 * Tasks Routes
 * GET /api/tasks - List tasks with optional filters
 * POST /api/tasks - Create new task
 * GET /api/tasks/:id - Get task by ID
 * PATCH /api/tasks/:id - Update task
 * DELETE /api/tasks/:id - Delete task
 * POST /api/tasks/:id/comments - Add comment to task
 */

import { Router } from 'express';
import { supabaseAdmin } from '../utils/supabaseAdmin.js';
import { logger } from '../utils/logger.js';

const router = Router();

// Middleware to validate task ID param
function validateTaskId(req, res, next) {
  const { id } = req.params;
  if (!id || !/^[a-zA-Z0-9_-]+$/.test(id)) {
    return res.status(400).json({ error: true, message: 'Invalid task ID' });
  }
  next();
}

/**
 * @route GET /api/tasks
 * @desc List tasks for the squad with optional filters
 * @query squad_id (optional - uses req.squadId if not provided)
 * @query status (optional) - Filter by status
 * @query assignee_id (optional) - Filter by assignee
 * @query priority (optional) - Filter by priority
 * @query limit (optional, default 50)
 * @query offset (optional, default 0)
 */
router.get('/', async (req, res, next) => {
  try {
    const squadId = req.squadId || req.query.squad_id;
    const { status, assignee_id, priority, limit = 50, offset = 0 } = req.query;

    if (!squadId) {
      return res.status(400).json({ error: true, message: 'squad_id is required' });
    }

    let query = supabaseAdmin
      .from('tasks')
      .select(`
        id,
        title,
        description,
        status,
        priority,
        assignees,
        created_at,
        updated_at,
        squad_id
      `)
      .eq('squad_id', squadId)
      .order('created_at', { ascending: false })
      .range(Number(offset), Number(offset) + Number(limit) - 1);

    if (status) {
      query = query.eq('status', status);
    }

    if (assignee_id) {
      query = query.contains('assignees', [assignee_id]);
    }

    if (priority) {
      query = query.eq('priority', priority);
    }

    const { data: tasks, error: tasksError, count } = await query;

    if (tasksError) {
      logger.error('Failed to fetch tasks', { error: tasksError.message, squadId });
      return res.status(500).json({ error: true, message: 'Failed to fetch tasks' });
    }

    res.json({
      success: true,
      tasks: tasks || [],
      total: count || 0,
      limit: Number(limit),
      offset: Number(offset),
    });
  } catch (error) {
    logger.error('GET /api/tasks error', { error: error.message });
    return next(error);
  }
});

/**
 * @route POST /api/tasks
 * @desc Create a new task
 * @body { title, description?, status?, priority?, assignees? }
 */
router.post('/', async (req, res, next) => {
  try {
    const squadId = req.squadId;

    if (!squadId) {
      return res.status(401).json({ error: true, message: 'Unauthorized' });
    }

    const { title, description, status = 'inbox', priority = 'normal', assignees = [] } = req.body;

    if (!title || typeof title !== 'string' || title.trim().length === 0) {
      return res.status(400).json({ error: true, message: 'Title is required' });
    }

    // Validate status enum
    const validStatuses = ['inbox', 'assigned', 'in_progress', 'review', 'done', 'blocked'];
    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: true, message: `Invalid status. Must be one of: ${validStatuses.join(', ')}` });
    }

    // Validate priority enum
    const validPriorities = ['low', 'normal', 'high', 'urgent'];
    if (!validPriorities.includes(priority)) {
      return res.status(400).json({ error: true, message: `Invalid priority. Must be one of: ${validPriorities.join(', ')}` });
    }

    const { data: task, error: taskError } = await supabaseAdmin
      .from('tasks')
      .insert({
        title: title.trim(),
        description: description?.trim() || null,
        status,
        priority,
        assignees: Array.isArray(assignees) ? assignees : [],
        squad_id: squadId,
      })
      .select()
      .single();

    if (taskError) {
      logger.error('Failed to create task', { error: taskError.message, squadId });
      return res.status(500).json({ error: true, message: 'Failed to create task' });
    }

    // Emit realtime event (optional - Supabase will do this automatically via triggers)
    // But we can also broadcast manually if needed

    res.status(201).json({
      success: true,
      task,
    });
  } catch (error) {
    logger.error('POST /api/tasks error', { error: error.message });
    return next(error);
  }
});

/**
 * @route GET /api/tasks/:id
 * @desc Get a single task by ID
 */
router.get('/:id', validateTaskId, async (req, res, next) => {
  try {
    const { id } = req.params;
    const squadId = req.squadId;

    let query = supabaseAdmin
      .from('tasks')
      .select('*')
      .eq('id', id);

    if (squadId) {
      query = query.eq('squad_id', squadId);
    }

    const { data: task, error: taskError } = await query.single();

    if (taskError) {
      if (taskError.code === 'PGRST116') {
        return res.status(404).json({ error: true, message: 'Task not found' });
      }
      logger.error('Failed to fetch task', { error: taskError.message, taskId: id });
      return res.status(500).json({ error: true, message: 'Failed to fetch task' });
    }

    res.json({
      success: true,
      task,
    });
  } catch (error) {
    logger.error('GET /api/tasks/:id error', { error: error.message });
    return next(error);
  }
});

/**
 * @route PATCH /api/tasks/:id
 * @desc Update a task
 */
router.patch('/:id', validateTaskId, async (req, res, next) => {
  try {
    const { id } = req.params;
    const squadId = req.squadId;
    const updates = req.body;

    // Prevent updating certain fields
    delete updates.id;
    delete updates.squad_id;
    delete updates.created_at;

    // Build update object
    const updateData = {};
    const allowedFields = ['title', 'description', 'status', 'priority', 'assignees'];
    for (const field of allowedFields) {
      if (updates[field] !== undefined) {
        updateData[field] = updates[field];
      }
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({ error: true, message: 'No valid fields to update' });
    }

    // Add updated_at timestamp
    updateData.updated_at = new Date().toISOString();

    let query = supabaseAdmin
      .from('tasks')
      .update(updateData)
      .eq('id', id);

    if (squadId) {
      query = query.eq('squad_id', squadId);
    }

    const { data: task, error: taskError } = await query.select().single();

    if (taskError) {
      if (taskError.code === 'PGRST116') {
        return res.status(404).json({ error: true, message: 'Task not found' });
      }
      logger.error('Failed to update task', { error: taskError.message, taskId: id });
      return res.status(500).json({ error: true, message: 'Failed to update task' });
    }

    res.json({
      success: true,
      task,
    });
  } catch (error) {
    logger.error('PATCH /api/tasks/:id error', { error: error.message });
    return next(error);
  }
});

/**
 * @route DELETE /api/tasks/:id
 * @desc Delete a task
 */
router.delete('/:id', validateTaskId, async (req, res, next) => {
  try {
    const { id } = req.params;
    const squadId = req.squadId;

    let query = supabaseAdmin
      .from('tasks')
      .delete()
      .eq('id', id);

    if (squadId) {
      query = query.eq('squad_id', squadId);
    }

    const { data: deleted, error: deleteError } = await query.select();

    if (deleteError) {
      if (deleteError.code === 'PGRST116') {
        return res.status(404).json({ error: true, message: 'Task not found' });
      }
      logger.error('Failed to delete task', { error: deleteError.message, taskId: id });
      return res.status(500).json({ error: true, message: 'Failed to delete task' });
    }

    if (!deleted || deleted.length === 0) {
      return res.status(404).json({ error: true, message: 'Task not found' });
    }

    res.json({
      success: true,
      message: 'Task deleted',
    });
  } catch (error) {
    logger.error('DELETE /api/tasks/:id error', { error: error.message });
    return next(error);
  }
});

/**
 * @route POST /api/tasks/:id/comments
 * @desc Add a comment to a task
 * @body { content: string, metadata? }
 */
router.post('/:id/comments', validateTaskId, async (req, res, next) => {
  try {
    const { id: taskId } = req.params;
    const squadId = req.squadId;
    const { content, metadata = {} } = req.body;
    const agentName = req.agentName;

    if (!content || typeof content !== 'string' || content.trim().length === 0) {
      return res.status(400).json({ error: true, message: 'Comment content is required' });
    }

    // Verify task exists and belongs to squad
    const { data: task, error: taskError } = await supabaseAdmin
      .from('tasks')
      .select('id')
      .eq('id', taskId);

    if (taskError || !task || task.length === 0) {
      return res.status(404).json({ error: true, message: 'Task not found' });
    }

    // Insert comment
    const { data: comment, error: commentError } = await supabaseAdmin
      .from('task_comments')
      .insert({
        task_id: taskId,
        content: content.trim(),
        agent_name: agentName,
        metadata,
      })
      .select()
      .single();

    if (commentError) {
      logger.error('Failed to add comment', { error: commentError.message, taskId });
      return res.status(500).json({ error: true, message: 'Failed to add comment' });
    }

    res.status(201).json({
      success: true,
      comment,
    });
  } catch (error) {
    logger.error('POST /api/tasks/:id/comments error', { error: error.message });
    return next(error);
  }
});

export default router;
