const mongoose = require('mongoose');

const tagSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Tag name is required'],
      trim: true,
      maxlength: [30, 'Tag name cannot exceed 30 characters'],
    },
    color: {
      type: String,
      default: '#6366f1',
      match: [/^#[0-9A-Fa-f]{6}$/, 'Color must be a valid hex color'],
    },
    // Tag belongs to a project
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Project',
      required: true,
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    description: {
      type: String,
      maxlength: [100, 'Description cannot exceed 100 characters'],
      default: '',
    },
    usageCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

tagSchema.index({ project: 1, name: 1 }, { unique: true });

module.exports = mongoose.model('Tag', tagSchema);
