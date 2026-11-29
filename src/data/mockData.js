// ─── Mock Data for Blood Donation & Donor Coordination Portal ───

export const bloodTypes = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export const cities = ['Mumbai', 'Delhi', 'Bangalore', 'Chennai', 'Hyderabad', 'Pune', 'Kolkata', 'Ahmedabad'];

export const donors = [
  { id: 1, name: 'Nilesh Rathore', bloodGroup: 'O+', city: 'Mumbai', age: 25, available: true, lastDonated: '2026-08-15', donations: 5, phone: '9876543210' },
  { id: 2, name: 'Priya Sharma',   bloodGroup: 'A+', city: 'Delhi',  age: 30, available: true, lastDonated: '2026-09-20', donations: 3, phone: '9123456780' },
  { id: 3, name: 'Rahul Verma',    bloodGroup: 'B+', city: 'Bangalore', age: 28, available: false, lastDonated: '2026-10-05', donations: 7, phone: '9988776655' },
  { id: 4, name: 'Anjali Singh',   bloodGroup: 'AB+', city: 'Chennai', age: 22, available: true,  lastDonated: '2026-07-01', donations: 2, phone: '9871234560' },
  { id: 5, name: 'Vikas Patel',    bloodGroup: 'O-', city: 'Pune',    age: 35, available: true,  lastDonated: '2026-06-18', donations: 9, phone: '9654321870' },
  { id: 6, name: 'Meera Nair',     bloodGroup: 'A-', city: 'Hyderabad', age: 27, available: false, lastDonated: '2026-11-01', donations: 4, phone: '9345678901' },
  { id: 7, name: 'Arjun Kapoor',   bloodGroup: 'B-', city: 'Kolkata', age: 31, available: true,  lastDonated: '2026-05-22', donations: 6, phone: '9456789012' },
  { id: 8, name: 'Sneha Reddy',    bloodGroup: 'AB-', city: 'Ahmedabad', age: 24, available: true, lastDonated: '2026-04-10', donations: 1, phone: '9567890123' },
  { id: 9, name: 'Karan Mehta',    bloodGroup: 'O+', city: 'Mumbai', age: 29, available: true,  lastDonated: '2026-09-30', donations: 8, phone: '9678901234' },
  { id: 10, name: 'Divya Joshi',   bloodGroup: 'A+', city: 'Delhi',  age: 26, available: false, lastDonated: '2026-10-25', donations: 2, phone: '9789012345' },
  { id: 11, name: 'Rohan Gupta',   bloodGroup: 'B+', city: 'Pune',   age: 33, available: true,  lastDonated: '2026-08-08', donations: 5, phone: '9890123456' },
  { id: 12, name: 'Pooja Iyer',    bloodGroup: 'O-', city: 'Chennai', age: 21, available: true,  lastDonated: '2026-03-14', donations: 3, phone: '9901234567' },
];

export const camps = [
  {
    id: 1, name: 'LifeSave Blood Camp', organization: 'Red Cross India', city: 'Mumbai',
    location: 'Andheri Sports Complex, Mumbai', date: '2026-12-05', time: '9:00 AM – 4:00 PM',
    slots: 100, registered: 72, bloodNeeded: ['O+', 'O-', 'A+'],
    description: 'Annual mega blood donation drive supporting 50+ hospitals across Maharashtra.',
  },
  {
    id: 2, name: 'Delhi Donor Fest', organization: 'Indian Red Cross Society', city: 'Delhi',
    location: 'Pragati Maidan, New Delhi', date: '2026-12-10', time: '8:00 AM – 5:00 PM',
    slots: 150, registered: 110, bloodNeeded: ['B+', 'B-', 'AB+'],
    description: 'Capital\'s largest blood donation event organized by Indian Red Cross Society.',
  },
  {
    id: 3, name: 'TechCity Gives Blood', organization: 'Bangalore Rotary Club', city: 'Bangalore',
    location: 'Koramangala Community Center', date: '2026-12-15', time: '10:00 AM – 3:00 PM',
    slots: 80, registered: 45, bloodNeeded: ['A-', 'AB-', 'O+'],
    description: 'Tech professionals unite for a community blood drive in Silicon Valley of India.',
  },
  {
    id: 4, name: 'Chennai Cares Drive', organization: 'Apollo Hospitals Foundation', city: 'Chennai',
    location: 'Marina Beach Ground, Chennai', date: '2026-12-20', time: '7:00 AM – 2:00 PM',
    slots: 120, registered: 90, bloodNeeded: ['O-', 'B+', 'A+'],
    description: 'Apollo Foundation\'s quarterly blood collection drive for emergency reserves.',
  },
  {
    id: 5, name: 'Hyderabad Hero Drive', organization: 'GHMC Health Dept', city: 'Hyderabad',
    location: 'Hitec City Convention Centre', date: '2026-12-25', time: '9:00 AM – 1:00 PM',
    slots: 60, registered: 20, bloodNeeded: ['AB+', 'O+', 'A-'],
    description: 'Festive season blood donation camp sponsored by GHMC Health Department.',
  },
];

