const Workspace = require('../models/Workspace');
const User = require('../models/User');

exports.getWorkspaces = async (req, res) => {
  try {
    const workspaces = await Workspace.find({
      $or: [
        { owner: req.user._id },
        { 'members.user': req.user._id }
      ]
    }).populate('owner', 'name email avatar').populate('members.user', 'name email avatar status role');
    res.json(workspaces);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.createWorkspace = async (req, res) => {
  try {
    const { name, description, avatar, themeColor } = req.body;
    const workspace = await Workspace.create({
      name,
      description,
      owner: req.user._id,
      members: [{ user: req.user._id, role: 'Owner' }],
      avatar,
      themeColor
    });
    const populated = await Workspace.findById(workspace._id).populate('owner', 'name email avatar').populate('members.user', 'name email avatar');
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateWorkspace = async (req, res) => {
  try {
    const { name, description, avatar, themeColor } = req.body;
    const workspace = await Workspace.findById(req.params.id);
    if (!workspace) return res.status(404).json({ message: 'Workspace not found' });
    
    // Check permission (only Owner or Admin)
    const member = workspace.members.find(m => m.user.toString() === req.user._id.toString());
    if (workspace.owner.toString() !== req.user._id.toString() && (!member || (member.role !== 'Owner' && member.role !== 'Admin'))) {
      return res.status(403).json({ message: 'Only Workspace Owner/Admin can edit details' });
    }

    workspace.name = name || workspace.name;
    workspace.description = description !== undefined ? description : workspace.description;
    workspace.avatar = avatar !== undefined ? avatar : workspace.avatar;
    workspace.themeColor = themeColor || workspace.themeColor;

    await workspace.save();
    
    const updated = await Workspace.findById(workspace._id).populate('owner', 'name email avatar').populate('members.user', 'name email avatar status role');
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteWorkspace = async (req, res) => {
  try {
    const workspace = await Workspace.findById(req.params.id);
    if (!workspace) return res.status(404).json({ message: 'Workspace not found' });
    
    if (workspace.owner.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Only Workspace Owner can delete the workspace' });
    }

    await workspace.deleteOne();
    res.json({ message: 'Workspace deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.inviteMember = async (req, res) => {
  try {
    const { email, role } = req.body;
    const workspace = await Workspace.findById(req.params.id);
    if (!workspace) return res.status(404).json({ message: 'Workspace not found' });

    // Check permission (only Owner or Admin)
    const member = workspace.members.find(m => m.user.toString() === req.user._id.toString());
    if (workspace.owner.toString() !== req.user._id.toString() && (!member || (member.role !== 'Owner' && member.role !== 'Admin'))) {
      return res.status(403).json({ message: 'Only Workspace Owner/Admin can invite members' });
    }

    const userToInvite = await User.findOne({ email });
    if (!userToInvite) {
      return res.status(404).json({ message: 'User not found with this email' });
    }

    // Check if already member
    const alreadyMember = workspace.members.some(m => m.user.toString() === userToInvite._id.toString());
    if (alreadyMember) {
      return res.status(400).json({ message: 'User is already a member of this workspace' });
    }

    workspace.members.push({ user: userToInvite._id, role: role || 'Member' });
    await workspace.save();

    const updated = await Workspace.findById(workspace._id).populate('owner', 'name email avatar').populate('members.user', 'name email avatar status role');
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.updateMemberRole = async (req, res) => {
  try {
    const { userId, role } = req.body;
    const workspace = await Workspace.findById(req.params.id);
    if (!workspace) return res.status(404).json({ message: 'Workspace not found' });

    // Only Owner/Admin can change roles
    const requestMember = workspace.members.find(m => m.user.toString() === req.user._id.toString());
    if (workspace.owner.toString() !== req.user._id.toString() && (!requestMember || (requestMember.role !== 'Owner' && requestMember.role !== 'Admin'))) {
      return res.status(403).json({ message: 'Only Workspace Owner/Admin can manage roles' });
    }

    const memberToUpdate = workspace.members.find(m => m.user.toString() === userId.toString());
    if (!memberToUpdate) {
      return res.status(404).json({ message: 'Member not found in workspace' });
    }

    memberToUpdate.role = role;
    await workspace.save();

    const updated = await Workspace.findById(workspace._id).populate('owner', 'name email avatar').populate('members.user', 'name email avatar status role');
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.removeMember = async (req, res) => {
  try {
    const { userId } = req.params;
    const workspace = await Workspace.findById(req.params.id);
    if (!workspace) return res.status(404).json({ message: 'Workspace not found' });

    // Only Owner/Admin can remove members, or a member can remove themselves
    const requestMember = workspace.members.find(m => m.user.toString() === req.user._id.toString());
    const isSelf = req.user._id.toString() === userId.toString();
    const isOwnerOrAdmin = workspace.owner.toString() === req.user._id.toString() || (requestMember && (requestMember.role === 'Owner' || requestMember.role === 'Admin'));

    if (!isSelf && !isOwnerOrAdmin) {
      return res.status(403).json({ message: 'Not authorized to remove member' });
    }

    workspace.members = workspace.members.filter(m => m.user.toString() !== userId.toString());
    await workspace.save();

    const updated = await Workspace.findById(workspace._id).populate('owner', 'name email avatar').populate('members.user', 'name email avatar status role');
    res.json(updated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
