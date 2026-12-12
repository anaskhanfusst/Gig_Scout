/**
 * Optional mock latency and error injection for testing loading & error states.
 * Toggled from the dev role switcher or Admin Settings.
 */
const ERROR_KEY = 'gigscout.mock.forceError';

export function isForceErrorEnabled(): boolean {
  try {
    return typeof localStorage !== 'undefined' && localStorage.getItem(ERROR_KEY) === '1';
  } catch {
    return false;
  }
}

export function setForceErrorEnabled(enabled: boolean) {
  try {
    localStorage.setItem(ERROR_KEY, enabled ? '1' : '0');
  } catch {
    /* ignore */
  }
}

export async function withDelay<T>(fn: () => T, ms = 250): Promise<T> {
  if (ms > 0) {
    await new Promise((r) => setTimeout(r, ms));
  }
  if (isForceErrorEnabled()) {
    throw new Error('Simulated network error. Turn off "Force errors" in the dev switcher and retry.');
  }
  return fn();
}
