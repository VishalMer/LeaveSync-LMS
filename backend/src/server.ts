import express, { Request, Response, NextFunction } from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import connectDB from './config/db';
import authRoutes from './routes/authRoutes';
import leaveRoutes from './routes/leaveRoutes';
import balanceRoutes from './routes/balanceRoutes';

// 1. Load environment variables from our .env file
dotenv.config();

// 2. Connect to the MongoDB database
connectDB();

// 3. Initialize the Express application
const app = express();

// 4. Apply Middlewares
app.use(express.json()); // Allows us to parse JSON data in the request body
app.use(cookieParser()); // Allows us to read the secure JWT cookies
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true
}));

import holidayRoutes from './routes/holidayRoutes';
import employeeRoutes from './routes/employeeRoutes';

app.use('/api/auth', authRoutes);
app.use('/api/leaves', leaveRoutes);
app.use('/api/balances', balanceRoutes);
app.use('/api/holidays', holidayRoutes);
app.use('/api/employees', employeeRoutes);

// 5. Create a basic health-check route to test the server
app.get('/api/health', (req: Request, res: Response) => {
  res.status(200).json({ message: 'LeaveSync API is up and running! 🟢' });
});

// 404 handler for unknown API routes
app.use('/api', (req: Request, res: Response) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
});

// Global error handler
app.use((err: Error, req: Request, res: Response, _next: NextFunction) => {
  console.error('Unhandled error:', err.message);
  res.status(500).json({ message: 'Internal server error' });
});

// 6. Define the port and start listening
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});