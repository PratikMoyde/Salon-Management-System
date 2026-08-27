import { SalonModel } from '../models/Salon.js';
import { AttendanceModel } from '../models/Attendance.js';
import { StaffModel } from '../models/Staff.js';
import { ApiError } from '../utils/apiError.util.js';
import { haversineDistanceMeters } from '../utils/haversine.util.js';
import { endOfUtcDay, startOfUtcDay } from '../utils/time.util.js';

export const OUT_OF_RANGE_MESSAGE = "You are outside the salon's check-in radius.";

/**
 * Decision: rejected (out-of-range) check-ins are NOT persisted.
 * Only successful CHECKED_IN records are written. See docs/GEOFENCING.md.
 */
export async function checkIn(params: {
  userId: string;
  salonId: string;
  latitude: number;
  longitude: number;
}) {
  const salon = await SalonModel.findById(params.salonId);
  if (!salon || !salon.isActive) {
    throw new ApiError('NOT_FOUND', 'Salon not found');
  }

  // Salon location/radius always from DB — never from client
  const distance = haversineDistanceMeters(
    params.latitude,
    params.longitude,
    salon.latitude,
    salon.longitude,
  );

  if (distance > salon.allowedRadius) {
    throw new ApiError('OUT_OF_RANGE', OUT_OF_RANGE_MESSAGE);
  }

  const staff = await StaffModel.findOne({
    userId: params.userId,
    salonId: params.salonId,
    isActive: true,
  });

  const todayStart = startOfUtcDay();
  const todayEnd = endOfUtcDay();

  const existing = await AttendanceModel.findOne({
    userId: params.userId,
    salonId: params.salonId,
    checkInAt: { $gte: todayStart, $lt: todayEnd },
    status: 'CHECKED_IN',
    checkOutAt: null,
  });

  if (existing) {
    return {
      alreadyCheckedIn: true as const,
      attendance: existing,
      distanceMeters: existing.distanceMeters ?? distance,
      allowedRadius: salon.allowedRadius,
    };
  }

  const now = new Date();
  const attendance = await AttendanceModel.create({
    userId: params.userId,
    salonId: params.salonId,
    staff: staff?._id ?? null,
    checkInAt: now,
    checkOutAt: null,
    latitude: params.latitude,
    longitude: params.longitude,
    distanceMeters: Math.round(distance * 100) / 100,
    status: 'CHECKED_IN',
  });

  return {
    alreadyCheckedIn: false as const,
    attendance,
    distanceMeters: attendance.distanceMeters,
    allowedRadius: salon.allowedRadius,
  };
}

export async function getTodayAttendance(params: { userId: string; salonId: string }) {
  const todayStart = startOfUtcDay();
  const todayEnd = endOfUtcDay();

  const record = await AttendanceModel.findOne({
    userId: params.userId,
    salonId: params.salonId,
    checkInAt: { $gte: todayStart, $lt: todayEnd },
    status: 'CHECKED_IN',
  }).sort({ checkInAt: -1 });

  if (!record) {
    return {
      checkedIn: false,
      status: 'NOT_YET' as const,
      attendance: null,
    };
  }

  return {
    checkedIn: true,
    status: 'CHECKED_IN' as const,
    attendance: {
      id: record._id.toString(),
      userId: record.userId.toString(),
      salonId: record.salonId.toString(),
      latitude: record.latitude,
      longitude: record.longitude,
      distance: record.distanceMeters,
      timestamp: record.checkInAt,
      status: record.status,
    },
  };
}

export function serializeAttendance(record: {
  _id: { toString(): string };
  userId: { toString(): string };
  salonId: { toString(): string };
  latitude: number;
  longitude: number;
  distanceMeters?: number | null;
  checkInAt: Date;
  status: string;
}) {
  return {
    id: record._id.toString(),
    userId: record.userId.toString(),
    salonId: record.salonId.toString(),
    latitude: record.latitude,
    longitude: record.longitude,
    distance: record.distanceMeters ?? null,
    timestamp: record.checkInAt,
    status: record.status,
  };
}
