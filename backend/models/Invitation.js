const mongoose = require('mongoose');
const crypto = require('crypto');

const invitationSchema = new mongoose.Schema({
  email: { type: String, required: true },
  workspace: { type: mongoose.Schema.Types.ObjectId, ref: 'Workspace', required: true },
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  invitedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  role: { type: String, enum: ['Owner', 'Admin', 'Project Manager', 'Member', 'Viewer'], default: 'Member' },
  invitationToken: { type: String, unique: true },
  status: { type: String, enum: ['Pending', 'Accepted', 'Expired', 'Revoked'], default: 'Pending' },
  expiresAt: { type: Date, required: true }
}, { timestamps: true });

// Pre-save hook to generate token if not exists
invitationSchema.pre('save', function() {
  if (this.isNew && !this.invitationToken) {
    this.invitationToken = crypto.randomBytes(32).toString('hex');
  }
});

// Check if expired
invitationSchema.methods.isExpired = function() {
  return Date.now() > this.expiresAt || this.status === 'Expired';
};

module.exports = mongoose.model('Invitation', invitationSchema);
