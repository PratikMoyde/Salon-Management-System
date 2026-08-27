import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { AppointmentModel } from '../src/models/Appointment.js';
import { PlanModel } from '../src/models/Plan.js';
import { SalonModel } from '../src/models/Salon.js';
import {
  getFixtures,
  TEST_PASSWORD,
  useSharedFixtures,
} from './helpers/setup.js';

useSharedFixtures();

async function login(email: string, password = TEST_PASSWORD) {
  const { app } = getFixtures();
  return request(app).post('/auth/login').send({ email, password });
}

describe('Task 5 — auth polish', () => {
  it('rejects invalid credentials', async () => {
    const { ownerAEmail } = getFixtures();
    const res = await login(ownerAEmail, 'wrong-password');
    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
    expect(res.body.error).toBe('UNAUTHORIZED');
  });

  it('rejects missing and invalid bearer tokens', async () => {
    const { app } = getFixtures();

    const missing = await request(app).get('/auth/me');
    expect(missing.status).toBe(401);
    expect(missing.body.error).toBe('UNAUTHORIZED');

    const bad = await request(app)
      .get('/auth/me')
      .set('Authorization', 'Bearer not-a-jwt');
    expect(bad.status).toBe(401);
    expect(bad.body.error).toBe('UNAUTHORIZED');
  });

  it('logs in all three roles successfully', async () => {
    const { superAdminEmail, ownerAEmail, receptionistAEmail } = getFixtures();

    for (const [email, role] of [
      [superAdminEmail, 'SUPER_ADMIN'],
      [ownerAEmail, 'SALON_OWNER'],
      [receptionistAEmail, 'RECEPTIONIST'],
    ] as const) {
      const res = await login(email);
      expect(res.status).toBe(200);
      expect(res.body.data.user.role).toBe(role);
      expect(res.body.data.token).toBeTruthy();
    }
  });
});

describe('Task 5 — RBAC matrix samples', () => {
  it('blocks owner from plans and receptionist from subscription assign', async () => {
    const { app, ownerAEmail, receptionistAEmail, salonAId, planId } = getFixtures();

    const ownerToken = (await login(ownerAEmail)).body.data.token as string;
    const ownerPlans = await request(app)
      .get('/plans')
      .set('Authorization', `Bearer ${ownerToken}`);
    expect(ownerPlans.status).toBe(403);
    expect(ownerPlans.body.error).toBe('FORBIDDEN');

    const recToken = (await login(receptionistAEmail)).body.data.token as string;
    const recAssign = await request(app)
      .post(`/salons/${salonAId}/subscription`)
      .set('Authorization', `Bearer ${recToken}`)
      .send({ planId });
    expect(recAssign.status).toBe(403);
    expect(recAssign.body.error).toBe('FORBIDDEN');
  });

  it('blocks receptionist from creating staff', async () => {
    const { app, receptionistAEmail } = getFixtures();
    const token = (await login(receptionistAEmail)).body.data.token as string;
    const res = await request(app)
      .post('/staff')
      .set('Authorization', `Bearer ${token}`)
      .send({ name: 'Nope' });
    expect(res.status).toBe(403);
    expect(res.body.error).toBe('FORBIDDEN');
  });
});

describe('Task 5 — appointment plan limit', () => {
  it('returns PLAN_LIMIT_REACHED when maxAppointments exceeded', async () => {
    const {
      app,
      ownerAEmail,
      salonAId,
      clientAId,
      staffAId,
      haircutAId,
      planId,
    } = getFixtures();

    await PlanModel.findByIdAndUpdate(planId, { maxAppointments: 1 });
    await AppointmentModel.deleteMany({ salonId: salonAId });

    const salon = await SalonModel.findById(salonAId);
    await AppointmentModel.create({
      salonId: salonAId,
      client: clientAId,
      service: haircutAId,
      staff: staffAId,
      date: salon!.subscriptionStartDate,
      startTime: '09:00',
      endTime: '09:30',
      status: 'CONFIRMED',
    });

    const token = (await login(ownerAEmail)).body.data.token as string;
    const res = await request(app)
      .post('/appointments')
      .set('Authorization', `Bearer ${token}`)
      .send({
        client: clientAId,
        service: haircutAId,
        staff: staffAId,
        date: '2030-09-01',
        startTime: '11:00',
      });

    expect(res.status).toBe(403);
    expect(res.body.error).toBe('PLAN_LIMIT_REACHED');

    await PlanModel.findByIdAndUpdate(planId, { maxAppointments: 50 });
  });
});

describe('Task 5 — response shape', () => {
  it('success and error envelopes are consistent', async () => {
    const { app, ownerAEmail } = getFixtures();
    const ok = await login(ownerAEmail);
    expect(ok.body).toMatchObject({ success: true });
    expect(ok.body.data).toBeDefined();

    const fail = await login(ownerAEmail, 'bad');
    expect(fail.body).toMatchObject({
      success: false,
      error: 'UNAUTHORIZED',
    });
    expect(typeof fail.body.message).toBe('string');
    expect(fail.body.stack).toBeUndefined();
  });
});
