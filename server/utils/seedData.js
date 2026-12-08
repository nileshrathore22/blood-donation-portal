const Donor = require('../models/Donor');
const BloodRequest = require('../models/BloodRequest');
const Campaign = require('../models/Campaign');

const initialDonors = [
  { name: 'Nilesh Rathore', email: 'nilesh.donor@bloodconnect.org', bloodGroup: 'O+', city: 'Mumbai', area: 'Andheri West', pincode: '400053', age: 25, gender: 'Male', weight: 70, available: true, lastDonated: '2026-08-15', donations: 5, phone: '9876543210' },
  { name: 'Priya Sharma', email: 'priya.sharma@bloodconnect.org', bloodGroup: 'A+', city: 'Delhi', area: 'Connaught Place', pincode: '110001', age: 30, gender: 'Female', weight: 58, available: true, lastDonated: '2026-09-20', donations: 3, phone: '9123456780' },
  { name: 'Rahul Verma', email: 'rahul.verma@bloodconnect.org', bloodGroup: 'B+', city: 'Bangalore', area: 'Koramangala', pincode: '560034', age: 28, gender: 'Male', weight: 74, available: false, lastDonated: '2026-10-05', donations: 7, phone: '9988776655' },
  { name: 'Anjali Singh', email: 'anjali.singh@bloodconnect.org', bloodGroup: 'AB+', city: 'Chennai', area: 'Adyar', pincode: '600020', age: 22, gender: 'Female', weight: 54, available: true, lastDonated: '2026-07-01', donations: 2, phone: '9871234560' },
  { name: 'Vikas Patel', email: 'vikas.patel@bloodconnect.org', bloodGroup: 'O-', city: 'Pune', area: 'Kothrud', pincode: '411038', age: 35, gender: 'Male', weight: 78, available: true, lastDonated: '2026-06-18', donations: 9, phone: '9654321870' },
  { name: 'Meera Nair', email: 'meera.nair@bloodconnect.org', bloodGroup: 'A-', city: 'Hyderabad', area: 'Madhapur', pincode: '500081', age: 27, gender: 'Female', weight: 56, available: false, lastDonated: '2026-11-01', donations: 4, phone: '9345678901' },
  { name: 'Arjun Kapoor', email: 'arjun.kapoor@bloodconnect.org', bloodGroup: 'B-', city: 'Kolkata', area: 'Salt Lake', pincode: '700091', age: 31, gender: 'Male', weight: 72, available: true, lastDonated: '2026-05-22', donations: 6, phone: '9456789012' },
  { name: 'Sneha Reddy', email: 'sneha.reddy@bloodconnect.org', bloodGroup: 'AB-', city: 'Ahmedabad', area: 'Navrangpura', pincode: '380009', age: 24, gender: 'Female', weight: 55, available: true, lastDonated: '2026-04-10', donations: 1, phone: '9567890123' },
  { name: 'Karan Mehta', email: 'karan.mehta@bloodconnect.org', bloodGroup: 'O+', city: 'Mumbai', area: 'Bandra', pincode: '400050', age: 29, gender: 'Male', weight: 76, available: true, lastDonated: '2026-09-30', donations: 8, phone: '9678901234' },
  { name: 'Divya Joshi', email: 'divya.joshi@bloodconnect.org', bloodGroup: 'A+', city: 'Delhi', area: 'Saket', pincode: '110017', age: 26, gender: 'Female', weight: 57, available: false, lastDonated: '2026-10-25', donations: 2, phone: '9789012345' },
  { name: 'Rohan Gupta', email: 'rohan.gupta@bloodconnect.org', bloodGroup: 'B+', city: 'Pune', area: 'Baner', pincode: '411045', age: 33, gender: 'Male', weight: 80, available: true, lastDonated: '2026-08-08', donations: 5, phone: '9890123456' },
  { name: 'Pooja Iyer', email: 'pooja.iyer@bloodconnect.org', bloodGroup: 'O-', city: 'Chennai', area: 'T. Nagar', pincode: '600017', age: 21, gender: 'Female', weight: 52, available: true, lastDonated: '2026-03-14', donations: 3, phone: '9901234567' },
];

