const File = require('../models/File');
const fs = require('fs');
const path = require('path');

exports.getProjectFiles = async (req, res) => {
  try {
    const files = await File.find({ project: req.params.projectId })
      .populate('uploadedBy', 'name email avatar');
    res.json(files);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.uploadFile = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const { originalname, size, mimetype, filename } = req.file;
    const projectId = req.params.projectId;

    // Create file document in MongoDB
    const file = await File.create({
      name: originalname,
      size,
      type: mimetype,
      url: `/uploads/${filename}`,
      uploadedBy: req.user._id,
      project: projectId
    });

    const populated = await File.findById(file._id).populate('uploadedBy', 'name email avatar');
    res.status(201).json(populated);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.deleteFile = async (req, res) => {
  try {
    const file = await File.findById(req.params.fileId);
    if (!file) {
      return res.status(404).json({ message: 'File not found' });
    }

    // Attempt to delete physical file from local disk if it exists
    const filePath = path.join(__dirname, '..', file.url);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    await file.deleteOne();
    res.json({ message: 'File deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
