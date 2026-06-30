const mongoose = require('mongoose');
const dotenv = require('dotenv');
dotenv.config();

const mongoURI = process.env.MONGO_URI.trim();

mongoose.connect(mongoURI)
  .then(async () => {
    console.log('Connected to DB, dropping...');
    await mongoose.connection.db.dropDatabase();
    console.log('Database dropped! Restart the server to re-seed.');
    process.exit(0);
  })
  .catch(err => {
    console.error(err);
    process.exit(1);
  });