const initialCampaigns = [
  {
    name: 'LifeSave Blood Camp',
    organization: 'Red Cross India',
    city: 'Mumbai',
    location: 'Andheri Sports Complex, Mumbai',
    date: '2026-12-18',
    time: '9:00 AM – 4:00 PM',
    slots: 100,
    registered: 72,
    bloodNeeded: ['O+', 'O-', 'A+'],
    description: 'Annual mega blood donation drive supporting 50+ hospitals across Maharashtra.',
  },
  {
    name: 'Delhi Donor Fest',
    organization: 'Indian Red Cross Society',
    city: 'Delhi',
    location: 'Pragati Maidan, New Delhi',
    date: '2026-12-22',
    time: '8:00 AM – 5:00 PM',
    slots: 150,
    registered: 110,
    bloodNeeded: ['B+', 'B-', 'AB+'],
    description: "Capital's largest blood donation event organized by Indian Red Cross Society.",
  },
  {
    name: 'TechCity Gives Blood',
    organization: 'Bangalore Rotary Club',
    city: 'Bangalore',
    location: 'Koramangala Community Center',
    date: '2026-12-26',
    time: '10:00 AM – 3:00 PM',
    slots: 80,
    registered: 45,
    bloodNeeded: ['A-', 'AB-', 'O+'],
    description: 'Tech professionals unite for a community blood drive in Silicon Valley of India.',
  },
  {
    name: 'Chennai Cares Drive',
    organization: 'Apollo Hospitals Foundation',
    city: 'Chennai',
    location: 'Marina Beach Ground, Chennai',
    date: '2026-12-28',
    time: '7:00 AM – 2:00 PM',
    slots: 120,
    registered: 90,
    bloodNeeded: ['O-', 'B+', 'A+'],
    description: "Apollo Foundation's quarterly blood collection drive for emergency reserves.",
  },
  {
    name: 'Hyderabad Hero Drive',
    organization: 'GHMC Health Dept',
    city: 'Hyderabad',
    location: 'Hitec City Convention Centre',
    date: '2026-12-30',
    time: '9:00 AM – 1:00 PM',
    slots: 60,
    registered: 20,
    bloodNeeded: ['AB+', 'O+', 'A-'],
    description: 'Year-end emergency blood donation camp sponsored by GHMC Health Department.',
  },
];

const initialRequests = [
  { patientName: 'Suresh Kumar', bloodGroup: 'O-', units: 2, hospital: 'Lilavati Hospital', city: 'Mumbai', urgency: 'Critical', date: '2026-12-10', contact: '9876543210', email: 'emergency@lilavati.org', notes: 'Urgent trauma surgery standby' },
  { patientName: 'Ritu Agarwal', bloodGroup: 'AB+', units: 1, hospital: 'AIIMS Delhi', city: 'Delhi', urgency: 'High', date: '2026-12-11', contact: '9123456789', email: 'bloodbank@aiims.edu', notes: 'Post-operative transfusion needed' },
  { patientName: 'Mohan Das', bloodGroup: 'B-', units: 3, hospital: 'Manipal Hospital', city: 'Bangalore', urgency: 'Medium', date: '2026-12-12', contact: '9988001122', email: 'care@manipalhospitals.com', notes: 'Scheduled orthopedic procedure' },
  { patientName: 'Lata Desai', bloodGroup: 'A+', units: 2, hospital: 'Fortis Chennai', city: 'Chennai', urgency: 'High', date: '2026-12-13', contact: '9871112233', email: 'desk@fortischennai.com', notes: 'Thalassemia support unit' },
  { patientName: 'Ramesh Pillai', bloodGroup: 'O+', units: 1, hospital: 'Care Hospital', city: 'Hyderabad', urgency: 'Low', date: '2026-12-15', contact: '9332211004', email: 'info@carehospitals.com', notes: 'Elective reserve requirement' },
];

async function seedDatabaseIfEmpty() {
  const donorCount = await Donor.countDocuments();
  if (donorCount === 0) {
    await Donor.insertMany(initialDonors);
    console.log(`🌱 Seeded ${initialDonors.length} donors into MongoDB`);
  }

  const campCount = await Campaign.countDocuments();
  if (campCount === 0) {
    await Campaign.insertMany(initialCampaigns);
    console.log(`🌱 Seeded ${initialCampaigns.length} campaigns into MongoDB`);
  }

  const reqCount = await BloodRequest.countDocuments();
  if (reqCount === 0) {
    await BloodRequest.insertMany(initialRequests);
    console.log(`🌱 Seeded ${initialRequests.length} blood requests into MongoDB`);
  }
}

module.exports = { seedDatabaseIfEmpty };
