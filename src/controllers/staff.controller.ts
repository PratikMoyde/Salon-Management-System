import type { Request, Response } from 'express';
import { StaffModel } from '../models/Staff.js';
import { getTenantSalonId } from '../middleware/tenant.middleware.js';
import { assertStaffLimit } from '../services/subscription.service.js';
import { sendSuccess } from '../utils/apiResponse.util.js';
import { asyncHandler, assertAuthenticated } from '../utils/asyncHandler.util.js';

export const listStaff = asyncHandler(async (req: Request, res: Response) => {
  assertAuthenticated(req);
  const salonId = getTenantSalonId(req);

  const staff = await StaffModel.find({ salonId, isActive: true }).sort({ name: 1 });
  sendSuccess(
    res,
    staff.map((s) => ({
      id: s._id.toString(),
      salonId: s.salonId.toString(),
      name: s.name,
      phone: s.phone,
      email: s.email,
      specialties: s.specialties,
    })),
  );
});

export const createStaff = asyncHandler(async (req: Request, res: Response) => {
  assertAuthenticated(req);
  const salonId = getTenantSalonId(req);

  await assertStaffLimit(salonId);

  const { name, phone, email, specialties } = req.body as {
    name: string;
    phone?: string;
    email?: string;
    specialties?: string[];
  };

  const staff = await StaffModel.create({
    salonId,
    name,
    phone: phone ?? '',
    email: email ?? '',
    specialties: specialties ?? [],
    isActive: true,
  });

  sendSuccess(
    res,
    {
      id: staff._id.toString(),
      salonId: staff.salonId.toString(),
      name: staff.name,
      phone: staff.phone,
      email: staff.email,
      specialties: staff.specialties,
    },
    201,
    'Staff created',
  );
});
