type LoginAttemptState = {
  windowStartedAt: number;
  attempts: number;
  lockedUntil: number;
};

const WINDOW_MS = 5 * 60 * 1000;
const MAX_ATTEMPTS = 4;
const MAX_TRACKED_ADDRESSES = 2_000;

const globalState = globalThis as typeof globalThis & {
  saerAdminLoginAttempts?: Map<string, LoginAttemptState>;
};

const attempts = globalState.saerAdminLoginAttempts ??= new Map();

function pruneExpired(now: number) {
  for (const [address, state] of attempts) {
    if (state.lockedUntil <= now && now - state.windowStartedAt >= WINDOW_MS) {
      attempts.delete(address);
    }
  }
}

export function isAdminLoginLocked(address: string, now = Date.now()) {
  pruneExpired(now);
  const state = attempts.get(address);
  return Boolean(state && state.lockedUntil > now);
}

export function recordAdminLoginFailure(address: string, now = Date.now()) {
  pruneExpired(now);
  let state = attempts.get(address);

  if (!state || now - state.windowStartedAt >= WINDOW_MS || state.lockedUntil <= now) {
    state = { windowStartedAt: now, attempts: 0, lockedUntil: 0 };
  }

  state.attempts += 1;
  if (state.attempts >= MAX_ATTEMPTS) state.lockedUntil = now + WINDOW_MS;
  attempts.set(address, state);

  while (attempts.size > MAX_TRACKED_ADDRESSES) {
    const oldestAddress = attempts.keys().next().value;
    if (!oldestAddress) break;
    attempts.delete(oldestAddress);
  }

  return state.lockedUntil > now;
}

export function clearAdminLoginFailures(address: string) {
  attempts.delete(address);
}
