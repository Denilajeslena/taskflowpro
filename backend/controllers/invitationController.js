const Invitation = require('../models/Invitation');
const Workspace = require('../models/Workspace');
const Project = require('../models/Project');
const User = require('../models/User');
const emailService = require('../services/emailService');

// @desc    Invite a member to a project
// @route   POST /api/invitations
// @access  Private (Owner/Admin/Project Manager)
exports.inviteMember = async (req, res) => {
  try {
    const { email, workspaceId, projectId, role } = req.body;
    const inviterId = req.user.id;

    const workspace = await Workspace.findById(workspaceId);
    const project = await Project.findById(projectId);
    const inviter = await User.findById(inviterId);

    if (!workspace || !project || !inviter) {
      return res.status(404).json({ message: 'Resource not found' });
    }

    // Check if user is already a member of the project
    const existingUser = await User.findOne({ email });
    if (existingUser && project.members.includes(existingUser._id)) {
      return res.status(400).json({ message: 'User is already a member of this project' });
    }

    // Check for existing pending invitation
    const existingInv = await Invitation.findOne({ email, project: projectId, status: 'Pending' });
    if (existingInv) {
      const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days
      existingInv.expiresAt = expiresAt;
      existingInv.role = role;
      await existingInv.save();

      const inviteLink = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/invite/${existingInv.invitationToken}`;

      await emailService.sendInvitationEmail(
        email,
        inviter.name,
        workspace.name,
        project.name,
        role,
        inviteLink,
        expiresAt
      );

      return res.status(200).json({ message: 'Invitation updated and resent successfully', invitation: existingInv });
    }

    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

    const invitation = await Invitation.create({
      email,
      workspace: workspaceId,
      project: projectId,
      invitedBy: inviterId,
      role,
      expiresAt
    });

    const inviteLink = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/invite/${invitation.invitationToken}`;

    await emailService.sendInvitationEmail(
      email,
      inviter.name,
      workspace.name,
      project.name,
      role,
      inviteLink,
      expiresAt
    );

    res.status(201).json({ message: 'Invitation sent successfully', invitation });
  } catch (error) {
    console.error(error);
    console.error(error.stack);
    res.status(500).json({ 
      message: error.message,
      stack: process.env.NODE_ENV === "development" ? error.stack : undefined
    });
  }
};

// @desc    Get invitation details
// @route   GET /api/invitations/:token
// @access  Public
exports.getInvitation = async (req, res) => {
  try {
    const invitation = await Invitation.findOne({ invitationToken: req.params.token })
      .populate('workspace', 'name avatar')
      .populate('project', 'name')
      .populate('invitedBy', 'name avatar');

    if (!invitation) {
      return res.status(404).json({ message: 'Invitation not found or invalid token' });
    }

    if (invitation.isExpired()) {
      invitation.status = 'Expired';
      await invitation.save();
      return res.status(400).json({ message: 'Invitation has expired', status: 'Expired' });
    }

    if (invitation.status === 'Revoked') {
      return res.status(400).json({ message: 'Invitation has been revoked', status: 'Revoked' });
    }

    if (invitation.status === 'Accepted') {
      return res.status(400).json({ message: 'Invitation has already been accepted', status: 'Accepted' });
    }

    res.json(invitation);
  } catch (error) {
    console.error('Error fetching invitation:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Accept invitation
// @route   POST /api/invitations/:token/accept
// @access  Private (Invited user must be logged in, or pass token on registration)
exports.acceptInvitation = async (req, res) => {
  try {
    const userId = req.user.id;
    const invitation = await Invitation.findOne({ invitationToken: req.params.token });

    if (!invitation || invitation.isExpired() || invitation.status !== 'Pending') {
      return res.status(400).json({ message: 'Invalid or expired invitation' });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const workspace = await Workspace.findById(invitation.workspace);
    const project = await Project.findById(invitation.project);

    // Add to workspace if not already a member
    const isWorkspaceMember = workspace.members.some(m => m.user.toString() === userId);
    if (!isWorkspaceMember) {
      workspace.members.push({ user: userId, role: invitation.role });
      await workspace.save();
    }

    // Add to project if not already a member
    const isProjectMember = project.members.includes(userId);
    if (!isProjectMember) {
      project.members.push(userId);
      await project.save();
    }

    // Update invitation status
    invitation.status = 'Accepted';
    await invitation.save();

    // Emit Socket.IO event
    const io = req.app.get('io');
    if (io) {
      io.to(`project_${project._id}`).emit('member_joined', {
        projectId: project._id,
        user: { _id: user._id, name: user.name, avatar: user.avatar, email: user.email },
        role: invitation.role
      });
      io.to(`project_${project._id}`).emit('invitation_accepted', {
        invitationId: invitation._id,
        email: invitation.email
      });
    }

    // Create Notification
    const Notification = require('../models/Notification');
    const notification = await Notification.create({
      user: invitation.invitedBy,
      title: 'Invitation Accepted',
      message: `${user.name} has accepted your invitation to join ${project.name}`,
      type: 'Mention',
      link: `/projects/${project._id}`
    });
    
    // Create Activity
    const Activity = require('../models/Activity');
    await Activity.create({
      project: project._id,
      user: userId,
      action: 'joined',
      target: 'project',
      targetModel: 'Project',
      targetId: project._id
    });
    
    if (io) {
      io.to(`user_${invitation.invitedBy}`).emit('notification_created', notification);
      io.to(`project_${project._id}`).emit('activity_changed');
    }

    res.json({ message: 'Invitation accepted successfully', projectId: project._id, workspaceId: workspace._id });
  } catch (error) {
    console.error('Error accepting invitation:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Get project pending invitations
// @route   GET /api/invitations/project/:projectId
// @access  Private
exports.getProjectInvitations = async (req, res) => {
  try {
    const invitations = await Invitation.find({ project: req.params.projectId, status: 'Pending' })
      .populate('invitedBy', 'name');
    res.json(invitations);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Resend invitation
// @route   POST /api/invitations/:id/resend
// @access  Private
exports.resendInvitation = async (req, res) => {
  try {
    const invitation = await Invitation.findById(req.params.id)
      .populate('workspace', 'name')
      .populate('project', 'name')
      .populate('invitedBy', 'name');
      
    if (!invitation) return res.status(404).json({ message: 'Invitation not found' });
    
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
    invitation.expiresAt = expiresAt;
    invitation.status = 'Pending';
    await invitation.save();

    const inviteLink = `${process.env.FRONTEND_URL || 'http://localhost:5173'}/invite/${invitation.invitationToken}`;

    await emailService.sendInvitationEmail(
      invitation.email,
      invitation.invitedBy.name,
      invitation.workspace.name,
      invitation.project.name,
      invitation.role,
      inviteLink,
      expiresAt
    );

    res.json({ message: 'Invitation resent successfully', invitation });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// @desc    Cancel invitation
// @route   POST /api/invitations/:id/cancel
// @access  Private
exports.cancelInvitation = async (req, res) => {
  try {
    const invitation = await Invitation.findById(req.params.id);
    if (!invitation) return res.status(404).json({ message: 'Invitation not found' });
    
    invitation.status = 'Revoked';
    await invitation.save();
    
    res.json({ message: 'Invitation cancelled successfully', id: invitation._id });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};
