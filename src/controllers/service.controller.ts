import type { Request, Response } from 'express';
import { ServiceModel } from '../models/Service.js';
import { getTenantSalonId } from '../middleware/tenant.middleware.js';
import { sendSuccess } from '../utils/apiResponse.util.js';
import { asyncHandler, assertAuthenticated } from '../utils/asyncHandler.util.js';

export const listServices = asyncHandler(async (req: Request, res: Response) => {
  assertAuthenticated(req);
  const salonId = getTenantSalonId(req);

  const services = await ServiceModel.find({ salonId, isActive: true }).sort({ name: 1 });
  sendSuccess(
    res,
    services.map((s) => ({
      id: s._id.toString(),
      salonId: s.salonId.toString(),
      name: s.name,
      durationMinutes: s.durationMinutes,
      price: s.price,
    })),
  );
});
