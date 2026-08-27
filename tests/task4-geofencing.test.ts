import { beforeEach, describe, expect, it } from 'vitest';
import request from 'supertest';
import { AttendanceModel } from '../src/models/Attendance.js';
import { SalonModel } from '../src/models/Salon.js';
import { OUT_OF_RANGE_MESSAGE } from '../src/services/geo.service.js';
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

describe('Task 4 — geo-fencing check-in', () => {
  beforeEach(async () => {
    await AttendanceModel.deleteMany({});
  });

  it('accepts check-in within radius and records attendance', async () => {
    const { app, ownerAEmail, salonAId } = getFixtures();
    const salon = await SalonModel.findById(salonAId);
    expect(salon).toBeTruthy();

    const token = await login(ownerAEmail);
    const res = await request(app)
      .post('/attendance/check-in')
      .set('Authorization', `Bearer ${token}`)
      .send({
        latitude: salon!.latitude,
        longitude: salon!.longitude,
      });

    expect(res.status).toBe(201);
    expect(res.body.data.status).toBe('CHECKED_IN');
    expect(res.body.data.salonId).toBe(salonAId);
    expect(res.body.data.distance).toBeLessThanOrEqual(salon!.allowedRadius);
    expect(res.body.data.userId).toBeTruthy();

    const count = await AttendanceModel.countDocuments({ salonId: salonAId });
    expect(count).toBe(1);

    const today = await request(app)
      .get('/attendance/today')
      .set('Authorization', `Bearer ${token}`);
    expect(today.status).toBe(200);
    expect(today.body.data.checkedIn).toBe(true);
    expect(today.body.data.status).toBe('CHECKED_IN');
  });

  it('rejects out-of-range check-in with OUT_OF_RANGE and does not persist', async () => {
    const { app, ownerAEmail, salonAId } = getFixtures();
    const salon = await SalonModel.findById(salonAId);

    const token = await login(ownerAEmail);
    const res = await request(app)
      .post('/attendance/check-in')
      .set('Authorization', `Bearer ${token}`)
      .send({
        // ~330m+ north — outside 200m radius
        latitude: salon!.latitude + 0.003,
        longitude: salon!.longitude,
      });

    expect(res.status).toBe(403);
    expect(res.body.error).toBe('OUT_OF_RANGE');
    expect(res.body.message).toBe(OUT_OF_RANGE_MESSAGE);

    const count = await AttendanceModel.countDocuments({ salonId: salonAId });
    expect(count).toBe(0);
  });

  it('returns 400 for missing/invalid coordinates (not 500)', async () => {
    const { app, ownerAEmail } = getFixtures();
    const token = await login(ownerAEmail);

    const missing = await request(app)
      .post('/attendance/check-in')
      .set('Authorization', `Bearer ${token}`)
      .send({});
    expect(missing.status).toBe(400);
    expect(missing.body.error).toBe('VALIDATION_ERROR');

    const bad = await request(app)
      .post('/attendance/check-in')
      .set('Authorization', `Bearer ${token}`)
      .send({ latitude: 'x', longitude: 1 });
    expect(bad.status).toBe(400);
    expect(bad.body.error).toBe('VALIDATION_ERROR');

    const outOfBounds = await request(app)
      .post('/attendance/check-in')
      .set('Authorization', `Bearer ${token}`)
      .send({ latitude: 120, longitude: 0 });
    expect(outOfBounds.status).toBe(400);
  });

  it('ignores client-supplied salon location/radius and uses JWT salon only', async () => {
    const { app, ownerAEmail, salonAId, salonBId } = getFixtures();
    const salonA = await SalonModel.findById(salonAId);
    const salonB = await SalonModel.findById(salonBId);

    // Move far from A but claim B's coordinates in body — still evaluated against A
    const token = await login(ownerAEmail);
    const res = await request(app)
      .post('/attendance/check-in')
      .set('Authorization', `Bearer ${token}`)
      .send({
        latitude: salonB!.latitude + 1,
        longitude: salonB!.longitude + 1,
        salonId: salonBId,
        allowedRadius: 999999,
        salonLatitude: salonB!.latitude,
        salonLongitude: salonB!.longitude,
      });

    // Extra fields rejected by validation OR out of range for salon A
    expect([400, 403]).toContain(res.status);
    if (res.status === 400) {
      expect(res.body.error).toBe('VALIDATION_ERROR');
    } else {
      expect(res.body.error).toBe('OUT_OF_RANGE');
    }

    // Inside A's coords still works (without spoof fields)
    const ok = await request(app)
      .post('/attendance/check-in')
      .set('Authorization', `Bearer ${token}`)
      .send({
        latitude: salonA!.latitude,
        longitude: salonA!.longitude,
      });
    expect(ok.status).toBe(201);
    expect(ok.body.data.salonId).toBe(salonAId);
  });
});
