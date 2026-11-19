const SESSION_LOCK = "yeahub:session";
const AUTH_REQUEST_LOCK = "yeahub:auth-request";

export function withSessionLock<T>(action: () => T | Promise<T>): Promise<T> {
  return navigator.locks.request(SESSION_LOCK, action);
}

export function withAuthRequestLock<T>(action: () => T | Promise<T>) {
  return navigator.locks.request(AUTH_REQUEST_LOCK, action);
}

export function withLoginAttemptLock<T>(epoch: string, action: () => T | Promise<T>): Promise<T> {
  return navigator.locks.request(`yeahub:login-attempt:${epoch}`, action);
}
