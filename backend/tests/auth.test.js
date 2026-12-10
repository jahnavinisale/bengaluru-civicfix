const path = require('path');
process.env.NODE_ENV = 'test';
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const { describe, it, before, after } = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const mongoose = require('mongoose');
const express = require('express');

const connectDB = require('../config/db');
const app = require('../app');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');
const { generateToken } = require('../utils/token');

const runId = Date.now();
const citizenEmail = `citizen.test.${runId}@civicfix.test`;
const adminEmail = `admin.test.${runId}@civicfix.test`;
const officialEmail = `official.test.${runId}@civicfix.test`;
const testEmails = [citizenEmail, adminEmail, officialEmail];

let citizenToken = '';

describe('Phase 3: Authentication & Role-Based Authorization', () => {
  before(async () => {
    await connectDB();
  });

  after(async () => {
    await User.deleteMany({ email: { $in: testEmails } });
    await mongoose.connection.close();
  });

  it('registers a new citizen and never exposes password or allows role escalation', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Test Citizen',
      email: citizenEmail,
      password: 'Password123',
      phone: '9876543210',
      area: 'Indiranagar',
      role: 'admin', // Attempted escalation should be ignored
    });

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.ok(res.body.token);
    assert.equal(res.body.user.email, citizenEmail);
    assert.equal(res.body.user.role, 'citizen');
    assert.equal(res.body.user.password, undefined);

    citizenToken = res.body.token;
  });

  it('rejects duplicate email registration with 409', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Duplicate Citizen',
      email: citizenEmail,
      password: 'Password123',
      phone: '9876543210',
    });

    assert.equal(res.status, 409);
    assert.equal(res.body.success, false);
  });

  it('rejects weak password or invalid inputs with 400', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'A',
      email: 'not-an-email',
      password: '123',
      phone: '12',
    });

    assert.equal(res.status, 400);
    assert.equal(res.body.success, false);
    assert.ok(Array.isArray(res.body.errors));
  });

  it('logs in with valid credentials and hides password hash', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: citizenEmail,
      password: 'Password123',
    });

    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.ok(res.body.token);
    assert.equal(res.body.user.password, undefined);
  });

  it('rejects invalid password with 401', async () => {
    const res = await request(app).post('/api/auth/login').send({
      email: citizenEmail,
      password: 'WrongPassword99',
    });

    assert.equal(res.status, 401);
    assert.equal(res.body.success, false);
  });

  it('protects GET /api/auth/me with JWT authentication', async () => {
    const unauthRes = await request(app).get('/api/auth/me');
    assert.equal(unauthRes.status, 401);

    const badTokenRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', 'Bearer invalid.jwt.token');
    assert.equal(badTokenRes.status, 401);

    const authRes = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${citizenToken}`);
    assert.equal(authRes.status, 200);
    assert.equal(authRes.body.user.email, citizenEmail);
    assert.equal(authRes.body.user.password, undefined);
  });

  it('allows updating own profile without changing role', async () => {
    const res = await request(app)
      .put('/api/auth/me')
      .set('Authorization', `Bearer ${citizenToken}`)
      .send({
        name: 'Updated Citizen',
        area: 'Koramangala',
        role: 'admin',
      });

    assert.equal(res.status, 200);
    assert.equal(res.body.user.name, 'Updated Citizen');
    assert.equal(res.body.user.area, 'Koramangala');
    assert.equal(res.body.user.role, 'citizen');
  });

  it('enforces role-based authorization middleware', async () => {
    const adminUser = await User.create({
      name: 'Test Admin',
      email: adminEmail,
      password: 'AdminPass123',
      phone: '9988776655',
      role: 'admin',
    });
    const officialUser = await User.create({
      name: 'Test Official',
      email: officialEmail,
      password: 'OfficialPass123',
      phone: '9988776644',
      role: 'official',
    });

    const adminToken = generateToken(adminUser);
    const officialToken = generateToken(officialUser);

    const rbacApp = express();
    rbacApp.get('/admin-only', protect, authorize('admin'), (_req, res) =>
      res.json({ ok: true })
    );
    rbacApp.get(
      '/official-or-admin',
      protect,
      authorize('official', 'admin'),
      (_req, res) => res.json({ ok: true })
    );

    const citizenAdminRes = await request(rbacApp)
      .get('/admin-only')
      .set('Authorization', `Bearer ${citizenToken}`);
    assert.equal(citizenAdminRes.status, 403);

    const officialAdminRes = await request(rbacApp)
      .get('/admin-only')
      .set('Authorization', `Bearer ${officialToken}`);
    assert.equal(officialAdminRes.status, 403);

    const adminRes = await request(rbacApp)
      .get('/admin-only')
      .set('Authorization', `Bearer ${adminToken}`);
    assert.equal(adminRes.status, 200);

    const officialRes = await request(rbacApp)
      .get('/official-or-admin')
      .set('Authorization', `Bearer ${officialToken}`);
    assert.equal(officialRes.status, 200);
  });
});
