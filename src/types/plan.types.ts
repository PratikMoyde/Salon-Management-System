export interface PlanSummary {
  id: string;
  name: string;
  price: number;
  durationInDays: number;
  maxStaff: number;
  maxAppointments: number;
}

export interface Plan extends PlanSummary {
  description: string;
  features: string[];
  isActive: boolean;
}

/** POST /plans body — matches backend Zod schema. */
export interface CreatePlanRequest {
  name: string;
  price: number;
  durationInDays: number;
  maxStaff: number;
  maxAppointments: number;
  description?: string;
  features?: string[];
}

/** PUT /plans/:id — any subset of create fields plus isActive. */
export type UpdatePlanRequest = Partial<CreatePlanRequest> & {
  isActive?: boolean;
};
