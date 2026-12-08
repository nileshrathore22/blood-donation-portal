const mongoose = require('mongoose');

const contactInquirySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, trim: true, default: '' },
    city: { type: String, trim: true, default: '' },
    category: {
      type: String,
      enum: ['General Inquiry', 'Emergency Blood Support', 'Organize a Blood Camp', 'Donor Verification', 'Technical Feedback'],
      default: 'General Inquiry',
    },
    subject: { type: String, required: true, trim: true },
    message: { type: String, required: true, trim: true },
    emailSent: { type: Boolean, default: false },
    emailMessageId: { type: String, default: '' },
    status: {
      type: String,
      enum: ['New', 'Acknowledged', 'Resolved'],
      default: 'New',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('ContactInquiry', contactInquirySchema);
