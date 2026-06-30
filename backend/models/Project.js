const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String },
  workspace: { type: mongoose.Schema.Types.ObjectId, ref: 'Workspace', required: true },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  members: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  status: { type: String, enum: ['Active', 'Completed', 'On Hold', 'Archived'], default: 'Active' },
  priority: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Medium' },
  startDate: { type: Date },
  endDate: { type: Date },
  progress: { type: Number, default: 0 },
  gitRepository: {
    url: { type: String },
    name: { type: String },
    defaultBranch: { type: String, default: 'main' }
  }
}, { timestamps: true });

projectSchema.index({ workspace: 1 });

module.exports = mongoose.model('Project', projectSchema);
