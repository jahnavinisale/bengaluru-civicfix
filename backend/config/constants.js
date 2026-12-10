const ROLES = {
  CITIZEN: 'citizen',
  OFFICIAL: 'official',
  ADMIN: 'admin',
};

const COMPLAINT_STATUSES = [
  'Pending',
  'Assigned',
  'In Progress',
  'Resolved',
  'Rejected',
];

const DEFAULT_CATEGORIES = [
  {
    name: 'Potholes & Damaged Roads',
    description: 'Road surface damage, potholes, broken footpaths, and cave-ins.',
  },
  {
    name: 'Garbage Accumulation',
    description: 'Uncollected waste, overflowing bins, and illegal dumping spots.',
  },
  {
    name: 'Water Leakage',
    description: 'Burst water pipes, BWSSB pipeline leaks, and water wastage.',
  },
  {
    name: 'Broken Streetlights',
    description: 'Non-working street lamps, flickering poles, and dark stretches.',
  },
  {
    name: 'Drainage Problems',
    description: 'Blocked stormwater drains, sewage overflow, and waterlogging.',
  },
  {
    name: 'Public Infrastructure Damage',
    description: 'Damaged bus shelters, park benches, traffic signs, and railings.',
  },
];

const BENGALURU_AREAS = [
  'Indiranagar',
  'Koramangala',
  'Whitefield',
  'Jayanagar',
  'Malleshwaram',
  'BTM Layout',
  'HSR Layout',
  'Electronic City',
  'Yelahanka',
  'Rajajinagar',
  'Hebbal',
  'JP Nagar',
  'Marathahalli',
  'Banashankari',
  'MG Road / Shivajinagar',
];

module.exports = {
  ROLES,
  COMPLAINT_STATUSES,
  DEFAULT_CATEGORIES,
  BENGALURU_AREAS,
};
