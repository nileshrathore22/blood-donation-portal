const mongoose = require('mongoose');

const bloodRequestSchema = new mongoose.Schema(
  {
    patientName: { type: String, required: true, trim: true },
    bloodGroup: {
      type: String,
      required: true,
      enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
    },
    units: { type: Number, required: true, min: 1, max: 20 },
    hospital: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    urgency: {
      type: String,
      required: true,
      enum: ['Critical', 'High', 'Medium', 'Low'],
      default: 'High',
    },
    date: { type: String, required: true },
    contact: { type: String, required: true, trim: true },
    email: { type: String, trim: true, lowercase: true, default: '' },
    notes: { type: String, trim: true, default: '' },
    status: {
      type: String,
      enum: ['Open', 'Matched', 'Fulfilled'],
      default: 'Open',
    },
  },
  { timestamps: true }
);

bloodRequestSchema.index({ bloodGroup: 1, city: 1, urgency: 1 });

module.exports = mongoose.model('BloodRequest', bloodRequestSchema);
