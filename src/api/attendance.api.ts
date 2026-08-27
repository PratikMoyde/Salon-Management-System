import { getApi, postApi } from '@/api/http';
import type {
  AttendanceToday,
  CheckInRequest,
  CheckInResult,
} from '@/types/attendance.types';

/**
 * GET /attendance/today
 * Roles: SALON_OWNER, RECEPTIONIST. Current user's check-in for today.
 */
export async function getTodayAttendanceApi(): Promise<AttendanceToday> {
  return getApi<AttendanceToday>('/attendance/today');
}

/**
 * POST /attendance/check-in
 * Body: { latitude, longitude } only. Primarily a mobile flow.
 */
export async function checkInApi(body: CheckInRequest): Promise<CheckInResult> {
  return postApi<CheckInResult, CheckInRequest>('/attendance/check-in', body);
}
