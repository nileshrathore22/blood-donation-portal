const mongoose = require('mongoose');

const campaignRegistrationSchema = new mongoose.Schema(
  {
    campId: { type: mongoose.Schema.Types.ObjectId, ref: 'Campaign', required: true },
    campName: { type: String, required: true },
    city: { type: String, required: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, trim: true, lowercase: true, default: '' },
    phone: { type: String, required: true, trim: true },
    bloodGroup: {
      type: String,
      required: true,
      enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
    },
    date: { type: String, required: true },
    status: {
      type: String,
      enum: ['Confirmed', 'Attended', 'Cancelled'],
      default: 'Confirmed',
    },
    units: { type: Number, default: 1 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('CampaignRegistration', campaignRegistrationSchema);
