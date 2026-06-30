const Sprint = require('../models/Sprint');
const Task = require('../models/Task');
const Activity = require('../models/Activity');

exports.getSprintsByProject = async (req, res) => {
  try {
    const sprints = await Sprint.find({ project: req.params.projectId }).sort({ startDate: 1 });
    res.json(sprints);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.createSprint = async (req, res) => {
  try {
    const sprint = new Sprint({ ...req.body, project: req.params.projectId });
    const savedSprint = await sprint.save();
    
    if (req.user) {
      await Activity.create({
        project: req.params.projectId,
        user: req.user._id,
        action: 'created sprint',
        target: savedSprint.name,
        targetModel: 'Sprint',
        targetId: savedSprint._id
      });
    }

    const io = req.app.get('io');
    if (io) {
      io.to(`project_${req.params.projectId}`).emit('sprint_changed');
    }

    res.status(201).json(savedSprint);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.updateSprint = async (req, res) => {
  try {
    const sprint = await Sprint.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!sprint) return res.status(404).json({ message: 'Sprint not found' });

    const io = req.app.get('io');
    if (io) {
      io.to(`project_${sprint.project}`).emit('sprint_changed');
    }

    res.json(sprint);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.deleteSprint = async (req, res) => {
  try {
    const sprint = await Sprint.findByIdAndDelete(req.params.id);
    if (!sprint) return res.status(404).json({ message: 'Sprint not found' });

    await Task.updateMany({ sprint: req.params.id }, { $unset: { sprint: 1 } });

    const io = req.app.get('io');
    if (io) {
      io.to(`project_${sprint.project}`).emit('sprint_changed');
    }

    res.json({ message: 'Sprint deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
