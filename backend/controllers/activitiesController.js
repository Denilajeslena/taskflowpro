const Activity = require('../models/Activity');

exports.getActivitiesByProject = async (req, res) => {
  try {
    const activities = await Activity.find({ project: req.params.projectId })
      .populate('user')
      .sort({ createdAt: -1 });
    res.json(activities);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getActivitiesByTask = async (req, res) => {
  try {
    const activities = await Activity.find({ targetId: req.params.taskId })
      .populate('user')
      .sort({ createdAt: -1 });
    res.json(activities);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
