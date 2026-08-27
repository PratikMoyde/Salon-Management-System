import { afterAll, beforeAll } from 'vitest';
import type { Express } from 'express';
import { createApp } from '../../src/app.js';
import { connectDb, disconnectDb } from '../../src/config/db.js';
import { salonDefaults } from '../../src/config/env.js';
import {
  AppointmentModel,
  AttendanceModel,
  ClientModel,
  PlanModel,
  SalonModel,
  ServiceModel,
  StaffModel,
  SubscriptionHistoryModel,
  UserModel,
} from '../../src/models/index.js';
import { hashPassword } from '../../src/utils/hash.util.js';

export const TEST_PASSWORD = 'Password123!';

export interface TestFixtures {
  app: Express;
  planId: string;
  salonAId: string;
  salonBId: string;
  superAdminEmail: string;
  ownerAEmail: string;
  ownerBEmail: string;
  receptionistAEmail: string;
  clientAId: string;
  clientBId: string;
  staffAId: string;
  staffBId: string;
  serviceAId: string;
  serviceBId: string;
  haircutAId: string;
}

let fixtures: TestFixtures | null = null;

export async function setupTestDb(): Promise<TestFixtures> {
  await connectDb();

  await Promise.all([
    UserModel.deleteMany({}),
    SalonModel.deleteMany({}),
    PlanModel.deleteMany({}),
    ClientModel.deleteMany({}),
    StaffModel.deleteMany({}),
    ServiceModel.deleteMany({}),
    AppointmentModel.deleteMany({}),
    AttendanceModel.deleteMany({}),
    SubscriptionHistoryModel.deleteMany({}),
  ]);

  const plan = await PlanModel.create({
    name: 'Test Plan',
    description: 'test',
    price: 100,
    durationInDays: 30,
    maxStaff: 2,
    maxAppointments: 50,
    isActive: true,
  });

  const now = new Date();
  const end = new Date(now);
  end.setUTCDate(end.getUTCDate() + 30);

  const salonA = await SalonModel.create({
    name: 'Salon A',
    address: 'A',
    latitude: salonDefaults.latitude,
    longitude: salonDefaults.longitude,
    allowedRadius: salonDefaults.allowedRadius,
    openingHour: '09:00',
    closingHour: '20:00',
    currentPlan: plan._id,
    subscriptionStartDate: now,
    subscriptionEndDate: end,
    subscriptionStatus: 'ACTIVE',
  });

  const salonB = await SalonModel.create({
    name: 'Salon B',
    address: 'B',
    latitude: salonDefaults.latitude + 0.01,
    longitude: salonDefaults.longitude + 0.01,
    allowedRadius: salonDefaults.allowedRadius,
    openingHour: '09:00',
    closingHour: '20:00',
    currentPlan: plan._id,
    subscriptionStartDate: now,
    subscriptionEndDate: end,
    subscriptionStatus: 'ACTIVE',
  });

  const passwordHash = await hashPassword(TEST_PASSWORD);

  await UserModel.create({
    name: 'Super',
    email: 'super@test.local',
    passwordHash,
    role: 'SUPER_ADMIN',
    salonId: null,
  });

  await UserModel.create({
    name: 'Owner A',
    email: 'ownera@test.local',
    passwordHash,
    role: 'SALON_OWNER',
    salonId: salonA._id,
  });

  await UserModel.create({
    name: 'Owner B',
    email: 'ownerb@test.local',
    passwordHash,
    role: 'SALON_OWNER',
    salonId: salonB._id,
  });

  await UserModel.create({
    name: 'Receptionist A',
    email: 'reca@test.local',
    passwordHash,
    role: 'RECEPTIONIST',
    salonId: salonA._id,
  });

  const [clientA, clientB] = await Promise.all([
    ClientModel.create({
      salonId: salonA._id,
      name: 'Client A',
      phone: '111',
    }),
    ClientModel.create({
      salonId: salonB._id,
      name: 'Client B',
      phone: '9999999999',
      email: 'clientb@test.local',
    }),
  ]);

  const [staffA, staffB] = await Promise.all([
    StaffModel.create({ salonId: salonA._id, name: 'Staff A' }),
    StaffModel.create({ salonId: salonB._id, name: 'Staff B' }),
  ]);

  const [haircutA] = await ServiceModel.create([
    {
      salonId: salonA._id,
      name: 'Haircut',
      durationMinutes: 30,
      price: 500,
    },
    {
      salonId: salonA._id,
      name: 'Facial',
      durationMinutes: 60,
      price: 1200,
    },
    {
      salonId: salonB._id,
      name: 'Haircut',
      durationMinutes: 30,
      price: 500,
    },
  ]);

  const serviceB = await ServiceModel.findOne({ salonId: salonB._id, name: 'Haircut' });

  fixtures = {
    app: createApp(),
    planId: plan._id.toString(),
    salonAId: salonA._id.toString(),
    salonBId: salonB._id.toString(),
    superAdminEmail: 'super@test.local',
    ownerAEmail: 'ownera@test.local',
    ownerBEmail: 'ownerb@test.local',
    receptionistAEmail: 'reca@test.local',
    clientAId: clientA._id.toString(),
    clientBId: clientB._id.toString(),
    staffAId: staffA._id.toString(),
    staffBId: staffB._id.toString(),
    serviceAId: haircutA!._id.toString(),
    serviceBId: serviceB!._id.toString(),
    haircutAId: haircutA!._id.toString(),
  };

  return fixtures;
}

export async function teardownTestDb(): Promise<void> {
  await disconnectDb();
  fixtures = null;
}

export function getFixtures(): TestFixtures {
  if (!fixtures) throw new Error('Test fixtures not initialized');
  return fixtures;
}

export function useSharedFixtures(): void {
  beforeAll(async () => {
    await setupTestDb();
  }, 60_000);

  afterAll(async () => {
    await teardownTestDb();
  });
}
