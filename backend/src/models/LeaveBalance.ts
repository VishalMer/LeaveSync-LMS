import mongoose, { Schema, Document } from 'mongoose';

export interface ILeaveBalance extends Document {
  userId: mongoose.Types.ObjectId;
  leaveType: 'SICK' | 'CASUAL' | 'EARNED';
  totalAllowance: number;
  used: number;
  available: number;
}

const LeaveBalanceSchema: Schema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  leaveType: {
    type: String,
    enum: ['SICK', 'CASUAL', 'EARNED'],
    required: true
  },
  totalAllowance: { type: Number, required: true, default: 0 },
  used: { type: Number, required: true, default: 0 },
  available: { type: Number, required: true, default: 0 }
}, {
  timestamps: true
});

LeaveBalanceSchema.index({ userId: 1, leaveType: 1 }, { unique: true });

export default mongoose.model<ILeaveBalance>('LeaveBalance', LeaveBalanceSchema);
