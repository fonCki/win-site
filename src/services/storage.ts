// Browser storage can be blocked (private modes, strict settings). These
// helpers never throw, so a blocked store cannot break the desktop.

export function readLocal(key: string): string | null {
  try { return localStorage.getItem(key); } catch { return null; }
}

export function writeLocal(key: string, value: string): void {
  try { localStorage.setItem(key, value); } catch { /* Not persisted; fine. */ }
}

export function readSession(key: string): string | null {
  try { return sessionStorage.getItem(key); } catch { return null; }
}

export function writeSession(key: string, value: string): void {
  try { sessionStorage.setItem(key, value); } catch { /* Not persisted; fine. */ }
}

export const isMuted = (): boolean => readLocal('win95-muted') === 'true';
