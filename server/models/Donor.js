const mongoose = require('mongoose');

const donorSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true, lowercase: true },
    phone: { type: String, required: true, trim: true },
    age: { type: Number, required: true, min: 18, max: 65 },
    gender: {
      type: String,
      enum: ['Male', 'Female', 'Other', 'Prefer not to say'],
      default: 'Prefer not to say',
    },
    weight: { type: Number, min: 45, default: 60 },
    bloodGroup: {
      type: String,
      required: true,
      enum: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'],
    },
    city: { type: String, required: true, trim: true },
    area: { type: String, trim: true, default: '' },
    pincode: { type: String, trim: true, default: '' },
    available: { type: Boolean, default: true },
    lastDonated: { type: String, default: '' },
    donations: { type: Number, default: 0, min: 0 },
    emergencyContact: { type: String, trim: true, default: '' },
    medicalNotes: { type: String, trim: true, default: '' },
    consent: { type: Boolean, default: true },
    verified: { type: Boolean, default: true },
  },
  { timestamps: true }
);

donorSchema.index({ bloodGroup: 1, city: 1, available: 1 });
donorSchema.index({ email: 1 });

module.exports = mongoose.model('Donor', donorSchema);
