import mongoose, { Schema, Document } from 'mongoose';
import bcrypt from 'bcryptjs';

// 1. Define the TypeScript Interface for strict typing
export interface IUser extends Document {
  name: string;
  email: string;
  passwordHash: string;
  role: 'EMPLOYEE' | 'MANAGER' | 'HR';
  managerId?: mongoose.Types.ObjectId;
  isActive: boolean;
  comparePassword(attempt: string): Promise<boolean>;
}

// 2. Define the Mongoose Schema
const UserSchema: Schema = new Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true },
  role: { 
    type: String, 
    enum: ['EMPLOYEE', 'MANAGER', 'HR'], 
    default: 'EMPLOYEE' 
  },
  managerId: { type: Schema.Types.ObjectId, ref: 'User' }, // Links to another user
  isActive: { type: Boolean, default: true }
}, { 
  timestamps: true // Automatically adds createdAt and updatedAt dates
});

// 3. Pre-save hook to hash the password securely
UserSchema.pre<IUser>('save', async function () {
  // If the password hasn't been modified, skip hashing
  if (!this.isModified('passwordHash')) return;
  
  // Generate a salt and hash the password
  const salt = await bcrypt.genSalt(10);
  this.passwordHash = await bcrypt.hash(this.passwordHash, salt);
});

// 4. Helper method to check passwords during login
UserSchema.methods.comparePassword = async function (attempt: string): Promise<boolean> {
  return await bcrypt.compare(attempt, this.passwordHash);
};

export default mongoose.model<IUser>('User', UserSchema);