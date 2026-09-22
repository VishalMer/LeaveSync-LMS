import mongoose, { Schema, Document } from 'mongoose';

export interface IHoliday extends Document {
  name: string;
  date: Date;
  type: 'NATIONAL' | 'COMPANY' | 'OPTIONAL';
}

const HolidaySchema: Schema = new Schema({
  name: { type: String, required: true },
  date: { type: Date, required: true, unique: true },
  type: { 
    type: String, 
    enum: ['NATIONAL', 'COMPANY', 'OPTIONAL'], 
    default: 'COMPANY' 
  },
}, { 
  timestamps: true 
});

export default mongoose.model<IHoliday>('Holiday', HolidaySchema);
