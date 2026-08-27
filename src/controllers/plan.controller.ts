import type { Request, Response } from 'express';
import { PlanModel } from '../models/Plan.js';
import { ApiError } from '../utils/apiError.util.js';
import { sendSuccess } from '../utils/apiResponse.util.js';
import { asyncHandler } from '../utils/asyncHandler.util.js';

function serializePlan(plan: {
  _id: { toString(): string };
  name: string;
  description?: string | null;
  price: number;
  durationInDays: number;
  maxStaff: number;
  maxAppointments: number;
  features?: string[] | null;
  isActive?: boolean | null;
}) {
  return {
    id: plan._id.toString(),
    name: plan.name,
    description: plan.description ?? '',
    price: plan.price,
    durationInDays: plan.durationInDays,
    maxStaff: plan.maxStaff,
    maxAppointments: plan.maxAppointments,
    features: plan.features ?? [],
    isActive: plan.isActive ?? true,
  };
}

export const createPlan = asyncHandler(async (req: Request, res: Response) => {
  const { name, price, durationInDays, maxStaff, maxAppointments, description, features } =
    req.body as {
      name: string;
      price: number;
      durationInDays: number;
      maxStaff: number;
      maxAppointments: number;
      description?: string;
      features?: string[];
    };

  const existing = await PlanModel.findOne({ name });
  if (existing) {
    throw new ApiError('VALIDATION_ERROR', 'A plan with this name already exists');
  }

  const plan = await PlanModel.create({
    name,
    price,
    durationInDays,
    maxStaff,
    maxAppointments,
    description: description ?? '',
    features: features ?? [],
    isActive: true,
  });

  sendSuccess(res, serializePlan(plan), 201, 'Plan created');
});

export const listPlans = asyncHandler(async (_req: Request, res: Response) => {
  const plans = await PlanModel.find().sort({ price: 1 });
  sendSuccess(
    res,
    plans.map((p) => serializePlan(p)),
  );
});

export const updatePlan = asyncHandler(async (req: Request, res: Response) => {
  const { id } = req.params;
  const updates = req.body as Partial<{
    name: string;
    price: number;
    durationInDays: number;
    maxStaff: number;
    maxAppointments: number;
    description: string;
    features: string[];
    isActive: boolean;
  }>;

  const plan = await PlanModel.findById(id);
  if (!plan) {
    throw new ApiError('NOT_FOUND', 'Plan not found');
  }

  if (updates.name && updates.name !== plan.name) {
    const clash = await PlanModel.findOne({ name: updates.name, _id: { $ne: plan._id } });
    if (clash) {
      throw new ApiError('VALIDATION_ERROR', 'A plan with this name already exists');
    }
    plan.name = updates.name;
  }

  if (updates.price !== undefined) plan.price = updates.price;
  if (updates.durationInDays !== undefined) plan.durationInDays = updates.durationInDays;
  if (updates.maxStaff !== undefined) plan.maxStaff = updates.maxStaff;
  if (updates.maxAppointments !== undefined) plan.maxAppointments = updates.maxAppointments;
  if (updates.description !== undefined) plan.description = updates.description;
  if (updates.features !== undefined) plan.features = updates.features;
  if (updates.isActive !== undefined) plan.isActive = updates.isActive;

  await plan.save();
  sendSuccess(res, serializePlan(plan), 200, 'Plan updated');
});
