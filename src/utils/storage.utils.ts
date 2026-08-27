/**
 * Token storage strategy (Task 1 foundation):
 * - Persist the JWT in sessionStorage under a namespaced key.
 * - sessionStorage clears when the browser tab/session ends, reducing
 *   long-lived XSS exposure compared to localStorage.
 * - This is still not inherently secure: any XSS in the app can read it.
 * - Passwords are never stored.
 */

const AUTH_TOKEN_KEY = 'salon_crm_auth_token';

export function getStoredToken(): string | null {
  try {
    return sessionStorage.getItem(AUTH_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token: string): void {
  try {
    sessionStorage.setItem(AUTH_TOKEN_KEY, token);
  } catch {
    // Ignore quota / private-mode failures; in-memory session still works for the tab.
  }
}

export function clearStoredToken(): void {
  try {
    sessionStorage.removeItem(AUTH_TOKEN_KEY);
  } catch {
    // no-op
  }
}
