const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema({
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  action: { type: String, required: true }, // e.g., 'completed task', 'commented on'
  target: { type: String, required: true }, // name of task or file
  targetModel: { type: String }, // e.g., 'Task', 'File'
  targetId: { type: mongoose.Schema.Types.ObjectId }
}, { timestamps: true });

activitySchema.index({ project: 1 });
activitySchema.index({ createdAt: -1 }); // often sorted by newest

module.exports = mongoose.model('Activity', activitySchema);
