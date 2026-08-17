import mongoose from 'mongoose';

const leadSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    answers: { type: Map, of: mongoose.Schema.Types.Mixed, required: true },
    estimateLow: { type: Number, required: true },
    estimateHigh: { type: Number, required: true },
    finalEstimate: { type: Number, required: true },
    configVersion: { type: Number, required: true },
  },
  { timestamps: true }
);

export const Lead = mongoose.model('Lead', leadSchema);
