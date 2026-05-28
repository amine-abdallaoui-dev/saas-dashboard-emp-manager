const mongoose = require('mongoose');
const app = require('../server/app');

let cachedDb = null;

async function connectDB() {
  if (cachedDb) return;
  try {
    cachedDb = await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB connected (serverless)');
  } catch (error) {
    console.error('MongoDB connection error:', error.message);
  }
}

module.exports = async (req, res) => {
  await connectDB();
  return app(req, res);
};
