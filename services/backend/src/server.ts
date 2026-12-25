import express from 'express';
import http from 'http';
import cors from 'cors';
import dotenv from 'dotenv';
import { connectDB, isInMemoryDB } from './config/db';
import { initSocket } from './socket';
import { seedDatabase } from './seed/seedData';
import { User } from './models/User';

import authRoutes from './routes/auth.routes';
import chargerRoutes from './routes/charger.routes';
import bookingRoutes from './routes/booking.routes';
import paymentRoutes from './routes/payment.routes';
import hostRoutes from './routes/host.routes';
import adminRoutes from './routes/admin.routes';
import reviewRoutes from './routes/review.routes';
import notificationRoutes from './routes/notification.routes';

dotenv.config();

const app = express();
const server = http.createServer(app);

// Initialize real-time Socket.IO
initSocket(server);

// Middleware
app.use(cors({ origin: '*' }));
app.use(express.json());

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/chargers', chargerRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/host', hostRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/notifications', notificationRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'VoltShare Backend API',
    version: '1.0.0',
    mode: isInMemoryDB ? 'IN_MEMORY_DEV' : 'MONGODB_ATLAS',
    timestamp: new Date().toISOString(),
  });
});

const PORT = process.env.PORT || 5000;

export const startServer = async () => {
  await connectDB();

  // Auto-seed in development if database is empty
  const userCount = await User.countDocuments();
  if (userCount === 0) {
    console.log('Database is empty. Populating with VoltShare seed data...');
    await seedDatabase();
  }

  return server.listen(PORT, () => {
    console.log(`🚀 VoltShare Server running on http://localhost:${PORT}`);
  });
};

if (process.env.NODE_ENV !== 'test') {
  startServer();
}

export { app, server };
