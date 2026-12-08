const express = require('express');
const router = express.Router();
const ContactInquiry = require('../models/ContactInquiry');
const { sendContactEmails } = require('../services/mailer');

// GET recent inquiries
router.get('/', async (req, res) => {
  try {
    const inquiries = await ContactInquiry.find().sort({ createdAt: -1 }).limit(20).lean();
    res.json({ inquiries });
  } catch (err) {
    res.status(500).json({ error: 'Failed to load inquiries', details: err.message });
  }
});

// POST submit contact form -> automatic MongoDB entry + SMTP delivery
router.post('/', async (req, res) => {
  try {
    const { name, email, phone, city, category, subject, message } = req.body;
    if (!name || !email || !subject || !message) {
      return res.status(400).json({ error: 'Name, email, subject, and message are required.' });
    }

    const inquiry = await ContactInquiry.create({
      name,
      email,
      phone: phone || '',
      city: city || '',
      category: category || 'General Inquiry',
      subject,
      message,
    });

    const emailStatus = await sendContactEmails(inquiry);
    const adminSent = Boolean(emailStatus?.adminEmail?.sent);
    const userSent = Boolean(emailStatus?.userEmail?.sent);

    inquiry.emailSent = adminSent || userSent;
    inquiry.emailMessageId = emailStatus?.adminEmail?.messageId || emailStatus?.userEmail?.messageId || '';
    await inquiry.save();

    res.status(201).json({
      message: 'Inquiry stored in MongoDB and processed via SMTP',
      inquiry,
      emailStatus,
    });
  } catch (err) {
    res.status(400).json({ error: 'Failed to submit inquiry', details: err.message });
  }
});

module.exports = router;
