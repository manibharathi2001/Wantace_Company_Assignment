import dotenv from 'dotenv';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import { Config } from '../models/Config.js';
import { Lead } from '../models/Lead.js';
import { User } from '../models/User.js';
import { SEED_CONFIG, SEED_LEADS } from './seedData.js';
import { buildEstimateFromAnswers } from '../services/estimateService.js';

dotenv.config();

async function seed() {
  const uri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/northline_roofing';
  await mongoose.connect(uri);
  console.log('Connected to MongoDB');

  await Promise.all([Config.deleteMany({}), Lead.deleteMany({}), User.deleteMany({})]);
  console.log('Cleared existing data');

  const config = await Config.create(SEED_CONFIG);
  console.log(`Created config version ${config.version}`);

  const email = process.env.OWNER_EMAIL || 'owner@northline.local';
  const password = process.env.OWNER_PASSWORD || 'Northline2026!';
  const passwordHash = await bcrypt.hash(password, 10);
  await User.create({ email, passwordHash, role: 'owner' });
  console.log(`Created owner user: ${email}`);

  for (const leadData of SEED_LEADS) {
    const result = buildEstimateFromAnswers(config, leadData.answers);
    if (result.success) {
      await Lead.create({
        ...leadData,
        estimateLow: result.estimate.estimateLow,
        estimateHigh: result.estimate.estimateHigh,
        finalEstimate: result.estimate.finalEstimate,
        configVersion: config.version,
      });
      console.log(`Created lead: ${leadData.name}`);
    }
  }

  console.log('Seed complete');
  await mongoose.disconnect();
}

seed().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
