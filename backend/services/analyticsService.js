const Task = require('../models/Task');
const Project = require('../models/Project');
const mongoose = require('mongoose');

class AnalyticsService {
  async getWorkspaceSummary(workspaceId) {
    const projects = await Project.find({ workspace: workspaceId });
    const projectIds = projects.map(p => p._id);
    const tasks = await Task.find({ project: { $in: projectIds } });

    const activeProjects = projects.filter(p => p.status === 'Active' || p.status === 'On Hold');
    const completedProjects = projects.filter(p => p.status === 'Completed');
    const overdueProjects = projects.filter(p => p.endDate && new Date(p.endDate) < new Date() && p.status !== 'Completed');

    const activeTasks = tasks.filter(t => t.status !== 'Completed');
    const completedTasks = tasks.filter(t => t.status === 'Completed');
    const overdueTasks = activeTasks.filter(t => t.dueDate && new Date(t.dueDate) < new Date());

    const memberSet = new Set();
    projects.forEach(p => {
      p.members?.forEach(m => memberSet.add(m.toString()));
    });
    const teamSize = memberSet.size;

    return {
      totalProjects: projects.length,
      activeProjects: activeProjects.length,
      completedProjects: completedProjects.length,
      overdueProjects: overdueProjects.length,
      totalTasks: tasks.length,
      completedTasks: completedTasks.length,
      pendingTasks: activeTasks.length,
      overdueTasks: overdueTasks.length,
      teamMembers: teamSize,
      upcomingDeadlines: activeTasks.filter(t => t.dueDate && new Date(t.dueDate) >= new Date() && new Date(t.dueDate) <= new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)).length,
      insights: this.generateWorkspaceInsights(projects, tasks, overdueTasks, overdueProjects)
    };
  }

  generateWorkspaceInsights(projects, tasks, overdueTasks, overdueProjects) {
    const insights = [];
    if (overdueProjects.length > 0) {
      insights.push(`${overdueProjects.length} project(s) are overdue and require immediate attention.`);
    }
    if (overdueTasks.length > 0) {
      insights.push(`There are ${overdueTasks.length} overdue tasks across active projects.`);
    }
    const completedTasks = tasks.filter(t => t.status === 'Completed').length;
    if (tasks.length > 0) {
      const completionRate = Math.round((completedTasks / tasks.length) * 100);
      insights.push(`Global task completion rate is currently at ${completionRate}%.`);
      if (completionRate < 30) {
        insights.push(`Project velocity is low. Consider breaking down tasks further.`);
      }
    } else {
      insights.push("No tasks found in this workspace yet. Start planning!");
    }
    return insights;
  }

  async getWorkspaceAnalytics(workspaceId, filters = {}) {
    const projects = await Project.find({ workspace: workspaceId });
    let projectIds = projects.map(p => p._id);
    
    if (filters.projectId) {
      projectIds = [new mongoose.Types.ObjectId(filters.projectId)];
    }

    const matchStage = { project: { $in: projectIds } };
    if (filters.sprintId) {
      matchStage.sprint = new mongoose.Types.ObjectId(filters.sprintId);
    }
    if (filters.teamMemberId) {
      matchStage.assignees = new mongoose.Types.ObjectId(filters.teamMemberId);
    }
    if (filters.startDate && filters.endDate) {
      matchStage.createdAt = { 
        $gte: new Date(filters.startDate), 
        $lte: new Date(filters.endDate) 
      };
    }

    const statusDist = await Task.aggregate([
      { $match: matchStage },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    const priorityDist = await Task.aggregate([
      { $match: matchStage },
      { $group: { _id: '$priority', count: { $sum: 1 } } }
    ]);

    const trendDist = await Task.aggregate([
      { $match: { ...matchStage, status: 'Completed', completedAt: { $exists: true, $ne: null } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$completedAt" } },
          completed: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    return {
      statusDistribution: statusDist.map(d => ({ name: d._id || 'Unknown', value: d.count })),
      priorityDistribution: priorityDist.map(d => ({ name: d._id || 'Unprioritized', value: d.count })),
      completionTrend: trendDist.map(d => ({ name: d._id, completed: d.completed })),
    };
  }

  async getWorkspaceTeamAnalytics(workspaceId) {
    const projects = await Project.find({ workspace: workspaceId });
    const projectIds = projects.map(p => p._id);

    const workload = await Task.aggregate([
      { $match: { project: { $in: projectIds } } },
      { $unwind: '$assignees' },
      {
        $group: {
          _id: '$assignees',
          totalTasks: { $sum: 1 },
          completedTasks: { $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0] } },
          pendingTasks: { $sum: { $cond: [{ $ne: ['$status', 'Completed'] }, 1, 0] } },
          estimatedHours: { $sum: { $cond: [{ $ifNull: ['$estimatedHours', false] }, '$estimatedHours', 1] } },
          actualHours: { $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, '$estimatedHours', 0] } }
        }
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'user'
        }
      },
      { $unwind: '$user' },
      {
        $project: {
          name: '$user.name',
          avatar: '$user.avatar',
          totalTasks: 1,
          completedTasks: 1,
          pendingTasks: 1,
          estimatedHours: 1,
          actualHours: 1,
          productivityScore: {
            $cond: [
              { $gt: ['$totalTasks', 0] },
              { $multiply: [{ $divide: ['$completedTasks', '$totalTasks'] }, 100] },
              0
            ]
          },
          isOverloaded: { $gt: ['$estimatedHours', 40] }
        }
      }
    ]);

    return workload;
  }

  // --- Project Specific Methods (Kept for compatibility) ---
  
  async getExecutiveSummary(projectId) {
    const tasks = await Task.find({ project: projectId });

    const activeTasks = tasks.filter(t => t.status !== 'Completed');
    const completedTasks = tasks.filter(t => t.status === 'Completed');
    const overdueTasks = activeTasks.filter(t => t.dueDate && new Date(t.dueDate) < new Date());

    const totalEstimatedHours = tasks.reduce((acc, t) => acc + (t.estimatedHours || 1), 0);
    const completedEstimatedHours = completedTasks.reduce((acc, t) => acc + (t.estimatedHours || 1), 0);

    const completionPercentage = totalEstimatedHours > 0 
      ? Math.round((completedEstimatedHours / totalEstimatedHours) * 100) 
      : 0;

    let health = 'Healthy';
    if (overdueTasks.length > activeTasks.length * 0.3) health = 'At Risk';
    if (overdueTasks.length > activeTasks.length * 0.5) health = 'Delayed';

    return {
      activeTasks: activeTasks.length,
      completedTasks: completedTasks.length,
      overdueTasks: overdueTasks.length,
      completionPercentage,
      health
    };
  }

  async getProductivity(projectId) {
    const statusDist = await Task.aggregate([
      { $match: { project: new mongoose.Types.ObjectId(projectId) } },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    const priorityDist = await Task.aggregate([
      { $match: { project: new mongoose.Types.ObjectId(projectId) } },
      { $group: { _id: '$priority', count: { $sum: 1 } } }
    ]);

    return {
      statusDistribution: statusDist.map(d => ({ name: d._id || 'Unknown', value: d.count })),
      priorityDistribution: priorityDist.map(d => ({ name: d._id || 'Unprioritized', value: d.count })),
    };
  }

  async getTeamWorkload(projectId) {
    const workload = await Task.aggregate([
      { $match: { project: new mongoose.Types.ObjectId(projectId), status: { $ne: 'Completed' } } },
      { $unwind: '$assignees' },
      {
        $group: {
          _id: '$assignees',
          tasksCount: { $sum: 1 },
          estimatedHours: { $sum: { $cond: [{ $ifNull: ['$estimatedHours', false] }, '$estimatedHours', 1] } }
        }
      },
      {
        $lookup: {
          from: 'users',
          localField: '_id',
          foreignField: '_id',
          as: 'user'
        }
      },
      { $unwind: '$user' },
      {
        $project: {
          name: '$user.name',
          tasksCount: 1,
          estimatedHours: 1
        }
      }
    ]);

    return workload;
  }

  async getBurndown(projectId) {
    const tasks = await Task.find({ project: projectId }).sort('createdAt');
    if (tasks.length === 0) return [];
    
    const totalHours = tasks.reduce((acc, t) => acc + (t.estimatedHours || 1), 0);
    let currentRemaining = totalHours;

    const completionsByDate = {};
    tasks.forEach(t => {
      if (t.status === 'Completed' && t.completedAt) {
        const dateStr = new Date(t.completedAt).toISOString().split('T')[0];
        completionsByDate[dateStr] = (completionsByDate[dateStr] || 0) + (t.estimatedHours || 1);
      }
    });

    const burndownData = [];
    const sortedDates = Object.keys(completionsByDate).sort();
    
    burndownData.push({
      date: 'Start',
      remaining: currentRemaining
    });

    sortedDates.forEach(date => {
      currentRemaining -= completionsByDate[date];
      burndownData.push({
        date,
        remaining: currentRemaining
      });
    });

    return burndownData;
  }
}

module.exports = new AnalyticsService();
