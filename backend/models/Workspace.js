const mongoose = require('mongoose');

const workspaceSchema = new mongoose.Schema({
  name: { type: String, required: true },
  description: { type: String },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  members: [{
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    role: { type: String, enum: ['Owner', 'Admin', 'Project Manager', 'Member', 'Viewer'], default: 'Member' }
  }],
  avatar: { type: String },
  themeColor: { type: String, default: '#ef4444' },
  defaultWorkloadHours: { type: Number, default: 40 }
}, { timestamps: true });

module.exports = mongoose.model('Workspace', workspaceSchema);
