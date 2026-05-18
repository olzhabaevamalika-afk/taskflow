const express = require('express');
const router = express.Router();
const Comment = require('../models/Comment');
const Task = require('../models/Task');
const Project = require('../models/Project');
const { protect } = require('../middleware/auth');

const verifyTaskAccess = async (taskId, userId) => {
  const task = await Task.findById(taskId).populate('project');
  if (!task) return null;
  const project = task.project;
  const isMember = project.members.some((m) => m.toString() === userId.toString());
  const isOwner = project.owner.toString() === userId.toString();
  return isMember || isOwner ? task : null;
};

// GET /api/comments?taskId=
router.get('/', protect, async (req, res) => {
  try {
    const { taskId } = req.query;
    if (!taskId) return res.status(400).json({ message: 'taskId is required' });

    const task = await verifyTaskAccess(taskId, req.user._id);
    if (!task) return res.status(403).json({ message: 'Access denied' });

    const comments = await Comment.find({ task: taskId })
      .populate('author', 'username avatarUrl')
      .sort({ createdAt: 1 });

    res.json({ comments });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/comments
router.post('/', protect, async (req, res) => {
  try {
    const { content, taskId, attachmentUrl, mentions } = req.body;

    const task = await verifyTaskAccess(taskId, req.user._id);
    if (!task) return res.status(403).json({ message: 'Access denied' });

    const comment = await Comment.create({
      content,
      task: taskId,
      author: req.user._id,
      attachmentUrl: attachmentUrl || null,
      mentions: mentions || [],
    });

    await comment.populate('author', 'username avatarUrl');
    res.status(201).json({ comment });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ message: messages.join(', ') });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

// PUT /api/comments/:id
router.put('/:id', protect, async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) return res.status(404).json({ message: 'Comment not found' });

    if (comment.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    comment.content = req.body.content || comment.content;
    comment.isEdited = true;
    comment.editedAt = new Date();
    await comment.save();
    await comment.populate('author', 'username avatarUrl');

    res.json({ comment });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// DELETE /api/comments/:id
router.delete('/:id', protect, async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) return res.status(404).json({ message: 'Comment not found' });

    if (comment.author.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    await Comment.findByIdAndDelete(req.params.id);
    res.json({ message: 'Comment deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
