import { connectDb, disconnectDb } from '../config/db.js';
import { env, salonDefaults } from '../config/env.js';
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
} from '../models/index.js';
import { hashPassword } from '../utils/hash.util.js';
import { parseAppointmentDate } from '../utils/time.util.js';

const SEED_PASSWORD = 'Password123!';

const DEFAULT_SERVICES = [
  { name: 'Haircut', durationMinutes: 30, price: 500 },
  { name: 'Facial', durationMinutes: 60, price: 1200 },
  { name: 'Hair Color', durationMinutes: 120, price: 2500 },
] as const;

async function seed(): Promise<void> {
  await connectDb();
  console.log(`Seeding database: ${env.MONGODB_URI}`);

  await Promise.all([
    UserModel.deleteMany({}),
    SalonModel.deleteMany({}),
    PlanModel.deleteMany({}),
    ServiceModel.deleteMany({}),
    SubscriptionHistoryModel.deleteMany({}),
    ClientModel.deleteMany({}),
    StaffModel.deleteMany({}),
    AppointmentModel.deleteMany({}),
    AttendanceModel.deleteMany({}),
  ]);

  const plan = await PlanModel.create({
    name: 'Starter',
    description: 'Default assessment plan',
    price: 999,
    durationInDays: 30,
    maxStaff: 5,
    maxAppointments: 200,
    features: ['appointments', 'clients', 'attendance'],
    isActive: true,
  });

  const now = new Date();
  const end = new Date(now);
  end.setUTCDate(end.getUTCDate() + plan.durationInDays);

  const salon = await SalonModel.create({
    name: 'Glow Studio',
    address: '123 Fashion Street, Mumbai',
    latitude: salonDefaults.latitude,
    longitude: salonDefaults.longitude,
    allowedRadius: salonDefaults.allowedRadius,
    openingHour: salonDefaults.openingHour,
    closingHour: salonDefaults.closingHour,
    currentPlan: plan._id,
    subscriptionStartDate: now,
    subscriptionEndDate: end,
    subscriptionStatus: 'ACTIVE',
    isActive: true,
  });

  const services = await ServiceModel.insertMany(
    DEFAULT_SERVICES.map((s) => ({
      salonId: salon._id,
      name: s.name,
      durationMinutes: s.durationMinutes,
      price: s.price,
      isActive: true,
    })),
  );

  const haircut = services.find((s) => s.name === 'Haircut')!;
  const facial = services.find((s) => s.name === 'Facial')!;

  const passwordHash = await hashPassword(SEED_PASSWORD);

  const superAdmin = await UserModel.create({
    name: 'Super Admin',
    email: 'superadmin@salon.test',
    passwordHash,
    role: 'SUPER_ADMIN',
    salonId: null,
    isActive: true,
  });

  const owner = await UserModel.create({
    name: 'Salon Owner',
    email: 'owner@salon.test',
    passwordHash,
    role: 'SALON_OWNER',
    salonId: salon._id,
    isActive: true,
  });

  const receptionist = await UserModel.create({
    name: 'Front Desk',
    email: 'receptionist@salon.test',
    passwordHash,
    role: 'RECEPTIONIST',
    salonId: salon._id,
    isActive: true,
  });

  const alex = await StaffModel.create({
    salonId: salon._id,
    name: 'Alex Stylist',
    phone: '9000000001',
    email: 'alex@salon.test',
    userId: receptionist._id,
    specialties: ['Haircut', 'Hair Color'],
    isActive: true,
  });

  const sam = await StaffModel.create({
    salonId: salon._id,
    name: 'Sam Colorist',
    phone: '9000000003',
    email: 'sam@salon.test',
    specialties: ['Hair Color', 'Facial'],
    isActive: true,
  });

  const jamie = await ClientModel.create({
    salonId: salon._id,
    name: 'Jamie Client',
    phone: '9000000002',
    email: 'jamie@client.test',
    notes: 'Seed client',
    isActive: true,
  });

  const priya = await ClientModel.create({
    salonId: salon._id,
    name: 'Priya Patel',
    phone: '9000000004',
    email: 'priya@client.test',
    notes: 'Prefers afternoon slots',
    isActive: true,
  });

  await SubscriptionHistoryModel.create({
    salonId: salon._id,
    planId: plan._id,
    action: 'ASSIGN',
    startDate: now,
    endDate: end,
    price: plan.price,
    performedBy: superAdmin._id,
    notes: 'Initial seed assignment',
  });

  /** Demo day far ahead so it stays useful for manual conflict testing */
  const demoDate = parseAppointmentDate('2030-08-15');

  const conflictSlot = await AppointmentModel.create({
    salonId: salon._id,
    client: jamie._id,
    service: haircut._id,
    staff: alex._id,
    date: demoDate,
    startTime: '10:00',
    endTime: '10:30',
    status: 'CONFIRMED',
    notes: 'Seed: re-booking Alex at 10:00–10:30 on 2030-08-15 will STAFF_CONFLICT',
  });

  await AppointmentModel.create({
    salonId: salon._id,
    client: priya._id,
    service: facial._id,
    staff: sam._id,
    date: demoDate,
    startTime: '14:00',
    endTime: '15:00',
    status: 'PENDING',
    notes: 'Seed sample afternoon facial',
  });

  const insideLat = salon.latitude;
  const insideLng = salon.longitude;
  const outsideLat = salon.latitude + 0.003;
  const outsideLng = salon.longitude;

  console.log('\n========== SEED COMPLETE ==========');
  console.log(`Salon: ${salon.name} (${salon._id.toString()})`);
  console.log(`Plan:  ${plan.name} (${plan._id.toString()})`);
  console.log(`Hours: ${salon.openingHour}–${salon.closingHour}`);
  console.log(
    `Geo:   lat=${salon.latitude}, lng=${salon.longitude}, allowedRadius=${salon.allowedRadius}m`,
  );
  console.log(`  Test INSIDE:  { "latitude": ${insideLat}, "longitude": ${insideLng} }`);
  console.log(`  Test OUTSIDE: { "latitude": ${outsideLat}, "longitude": ${outsideLng} }`);
  console.log(`Services: ${services.map((s) => s.name).join(', ')}`);
  console.log(`Staff:   ${alex.name}, ${sam.name}`);
  console.log(`Clients: ${jamie.name}, ${priya.name}`);
  console.log(
    `Demo conflict slot: ${conflictSlot._id.toString()} — Alex Haircut 2030-08-15 10:00–10:30 (CONFIRMED)`,
  );
  console.log('  Re-POST same staff/date/startTime → expect STAFF_CONFLICT');
  console.log('\nTest credentials (password for all):');
  console.log(`  SUPER_ADMIN   ${superAdmin.email} / ${SEED_PASSWORD}`);
  console.log(`  SALON_OWNER   ${owner.email} / ${SEED_PASSWORD}`);
  console.log(`  RECEPTIONIST  ${receptionist.email} / ${SEED_PASSWORD}`);
  console.log('===================================\n');

  await disconnectDb();
}

seed().catch(async (err) => {
  console.error('Seed failed:', err);
  try {
    await disconnectDb();
  } catch {
    /* ignore */
  }
  process.exit(1);
});
