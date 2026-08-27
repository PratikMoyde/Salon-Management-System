import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { SUBSCRIPTION_EXPIRED_MESSAGE } from '../src/types/enums.js';
import { SalonModel } from '../src/models/Salon.js';
import { StaffModel } from '../src/models/Staff.js';
import {
  getFixtures,
  TEST_PASSWORD,
  useSharedFixtures,
} from './helpers/setup.js';

useSharedFixtures();

async function login(email: string): Promise<string> {
  const { app } = getFixtures();
  const res = await request(app).post('/auth/login').send({
    email,
    password: TEST_PASSWORD,
  });
  expect(res.status).toBe(200);
  expect(res.body.data.token).toBeTruthy();
  return res.body.data.token as string;
}

describe('Task 2 — auth, RBAC, tenant, subscription', () => {
  it('logs in all three roles and returns JWT + user info', async () => {
    const { app, superAdminEmail, ownerAEmail, receptionistAEmail, salonAId } =
      getFixtures();

    const admin = await request(app).post('/auth/login').send({
      email: superAdminEmail,
      password: TEST_PASSWORD,
    });
    expect(admin.status).toBe(200);
    expect(admin.body.data.user.role).toBe('SUPER_ADMIN');
    expect(admin.body.data.user.salonId).toBeNull();
    expect(admin.body.data.token).toBeTruthy();

    const owner = await request(app).post('/auth/login').send({
      email: ownerAEmail,
      password: TEST_PASSWORD,
    });
    expect(owner.status).toBe(200);
    expect(owner.body.data.user.role).toBe('SALON_OWNER');
    expect(owner.body.data.user.salonId).toBe(salonAId);

    const rec = await request(app).post('/auth/login').send({
      email: receptionistAEmail,
      password: TEST_PASSWORD,
    });
    expect(rec.status).toBe(200);
    expect(rec.body.data.user.role).toBe('RECEPTIONIST');
  });

  it('rejects wrong-role token on Plans endpoint (Receptionist → GET /plans)', async () => {
    const { app, receptionistAEmail } = getFixtures();
    const token = await login(receptionistAEmail);

    const res = await request(app)
      .get('/plans')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
    expect(res.body.error).toBe('FORBIDDEN');
  });

  it('enforces tenant isolation — Salon A cannot read Salon B client', async () => {
    const { app, ownerAEmail, clientBId } = getFixtures();
    const token = await login(ownerAEmail);

    const byId = await request(app)
      .get(`/clients/${clientBId}`)
      .set('Authorization', `Bearer ${token}`);

    expect(byId.status).toBe(404);
    expect(byId.body.error).toBe('NOT_FOUND');

    const list = await request(app)
      .get('/clients')
      .set('Authorization', `Bearer ${token}`);

    expect(list.status).toBe(200);
    const ids = (list.body.data as Array<{ id: string }>).map((c) => c.id);
    expect(ids).not.toContain(clientBId);
  });

  it('blocks gated action when subscription is expired', async () => {
    const { app, ownerAEmail, salonAId } = getFixtures();

    await SalonModel.findByIdAndUpdate(salonAId, {
      subscriptionEndDate: new Date(Date.now() - 24 * 60 * 60 * 1000),
      subscriptionStatus: 'EXPIRED',
    });

    const token = await login(ownerAEmail);
    const res = await request(app)
      .get('/dashboard')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
    expect(res.body.error).toBe('SUBSCRIPTION_EXPIRED');
    expect(res.body.message).toBe(SUBSCRIPTION_EXPIRED_MESSAGE);

    // restore active for remaining tests
    await SalonModel.findByIdAndUpdate(salonAId, {
      subscriptionEndDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      subscriptionStatus: 'ACTIVE',
    });
  });

  it('assign/renew writes SubscriptionHistory and updates salon', async () => {
    const { app, superAdminEmail, salonAId, planId } = getFixtures();
    const token = await login(superAdminEmail);

    const res = await request(app)
      .post(`/salons/${salonAId}/subscription`)
      .set('Authorization', `Bearer ${token}`)
      .send({ planId, action: 'RENEW' });

    expect(res.status).toBe(200);
    expect(res.body.data.historyId).toBeTruthy();
    expect(res.body.data.subscriptionStatus).toBe('ACTIVE');

    const history = await request(app)
      .get(`/subscription-history?salonId=${salonAId}`)
      .set('Authorization', `Bearer ${token}`);

    expect(history.status).toBe(200);
    expect(Array.isArray(history.body.data)).toBe(true);
    expect(history.body.data.length).toBeGreaterThan(0);
    expect(history.body.data[0].price).toBeDefined();
    expect(['ASSIGN', 'RENEW', 'UPGRADE']).toContain(history.body.data[0].action);
  });

  it('enforces PLAN_LIMIT_REACHED on staff create', async () => {
    const { app, ownerAEmail, salonAId } = getFixtures();

    await StaffModel.deleteMany({ salonId: salonAId });
    await StaffModel.create([
      { salonId: salonAId, name: 'S1', isActive: true },
      { salonId: salonAId, name: 'S2', isActive: true },
    ]);

    const token = await login(ownerAEmail);
    const res = await request(app)
      .post('/staff')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'S3' });

    expect(res.status).toBe(403);
    expect(res.body.error).toBe('PLAN_LIMIT_REACHED');
  });

  it('Salon Owner can view own subscription', async () => {
    const { app, ownerAEmail, salonAId } = getFixtures();
    const token = await login(ownerAEmail);

    const res = await request(app)
      .get('/subscription')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.data.salonId).toBe(salonAId);
    expect(res.body.data.currentPlan).toBeTruthy();
  });
});
