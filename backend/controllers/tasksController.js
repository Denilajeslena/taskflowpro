const Task = require('../models/Task');
const Activity = require('../models/Activity');

// Helper to check for circular dependencies
const hasCircularDependency = async (taskId, targetDependencyId) => {
  if (taskId.toString() === targetDependencyId.toString()) return true;

  const checkDependencies = async (currentId, visited) => {
    if (visited.has(currentId.toString())) return false; // already visited
    visited.add(currentId.toString());

    if (currentId.toString() === taskId.toString()) return true; // Found a loop back to original task

    const task = await Task.findById(currentId);
    if (task && task.dependencies && task.dependencies.length > 0) {
      for (let dep of task.dependencies) {
        if (await checkDependencies(dep.task, visited)) {
          return true;
        }
      }
    }
    return false;
  };

  return await checkDependencies(targetDependencyId, new Set());
};

// GET all tasks for a project, with filtering, searching and sorting
exports.getTasksByProject = async (req, res) => {
  try {
    const { projectId } = req.params;
    const { search, status, priority, assignee, labels, tags, isArchived, parentTask, sortBy } = req.query;

    let query = { project: projectId }; 
    if (parentTask) {
        query.parentTask = parentTask;
    } else {
        query.parentTask = { $exists: false }; // Main tasks only by default
    }

    if (isArchived === 'true') {
        query.isArchived = true;
    } else if (isArchived !== 'all') {
        query.isArchived = false;
    }

    if (search) {
        query.$or = [
            { title: { $regex: search, $options: 'i' } },
            { description: { $regex: search, $options: 'i' } }
        ];
    }
    if (status) query.status = status;
    if (priority) query.priority = priority;
    if (assignee) query.assignees = assignee;
    if (labels) query.labels = { $in: labels.split(',') };
    if (tags) query.tags = { $in: tags.split(',') };

    let sortOption = { position: 1, createdAt: -1 }; // Default sort for Kanban boards
    if (sortBy === 'dueDate') sortOption = { dueDate: 1 };
    else if (sortBy === 'priority') sortOption = { priority: -1 };
    else if (sortBy === 'recent') sortOption = { updatedAt: -1 };
    else if (sortBy === 'alphabetical') sortOption = { title: 1 };

    const tasks = await Task.find(query)
      .populate('assignees reporter comments.user')
      .sort(sortOption);

    res.json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.createTask = async (req, res) => {
  try {
    if (req.body.dependencies && req.body.dependencies.length > 0) {
      // Create is a new task, it can't be part of a cycle yet unless it targets itself.
      for (const dep of req.body.dependencies) {
         if (!dep.task) {
             return res.status(400).json({ message: 'Invalid dependency format' });
         }
      }
    }
    const task = new Task(req.body);
    const highestPosTask = await Task.findOne({ project: task.project, status: task.status }).sort('-position');
    task.position = highestPosTask ? highestPosTask.position + 1 : 0;

    const userId = req.user ? req.user._id : req.body.userId;
    if (!task.reporter) task.reporter = userId;

    const savedTask = await task.save();
    
    // Log Activity
    await Activity.create({
      project: savedTask.project,
      user: userId,
      action: 'created task',
      target: savedTask.title,
      targetModel: 'Task',
      targetId: savedTask._id
    });

    const populatedTask = await savedTask.populate('assignees reporter');
    
    // Create notifications for assignees
    const Notification = require('../models/Notification');
    if (populatedTask.assignees && populatedTask.assignees.length > 0) {
      for (const assignee of populatedTask.assignees) {
        if (assignee._id.toString() !== (req.body.userId || savedTask.reporter).toString()) {
          await Notification.create({
            user: assignee._id,
            title: 'Task Assigned',
            message: `You were assigned to: ${savedTask.title}`,
            type: 'assigned',
            link: `/projects/${savedTask.project}`,
            project: savedTask.project
          });
        }
      }
    }

    // Emit socket events
    const io = req.app.get('io');
    if (io) {
      io.to(`project_${task.project}`).emit('task_changed', { taskId: savedTask._id });
      io.to(`project_${task.project}`).emit('activity_changed');
      io.emit('notification_created', { message: 'New Task Activity' });
    }

    res.status(201).json(populatedTask);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.updateTask = async (req, res) => {
  try {
    const oldTask = await Task.findById(req.params.id);
    if (!oldTask) return res.status(404).json({ message: 'Task not found' });

    if (req.body.dependencies && req.body.dependencies.length > 0) {
      for (const dep of req.body.dependencies) {
        if (await hasCircularDependency(req.params.id, dep.task)) {
          return res.status(400).json({ message: 'Circular dependency detected' });
        }
      }
    }

    const updatedTask = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true })
      .populate('assignees reporter comments.user');
    
    const io = req.app.get('io');
    const userId = req.user ? req.user._id : (req.body.userId || oldTask.reporter);

    // Log specific changes
    if (oldTask.status !== updatedTask.status) {
      await Activity.create({ project: updatedTask.project, user: userId, action: `changed status to ${updatedTask.status}`, target: updatedTask.title, targetModel: 'Task', targetId: updatedTask._id });
    }
    if (oldTask.priority !== updatedTask.priority) {
      await Activity.create({ project: updatedTask.project, user: userId, action: `changed priority to ${updatedTask.priority}`, target: updatedTask.title, targetModel: 'Task', targetId: updatedTask._id });
    }
    if (req.body.comments && req.body.comments.length > oldTask.comments.length) {
      await Activity.create({ project: updatedTask.project, user: userId, action: 'added a comment to', target: updatedTask.title, targetModel: 'Task', targetId: updatedTask._id });
    }
    if (req.body.attachments && req.body.attachments.length > oldTask.attachments.length) {
       await Activity.create({ project: updatedTask.project, user: userId, action: 'uploaded a file to', target: updatedTask.title, targetModel: 'Task', targetId: updatedTask._id });
    }

    if (io) {
      io.to(`project_${updatedTask.project}`).emit('task_changed', { taskId: updatedTask._id });
      io.to(`project_${updatedTask.project}`).emit('activity_changed');
    }

    res.json(updatedTask);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

exports.duplicateTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });

    const newTaskData = task.toObject();
    delete newTaskData._id;
    delete newTaskData.createdAt;
    delete newTaskData.updatedAt;
    newTaskData.title = `${newTaskData.title} (Copy)`;
    newTaskData.comments = [];
    newTaskData.attachments = [];

    const newTask = new Task(newTaskData);
    const highestPosTask = await Task.findOne({ project: newTask.project, status: newTask.status }).sort('-position');
    newTask.position = highestPosTask ? highestPosTask.position + 1 : 0;
    
    const savedTask = await newTask.save();
    const populatedTask = await savedTask.populate('assignees reporter');

    const userId = req.user ? req.user._id : (req.body.userId || savedTask.reporter);
    await Activity.create({ project: savedTask.project, user: userId, action: 'duplicated task', target: savedTask.title, targetModel: 'Task', targetId: savedTask._id });

    const io = req.app.get('io');
    if (io) {
      io.to(`project_${savedTask.project}`).emit('task_changed', { taskId: savedTask._id });
      io.to(`project_${savedTask.project}`).emit('activity_changed');
    }

    res.status(201).json(populatedTask);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.archiveTask = async (req, res) => {
  try {
    const task = await Task.findByIdAndUpdate(req.params.id, { isArchived: true }, { new: true });
    if (!task) return res.status(404).json({ message: 'Task not found' });

    const userId = req.user ? req.user._id : (req.body.userId || task.reporter);
    await Activity.create({ project: task.project, user: userId, action: 'archived task', target: task.title, targetModel: 'Task', targetId: task._id });

    const io = req.app.get('io');
    if (io) {
      io.to(`project_${task.project}`).emit('task_changed', { taskId: task._id });
      io.to(`project_${task.project}`).emit('activity_changed');
    }

    res.json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.restoreTask = async (req, res) => {
  try {
    const task = await Task.findByIdAndUpdate(req.params.id, { isArchived: false }, { new: true });
    if (!task) return res.status(404).json({ message: 'Task not found' });

    const userId = req.user ? req.user._id : (req.body.userId || task.reporter);
    await Activity.create({ project: task.project, user: userId, action: 'restored task', target: task.title, targetModel: 'Task', targetId: task._id });

    const io = req.app.get('io');
    if (io) {
      io.to(`project_${task.project}`).emit('task_changed', { taskId: task._id });
      io.to(`project_${task.project}`).emit('activity_changed');
    }

    res.json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteTask = async (req, res) => {
  try {
    const task = await Task.findByIdAndDelete(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });
    
    await Task.deleteMany({ parentTask: req.params.id });
    
    const io = req.app.get('io');
    if (io) {
      io.to(`project_${task.project}`).emit('task_changed', { taskId: req.params.id });
    }

    res.json({ message: 'Task deleted' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.bulkUpdateTasks = async (req, res) => {
  try {
    const { updates } = req.body; 
    
    if (!Array.isArray(updates)) return res.status(400).json({ message: 'Updates must be an array' });

    const bulkOps = updates.map(update => ({
      updateOne: {
        filter: { _id: update._id },
        update: { $set: { position: update.position, status: update.status } }
      }
    }));

    await Task.bulkWrite(bulkOps);

    // If we have updates, emit to the project room (assume all belong to same project for now or just emit generically if needed)
    // To be precise we could find the project from one task, but usually these are within one project board
    if (updates.length > 0) {
      const sampleTask = await Task.findById(updates[0]._id);
      if (sampleTask) {
        const io = req.app.get('io');
        if (io) {
          io.to(`project_${sampleTask.project}`).emit('task_changed');
        }
      }
    }

    res.json({ message: 'Tasks updated successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
