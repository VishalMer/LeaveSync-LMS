import mongoose, { Schema, Document } from 'mongoose';

export interface ILeaveRequest extends Document {
  userId: mongoose.Types.ObjectId;
  managerId?: mongoose.Types.ObjectId;
  leaveType: 'SICK' | 'CASUAL' | 'EARNED';
  startDate: Date;
  endDate: Date;
  reason: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  appliedAt: Date;
}

const LeaveRequestSchema: Schema = new Schema({
  userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  managerId: { type: Schema.Types.ObjectId, ref: 'User' },
  leaveType: {
    type: String,
    enum: ['SICK', 'CASUAL', 'EARNED'],
    required: true
  },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  reason: { type: String, required: true },
  status: {
    type: String,
    enum: ['PENDING', 'APPROVED', 'REJECTED'],
    default: 'PENDING'
  },
  appliedAt: { type: Date, default: Date.now }
}, {
  timestamps: true
});

export default mongoose.model<ILeaveRequest>('LeaveRequest', LeaveRequestSchema);
