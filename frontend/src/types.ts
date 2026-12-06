export type ChatRole = 'user' | 'assistant';

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  /** File names the user attached to this message (user messages only) */
  attachments?: string[];
}
