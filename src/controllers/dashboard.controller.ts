import type { Request, Response } from 'express';
import { AppointmentModel } from '../models/Appointment.js';
import { AttendanceModel } from '../models/Attendance.js';
import { SalonModel } from '../models/Salon.js';
import { StaffModel } from '../models/Staff.js';
import { getTenantSalonId } from '../middleware/tenant.middleware.js';
import {
  deriveSubscriptionStatus,
  getSalonSubscriptionView,
} from '../services/subscription.service.js';
import { sendSuccess } from '../utils/apiResponse.util.js';
import { asyncHandler, assertAuthenticated } from '../utils/asyncHandler.util.js';
import { endOfUtcDay, startOfUtcDay } from '../utils/time.util.js';

async function attendanceStatusForUser(userId: string, salonId: string) {
  const todayStart = startOfUtcDay();
  const todayEnd = endOfUtcDay();

  const record = await AttendanceModel.findOne({
    salonId,
    userId,
    checkInAt: { $gte: todayStart, $lt: todayEnd },
    status: 'CHECKED_IN',
    checkOutAt: null,
  }).sort({ checkInAt: -1 });

  const staff = await StaffModel.findOne({ userId, salonId, isActive: true });

  if (record) {
    return {
      status: 'CHECKED_IN' as const,
      checkedIn: true,
      checkInAt: record.checkInAt,
      distance: record.distanceMeters,
      staffId: staff?._id.toString() ?? null,
    };
  }

  return {
    status: 'NOT_YET' as const,
    checkedIn: false,
    staffId: staff?._id.toString() ?? null,
  };
}

export const getDashboard = asyncHandler(async (req: Request, res: Response) => {
  assertAuthenticated(req);

  if (req.user.role === 'SUPER_ADMIN') {
    const salons = await SalonModel.find().select(
      'name subscriptionStatus subscriptionEndDate currentPlan',
    );
    const todayStart = startOfUtcDay();
    const todayEnd = endOfUtcDay();
    const todayAppointments = await AppointmentModel.countDocuments({
      date: { $gte: todayStart, $lt: todayEnd },
      status: { $ne: 'CANCELLED' },
    });

    sendSuccess(res, {
      role: 'SUPER_ADMIN',
      scope: 'cross-salon',
      todayAppointmentCount: todayAppointments,
      salons: salons.map((s) => ({
        id: s._id.toString(),
        name: s.name,
        subscriptionStatus: deriveSubscriptionStatus(s),
      })),
      attendance: {
        status: 'NOT_APPLICABLE',
        message: 'Attendance is salon-staff scoped; not applicable for Super Admin',
      },
    });
    return;
  }

  const salonId = getTenantSalonId(req);
  const todayStart = startOfUtcDay();
  const todayEnd = endOfUtcDay();

  const [todayAppointmentCount, subscription, attendance] = await Promise.all([
    AppointmentModel.countDocuments({
      salonId,
      date: { $gte: todayStart, $lt: todayEnd },
      status: { $ne: 'CANCELLED' },
    }),
    getSalonSubscriptionView(salonId),
    attendanceStatusForUser(req.user.userId, salonId),
  ]);

  sendSuccess(res, {
    role: req.user.role,
    scope: 'salon',
    salonId,
    todayAppointmentCount,
    subscription: {
      status: subscription.subscriptionStatus,
      subscriptionStartDate: subscription.subscriptionStartDate,
      subscriptionEndDate: subscription.subscriptionEndDate,
      currentPlan: subscription.currentPlan,
    },
    attendance,
  });
});
