const express = require('express');
const router = express.Router();
const Project = require('../models/Project');
const Task = require('../models/Task');
const Tag = require('../models/Tag');
const { protect } = require('../middleware/auth');

// Middleware: check project access
const checkProjectAccess = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });

    const isMember = project.members.some(
      (m) => m.toString() === req.user._id.toString()
    );
    const isOwner = project.owner.toString() === req.user._id.toString();

    if (!isMember && !isOwner) {
      return res.status(403).json({ message: 'Access denied' });
    }

    req.project = project;
    req.isOwner = isOwner;
    next();
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// GET /api/projects - get all projects for current user
router.get('/', protect, async (req, res) => {
  try {
    const { search, status } = req.query;
    const query = {
      $or: [{ owner: req.user._id }, { members: req.user._id }],
    };

    if (search) {
      query.title = { $regex: search, $options: 'i' };
    }
    if (status) {
      query.status = status;
    }

    const projects = await Project.find(query)
      .populate('owner', 'username avatarUrl')
      .populate('members', 'username avatarUrl isOnline')
      .sort({ updatedAt: -1 });

    res.json({ projects });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/projects - create project
router.post('/', protect, async (req, res) => {
  try {
    const { title, description, color, dueDate } = req.body;

    const project = await Project.create({
      title,
      description,
      color,
      dueDate,
      owner: req.user._id,
      members: [req.user._id],
    });

    await project.populate('owner', 'username avatarUrl');
    res.status(201).json({ project });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ message: messages.join(', ') });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/projects/:id
router.get('/:id', protect, checkProjectAccess, async (req, res) => {
  try {
    await req.project.populate('owner', 'username avatarUrl');
    await req.project.populate('members', 'username avatarUrl isOnline');
    res.json({ project: req.project });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// PUT /api/projects/:id - update project
router.put('/:id', protect, checkProjectAccess, async (req, res) => {
  try {
    if (!req.isOwner) {
      return res.status(403).json({ message: 'Only owner can update project' });
    }

    const { title, description, color, status, dueDate, coverImage } = req.body;
    const updates = {};
    if (title !== undefined) updates.title = title;
    if (description !== undefined) updates.description = description;
    if (color !== undefined) updates.color = color;
    if (status !== undefined) updates.status = status;
    if (dueDate !== undefined) updates.dueDate = dueDate;
    if (coverImage !== undefined) updates.coverImage = coverImage;

    const project = await Project.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    })
      .populate('owner', 'username avatarUrl')
      .populate('members', 'username avatarUrl isOnline');

    res.json({ project });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// DELETE /api/projects/:id
router.delete('/:id', protect, checkProjectAccess, async (req, res) => {
  try {
    if (!req.isOwner) {
      return res.status(403).json({ message: 'Only owner can delete project' });
    }

    await Task.deleteMany({ project: req.params.id });
    await Tag.deleteMany({ project: req.params.id });
    await Project.findByIdAndDelete(req.params.id);

    res.json({ message: 'Project deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/projects/:id/members - add member (many-to-many)
router.post('/:id/members', protect, checkProjectAccess, async (req, res) => {
  try {
    if (!req.isOwner) {
      return res.status(403).json({ message: 'Only owner can add members' });
    }

    const { userId } = req.body;
    if (req.project.members.includes(userId)) {
      return res.status(409).json({ message: 'User is already a member' });
    }

    req.project.members.push(userId);
    await req.project.save();
    await req.project.populate('members', 'username avatarUrl isOnline');

    res.json({ project: req.project });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// DELETE /api/projects/:id/members/:userId - remove member
router.delete('/:id/members/:userId', protect, checkProjectAccess, async (req, res) => {
  try {
    if (!req.isOwner) {
      return res.status(403).json({ message: 'Only owner can remove members' });
    }

    req.project.members = req.project.members.filter(
      (m) => m.toString() !== req.params.userId
    );
    await req.project.save();

    res.json({ message: 'Member removed' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
