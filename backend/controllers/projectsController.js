const Project = require('../models/Project');
const Task = require('../models/Task');
const Workspace = require('../models/Workspace');

exports.getProjects = async (req, res) => {
  try {
    const { workspace, status, priority, search } = req.query;
    let query = {};

    if (workspace) {
      query.workspace = workspace;
    }
    if (status) {
      query.status = status;
    }
    if (priority) {
      query.priority = priority;
    }
    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }

    const projects = await Project.find(query)
      .populate('owner', 'name email avatar')
      .populate('members', 'name email avatar status role')
      .populate('workspace', 'name themeColor');
    res.json(projects);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getProjectById = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('owner', 'name email avatar')
      .populate('members', 'name email avatar status role')
      .populate('workspace', 'name themeColor');
    if (!project) return res.status(404).json({ message: 'Project not found' });
    res.json(project);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.createProject = async (req, res) => {
  try {
    const project = new Project(req.body);
    const savedProject = await project.save();
    res.status(201).json(savedProject);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.updateProject = async (req, res) => {
  try {
    const updatedProject = await Project.findByIdAndUpdate(req.params.id, req.body, { new: true }).populate('owner members');
    if (!updatedProject) return res.status(404).json({ message: 'Project not found' });
    res.json(updatedProject);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.deleteProject = async (req, res) => {
  try {
    const project = await Project.findByIdAndDelete(req.params.id);
    if (!project) return res.status(404).json({ message: 'Project not found' });
    res.json({ message: 'Project deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.getProjectWorkload = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id).populate('workspace');
    if (!project) return res.status(404).json({ message: 'Project not found' });

    const workspace = await Workspace.findById(project.workspace);
    const maxHours = workspace ? (workspace.defaultWorkloadHours || 40) : 40;

    const tasks = await Task.find({ project: req.params.id, status: { $ne: 'Done' } }).populate('assignees', 'name avatar');
    
    const workloadMap = {};

    tasks.forEach(task => {
      if (task.assignees && task.assignees.length > 0) {
        // Divide hours among assignees if needed, or just assign full estimated hours to each
        const hoursPerAssignee = task.estimatedHours ? (task.estimatedHours / task.assignees.length) : 0;
        
        task.assignees.forEach(assignee => {
          if (!workloadMap[assignee._id]) {
            workloadMap[assignee._id] = {
              user: assignee,
              assignedTasks: 0,
              estimatedHours: 0,
              remainingHours: 0
            };
          }
          workloadMap[assignee._id].assignedTasks += 1;
          workloadMap[assignee._id].estimatedHours += hoursPerAssignee;
          workloadMap[assignee._id].remainingHours += Math.max(0, hoursPerAssignee - (task.loggedHours ? (task.loggedHours / task.assignees.length) : 0));
        });
      }
    });

    const workloadData = Object.values(workloadMap).map(data => ({
      ...data,
      isOverloaded: data.remainingHours > maxHours,
      maxHours
    }));

    res.json(workloadData);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
