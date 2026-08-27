import { asList, getApi, postApi } from '@/api/http';
import type { Client, CreateClientRequest } from '@/types/client.types';

/**
 * GET /clients
 * Roles: SALON_OWNER, RECEPTIONIST. Flat array.
 */
export async function listClientsApi(): Promise<Client[]> {
  return asList(await getApi<Client[]>('/clients'));
}

/**
 * POST /clients
 * Roles: SALON_OWNER, RECEPTIONIST.
 * salonId is never sent — tenant comes from the JWT.
 */
export async function createClientApi(body: CreateClientRequest): Promise<Client> {
  return postApi<Client, CreateClientRequest>('/clients', body);
}
