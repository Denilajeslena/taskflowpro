const mongoose = require('mongoose');
const User = require('./models/User');
const Workspace = require('./models/Workspace');
const Project = require('./models/Project');
const Task = require('./models/Task');
const Activity = require('./models/Activity');

async function seedDatabase() {
  try {
    const userCount = await User.countDocuments();
    if (userCount > 0) {
      console.log('Database already seeded. Skipping seed process.');
      return;
    }

    console.log('Database is empty. Seeding dummy data...');

    // Users
    const sarah = await User.create({ name: 'Sarah Jenkins', email: 'sarah@example.com', avatar: 'https://i.pravatar.cc/150?u=1', role: 'Project Manager', status: 'online' });
    const mike = await User.create({ name: 'Mike Kowalski', email: 'mike@example.com', avatar: 'https://i.pravatar.cc/150?u=2', role: 'Lead Developer', status: 'offline' });
    const anna = await User.create({ name: 'Anna Lee', email: 'anna@example.com', avatar: 'https://i.pravatar.cc/150?u=3', role: 'UI/UX Designer', status: 'online' });
    const david = await User.create({ name: 'David Chen', email: 'david@example.com', avatar: 'https://i.pravatar.cc/150?u=4', role: 'QA Engineer', status: 'busy' });

    // Workspace
    const workspace = await Workspace.create({
      name: 'TaskFlow HQ',
      owner: sarah._id,
      members: [
        { user: sarah._id, role: 'Owner' },
        { user: mike._id, role: 'Admin' },
        { user: anna._id, role: 'Project Manager' },
        { user: david._id, role: 'Member' }
      ]
    });

    // Project
    const project = await Project.create({
      name: 'Mobile App Redesign',
      description: 'Complete overhaul of the mobile application focusing on modern aesthetics.',
      workspace: workspace._id,
      owner: sarah._id,
      members: [sarah._id, mike._id, anna._id, david._id],
      progress: 64,
      priority: 'High',
      milestones: [
        { title: 'Phase 1: Design System', dueDate: new Date('2026-10-15'), progress: 100, status: 'Completed', assignee: anna._id },
        { title: 'Phase 2: Core Features', dueDate: new Date('2026-10-28'), progress: 42, status: 'In Progress', assignee: mike._id },
        { title: 'Phase 3: Beta Launch', dueDate: new Date('2026-11-15'), progress: 0, status: 'Pending', assignee: sarah._id }
      ]
    });

    // Tasks
    await Task.create({ title: 'Auth API Integration', project: project._id, assignee: mike._id, status: 'Completed' });
    await Task.create({ title: 'Dashboard Wireframes', project: project._id, assignee: anna._id, status: 'In Review' });
    await Task.create({ title: 'Push Notifications', project: project._id, assignee: david._id, status: 'In Progress' });

    // Activities
    await Activity.create({ project: project._id, user: mike._id, action: 'completed task', target: 'Auth API Integration' });
    await Activity.create({ project: project._id, user: anna._id, action: 'commented on', target: 'Dashboard Wireframes' });
    await Activity.create({ project: project._id, user: sarah._id, action: 'uploaded file', target: 'Q3_Requirements.pdf' });

    console.log('Seeding completed successfully!');
  } catch (error) {
    console.error('Error seeding database:', error);
  }
}

module.exports = seedDatabase;
