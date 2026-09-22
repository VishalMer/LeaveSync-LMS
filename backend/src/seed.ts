import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './models/User';
import LeaveBalance from './models/LeaveBalance';

// Load env vars
dotenv.config();

const DEMO_PASSWORD = 'LeaveSync@123';

const demoUsers = [
  {
    name: 'Krunal Patel',
    email: 'krunal.patel@leavesync.in',
    role: 'EMPLOYEE',
  },
  {
    name: 'Bhavya Shah',
    email: 'bhavya.shah@leavesync.in',
    role: 'MANAGER',
  },
  {
    name: 'Jignesh Mehta',
    email: 'jignesh.mehta@leavesync.in',
    role: 'HR',
  },
];

const seedDatabase = async () => {
  try {
    const mongoUri = process.env.MONGO_URI;
    if (!mongoUri) {
      console.error('MONGO_URI is undefined!');
      process.exit(1);
    }
    
    await mongoose.connect(mongoUri);
    console.log('MongoDB Connected.');

    // Clear existing demo users if they exist
    for (const dUser of demoUsers) {
      const existingUser = await User.findOne({ email: dUser.email });
      if (existingUser) {
        await LeaveBalance.deleteMany({ userId: existingUser._id });
        await User.deleteOne({ _id: existingUser._id });
      }
    }

    // Add them again
    for (const dUser of demoUsers) {
      // Create user (password hash is handled by pre-save hook)
      const user = new User({
        name: dUser.name,
        email: dUser.email,
        passwordHash: DEMO_PASSWORD,
        role: dUser.role,
        isActive: true
      });
      await user.save();

      // Give them default balances
      const defaultBalances = [
        { userId: user._id, leaveType: 'CASUAL', totalAllowance: 12, used: 0, available: 12 },
        { userId: user._id, leaveType: 'SICK', totalAllowance: 6, used: 0, available: 6 },
        { userId: user._id, leaveType: 'EARNED', totalAllowance: 15, used: 0, available: 15 },
      ];
      await LeaveBalance.insertMany(defaultBalances);
      
      console.log(`Created user: ${user.email}`);
    }

    // Assign Bhavya as manager for Krunal
    const krunal = await User.findOne({ email: 'krunal.patel@leavesync.in' });
    const bhavya = await User.findOne({ email: 'bhavya.shah@leavesync.in' });
    if (krunal && bhavya) {
      krunal.managerId = bhavya._id;
      await krunal.save();
      console.log('Assigned Bhavya as manager to Krunal');
    }

    console.log('Database Seeding Completed Successfully');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();
