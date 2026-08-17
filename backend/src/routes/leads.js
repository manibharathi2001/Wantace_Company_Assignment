import express from 'express';
import { Config } from '../models/Config.js';
import { Lead } from '../models/Lead.js';
import { buildEstimateFromAnswers } from '../services/estimateService.js';

const router = express.Router();

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isValidPhone(phone) {
  const digits = phone.replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 15;
}

router.post('/', async (req, res) => {
  try {
    const { name, phone, email, answers } = req.body;

    if (!name?.trim()) {
      return res.status(400).json({ error: 'Name is required.' });
    }
    if (!phone?.trim()) {
      return res.status(400).json({ error: 'Phone number is required.' });
    }
    if (!isValidPhone(phone)) {
      return res.status(400).json({ error: 'Please enter a valid phone number (at least 10 digits).' });
    }
    if (!email?.trim()) {
      return res.status(400).json({ error: 'Email is required.' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }
    if (!answers || typeof answers !== 'object') {
      return res.status(400).json({ error: 'Estimator answers are required.' });
    }

    const config = await Config.findOne({ isActive: true }).sort({ version: -1 });
    if (!config) {
      return res.status(503).json({ error: 'Estimator is temporarily unavailable. Please try again later.' });
    }

    const result = buildEstimateFromAnswers(config, answers);
    if (!result.success) {
      return res.status(400).json({ error: 'Validation failed.', details: result.errors });
    }

    const lead = await Lead.create({
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim().toLowerCase(),
      answers,
      estimateLow: result.estimate.estimateLow,
      estimateHigh: result.estimate.estimateHigh,
      finalEstimate: result.estimate.finalEstimate,
      configVersion: config.version,
    });

    res.status(201).json({
      id: lead._id,
      estimateLow: lead.estimateLow,
      estimateHigh: lead.estimateHigh,
      currency: config.currency,
      configVersion: config.version,
    });
  } catch (err) {
    console.error('POST /api/leads error:', err);
    res.status(500).json({ error: 'Failed to submit your request. Please try again.' });
  }
});

export default router;
