const express = require('express');
const router = express.Router();
const BloodRequest = require('../models/BloodRequest');
const { matchDonorsForRequest } = require('../services/aiService');
const { sendBloodRequestEmails } = require('../services/mailer');

// GET all blood requests
router.get('/', async (req, res) => {
  try {
    const { bloodGroup, city, urgency } = req.query;
    const query = {};
    if (bloodGroup && bloodGroup !== 'All') query.bloodGroup = bloodGroup;
    if (city && city !== 'All') query.city = city;
    if (urgency && urgency !== 'All') query.urgency = urgency;

    const requests = await BloodRequest.find(query).sort({ createdAt: -1 }).lean();
    res.json({ requests });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch blood requests', details: err.message });
  }
});

// POST create a new blood request + run AI match + send SMTP alert
router.post('/', async (req, res) => {
  try {
    const { patientName, bloodGroup, units, hospital, city, urgency, date, contact, email, notes } = req.body;
    if (!patientName || !bloodGroup || !hospital || !city || !contact) {
      return res.status(400).json({ error: 'Missing required fields for blood request.' });
    }

    const requestDoc = await BloodRequest.create({
      patientName,
      bloodGroup,
      units: Number(units) || 1,
      hospital,
      city,
      urgency: urgency || 'High',
      date: date || new Date().toISOString().split('T')[0],
      contact,
      email: email || '',
      notes: notes || '',
    });

    const matchResult = await matchDonorsForRequest({ bloodGroup, city, urgency: requestDoc.urgency });
    const emailStatus = await sendBloodRequestEmails(requestDoc, matchResult.matches);

    res.status(201).json({
      message: 'Blood request submitted successfully',
      request: requestDoc,
      aiMatch: matchResult,
      emailStatus,
    });
  } catch (err) {
    res.status(400).json({ error: 'Failed to submit blood request', details: err.message });
  }
});

// PATCH update request status
router.patch('/:id/status', async (req, res) => {
  try {
    const { status } = req.body;
    const updated = await BloodRequest.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );
    if (!updated) return res.status(404).json({ error: 'Request not found' });
    res.json({ request: updated });
  } catch (err) {
    res.status(400).json({ error: 'Failed to update status', details: err.message });
  }
});

module.exports = router;
