import express from 'express';
import { Config } from '../models/Config.js';
import { toPublicConfig } from '../services/configService.js';

const router = express.Router();

router.get('/', async (_req, res) => {
  try {
    const config = await Config.findOne({ isActive: true }).sort({ version: -1 });
    if (!config) {
      return res.status(503).json({ error: 'Estimator is temporarily unavailable. Please try again later.' });
    }
    res.json(toPublicConfig(config));
  } catch (err) {
    console.error('GET /api/config error:', err);
    res.status(500).json({ error: 'Failed to load configuration.' });
  }
});

export default router;
