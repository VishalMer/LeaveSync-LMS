import express, { Request, Response } from 'express';
import dotenv from 'dotenv';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import connectDB from './config/db';
import authRoutes from './routes/authRoutes';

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
  origin: 'http://localhost:5173', // We will use this port for our Vite React frontend later
  credentials: true // Crucial: This allows cookies to be sent back and forth
}));

app.use('/api/auth', authRoutes);

// 5. Create a basic health-check route to test the server
app.get('/api/health', (req: Request, res: Response) => {
  res.status(200).json({ message: 'LeaveSync API is up and running! 🟢' });
});

// 6. Define the port and start listening
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});