const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  content: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

const checklistItemSchema = new mongoose.Schema({
  title: { type: String, required: true },
  isDone: { type: Boolean, default: false }
});

const attachmentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  url: { type: String, required: true },
  type: { type: String },
  size: { type: Number }, // in bytes
  uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  uploadedAt: { type: Date, default: Date.now }
});

const taskSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  assignees: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  reporter: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  watchers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  status: { type: String, enum: ['Backlog', 'Todo', 'In Progress', 'Review', 'Done'], default: 'Todo' },
  priority: { type: String, enum: ['Low', 'Medium', 'High', 'Critical'], default: 'Medium' },
  dueDate: { type: Date },
  startDate: { type: Date },
  endDate: { type: Date },
  completedAt: { type: Date },
  startedAt: { type: Date },
  estimatedHours: { type: Number, default: 0 },
  loggedHours: { type: Number, default: 0 },
  progress: { type: Number, default: 0 },
  dependencies: [{
    task: { type: mongoose.Schema.Types.ObjectId, ref: 'Task' },
    type: { type: String, enum: ['FS', 'SS', 'FF', 'SF'], default: 'FS' }
  }],
  sprint: { type: mongoose.Schema.Types.ObjectId, ref: 'Sprint' },
  milestone: { type: mongoose.Schema.Types.ObjectId, ref: 'Milestone' },
  isMilestone: { type: Boolean, default: false },
  color: { type: String },
  labels: [{ type: String }], // e.g., 'Frontend', 'Bug'
  tags: [{ type: String }],
  position: { type: Number, default: 0 }, // For ordering within a Kanban column
  isArchived: { type: Boolean, default: false },

  checklist: [checklistItemSchema],
  comments: [commentSchema],
  attachments: [attachmentSchema],
  
  // Self-referencing for subtasks
  parentTask: { type: mongoose.Schema.Types.ObjectId, ref: 'Task' }
}, { timestamps: true });

// Add Indexes for performance
taskSchema.index({ project: 1 });
taskSchema.index({ assignees: 1 });
taskSchema.index({ status: 1 });
taskSchema.index({ dueDate: 1 });

module.exports = mongoose.model('Task', taskSchema);