export const bloodRequests = [
  { id: 1, patientName: 'Suresh Kumar', bloodGroup: 'O-', units: 2, hospital: 'Lilavati Hospital', city: 'Mumbai', urgency: 'Critical', date: '2026-11-30', contact: '9876543210' },
  { id: 2, patientName: 'Ritu Agarwal',  bloodGroup: 'AB+', units: 1, hospital: 'AIIMS Delhi', city: 'Delhi', urgency: 'High', date: '2026-12-01', contact: '9123456789' },
  { id: 3, patientName: 'Mohan Das',     bloodGroup: 'B-', units: 3, hospital: 'Manipal Hospital', city: 'Bangalore', urgency: 'Medium', date: '2026-12-02', contact: '9988001122' },
  { id: 4, patientName: 'Lata Desai',    bloodGroup: 'A+', units: 2, hospital: 'Fortis Chennai', city: 'Chennai', urgency: 'High', date: '2026-12-03', contact: '9871112233' },
  { id: 5, patientName: 'Ramesh Pillai', bloodGroup: 'O+', units: 1, hospital: 'Care Hospital', city: 'Hyderabad', urgency: 'Low', date: '2026-12-05', contact: '9332211004' },
];

export const eligibilityInfo = [
  { icon: '🎂', title: 'Age', desc: '18 – 65 years' },
  { icon: '⚖️', title: 'Weight', desc: 'Minimum 50 kg' },
  { icon: '💉', title: 'Hemoglobin', desc: 'Min 12.5 g/dL' },
  { icon: '🩺', title: 'Health', desc: 'No active illness' },
  { icon: '⏱️', title: 'Last Donation', desc: '56+ days ago' },
  { icon: '🚭', title: 'Alcohol/Tobacco', desc: '24 hrs abstinence' },
];

export const bloodCompatibility = {
  'O-':  { canDonateTo: ['O-','O+','A-','A+','B-','B+','AB-','AB+'], canReceiveFrom: ['O-'] },
  'O+':  { canDonateTo: ['O+','A+','B+','AB+'],                       canReceiveFrom: ['O-','O+'] },
  'A-':  { canDonateTo: ['A-','A+','AB-','AB+'],                      canReceiveFrom: ['O-','A-'] },
  'A+':  { canDonateTo: ['A+','AB+'],                                  canReceiveFrom: ['O-','O+','A-','A+'] },
  'B-':  { canDonateTo: ['B-','B+','AB-','AB+'],                      canReceiveFrom: ['O-','B-'] },
  'B+':  { canDonateTo: ['B+','AB+'],                                  canReceiveFrom: ['O-','O+','B-','B+'] },
  'AB-': { canDonateTo: ['AB-','AB+'],                                 canReceiveFrom: ['O-','A-','B-','AB-'] },
  'AB+': { canDonateTo: ['AB+'],                                       canReceiveFrom: ['O-','O+','A-','A+','B-','B+','AB-','AB+'] },
};

// ─── AI Insights Data ───
export const aiInsights = {
  bloodGroupDemand: [
    { group: 'O+',  requests: 42, donors: 38 },
    { group: 'A+',  requests: 35, donors: 30 },
    { group: 'B+',  requests: 28, donors: 22 },
    { group: 'O-',  requests: 25, donors: 10 },
    { group: 'AB+', requests: 18, donors: 15 },
    { group: 'A-',  requests: 14, donors: 8  },
    { group: 'B-',  requests: 10, donors: 6  },
    { group: 'AB-', requests: 6,  donors: 4  },
  ],
  monthlyTrend: [
    { month: 'Jun', donations: 120, requests: 95 },
    { month: 'Jul', donations: 145, requests: 110 },
    { month: 'Aug', donations: 160, requests: 130 },
    { month: 'Sep', donations: 138, requests: 142 },
    { month: 'Oct', donations: 175, requests: 155 },
    { month: 'Nov', donations: 190, requests: 160 },
  ],
  cityStats: [
    { city: 'Mumbai',    camps: 12, donors: 850, requests: 720 },
    { city: 'Delhi',     camps: 10, donors: 920, requests: 800 },
    { city: 'Bangalore', camps: 8,  donors: 640, requests: 530 },
    { city: 'Chennai',   camps: 7,  donors: 510, requests: 460 },
    { city: 'Hyderabad', camps: 6,  donors: 430, requests: 390 },
    { city: 'Pune',      camps: 5,  donors: 370, requests: 320 },
  ],
  campaignParticipation: [
    { campaign: 'LifeSave Camp', registered: 72, attended: 65, units: 58 },
    { campaign: 'Delhi Donor Fest', registered: 110, attended: 98, units: 90 },
    { campaign: 'TechCity Drive', registered: 45, attended: 40, units: 36 },
    { campaign: 'Chennai Cares', registered: 90, attended: 82, units: 75 },
    { campaign: 'Hyderabad Hero', registered: 20, attended: 18, units: 16 },
  ],
  suggestedCampaigns: [
    { title: 'O- Emergency Drive', city: 'Mumbai', reason: 'Critical shortage detected', priority: 'Critical', bloodGroup: 'O-' },
    { title: 'Winter Donation Push', city: 'Delhi', reason: 'Historical 30% drop in Dec', priority: 'High', bloodGroup: 'All' },
    { title: 'Rare Blood Group Camp', city: 'Bangalore', reason: 'B- & AB- below safe levels', priority: 'High', bloodGroup: 'B-,AB-' },
    { title: 'Youth Awareness Camp', city: 'Pune', reason: 'Low 18-25 donor engagement', priority: 'Medium', bloodGroup: 'All' },
  ],
};
