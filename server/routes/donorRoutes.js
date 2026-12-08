const express = require('express');
const router = express.Router();
const Donor = require('../models/Donor');
const { sendDonorRegistrationEmails } = require('../services/mailer');

// GET all donors with optional filters
router.get('/', async (req, res) => {
  try {
    const { bloodGroup, city, available, search } = req.query;
    const query = {};

    if (bloodGroup && bloodGroup !== 'All') query.bloodGroup = bloodGroup;
    if (city && city !== 'All') query.city = city;
    if (available === 'true' || available === 'Available') query.available = true;
    if (available === 'false' || available === 'Not Available') query.available = false;
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      query.$or = [{ name: regex }, { city: regex }, { area: regex }, { bloodGroup: regex }];
    }

    const donors = await Donor.find(query).sort({ createdAt: -1 }).lean();
    const totalCount = await Donor.countDocuments();
    const availableCount = await Donor.countDocuments({ available: true });

    res.json({
      donors,
      stats: {
        total: totalCount,
        available: availableCount,
        filtered: donors.length,
      },
    });
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch donors', details: err.message });
  }
});

// GET single donor by email
router.get('/lookup', async (req, res) => {
  try {
    const { email } = req.query;
    if (!email) return res.status(400).json({ error: 'Email query parameter is required' });
    const donor = await Donor.findOne({ email: email.toLowerCase().trim() }).lean();
    if (!donor) return res.status(404).json({ error: 'Donor not found' });
    res.json({ donor });
  } catch (err) {
    res.status(500).json({ error: 'Failed to lookup donor', details: err.message });
  }
});

// POST register or update donor + send SMTP notification
router.post('/', async (req, res) => {
  try {
    const payload = req.body;
    if (!payload.name || !payload.email || !payload.phone || !payload.bloodGroup || !payload.city) {
      return res.status(400).json({ error: 'Missing required donor fields (name, email, phone, bloodGroup, city).' });
    }

    const normalizedEmail = String(payload.email).toLowerCase().trim();
    const donorData = {
      name: String(payload.name).trim(),
      email: normalizedEmail,
      phone: String(payload.phone).trim(),
      age: Number(payload.age) || 25,
      gender: payload.gender || 'Prefer not to say',
      weight: Number(payload.weight) || 60,
      bloodGroup: payload.bloodGroup,
      city: String(payload.city).trim(),
      area: payload.area ? String(payload.area).trim() : '',
      pincode: payload.pincode ? String(payload.pincode).trim() : '',
      available: payload.available !== undefined ? Boolean(payload.available) : true,
      lastDonated: payload.lastDonated || '',
      donations: Number(payload.donations) || 0,
      emergencyContact: payload.emergencyContact ? String(payload.emergencyContact).trim() : '',
      medicalNotes: payload.medicalNotes ? String(payload.medicalNotes).trim() : '',
      consent: Boolean(payload.consent !== false),
    };

    const existing = await Donor.findOne({ email: normalizedEmail });
    let donor;
    let isUpdate = false;

    if (existing) {
      donor = await Donor.findByIdAndUpdate(existing._id, donorData, { new: true, runValidators: true });
      isUpdate = true;
    } else {
      donor = await Donor.create(donorData);
    }

    const emailStatus = await sendDonorRegistrationEmails(donor);

    res.status(isUpdate ? 200 : 201).json({
      message: isUpdate ? 'Donor Profile Updated Successfully' : 'Registration Completed Successfully!',
      isUpdate,
      donor,
      emailStatus,
    });
  } catch (err) {
    res.status(400).json({ error: 'Failed to register donor', details: err.message });
  }
});

// PUT update donor by ID
router.put('/:id', async (req, res) => {
  try {
    const donor = await Donor.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!donor) return res.status(404).json({ error: 'Donor not found' });
    res.json({ donor });
  } catch (err) {
    res.status(400).json({ error: 'Failed to update donor', details: err.message });
  }
});

module.exports = router;
