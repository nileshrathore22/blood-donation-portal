const express = require('express');
const router = express.Router();
const {
  computeAIInsights,
  matchDonorsForRequest,
  askAIAssistant,
} = require('../services/aiService');

// GET live AI insights & forecasts from MongoDB data
router.get('/insights', async (req, res) => {
  try {
    const insights = await computeAIInsights();
    res.json(insights);
  } catch (err) {
    res.status(500).json({ error: 'Failed to compute AI insights', details: err.message });
  }
});

// POST smart AI donor-request matcher
router.post('/match-donors', async (req, res) => {
  try {
    const { bloodGroup, city, urgency } = req.body;
    if (!bloodGroup) {
      return res.status(400).json({ error: 'bloodGroup is required for AI donor matching' });
    }
    const result = await matchDonorsForRequest({ bloodGroup, city, urgency });
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: 'Failed to run AI donor matcher', details: err.message });
  }
});

// POST AI Assistant chat powered by Gemini + Live MongoDB Snapshot
router.post('/chat', async (req, res) => {
  try {
    const { message, history } = req.body;
    if (!message || !message.trim()) {
      return res.status(400).json({ error: 'Message is required' });
    }
    const result = await askAIAssistant({ message: message.trim(), history });
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: 'AI assistant error', details: err.message });
  }
});

module.exports = router;
