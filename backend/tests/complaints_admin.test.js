const path = require('path');
const fs = require('fs');
process.env.NODE_ENV = 'test';
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const mongoose = require('mongoose');

const connectDB = require('../config/db');
const app = require('../app');
const User = require('../models/User');
const Complaint = require('../models/Complaint');
const Category = require('../models/Category');
const { UPLOAD_DIR } = require('../middleware/upload');

const runId = Date.now();
const citizen1Email = `c1.${runId}@civicfix.test`;
const citizen2Email = `c2.${runId}@civicfix.test`;
const officialEmail = `off1.${runId}@civicfix.test`;
const adminEmail = `adm.${runId}@civicfix.test`;
const createdEmails = [citizen1Email, citizen2Email, officialEmail, adminEmail];

let citizen1Token = '';
let citizen2Token = '';
let officialToken = '';
let adminToken = '';

let citizen1Id = '';
let officialId = '';
let createdOfficialEmail = `off2.${runId}@civicfix.test`;

let complaintNoImageId = '';
let complaintWithImageId = '';
let uploadedImageFilename = '';
let createdCategoryId = '';

// Minimal valid 1x1 PNG buffer
const TINY_PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=',
  'base64'
);

describe('Phase 4: Complaints, Image Upload, Official Updates, Admin & Stats APIs', () => {
  before(async () => {
    await connectDB();

    const c1 = await request(app).post('/api/auth/register').send({
      name: 'Citizen One',
      email: citizen1Email,
      password: 'Password123',
      phone: '9876500001',
      area: 'Indiranagar',
    });
    citizen1Token = c1.body.token;
    citizen1Id = c1.body.user._id;

    const c2 = await request(app).post('/api/auth/register').send({
      name: 'Citizen Two',
      email: citizen2Email,
      password: 'Password123',
      phone: '9876500002',
      area: 'Koramangala',
    });
    citizen2Token = c2.body.token;

    await User.create({
      name: 'Official One',
      email: officialEmail,
      password: 'Password123',
      phone: '9876500003',
      role: 'official',
      department: 'Roads',
      area: 'Indiranagar',
    });

    await User.create({
      name: 'Admin One',
      email: adminEmail,
      password: 'Password123',
      phone: '9876500004',
      role: 'admin',
    });

    const offLogin = await request(app).post('/api/auth/login').send({
      email: officialEmail,
      password: 'Password123',
    });
    officialToken = offLogin.body.token;
    officialId = offLogin.body.user._id;

    const admLogin = await request(app).post('/api/auth/login').send({
      email: adminEmail,
      password: 'Password123',
    });
    adminToken = admLogin.body.token;
  });

  after(async () => {
    const users = await User.find({
      email: { $in: [...createdEmails, createdOfficialEmail] },
    });
    const userIds = users.map((u) => u._id);

    await Complaint.deleteMany({
      $or: [{ citizenId: { $in: userIds } }, { _id: { $in: [complaintNoImageId, complaintWithImageId].filter(Boolean) } }],
    });
    await User.deleteMany({ email: { $in: [...createdEmails, createdOfficialEmail] } });
    if (createdCategoryId) {
      await Category.deleteOne({ _id: createdCategoryId });
    }
    if (uploadedImageFilename) {
      const p = path.join(UPLOAD_DIR, uploadedImageFilename);
      if (fs.existsSync(p)) fs.unlinkSync(p);
    }
    await mongoose.connection.close();
  });

  it('serves public categories, Bengaluru areas, and statuses', async () => {
    const res = await request(app).get('/api/categories');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.ok(res.body.categories.length >= 6);
    assert.ok(res.body.areas.includes('Indiranagar'));
  });

  it('creates a complaint without an image', async () => {
    const res = await request(app)
      .post('/api/complaints')
      .set('Authorization', `Bearer ${citizen1Token}`)
      .send({
        title: 'Pothole on 12th Main Indiranagar',
        description: 'Deep pothole causing traffic slowdown near the park junction.',
        category: 'Potholes & Damaged Roads',
        location: '12th Main, HAL 2nd Stage',
        area: 'Indiranagar',
      });

    assert.equal(res.status, 201);
    assert.equal(res.body.complaint.status, 'Pending');
    assert.equal(res.body.complaint.image, null);
    assert.equal(res.body.complaint.citizenId._id, citizen1Id);
    complaintNoImageId = res.body.complaint._id;
  });

  it('creates a complaint with an uploaded PNG image and serves it', async () => {
    const res = await request(app)
      .post('/api/complaints')
      .set('Authorization', `Bearer ${citizen1Token}`)
      .field('title', 'Broken streetlight near Metro station')
      .field('description', 'Three streetlights have not turned on for four days.')
      .field('category', 'Broken Streetlights')
      .field('location', 'CMH Road Metro Exit')
      .field('area', 'Indiranagar')
      .attach('image', TINY_PNG, { filename: 'streetlight.png', contentType: 'image/png' });

    assert.equal(res.status, 201);
    assert.ok(res.body.complaint.image.startsWith('/uploads/'));
    complaintWithImageId = res.body.complaint._id;
    uploadedImageFilename = path.basename(res.body.complaint.image);

    const imgRes = await request(app).get(res.body.complaint.image);
    assert.equal(imgRes.status, 200);
  });

  it('rejects non-image uploads and invalid complaint inputs', async () => {
    const badFileRes = await request(app)
      .post('/api/complaints')
      .set('Authorization', `Bearer ${citizen1Token}`)
      .field('title', 'Valid complaint title here')
      .field('description', 'Valid description with more than ten chars.')
      .field('category', 'Drainage Problems')
      .field('location', '80 Feet Road')
      .field('area', 'Indiranagar')
      .attach('image', Buffer.from('not an image'), {
        filename: 'notes.txt',
        contentType: 'text/plain',
      });

    assert.equal(badFileRes.status, 400);

    const badInputRes = await request(app)
      .post('/api/complaints')
      .set('Authorization', `Bearer ${citizen1Token}`)
      .send({
        title: 'Hi',
        description: 'Short',
        category: '',
        location: '',
        area: '',
      });

    assert.equal(badInputRes.status, 400);
  });

  it('enforces citizen ownership and pending-only edit rules', async () => {
    const editOwnRes = await request(app)
      .put(`/api/complaints/${complaintNoImageId}`)
      .set('Authorization', `Bearer ${citizen1Token}`)
      .send({ title: 'Updated pothole on 12th Main Indiranagar' });

    assert.equal(editOwnRes.status, 200);
    assert.equal(
      editOwnRes.body.complaint.title,
      'Updated pothole on 12th Main Indiranagar'
    );

    const viewOtherRes = await request(app)
      .get(`/api/complaints/${complaintNoImageId}`)
      .set('Authorization', `Bearer ${citizen2Token}`);
    assert.equal(viewOtherRes.status, 403);

    const editOtherRes = await request(app)
      .put(`/api/complaints/${complaintNoImageId}`)
      .set('Authorization', `Bearer ${citizen2Token}`)
      .send({ title: 'Hacked title' });
    assert.equal(editOtherRes.status, 403);
  });

  it('blocks citizens and officials from admin-only endpoints', async () => {
    const citizenAdminRes = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${citizen1Token}`);
    assert.equal(citizenAdminRes.status, 403);

    const officialUsersRes = await request(app)
      .get('/api/admin/users')
      .set('Authorization', `Bearer ${officialToken}`);
    assert.equal(officialUsersRes.status, 403);

    const officialAssignRes = await request(app)
      .patch(`/api/complaints/${complaintNoImageId}/assign`)
      .set('Authorization', `Bearer ${officialToken}`)
      .send({ officialId });
    assert.equal(officialAssignRes.status, 403);
  });

  it('allows admin to assign official and blocks unassigned official access', async () => {
    // Before assignment, official cannot view or update the complaint
    const unassignedView = await request(app)
      .get(`/api/complaints/${complaintNoImageId}`)
      .set('Authorization', `Bearer ${officialToken}`);
    assert.equal(unassignedView.status, 403);

    const assignRes = await request(app)
      .patch(`/api/complaints/${complaintNoImageId}/assign`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        officialId,
        officialComment: 'Assigned to Indiranagar roads engineer.',
      });

    assert.equal(assignRes.status, 200);
    assert.equal(assignRes.body.complaint.status, 'Assigned');
    assert.equal(assignRes.body.complaint.assignedOfficialId._id, officialId);

    // Once assigned, citizen cannot edit or withdraw it
    const citizenEditAssigned = await request(app)
      .put(`/api/complaints/${complaintNoImageId}`)
      .set('Authorization', `Bearer ${citizen1Token}`)
      .send({ title: 'Too late to edit' });
    assert.equal(citizenEditAssigned.status, 400);

    const citizenDeleteAssigned = await request(app)
      .delete(`/api/complaints/${complaintNoImageId}`)
      .set('Authorization', `Bearer ${citizen1Token}`);
    assert.equal(citizenDeleteAssigned.status, 400);
  });

  it('allows assigned official to filter tasks, view stats, and resolve complaint', async () => {
    const listRes = await request(app)
      .get('/api/complaints?area=Indiranagar&status=Assigned')
      .set('Authorization', `Bearer ${officialToken}`);
    assert.equal(listRes.status, 200);
    assert.ok(listRes.body.complaints.some((c) => c._id === complaintNoImageId));

    const statsBefore = await request(app)
      .get('/api/complaints/stats')
      .set('Authorization', `Bearer ${officialToken}`);
    assert.equal(statsBefore.status, 200);
    assert.ok(statsBefore.body.stats.assignedComplaints >= 1);

    const inProgRes = await request(app)
      .patch(`/api/complaints/${complaintNoImageId}/status`)
      .set('Authorization', `Bearer ${officialToken}`)
      .send({ status: 'In Progress', officialComment: 'Repair crew on site.' });
    assert.equal(inProgRes.status, 200);
    assert.equal(inProgRes.body.complaint.status, 'In Progress');

    const resolveRes = await request(app)
      .patch(`/api/complaints/${complaintNoImageId}/status`)
      .set('Authorization', `Bearer ${officialToken}`)
      .send({ status: 'Resolved', officialComment: 'Road resurfaced and cleared.' });
    assert.equal(resolveRes.status, 200);
    assert.equal(resolveRes.body.complaint.status, 'Resolved');
    assert.ok(resolveRes.body.complaint.statusHistory.length >= 4);
  });

  it('returns real citizen stats and allows withdrawing a pending complaint', async () => {
    const statsRes = await request(app)
      .get('/api/complaints/stats')
      .set('Authorization', `Bearer ${citizen1Token}`);
    assert.equal(statsRes.status, 200);
    assert.equal(statsRes.body.stats.totalComplaints, 2);
    assert.equal(statsRes.body.stats.pendingComplaints, 1);
    assert.equal(statsRes.body.stats.resolvedComplaints, 1);

    const deleteRes = await request(app)
      .delete(`/api/complaints/${complaintWithImageId}`)
      .set('Authorization', `Bearer ${citizen1Token}`);
    assert.equal(deleteRes.status, 200);
  });

  it('supports admin dashboard stats, user/official management, and category CRUD', async () => {
    const dashRes = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(dashRes.status, 200);
    assert.ok(dashRes.body.overview.totalComplaints >= 1);
    assert.ok(Array.isArray(dashRes.body.categoryBreakdown));
    assert.ok(Array.isArray(dashRes.body.statusBreakdown));

    const createOffRes = await request(app)
      .post('/api/admin/officials')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Official Two',
        email: createdOfficialEmail,
        password: 'Password123',
        phone: '9876500099',
        department: 'BESCOM',
        area: 'Whitefield',
      });
    assert.equal(createOffRes.status, 201);
    assert.equal(createOffRes.body.user.role, 'official');

    const updateUserRes = await request(app)
      .put(`/api/admin/users/${createOffRes.body.user._id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ isActive: false, area: 'Hebbal' });
    assert.equal(updateUserRes.status, 200);
    assert.equal(updateUserRes.body.user.isActive, false);
    assert.equal(updateUserRes.body.user.area, 'Hebbal');

    const officialsRes = await request(app)
      .get('/api/admin/officials')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(officialsRes.status, 200);
    assert.ok(officialsRes.body.officials.length >= 2);

    const catCreateRes = await request(app)
      .post('/api/admin/categories')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: `Lake Pollution ${runId}`, description: 'Foam or waste in lakes' });
    assert.equal(catCreateRes.status, 201);
    createdCategoryId = catCreateRes.body.category._id;

    const catUpdateRes = await request(app)
      .put(`/api/admin/categories/${createdCategoryId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ isActive: false });
    assert.equal(catUpdateRes.status, 200);
    assert.equal(catUpdateRes.body.category.isActive, false);

    const catDeleteRes = await request(app)
      .delete(`/api/admin/categories/${createdCategoryId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(catDeleteRes.status, 200);
    createdCategoryId = '';
  });
});
