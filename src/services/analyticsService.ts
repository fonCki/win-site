// Analytics service for win.ridao.ar
// Fire-and-forget logging to DynamoDB via Lambda

import { API_BASE } from './api';
import { readSession, writeSession } from './storage';
const enabled = Boolean(API_BASE) && (import.meta.env.VITE_ANALYTICS_ENABLED === 'true' || (import.meta.env.PROD && import.meta.env.VITE_ANALYTICS_ENABLED !== 'false'));
const LOG_API_URL = `${API_BASE}/api/log`;
let sessionId: string | null = null;

// Generate a unique session ID
const generateSessionId = (): string => {
  const bytes = new Uint8Array(12);
  crypto.getRandomValues(bytes);
  return `${Date.now()}-${Array.from(bytes, b => b.toString(16).padStart(2, '0')).join('')}`;
};

// Get or create session ID
export const getSessionId = (): string => {
  if (!sessionId) {
    sessionId = readSession('win95-session-id');
    if (!sessionId) {
      sessionId = generateSessionId();
      writeSession('win95-session-id', sessionId);
    }
  }
  return sessionId;
};

// Fire-and-forget log function (non-blocking). The service records the
// visitor's address itself, so none is looked up or sent from here.
const logEvent = (event: Record<string, unknown>): void => {
  if (!enabled) return;
  try {
    fetch(LOG_API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...event, sessionId: getSessionId() }),
      keepalive: true,
    }).catch(() => {}); // Silently fail - don't block UI
  } catch {
    // Silently fail
  }
};

// Log visit event (on page load)
export const logVisit = (): void => {
  logEvent({
    type: 'win-visit',
    userAgent: navigator.userAgent,
    referrer: document.referrer || 'direct',
    screenWidth: window.screen.width,
    screenHeight: window.screen.height,
  });
};

// Log click event (desktop icons, menu items, buttons)
export const logClick = (element: string, target?: string): void => {
  logEvent({
    type: 'win-click',
    element,
    target,
  });
};

// Log window action (open, close, minimize, maximize)
export const logWindowAction = (action: string, appName: string): void => {
  logEvent({
    type: 'win-window',
    action,
    appName,
  });
};

// Log CV interaction
export const logCVAction = (action: string, pageNumber?: number): void => {
  logEvent({
    type: 'win-cv',
    action,
    pageNumber,
  });
};

// Log session end. Called whenever the page is hidden or closed; a new
// record is sent only when the visit has grown since the last one.
let lastSessionEndMs = -Infinity;
const SESSION_END_STEP_MS = 30000;
export const logSessionEnd = (durationMs: number): void => {
  if (!enabled) return;
  if (durationMs - lastSessionEndMs < SESSION_END_STEP_MS) return;
  lastSessionEndMs = durationMs;
  const data = JSON.stringify({
    type: 'win-session',
    sessionId: getSessionId(),
    durationMs,
    durationFormatted: formatDuration(durationMs),
  });

  // sendBeacon is delivered even while the page is closing
  if (navigator.sendBeacon) {
    navigator.sendBeacon(LOG_API_URL, data);
  } else {
    fetch(LOG_API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: data,
      keepalive: true,
    }).catch(() => {});
  }
};

// Format duration in human-readable format
const formatDuration = (ms: number): string => {
  const seconds = Math.floor(ms / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);

  if (hours > 0) {
    return `${hours}h ${minutes % 60}m ${seconds % 60}s`;
  } else if (minutes > 0) {
    return `${minutes}m ${seconds % 60}s`;
  } else {
    return `${seconds}s`;
  }
};
