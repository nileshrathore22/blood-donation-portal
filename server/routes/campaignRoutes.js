const express = require('express');
const router = express.Router();
const Campaign = require('../models/Campaign');
const CampaignRegistration = require('../models/CampaignRegistration');
const { sendCampaignRegistrationEmail } = require('../services/mailer');

// GET all campaigns
router.get('/', async (req, res) => {
  try {
    const { city } = req.query;
    const query = city && city !== 'All' ? { city } : {};
    const campaigns = await Campaign.find(query).sort({ date: 1 }).lean();
    res.json({ campaigns });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch campaigns', details: err.message });
  }
});

// GET all registrations / history
router.get('/registrations', async (req, res) => {
  try {
    const registrations = await CampaignRegistration.find().sort({ createdAt: -1 }).lean();
    res.json({ registrations });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch campaign registrations', details: err.message });
  }
});

// POST register for a campaign
router.post('/:id/register', async (req, res) => {
  try {
    const camp = await Campaign.findById(req.params.id);
    if (!camp) return res.status(404).json({ error: 'Campaign not found' });

    const { name, email, phone, bloodGroup, date } = req.body;
    if (!name || !phone || !bloodGroup || !date) {
      return res.status(400).json({ error: 'Name, phone, blood group, and preferred date are required.' });
    }

    const reg = await CampaignRegistration.create({
      campId: camp._id,
      campName: camp.name,
      city: camp.city,
      name,
      email: email || '',
      phone,
      bloodGroup,
      date,
      status: 'Confirmed',
    });

    camp.registered = Math.min(camp.slots, (camp.registered || 0) + 1);
    await camp.save();

    const emailStatus = await sendCampaignRegistrationEmail(reg);

    res.status(201).json({
      message: 'Appointment confirmed successfully',
      registration: reg,
      campaign: camp,
      emailStatus,
    });
  } catch (err) {
    res.status(400).json({ error: 'Failed to register for campaign', details: err.message });
  }
});

// PATCH mark registration attended
router.patch('/registrations/:regId/attend', async (req, res) => {
  try {
    const reg = await CampaignRegistration.findByIdAndUpdate(
      req.params.regId,
      { status: 'Attended', units: 1 },
      { new: true }
    );
    if (!reg) return res.status(404).json({ error: 'Registration not found' });
    res.json({ registration: reg });
  } catch (err) {
    res.status(400).json({ error: 'Failed to update registration', details: err.message });
  }
});

module.exports = router;
