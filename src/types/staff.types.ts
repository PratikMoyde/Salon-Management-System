export interface Staff {
  id: string;
  salonId: string;
  name: string;
  phone: string;
  email: string;
  specialties: string[];
}

export interface CreateStaffRequest {
  name: string;
  phone?: string;
  email?: string;
  specialties?: string[];
}
