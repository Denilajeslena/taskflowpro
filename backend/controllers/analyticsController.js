const analyticsService = require('../services/analyticsService');

exports.getWorkspaceSummary = async (req, res) => {
  try {
    const data = await analyticsService.getWorkspaceSummary(req.params.workspaceId);
    res.json(data);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getWorkspaceAnalytics = async (req, res) => {
  try {
    const filters = req.query; // { projectId, sprintId, teamMemberId, startDate, endDate }
    const data = await analyticsService.getWorkspaceAnalytics(req.params.workspaceId, filters);
    res.json(data);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getWorkspaceTeamAnalytics = async (req, res) => {
  try {
    const data = await analyticsService.getWorkspaceTeamAnalytics(req.params.workspaceId);
    res.json(data);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getExecutiveSummary = async (req, res) => {
  try {
    const data = await analyticsService.getExecutiveSummary(req.params.projectId);
    res.json(data);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getProductivity = async (req, res) => {
  try {
    const data = await analyticsService.getProductivity(req.params.projectId);
    res.json(data);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getTeamWorkload = async (req, res) => {
  try {
    const data = await analyticsService.getTeamWorkload(req.params.projectId);
    res.json(data);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getBurndown = async (req, res) => {
  try {
    const data = await analyticsService.getBurndown(req.params.projectId);
    res.json(data);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
