import type { Request, Response } from 'express';
import { getTenantSalonId } from '../middleware/tenant.middleware.js';
import {
  checkIn,
  getTodayAttendance,
  serializeAttendance,
} from '../services/geo.service.js';
import { ApiError } from '../utils/apiError.util.js';
import { sendSuccess } from '../utils/apiResponse.util.js';
import { asyncHandler, assertAuthenticated } from '../utils/asyncHandler.util.js';

export const checkInHandler = asyncHandler(async (req: Request, res: Response) => {
  assertAuthenticated(req);
  const salonId = getTenantSalonId(req);
  const { latitude, longitude } = req.body as { latitude: number; longitude: number };

  // Reject any client attempt to supply salon geo / radius / salonId overrides
  const body = req.body as Record<string, unknown>;
  if (
    'salonId' in body ||
    'allowedRadius' in body ||
    'salonLatitude' in body ||
    'salonLongitude' in body
  ) {
    throw new ApiError(
      'VALIDATION_ERROR',
      'salonId and salon location/radius must not be supplied by the client',
    );
  }

  const result = await checkIn({
    userId: req.user.userId,
    salonId,
    latitude,
    longitude,
  });

  sendSuccess(
    res,
    {
      ...serializeAttendance(result.attendance),
      distance: result.distanceMeters,
      allowedRadius: result.allowedRadius,
      alreadyCheckedIn: result.alreadyCheckedIn,
    },
    result.alreadyCheckedIn ? 200 : 201,
    result.alreadyCheckedIn ? 'Already checked in today' : 'Check-in successful',
  );
});

export const todayAttendanceHandler = asyncHandler(async (req: Request, res: Response) => {
  assertAuthenticated(req);
  const salonId = getTenantSalonId(req);
  const today = await getTodayAttendance({
    userId: req.user.userId,
    salonId,
  });
  sendSuccess(res, today);
});
