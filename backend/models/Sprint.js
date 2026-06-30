const mongoose = require('mongoose');

const sprintSchema = new mongoose.Schema({
  name: { type: String, required: true },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  status: { type: String, enum: ['Planned', 'Active', 'Completed'], default: 'Planned' },
  project: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  goal: { type: String }
}, { timestamps: true });

sprintSchema.index({ project: 1 });

module.exports = mongoose.model('Sprint', sprintSchema);
