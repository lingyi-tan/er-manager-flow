import { apiFetch } from './client';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface ChatResponse {
  reply: string;
}

export async function sendChatMessage(
  message: string,
  history: ChatMessage[],
): Promise<string> {
  const data = await apiFetch<ChatResponse>('/api/v1/chat', {
    method: 'POST',
    body: JSON.stringify({ message, history }),
  });
  return data.reply;
}
