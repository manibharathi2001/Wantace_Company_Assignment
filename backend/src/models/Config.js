import mongoose from 'mongoose';

const questionOptionSchema = new mongoose.Schema(
  {
    value: { type: String, required: true },
    label: { type: String, required: true },
    rate_per_sqft: { type: Number },
    tear_off_rate: { type: Number },
    multiplier: { type: Number },
  },
  { _id: false }
);

const questionSchema = new mongoose.Schema(
  {
    key: { type: String, required: true },
    type: { type: String, enum: ['number', 'select'], required: true },
    label: { type: String, required: true },
    unit: { type: String },
    required: { type: Boolean, default: true },
    min: { type: Number },
    max: { type: Number },
    active: { type: Boolean, default: true },
    options: [questionOptionSchema],
  },
  { _id: false }
);

const modifiersSchema = new mongoose.Schema(
  {
    waste_factor: { type: Number, required: true },
    permit_flat_fee: { type: Number, required: true },
    range_spread_pct: { type: Number, required: true },
  },
  { _id: false }
);

const configSchema = new mongoose.Schema(
  {
    version: { type: Number, required: true, unique: true },
    isActive: { type: Boolean, default: false },
    companyName: { type: String, default: 'Northline Roofing & Exteriors' },
    location: { type: String, default: 'Columbus, OH' },
    currency: { type: String, default: 'USD' },
    questions: [questionSchema],
    modifiers: { type: modifiersSchema, required: true },
  },
  { timestamps: true }
);

export const Config = mongoose.model('Config', configSchema);
