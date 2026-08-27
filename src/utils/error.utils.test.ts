import { getErrorMessage } from '@/utils/error.utils';
import { parseAuthUser } from '@/utils/auth.utils';
import axios from 'axios';
import { describe, expect, it } from 'vitest';

describe('getErrorMessage', () => {
  it('maps 401 to a session-expired message by default', () => {
    const error = new axios.AxiosError(
      'Unauthorized',
      'ERR_BAD_REQUEST',
      undefined,
      undefined,
      {
        status: 401,
        statusText: 'Unauthorized',
        headers: {},
        config: { headers: new axios.AxiosHeaders() },
        data: { success: false, message: 'Unauthorized', error: 'UNAUTHORIZED' },
      },
    );

    expect(getErrorMessage(error)).toBe(
      'Your session has expired. Please login again.',
    );
  });

  it('maps login 401 to invalid credentials messaging', () => {
    const error = new axios.AxiosError(
      'Unauthorized',
      'ERR_BAD_REQUEST',
      undefined,
      undefined,
      {
        status: 401,
        statusText: 'Unauthorized',
        headers: {},
        config: { headers: new axios.AxiosHeaders() },
        data: {
          success: false,
          message: 'Invalid credentials',
          error: 'UNAUTHORIZED',
        },
      },
    );

    expect(getErrorMessage(error, { isLoginAttempt: true })).toBe(
      'Invalid credentials',
    );
  });

  it('maps 403 SUBSCRIPTION_EXPIRED from backend error field', () => {
    const error = new axios.AxiosError(
      'Forbidden',
      'ERR_BAD_REQUEST',
      undefined,
      undefined,
      {
        status: 403,
        statusText: 'Forbidden',
        headers: {},
        config: { headers: new axios.AxiosHeaders() },
        data: {
          success: false,
          message: 'Expired',
          error: 'SUBSCRIPTION_EXPIRED',
        },
      },
    );

    expect(getErrorMessage(error)).toBe(
      'Your subscription has expired. Please contact the administrator.',
    );
  });

  it('maps 409 STAFF_CONFLICT', () => {
    const error = new axios.AxiosError(
      'Conflict',
      'ERR_BAD_REQUEST',
      undefined,
      undefined,
      {
        status: 409,
        statusText: 'Conflict',
        headers: {},
        config: { headers: new axios.AxiosHeaders() },
        data: {
          success: false,
          message: 'Conflict',
          code: 'STAFF_CONFLICT',
        },
      },
    );

    expect(getErrorMessage(error)).toBe(
      'This staff member is already booked during this time.',
    );
  });

  it('maps VALIDATION_ERROR to the backend message', () => {
    const error = new axios.AxiosError(
      'Bad Request',
      'ERR_BAD_REQUEST',
      undefined,
      undefined,
      {
        status: 400,
        statusText: 'Bad Request',
        headers: {},
        config: { headers: new axios.AxiosHeaders() },
        data: {
          success: false,
          error: 'VALIDATION_ERROR',
          message: 'startTime: Invalid datetime',
        },
      },
    );

    expect(getErrorMessage(error)).toBe('startTime: Invalid datetime');
  });

  it('maps PLAN_LIMIT_REACHED by error code', () => {
    const error = new axios.AxiosError(
      'Forbidden',
      'ERR_BAD_REQUEST',
      undefined,
      undefined,
      {
        status: 403,
        statusText: 'Forbidden',
        headers: {},
        config: { headers: new axios.AxiosHeaders() },
        data: {
          success: false,
          error: 'PLAN_LIMIT_REACHED',
          message: 'Appointment limit reached',
        },
      },
    );

    expect(getErrorMessage(error)).toBe('Your current plan limit has been reached.');
  });

  it('returns a generic message for unknown errors', () => {
    expect(getErrorMessage({})).toBe(
      'Something went wrong. Please try again.',
    );
  });

  it('maps a network failure to a connection message', () => {
    const error = new axios.AxiosError('Network Error', 'ERR_NETWORK');
    expect(getErrorMessage(error)).toBe(
      'Unable to reach the server. Please check your connection and try again.',
    );
  });

  it('maps a generic 403 without a business code', () => {
    const error = new axios.AxiosError(
      'Forbidden',
      'ERR_BAD_REQUEST',
      undefined,
      undefined,
      {
        status: 403,
        statusText: 'Forbidden',
        headers: {},
        config: { headers: new axios.AxiosHeaders() },
        data: { success: false, error: 'FORBIDDEN', message: 'Forbidden' },
      },
    );

    expect(getErrorMessage(error)).toBe(
      'You do not have permission to perform this action.',
    );
  });
});

describe('parseAuthUser', () => {
  it('accepts the backend AuthUser shape without renaming fields', () => {
    const user = parseAuthUser({
      id: '1',
      name: 'Salon Owner',
      email: 'owner@salon.test',
      role: 'SALON_OWNER',
      salonId: 'salon-1',
    });

    expect(user.name).toBe('Salon Owner');
    expect(user.role).toBe('SALON_OWNER');
    expect(user.salonId).toBe('salon-1');
  });

  it('rejects a payload that is missing name', () => {
    expect(() =>
      parseAuthUser({
        id: '1',
        email: 'owner@salon.test',
        role: 'SALON_OWNER',
        salonId: 'salon-1',
      }),
    ).toThrow(/missing required fields/i);
  });
});
