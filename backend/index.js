// Initiating backend server
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const http = require('http');
const socketHandler = require('./socket');

dotenv.config();

const app = express();
const server = http.createServer(app);

// Initialize Socket.io
const io = socketHandler.init(server);
app.set('io', io);

// Middleware
const helmet = require('helmet');
const path = require('path');
app.use(helmet({ crossOriginResourcePolicy: false })); // allow static file downloads in browser
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/workspaces', require('./routes/workspaces'));
app.use('/api/projects', require('./routes/projects'));
app.use('/api/tasks', require('./routes/tasks'));
app.use('/api/activities', require('./routes/activities'));
app.use('/api/analytics', require('./routes/analytics'));
app.use('/api/notifications', require('./routes/notifications'));
app.use('/api/projects/:projectId/milestones', require('./routes/milestoneRoutes'));
app.use('/api/projects/:projectId/sprints', require('./routes/sprintRoutes'));
app.use('/api/invitations', require('./routes/invitations'));
app.use('/api', require('./routes/files'));

// Basic route
app.get('/', (req, res) => {
  res.send('TaskFlow Pro API is running');
});

const seedDatabase = require('./seed');

// Database connection configuration
let mongoURI = process.env.MONGO_URI;

console.log('--- Startup Diagnostics ---');
console.log(`Loaded MONGO_URI: ${mongoURI ? 'Yes (hidden for security)' : 'No'}`);

if (!mongoURI) {
  console.error('FATAL ERROR: MONGO_URI environment variable is not defined.');
  process.exit(1);
}

// Clean the URI just in case of hidden characters like \r
mongoURI = mongoURI.trim();

console.log(`URI starts with 'mongodb+srv://': ${mongoURI.startsWith('mongodb+srv://')}`);
console.log(`URI starts with 'mongodb://localhost': ${mongoURI.startsWith('mongodb://localhost')}`);
console.log(`URI length: ${mongoURI.length}`);

console.log('Attempting to connect to MongoDB Atlas...');

// Connect to MongoDB
mongoose.connect(mongoURI)
  .then(async () => {
    console.log('✅ Successfully connected to MongoDB Atlas');
    await seedDatabase();
    const PORT = process.env.PORT || 5000;
    server.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
  })
  .catch((err) => {
    console.error('❌ MongoDB connection failed');
    console.error(`Failure reason: ${err.message}`);
    process.exit(1);
  });
