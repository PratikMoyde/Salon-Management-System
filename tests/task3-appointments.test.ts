import { beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { AppointmentModel } from '../src/models/Appointment.js';
import { STAFF_CONFLICT_MESSAGE } from '../src/services/appointment.service.js';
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
  return res.body.data.token as string;
}

const BOOK_DATE = '2030-06-15';

describe('Task 3 — appointments', () => {
  beforeEach(async () => {
    await AppointmentModel.deleteMany({});
  });

  it('rejects overlapping appointment for same staff with STAFF_CONFLICT', async () => {
    const { app, receptionistAEmail, clientAId, staffAId, haircutAId } = getFixtures();
    const token = await login(receptionistAEmail);

    const first = await request(app)
      .post('/appointments')
      .set('Authorization', `Bearer ${token}`)
      .send({
        client: clientAId,
        service: haircutAId,
        staff: staffAId,
        date: BOOK_DATE,
        startTime: '10:00',
      });
    expect(first.status).toBe(201);
    expect(first.body.data.endTime).toBe('10:30');

    // Facial is 60m — use haircut overlap: book 10:15 with 30m → 10:15–10:45 overlaps 10:00–10:30
    const conflict = await request(app)
      .post('/appointments')
      .set('Authorization', `Bearer ${token}`)
      .send({
        client: clientAId,
        service: haircutAId,
        staff: staffAId,
        date: BOOK_DATE,
        startTime: '10:15',
      });

    expect(conflict.status).toBe(409);
    expect(conflict.body.error).toBe('STAFF_CONFLICT');
    expect(conflict.body.message).toBe(STAFF_CONFLICT_MESSAGE);
  });

  it('accepts back-to-back non-overlapping appointments', async () => {
    const { app, receptionistAEmail, clientAId, staffAId, haircutAId } = getFixtures();
    const token = await login(receptionistAEmail);

    const a = await request(app)
      .post('/appointments')
      .set('Authorization', `Bearer ${token}`)
      .send({
        client: clientAId,
        service: haircutAId,
        staff: staffAId,
        date: BOOK_DATE,
        startTime: '10:00',
      });
    expect(a.status).toBe(201);
    expect(a.body.data.endTime).toBe('10:30');

    const b = await request(app)
      .post('/appointments')
      .set('Authorization', `Bearer ${token}`)
      .send({
        client: clientAId,
        service: haircutAId,
        staff: staffAId,
        date: BOOK_DATE,
        startTime: '10:30',
      });
    expect(b.status).toBe(201);
    expect(b.body.data.startTime).toBe('10:30');
    expect(b.body.data.endTime).toBe('11:00');
  });

  it('rejects appointment outside working hours', async () => {
    const { app, receptionistAEmail, clientAId, staffAId, haircutAId } = getFixtures();
    const token = await login(receptionistAEmail);

    const res = await request(app)
      .post('/appointments')
      .set('Authorization', `Bearer ${token}`)
      .send({
        client: clientAId,
        service: haircutAId,
        staff: staffAId,
        date: BOOK_DATE,
        startTime: '19:45',
      });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('VALIDATION_ERROR');
  });

  it('cancelled appointment no longer blocks the slot', async () => {
    const { app, receptionistAEmail, clientAId, staffAId, haircutAId } = getFixtures();
    const token = await login(receptionistAEmail);

    const created = await request(app)
      .post('/appointments')
      .set('Authorization', `Bearer ${token}`)
      .send({
        client: clientAId,
        service: haircutAId,
        staff: staffAId,
        date: BOOK_DATE,
        startTime: '11:00',
      });
    expect(created.status).toBe(201);

    const cancelled = await request(app)
      .patch(`/appointments/${created.body.data.id}/status`)
      .set('Authorization', `Bearer ${token}`)
      .send({ status: 'CANCELLED' });
    expect(cancelled.status).toBe(200);

    const again = await request(app)
      .post('/appointments')
      .set('Authorization', `Bearer ${token}`)
      .send({
        client: clientAId,
        service: haircutAId,
        staff: staffAId,
        date: BOOK_DATE,
        startTime: '11:00',
      });
    expect(again.status).toBe(201);
  });

  it('Receptionist can create/view appointments but cannot touch plans', async () => {
    const { app, receptionistAEmail, clientAId, staffAId, haircutAId } = getFixtures();
    const token = await login(receptionistAEmail);

    const created = await request(app)
      .post('/appointments')
      .set('Authorization', `Bearer ${token}`)
      .send({
        client: clientAId,
        service: haircutAId,
        staff: staffAId,
        date: BOOK_DATE,
        startTime: '12:00',
      });
    expect(created.status).toBe(201);

    const list = await request(app)
      .get(`/appointments?date=${BOOK_DATE}`)
      .set('Authorization', `Bearer ${token}`);
    expect(list.status).toBe(200);
    expect(list.body.data.length).toBeGreaterThan(0);

    const plans = await request(app)
      .get('/plans')
      .set('Authorization', `Bearer ${token}`);
    expect(plans.status).toBe(403);
    expect(plans.body.error).toBe('FORBIDDEN');

    const sub = await request(app)
      .get('/subscription')
      .set('Authorization', `Bearer ${token}`);
    expect(sub.status).toBe(403);
  });

  it('Salon A cannot use Salon B client/staff/service', async () => {
    const {
      app,
      ownerAEmail,
      clientBId,
      staffBId,
      serviceBId,
      clientAId,
      staffAId,
      haircutAId,
    } = getFixtures();
    const token = await login(ownerAEmail);

    const badClient = await request(app)
      .post('/appointments')
      .set('Authorization', `Bearer ${token}`)
      .send({
        client: clientBId,
        service: haircutAId,
        staff: staffAId,
        date: BOOK_DATE,
        startTime: '13:00',
      });
    expect(badClient.status).toBe(404);

    const badStaff = await request(app)
      .post('/appointments')
      .set('Authorization', `Bearer ${token}`)
      .send({
        client: clientAId,
        service: haircutAId,
        staff: staffBId,
        date: BOOK_DATE,
        startTime: '13:00',
      });
    expect(badStaff.status).toBe(404);

    const badService = await request(app)
      .post('/appointments')
      .set('Authorization', `Bearer ${token}`)
      .send({
        client: clientAId,
        service: serviceBId,
        staff: staffAId,
        date: BOOK_DATE,
        startTime: '13:00',
      });
    expect(badService.status).toBe(404);
  });

  it('dashboard returns role-aware payload', async () => {
    const { app, ownerAEmail, superAdminEmail, receptionistAEmail } = getFixtures();

    const ownerToken = await login(ownerAEmail);
    const ownerDash = await request(app)
      .get('/dashboard')
      .set('Authorization', `Bearer ${ownerToken}`);
    expect(ownerDash.status).toBe(200);
    expect(ownerDash.body.data.scope).toBe('salon');
    expect(ownerDash.body.data.todayAppointmentCount).toBeDefined();
    expect(ownerDash.body.data.subscription.status).toBeDefined();
    expect(ownerDash.body.data.attendance).toBeDefined();

    const adminToken = await login(superAdminEmail);
    const adminDash = await request(app)
      .get('/dashboard')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(adminDash.status).toBe(200);
    expect(adminDash.body.data.scope).toBe('cross-salon');
    expect(adminDash.body.data.attendance.status).toBe('NOT_APPLICABLE');

    const recToken = await login(receptionistAEmail);
    const recDash = await request(app)
      .get('/dashboard')
      .set('Authorization', `Bearer ${recToken}`);
    expect(recDash.status).toBe(200);
    expect(recDash.body.data.scope).toBe('salon');
  });
});
