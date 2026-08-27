import type { Request, Response } from 'express';
import { ClientModel } from '../models/Client.js';
import { getTenantSalonId } from '../middleware/tenant.middleware.js';
import { ApiError } from '../utils/apiError.util.js';
import { sendSuccess } from '../utils/apiResponse.util.js';
import { asyncHandler, assertAuthenticated } from '../utils/asyncHandler.util.js';

export const listClients = asyncHandler(async (req: Request, res: Response) => {
  assertAuthenticated(req);
  const salonId = getTenantSalonId(req);

  const clients = await ClientModel.find({ salonId, isActive: true }).sort({ name: 1 });
  sendSuccess(
    res,
    clients.map((c) => ({
      id: c._id.toString(),
      salonId: c.salonId.toString(),
      name: c.name,
      phone: c.phone,
      email: c.email,
      notes: c.notes,
    })),
  );
});

export const createClient = asyncHandler(async (req: Request, res: Response) => {
  assertAuthenticated(req);
  const salonId = getTenantSalonId(req);
  const { name, phone, email, notes } = req.body as {
    name: string;
    phone: string;
    email?: string;
    notes?: string;
  };

  const client = await ClientModel.create({
    salonId,
    name,
    phone,
    email: email ?? '',
    notes: notes ?? '',
    isActive: true,
  });

  sendSuccess(
    res,
    {
      id: client._id.toString(),
      salonId: client.salonId.toString(),
      name: client.name,
      phone: client.phone,
      email: client.email,
      notes: client.notes,
    },
    201,
    'Client created',
  );
});

export const getClientById = asyncHandler(async (req: Request, res: Response) => {
  assertAuthenticated(req);
  const salonId = getTenantSalonId(req);
  const id = typeof req.params.id === 'string' ? req.params.id : req.params.id?.[0];
  if (!id) {
    throw new ApiError('VALIDATION_ERROR', 'Client id is required');
  }

  const client = await ClientModel.findOne({ _id: id, salonId });
  if (!client) {
    throw new ApiError('NOT_FOUND', 'Client not found');
  }

  sendSuccess(res, {
    id: client._id.toString(),
    salonId: client.salonId.toString(),
    name: client.name,
    phone: client.phone,
    email: client.email,
    notes: client.notes,
  });
});
