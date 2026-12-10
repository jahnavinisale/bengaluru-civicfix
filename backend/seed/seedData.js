const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Category = require('../models/Category');
const Complaint = require('../models/Complaint');
const { DEFAULT_CATEGORIES, ROLES } = require('../config/constants');

/**
 * Demo credentials read from environment overrides if present,
 * falling back to documented local demo passwords (never production secrets).
 */
const DEMO_PASSWORDS = {
  admin: process.env.SEED_ADMIN_PASSWORD || 'AdminDemo@2026',
  official: process.env.SEED_OFFICIAL_PASSWORD || 'OfficialDemo@2026',
  citizen: process.env.SEED_CITIZEN_PASSWORD || 'CitizenDemo@2026',
};

async function seedDatabase({ reset = false } = {}) {
  await connectDB();

  if (reset) {
    await Promise.all([
      Complaint.deleteMany({}),
      User.deleteMany({}),
      Category.deleteMany({}),
    ]);
    console.log('Cleared existing collections for fresh seed.');
  }

  // 1. Ensure default categories exist
  for (const cat of DEFAULT_CATEGORIES) {
    await Category.updateOne(
      { name: cat.name },
      { $setOnInsert: { ...cat, isActive: true } },
      { upsert: true }
    );
  }

  // 2. Ensure demo accounts exist (1 Admin, 2 Officials, 3 Citizens)
  const demoAccounts = [
    {
      name: 'Rajeshwari Rao (BBMP Commissioner Office)',
      email: 'admin@civicfix.bengaluru.in',
      password: DEMO_PASSWORDS.admin,
      phone: '9845011100',
      role: ROLES.ADMIN,
      department: 'Central Civic Command',
      area: 'MG Road / Shivajinagar',
    },
    {
      name: 'Suresh Gowda (BBMP Road & Drain Engineer)',
      email: 'suresh.official@civicfix.bengaluru.in',
      password: DEMO_PASSWORDS.official,
      phone: '9845022201',
      role: ROLES.OFFICIAL,
      department: 'BBMP Infrastructure & Roads',
      area: 'Indiranagar',
    },
    {
      name: 'Meenakshi Nair (BWSSB & BESCOM Liaison)',
      email: 'meenakshi.official@civicfix.bengaluru.in',
      password: DEMO_PASSWORDS.official,
      phone: '9845022202',
      role: ROLES.OFFICIAL,
      department: 'Water, Sanitation & Streetlights',
      area: 'Koramangala',
    },
    {
      name: 'Ananya Sharma',
      email: 'ananya.citizen@civicfix.bengaluru.in',
      password: DEMO_PASSWORDS.citizen,
      phone: '9900112233',
      role: ROLES.CITIZEN,
      area: 'Indiranagar',
    },
    {
      name: 'Karthik Hegde',
      email: 'karthik.citizen@civicfix.bengaluru.in',
      password: DEMO_PASSWORDS.citizen,
      phone: '9900112244',
      role: ROLES.CITIZEN,
      area: 'Koramangala',
    },
    {
      name: 'Priya Venkatesh',
      email: 'priya.citizen@civicfix.bengaluru.in',
      password: DEMO_PASSWORDS.citizen,
      phone: '9900112255',
      role: ROLES.CITIZEN,
      area: 'Whitefield',
    },
  ];

  const userByEmail = {};
  for (const account of demoAccounts) {
    let user = await User.findOne({ email: account.email });
    if (!user) {
      user = await User.create(account);
    }
    userByEmail[account.email] = user;
  }

  const admin = userByEmail['admin@civicfix.bengaluru.in'];
  const official1 = userByEmail['suresh.official@civicfix.bengaluru.in'];
  const official2 = userByEmail['meenakshi.official@civicfix.bengaluru.in'];
  const citizen1 = userByEmail['ananya.citizen@civicfix.bengaluru.in'];
  const citizen2 = userByEmail['karthik.citizen@civicfix.bengaluru.in'];
  const citizen3 = userByEmail['priya.citizen@civicfix.bengaluru.in'];

  // 3. Seed at least 12 realistic Bengaluru complaints if none exist (or after reset)
  const existingComplaints = await Complaint.countDocuments();
  if (existingComplaints === 0) {
    const sampleComplaints = [
      {
        title: 'Deep pothole near 100 Feet Road signal',
        description:
          'A large crater-like pothole near the 12th Main junction is causing sudden braking and two-wheeler skids during evening traffic.',
        category: 'Potholes & Damaged Roads',
        location: '100 Feet Road, 12th Main Junction',
        area: 'Indiranagar',
        status: 'In Progress',
        citizenId: citizen1._id,
        assignedOfficialId: official1._id,
        officialComment: 'BBMP hot-mix patching crew scheduled for tonight after 10 PM.',
        statusHistory: [
          { status: 'Pending', changedBy: citizen1._id, comment: 'Complaint submitted by citizen.' },
          { status: 'Assigned', changedBy: admin._id, comment: 'Assigned to Suresh Gowda.' },
          { status: 'In Progress', changedBy: official1._id, comment: 'Site inspected; patching crew scheduled.' },
        ],
      },
      {
        title: 'Overflowing garbage black spot behind Sony World signal',
        description:
          'Uncollected mixed waste has piled up along the footpath for three days, creating foul odour and stray dog menace.',
        category: 'Garbage Accumulation',
        location: '80 Feet Road, near Sony World Signal',
        area: 'Koramangala',
        status: 'Assigned',
        citizenId: citizen2._id,
        assignedOfficialId: official2._id,
        officialComment: 'Auto-tipper route supervisor alerted for morning clearance.',
        statusHistory: [
          { status: 'Pending', changedBy: citizen2._id, comment: 'Complaint submitted by citizen.' },
          { status: 'Assigned', changedBy: admin._id, comment: 'Assigned to Meenakshi Nair.' },
        ],
      },
      {
        title: 'BWSSB main water pipe leakage near ITPL Back Gate',
        description:
          'Clean drinking water has been gushing out continuously from an underground joint since yesterday morning, flooding the service lane.',
        category: 'Water Leakage',
        location: 'ITPL Main Road, near Back Gate',
        area: 'Whitefield',
        status: 'Resolved',
        citizenId: citizen3._id,
        assignedOfficialId: official2._id,
        officialComment: 'Valve shut off, damaged coupling replaced, and pressure tested.',
        statusHistory: [
          { status: 'Pending', changedBy: citizen3._id, comment: 'Complaint submitted by citizen.' },
          { status: 'Assigned', changedBy: admin._id, comment: 'Assigned to Meenakshi Nair.' },
          { status: 'In Progress', changedBy: official2._id, comment: 'BWSSB repair team dispatched.' },
          { status: 'Resolved', changedBy: official2._id, comment: 'Pipe coupling replaced and leak stopped.' },
        ],
      },
      {
        title: 'Six consecutive LED streetlights not working on 4th Block',
        description:
          'The entire stretch outside the Jayanagar shopping complex has been pitch dark for a week, making pedestrian crossing unsafe.',
        category: 'Broken Streetlights',
        location: '11th Main Road, 4th Block',
        area: 'Jayanagar',
        status: 'Pending',
        citizenId: citizen1._id,
        assignedOfficialId: null,
        officialComment: '',
        statusHistory: [
          { status: 'Pending', changedBy: citizen1._id, comment: 'Complaint submitted by citizen.' },
        ],
      },
      {
        title: 'Blocked stormwater drain flooding Sampige Road',
        description:
          'Plastic silt has clogged the roadside storm drain grille, causing knee-deep waterlogging even after brief evening showers.',
        category: 'Drainage Problems',
        location: 'Sampige Road, near 8th Cross',
        area: 'Malleshwaram',
        status: 'In Progress',
        citizenId: citizen2._id,
        assignedOfficialId: official1._id,
        officialComment: 'Desilting jetting machine deployed at 8th Cross.',
        statusHistory: [
          { status: 'Pending', changedBy: citizen2._id, comment: 'Complaint submitted by citizen.' },
          { status: 'Assigned', changedBy: admin._id, comment: 'Assigned to Suresh Gowda.' },
          { status: 'In Progress', changedBy: official1._id, comment: 'Desilting crew at site.' },
        ],
      },
      {
        title: 'Damaged BMTC bus shelter roof and railing',
        description:
          'A fallen tree branch bent the steel shelter frame and broke the glass panel at the HSR Sector 2 bus stop.',
        category: 'Public Infrastructure Damage',
        location: '27th Main Road, Sector 2 Bus Stop',
        area: 'HSR Layout',
        status: 'Pending',
        citizenId: citizen3._id,
        assignedOfficialId: null,
        officialComment: '',
        statusHistory: [
          { status: 'Pending', changedBy: citizen3._id, comment: 'Complaint submitted by citizen.' },
        ],
      },
      {
        title: 'Uneven road digging left open near Silk Board flyover ramp',
        description:
          'Cable trenching was left unfilled without warning barricades, creating a hazard for night commuters.',
        category: 'Potholes & Damaged Roads',
        location: 'Outer Ring Road Service Lane, near Silk Board',
        area: 'BTM Layout',
        status: 'Resolved',
        citizenId: citizen2._id,
        assignedOfficialId: official1._id,
        officialComment: 'Trench compacted with gravel and cold asphalt top layer completed.',
        statusHistory: [
          { status: 'Pending', changedBy: citizen2._id, comment: 'Complaint submitted by citizen.' },
          { status: 'Assigned', changedBy: admin._id, comment: 'Assigned to Suresh Gowda.' },
          { status: 'In Progress', changedBy: official1._id, comment: 'Barricades placed and refilling started.' },
          { status: 'Resolved', changedBy: official1._id, comment: 'Surface levelled and reopened safely.' },
        ],
      },
      {
        title: 'Sewage overflow near Yelahanka New Town lake park',
        description:
          'Manhole lid is overflowing into the walking track entrance, causing stagnant sewage water.',
        category: 'Drainage Problems',
        location: 'Sector A, Lake Park Entrance Road',
        area: 'Yelahanka',
        status: 'Assigned',
        citizenId: citizen1._id,
        assignedOfficialId: official1._id,
        officialComment: 'Assigned for suction tanker clearance.',
        statusHistory: [
          { status: 'Pending', changedBy: citizen1._id, comment: 'Complaint submitted by citizen.' },
          { status: 'Assigned', changedBy: admin._id, comment: 'Assigned to Suresh Gowda.' },
        ],
      },
      {
        title: 'Flickering high-mast streetlight near Hebbal Ring Road',
        description:
          'High-mast tower light keeps tripping every 10 minutes near the pedestrian skywalk.',
        category: 'Broken Streetlights',
        location: 'Bellary Road, Hebbal Skywalk',
        area: 'Hebbal',
        status: 'Resolved',
        citizenId: citizen3._id,
        assignedOfficialId: official2._id,
        officialComment: 'Faulty MCB relay replaced and tested overnight.',
        statusHistory: [
          { status: 'Pending', changedBy: citizen3._id, comment: 'Complaint submitted by citizen.' },
          { status: 'Assigned', changedBy: admin._id, comment: 'Assigned to Meenakshi Nair.' },
          { status: 'Resolved', changedBy: official2._id, comment: 'Relay replaced; tower lighting stable.' },
        ],
      },
      {
        title: 'Construction debris dumped on footpath near Hosur Road',
        description:
          'Broken concrete slabs are blocking the entire pedestrian walkway outside Phase 1 entrance.',
        category: 'Garbage Accumulation',
        location: 'Hosur Main Road, Phase 1 Arch',
        area: 'Electronic City',
        status: 'Pending',
        citizenId: citizen2._id,
        assignedOfficialId: null,
        officialComment: '',
        statusHistory: [
          { status: 'Pending', changedBy: citizen2._id, comment: 'Complaint submitted by citizen.' },
        ],
      },
      {
        title: 'Broken park seating and missing manhole cover',
        description:
          'Three benches inside the neighbourhood park are damaged and the corner inspection chamber needs a cover.',
        category: 'Public Infrastructure Damage',
        location: '15th Cross Park, Phase 2',
        area: 'JP Nagar',
        status: 'In Progress',
        citizenId: citizen1._id,
        assignedOfficialId: official1._id,
        officialComment: 'Precast cover placed; carpenter repairing wooden slats.',
        statusHistory: [
          { status: 'Pending', changedBy: citizen1._id, comment: 'Complaint submitted by citizen.' },
          { status: 'Assigned', changedBy: admin._id, comment: 'Assigned to Suresh Gowda.' },
          { status: 'In Progress', changedBy: official1._id, comment: 'Safety cover installed, bench repair ongoing.' },
        ],
      },
      {
        title: 'Duplicate water leak report on private apartment borewell',
        description:
          'Water overflow observed inside private apartment compound wall.',
        category: 'Water Leakage',
        location: 'Dr. Rajkumar Road, 2nd Block',
        area: 'Rajajinagar',
        status: 'Rejected',
        citizenId: citizen3._id,
        assignedOfficialId: official2._id,
        officialComment: 'Inspection confirmed internal private sump overflow; apartment RWA notified.',
        statusHistory: [
          { status: 'Pending', changedBy: citizen3._id, comment: 'Complaint submitted by citizen.' },
          { status: 'Assigned', changedBy: admin._id, comment: 'Assigned to Meenakshi Nair.' },
          { status: 'Rejected', changedBy: official2._id, comment: 'Private property issue outside BBMP/BWSSB mains.' },
        ],
      },
    ];

    await Complaint.insertMany(sampleComplaints);
    console.log(`Seeded ${sampleComplaints.length} sample Bengaluru complaints.`);
  } else {
    console.log(`Skipped complaint seeding (${existingComplaints} complaints already exist).`);
  }

  const [userCount, categoryCount, complaintCount] = await Promise.all([
    User.countDocuments(),
    Category.countDocuments(),
    Complaint.countDocuments(),
  ]);

  console.log(
    `Database seed complete -> Users: ${userCount}, Categories: ${categoryCount}, Complaints: ${complaintCount}`
  );
}

if (require.main === module) {
  const reset = process.argv.includes('--reset');
  seedDatabase({ reset })
    .then(() => mongoose.connection.close())
    .then(() => process.exit(0))
    .catch((err) => {
      console.error('Seed error:', err.message);
      process.exit(1);
    });
}

module.exports = { seedDatabase };
