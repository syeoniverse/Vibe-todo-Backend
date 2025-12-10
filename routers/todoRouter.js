const express = require('express');
// Case-sensitive filesystems (like Linux) require matching filename casing
const Todo = require('../models/Todo');

const router = express.Router();

// Create a todo
router.post('/', async (req, res) => {
  try {
    const { content, status, day, mood } = req.body;

    if (!content || !day) {
      return res.status(400).json({ message: 'content and day are required.' });
    }

    const parsedDay = new Date(day);
    if (Number.isNaN(parsedDay.getTime())) {
      return res.status(400).json({ message: 'day must be a valid date.' });
    }

    const todo = new Todo({
      content,
      status: status || 'pending',
      day: parsedDay,
      mood: mood || null,
    });

    const saved = await todo.save();
    return res.status(201).json(saved);
  } catch (err) {
    console.error('Failed to create todo', err);
    return res.status(500).json({ message: 'Failed to save todo.' });
  }
});

// Get todos with optional filters: status, day, mood
router.get('/', async (req, res) => {
  try {
    const { status, day, mood } = req.query;
    const filter = {};

    if (status) {
      filter.status = status;
    }

    if (day) {
      const parsedDay = new Date(day);
      if (Number.isNaN(parsedDay.getTime())) {
        return res.status(400).json({ message: 'day must be a valid date.' });
      }
      const start = new Date(parsedDay);
      start.setHours(0, 0, 0, 0);
      const end = new Date(parsedDay);
      end.setHours(23, 59, 59, 999);
      filter.day = { $gte: start, $lte: end };
    }

    if (mood) {
      filter.mood = mood;
    }

    const todos = await Todo.find(filter).sort({ createdAt: -1 });
    return res.json(todos);
  } catch (err) {
    console.error('Failed to fetch todos', err);
    return res.status(500).json({ message: 'Failed to fetch todos.' });
  }
});

// Update a todo (partial)
router.patch('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { content, status, day, mood } = req.body;

    const update = {};
    if (content !== undefined) update.content = content;
    if (status !== undefined) update.status = status;
    if (day !== undefined) {
      const parsedDay = new Date(day);
      if (Number.isNaN(parsedDay.getTime())) {
        return res.status(400).json({ message: 'day must be a valid date.' });
      }
      update.day = parsedDay;
    }
    if (mood !== undefined) update.mood = mood;

    if (Object.keys(update).length === 0) {
      return res.status(400).json({ message: 'No fields to update.' });
    }

    const updated = await Todo.findByIdAndUpdate(id, update, {
      new: true,
      runValidators: true,
    });
    if (!updated) {
      return res.status(404).json({ message: 'Todo not found.' });
    }

    return res.json(updated);
  } catch (err) {
    console.error('Failed to update todo', err);
    return res.status(500).json({ message: 'Failed to update todo.' });
  }
});

// Delete a todo
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Todo.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ message: 'Todo not found.' });
    }
    return res.json({ message: 'Todo deleted.', id });
  } catch (err) {
    console.error('Failed to delete todo', err);
    return res.status(500).json({ message: 'Failed to delete todo.' });
  }
});

module.exports = router;
