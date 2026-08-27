import { asList, getApi, postApi, putApi } from '@/api/http';
import type { CreatePlanRequest, Plan, UpdatePlanRequest } from '@/types/plan.types';

/**
 * GET /plans
 * Roles: SUPER_ADMIN. Flat array.
 */
export async function listPlansApi(): Promise<Plan[]> {
  return asList(await getApi<Plan[]>('/plans'));
}

/**
 * POST /plans
 * Roles: SUPER_ADMIN.
 */
export async function createPlanApi(body: CreatePlanRequest): Promise<Plan> {
  return postApi<Plan, CreatePlanRequest>('/plans', body);
}

/**
 * PUT /plans/:id
 * Roles: SUPER_ADMIN.
 */
export async function updatePlanApi(id: string, body: UpdatePlanRequest): Promise<Plan> {
  return putApi<Plan, UpdatePlanRequest>(`/plans/${id}`, body);
}
