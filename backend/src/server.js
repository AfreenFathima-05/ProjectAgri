require('dotenv').config();
const app = require('./app');
const { connectDB } = require('./config/db');

const PORT = process.env.PORT || 5000;

async function startServer() {
  if (!process.env.JWT_SECRET) {
    console.warn('[Auth] Warning: JWT_SECRET is not set in .env. Auth token signing/verification will fail until configured.');
  }

  await connectDB();

  app.listen(PORT, () => {
    console.log(`[Server] AgriSense-AI backend listening on http://localhost:${PORT}`);
  });
}

startServer();
