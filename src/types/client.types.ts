export interface Client {
  id: string;
  salonId: string;
  name: string;
  phone: string;
  email: string;
  notes: string;
}

export interface CreateClientRequest {
  name: string;
  phone: string;
  email?: string;
  notes?: string;
}
