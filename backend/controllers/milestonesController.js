const Milestone = require('../models/Milestone');
const Task = require('../models/Task');
const Activity = require('../models/Activity');

exports.getMilestonesByProject = async (req, res) => {
  try {
    const milestones = await Milestone.find({ project: req.params.projectId }).populate('assignee');
    // Fetch task counts
    const milestonesWithTasks = await Promise.all(milestones.map(async (m) => {
      const totalTasks = await Task.countDocuments({ milestone: m._id });
      const completedTasks = await Task.countDocuments({ milestone: m._id, status: 'Done' });
      const mObj = m.toObject();
      mObj.totalTasks = totalTasks;
      mObj.completedTasks = completedTasks;
      if (totalTasks > 0) {
        mObj.progress = Math.round((completedTasks / totalTasks) * 100);
      }
      return mObj;
    }));
    res.json(milestonesWithTasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.createMilestone = async (req, res) => {
  try {
    const milestone = new Milestone({ ...req.body, project: req.params.projectId });
    const savedMilestone = await milestone.save();
    
    if (req.user) {
      await Activity.create({
        project: req.params.projectId,
        user: req.user._id,
        action: 'created milestone',
        target: savedMilestone.title,
        targetModel: 'Milestone',
        targetId: savedMilestone._id
      });
    }

    const io = req.app.get('io');
    if (io) {
      io.to(`project_${req.params.projectId}`).emit('milestone_changed');
    }

    res.status(201).json(savedMilestone);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.updateMilestone = async (req, res) => {
  try {
    const milestone = await Milestone.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!milestone) return res.status(404).json({ message: 'Milestone not found' });

    const io = req.app.get('io');
    if (io) {
      io.to(`project_${milestone.project}`).emit('milestone_changed');
    }

    res.json(milestone);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.deleteMilestone = async (req, res) => {
  try {
    const milestone = await Milestone.findByIdAndDelete(req.params.id);
    if (!milestone) return res.status(404).json({ message: 'Milestone not found' });

    await Task.updateMany({ milestone: req.params.id }, { $unset: { milestone: 1 } });

    const io = req.app.get('io');
    if (io) {
      io.to(`project_${milestone.project}`).emit('milestone_changed');
    }

    res.json({ message: 'Milestone deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
