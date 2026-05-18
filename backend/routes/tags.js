const express = require('express');
const router = express.Router();
const Tag = require('../models/Tag');
const Project = require('../models/Project');
const { protect } = require('../middleware/auth');

const verifyProjectAccess = async (projectId, userId) => {
  const project = await Project.findById(projectId);
  if (!project) return null;
  const isMember = project.members.some((m) => m.toString() === userId.toString());
  const isOwner = project.owner.toString() === userId.toString();
  return isMember || isOwner ? project : null;
};

// GET /api/tags?projectId=
router.get('/', protect, async (req, res) => {
  try {
    const { projectId } = req.query;
    if (!projectId) return res.status(400).json({ message: 'projectId is required' });

    const project = await verifyProjectAccess(projectId, req.user._id);
    if (!project) return res.status(403).json({ message: 'Access denied' });

    const tags = await Tag.find({ project: projectId }).sort({ name: 1 });
    res.json({ tags });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/tags
router.post('/', protect, async (req, res) => {
  try {
    const { name, color, projectId, description } = req.body;

    const project = await verifyProjectAccess(projectId, req.user._id);
    if (!project) return res.status(403).json({ message: 'Access denied' });

    const tag = await Tag.create({
      name,
      color: color || '#6366f1',
      project: projectId,
      createdBy: req.user._id,
      description: description || '',
    });

    res.status(201).json({ tag });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({ message: 'Tag with this name already exists in project' });
    }
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ message: messages.join(', ') });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

// PUT /api/tags/:id
router.put('/:id', protect, async (req, res) => {
  try {
    const tag = await Tag.findById(req.params.id);
    if (!tag) return res.status(404).json({ message: 'Tag not found' });

    const project = await verifyProjectAccess(tag.project, req.user._id);
    if (!project) return res.status(403).json({ message: 'Access denied' });

    const { name, color, description } = req.body;
    const updates = {};
    if (name) updates.name = name;
    if (color) updates.color = color;
    if (description !== undefined) updates.description = description;

    const updatedTag = await Tag.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });

    res.json({ tag: updatedTag });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

// DELETE /api/tags/:id
router.delete('/:id', protect, async (req, res) => {
  try {
    const tag = await Tag.findById(req.params.id);
    if (!tag) return res.status(404).json({ message: 'Tag not found' });

    const project = await verifyProjectAccess(tag.project, req.user._id);
    if (!project) return res.status(403).json({ message: 'Access denied' });

    await Tag.findByIdAndDelete(req.params.id);
    res.json({ message: 'Tag deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
