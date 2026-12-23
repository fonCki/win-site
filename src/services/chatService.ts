import { apiFetch } from './api';
import { getSessionId } from './analyticsService';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
  // A local notice (for example a connection error). Shown, never sent back.
  local?: boolean;
  // When the message was shown (display only).
  time?: number;
}

export interface ChatResponse {
  response: string;
}

export async function sendChatMessage(
  message: string,
  history: ChatMessage[] = []
): Promise<string> {
  const response = await apiFetch('/api/chat', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      message,
      history: history.filter(m => !m.local).map(({ role, content }) => ({ role, content })),
      sessionId: getSessionId(),
    }),
  });

  const data: ChatResponse = await response.json();
  if (typeof data.response !== 'string' || !data.response.trim()) throw new Error('Empty chat response');
  return data.response;
}
