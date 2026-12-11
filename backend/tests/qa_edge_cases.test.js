const path = require('path');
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

const runId = Date.now();
const citizenEmail = `qa.cit.${runId}@civicfix.test`;
const inactiveOfficialEmail = `qa.off.${runId}@civicfix.test`;
const adminEmail = `qa.adm.${runId}@civicfix.test`;

let citizenToken = '';
let citizenId = '';
let inactiveOfficialId = '';
let adminToken = '';
let adminId = '';
let complaintId = '';
let categoryId = '';

describe('Phase 7: QA Edge Cases, Validation & Security Boundaries', () => {
  before(async () => {
    await connectDB();

    const citRes = await request(app).post('/api/auth/register').send({
      name: 'QA Citizen',
      email: citizenEmail,
      password: 'Password123',
      phone: '9876511111',
      area: 'HSR Layout',
    });
    citizenToken = citRes.body.token;
    citizenId = citRes.body.user._id;

    const offUser = await User.create({
      name: 'QA Inactive Official',
      email: inactiveOfficialEmail,
      password: 'Password123',
      phone: '9876511112',
      role: 'official',
      isActive: false,
    });
    inactiveOfficialId = offUser._id.toString();

    const admUser = await User.create({
      name: 'QA Admin',
      email: adminEmail,
      password: 'Password123',
      phone: '9876511113',
      role: 'admin',
    });
    adminId = admUser._id.toString();

    const admLogin = await request(app).post('/api/auth/login').send({
      email: adminEmail,
      password: 'Password123',
    });
    adminToken = admLogin.body.token;

    const compRes = await request(app)
      .post('/api/complaints')
      .set('Authorization', `Bearer ${citizenToken}`)
      .send({
        title: 'QA Drainage block near HSR Sector 1',
        description: 'Stormwater drain overflowing after rain near Agara lake road.',
        category: 'Drainage Problems',
        location: '27th Main, Sector 1',
        area: 'HSR Layout',
      });
    complaintId = compRes.body.complaint._id;
  });

  after(async () => {
    await Complaint.deleteMany({ _id: complaintId });
    await User.deleteMany({
      email: { $in: [citizenEmail, inactiveOfficialEmail, adminEmail] },
    });
    if (categoryId) await Category.deleteOne({ _id: categoryId });
    await mongoose.connection.close();
  });

  it('returns 400 for malformed ObjectId and 404 for unknown IDs or routes', async () => {
    const badIdRes = await request(app)
      .get('/api/complaints/invalid-object-id')
      .set('Authorization', `Bearer ${citizenToken}`);
    assert.equal(badIdRes.status, 400);
    assert.equal(badIdRes.body.success, false);

    const notFoundRes = await request(app)
      .get('/api/complaints/64b1234567890abcdef12345')
      .set('Authorization', `Bearer ${citizenToken}`);
    assert.equal(notFoundRes.status, 404);

    const unknownRouteRes = await request(app).get('/api/does-not-exist');
    assert.equal(unknownRouteRes.status, 404);
    assert.equal(unknownRouteRes.body.success, false);
  });

  it('rejects oversized image uploads over MAX_FILE_SIZE_MB with 400', async () => {
    const bigBuffer = Buffer.alloc(6 * 1024 * 1024, 0); // 6 MB > 5 MB limit
    const res = await request(app)
      .post('/api/complaints')
      .set('Authorization', `Bearer ${citizenToken}`)
      .field('title', 'Oversized image test complaint')
      .field('description', 'Testing that files larger than 5MB are rejected cleanly.')
      .field('category', 'Drainage Problems')
      .field('location', '27th Main')
      .field('area', 'HSR Layout')
      .attach('image', bigBuffer, { filename: 'huge.png', contentType: 'image/png' });

    assert.equal(res.status, 400);
    assert.match(res.body.message, /too large/i);
  });

  it('prevents assigning complaints to a citizen or an inactive official', async () => {
    const assignCitizenRes = await request(app)
      .patch(`/api/complaints/${complaintId}/assign`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ officialId: citizenId });
    assert.equal(assignCitizenRes.status, 400);

    const assignInactiveRes = await request(app)
      .patch(`/api/complaints/${complaintId}/assign`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ officialId: inactiveOfficialId });
    assert.equal(assignInactiveRes.status, 400);
  });

  it('prevents admin from deactivating, demoting, or deleting themselves', async () => {
    const deactivateSelf = await request(app)
      .put(`/api/admin/users/${adminId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ isActive: false });
    assert.equal(deactivateSelf.status, 400);

    const demoteSelf = await request(app)
      .put(`/api/admin/users/${adminId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ role: 'citizen' });
    assert.equal(demoteSelf.status, 400);

    const deleteSelf = await request(app)
      .delete(`/api/admin/users/${adminId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(deleteSelf.status, 400);
  });

  it('prevents duplicate categories case-insensitively and supports search pagination', async () => {
    const catName = `QA Noise Issue ${runId}`;
    const c1 = await request(app)
      .post('/api/admin/categories')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: catName });
    assert.equal(c1.status, 201);
    categoryId = c1.body.category._id;

    const c2 = await request(app)
      .post('/api/admin/categories')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ name: catName.toLowerCase() });
    assert.equal(c2.status, 409);

    const searchRes = await request(app)
      .get('/api/complaints?search=HSR&page=1&limit=1')
      .set('Authorization', `Bearer ${citizenToken}`);
    assert.equal(searchRes.status, 200);
    assert.equal(searchRes.body.page, 1);
    assert.equal(searchRes.body.complaints.length, 1);
  });

  it('blocks deactivated users from both login and existing JWT usage', async () => {
    await request(app)
      .put(`/api/admin/users/${citizenId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ isActive: false });

    const meRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${citizenToken}`);
    assert.equal(meRes.status, 403);

    const loginRes = await request(app).post('/api/auth/login').send({
      email: citizenEmail,
      password: 'Password123',
    });
    assert.equal(loginRes.status, 403);
  });

  it('acknowledges authenticated logout cleanly', async () => {
    const res = await request(app)
      .post('/api/auth/logout')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
  });

  it('allows CORS for localhost, Vercel frontend URLs, and OPTIONS preflight', async () => {
    const localRes = await request(app)
      .get('/api/health')
      .set('Origin', 'http://localhost:5173');
    assert.equal(localRes.status, 200);
    assert.equal(localRes.headers['access-control-allow-origin'], 'http://localhost:5173');

    const vercelRes = await request(app)
      .options('/api/auth/login')
      .set('Origin', 'https://bengaluru-civicfix-frontend.vercel.app')
      .set('Access-Control-Request-Method', 'POST');
    assert.equal(vercelRes.status, 204);
    assert.equal(
      vercelRes.headers['access-control-allow-origin'],
      'https://bengaluru-civicfix-frontend.vercel.app'
    );
  });
});
