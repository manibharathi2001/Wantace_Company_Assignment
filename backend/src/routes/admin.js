import express from 'express';
import { Config } from '../models/Config.js';
import { Lead } from '../models/Lead.js';
import { requireAuth } from '../middleware/auth.js';
import { toAdminConfig } from '../services/configService.js';

const router = express.Router();

router.use(requireAuth);

router.get('/config', async (_req, res) => {
  try {
    const config = await Config.findOne({ isActive: true }).sort({ version: -1 });
    if (!config) {
      return res.status(404).json({ error: 'No active configuration found.' });
    }
    res.json(toAdminConfig(config));
  } catch (err) {
    console.error('GET /api/admin/config error:', err);
    res.status(500).json({ error: 'Failed to load configuration.' });
  }
});

router.put('/config', async (req, res) => {
  try {
    const current = await Config.findOne({ isActive: true }).sort({ version: -1 });
    if (!current) {
      return res.status(404).json({ error: 'No active configuration found.' });
    }

    const { questions, modifiers, companyName, location } = req.body;

    if (!Array.isArray(questions) || !modifiers) {
      return res.status(400).json({ error: 'Questions and modifiers are required.' });
    }

    if (
      typeof modifiers.waste_factor !== 'number' ||
      typeof modifiers.permit_flat_fee !== 'number' ||
      typeof modifiers.range_spread_pct !== 'number'
    ) {
      return res.status(400).json({ error: 'Invalid modifiers format.' });
    }

    current.isActive = false;
    await current.save();

    const newConfig = await Config.create({
      version: current.version + 1,
      isActive: true,
      companyName: companyName ?? current.companyName,
      location: location ?? current.location,
      currency: current.currency,
      questions,
      modifiers,
    });

    res.json(toAdminConfig(newConfig));
  } catch (err) {
    console.error('PUT /api/admin/config error:', err);
    res.status(500).json({ error: 'Failed to update configuration.' });
  }
});

router.get('/leads', async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit, 10) || 50, 200);
    const leads = await Lead.find()
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean();

    const formatted = leads.map((lead) => ({
      id: lead._id,
      name: lead.name,
      phone: lead.phone,
      email: lead.email,
      answers: lead.answers,
      estimateLow: lead.estimateLow,
      estimateHigh: lead.estimateHigh,
      finalEstimate: lead.finalEstimate,
      configVersion: lead.configVersion,
      createdAt: lead.createdAt,
    }));

    res.json(formatted);
  } catch (err) {
    console.error('GET /api/admin/leads error:', err);
    res.status(500).json({ error: 'Failed to load leads.' });
  }
});

export default router;
