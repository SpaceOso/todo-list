const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { getPool } = require('../db');
const { recordTodoOperation } = require('../metrics');
const logger = require('../logger');

const router = express.Router();

router.get('/', async (req, res, next) => {
  try {
    const result = await getPool().query(
      'SELECT id, title, completed, created_at, updated_at FROM todos ORDER BY created_at DESC'
    );
    recordTodoOperation('list', 'success');
    res.json({ todos: result.rows });
  } catch (err) {
    recordTodoOperation('list', 'error');
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  const { title } = req.body;

  if (!title || typeof title !== 'string' || title.trim().length === 0) {
    recordTodoOperation('create', 'validation_error');
    return res.status(400).json({ error: 'title is required and must be a non-empty string' });
  }

  if (title.length > 500) {
    recordTodoOperation('create', 'validation_error');
    return res.status(400).json({ error: 'title must be 500 characters or fewer' });
  }

  try {
    const id = uuidv4();
    const result = await getPool().query(
      'INSERT INTO todos (id, title) VALUES ($1, $2) RETURNING id, title, completed, created_at, updated_at',
      [id, title.trim()]
    );
    recordTodoOperation('create', 'success');
    logger.info({ todoId: id }, 'Todo created');
    res.status(201).json(result.rows[0]);
  } catch (err) {
    recordTodoOperation('create', 'error');
    next(err);
  }
});

router.patch('/:id', async (req, res, next) => {
  const { id } = req.params;
  const { title, completed } = req.body;

  const updates = [];
  const values = [];
  let paramIndex = 1;

  if (title !== undefined) {
    if (typeof title !== 'string' || title.trim().length === 0) {
      recordTodoOperation('update', 'validation_error');
      return res.status(400).json({ error: 'title must be a non-empty string' });
    }
    updates.push(`title = $${paramIndex++}`);
    values.push(title.trim());
  }

  if (completed !== undefined) {
    if (typeof completed !== 'boolean') {
      recordTodoOperation('update', 'validation_error');
      return res.status(400).json({ error: 'completed must be a boolean' });
    }
    updates.push(`completed = $${paramIndex++}`);
    values.push(completed);
  }

  if (updates.length === 0) {
    recordTodoOperation('update', 'validation_error');
    return res.status(400).json({ error: 'at least one of title or completed is required' });
  }

  updates.push(`updated_at = NOW()`);
  values.push(id);

  try {
    const result = await getPool().query(
      `UPDATE todos SET ${updates.join(', ')} WHERE id = $${paramIndex} RETURNING id, title, completed, created_at, updated_at`,
      values
    );

    if (result.rowCount === 0) {
      recordTodoOperation('update', 'not_found');
      return res.status(404).json({ error: 'todo not found' });
    }

    recordTodoOperation('update', 'success');
    res.json(result.rows[0]);
  } catch (err) {
    recordTodoOperation('update', 'error');
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  const { id } = req.params;

  try {
    const result = await getPool().query('DELETE FROM todos WHERE id = $1 RETURNING id', [id]);

    if (result.rowCount === 0) {
      recordTodoOperation('delete', 'not_found');
      return res.status(404).json({ error: 'todo not found' });
    }

    recordTodoOperation('delete', 'success');
    logger.info({ todoId: id }, 'Todo deleted');
    res.status(204).send();
  } catch (err) {
    recordTodoOperation('delete', 'error');
    next(err);
  }
});

module.exports = router;
