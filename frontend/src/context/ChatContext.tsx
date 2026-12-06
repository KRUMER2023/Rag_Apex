import { createContext, useCallback, useContext, useRef, useState } from 'react';
import { sendMessageToBackend } from '@/services/chatService';
import type { ChatMessage } from '@/types';

interface ChatContextType {
  messages: ChatMessage[];
  isLoading: boolean;
  sendMessage: (text: string, files?: File[]) => Promise<void>;
  startNewChat: () => void;
}

const ChatContext = createContext({} as ChatContextType);

const newId = () => crypto.randomUUID();

export const ChatProvider = (props: { children: React.ReactNode }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const sessionId = useRef(newId());

  const sendMessage = useCallback(async (text: string, files: File[] = []) => {
    const trimmed = text.trim();
    if (!trimmed && files.length === 0) return;

    setMessages((prev) => [
      ...prev,
      {
        id: newId(),
        role: 'user',
        content: trimmed,
        attachments: files.map((f) => f.name),
      },
    ]);
    setIsLoading(true);

    let reply: string;
    try {
      reply = await sendMessageToBackend(trimmed, sessionId.current, files);
    } catch {
      reply = 'Something went wrong. Please try again.';
    }

    setMessages((prev) => [
      ...prev,
      { id: newId(), role: 'assistant', content: reply },
    ]);
    setIsLoading(false);
  }, []);

  const startNewChat = useCallback(() => {
    sessionId.current = newId();
    setMessages([]);
    setIsLoading(false);
  }, []);

  return (
    <ChatContext.Provider
      value={{ messages, isLoading, sendMessage, startNewChat }}
    >
      {props.children}
    </ChatContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useChatContext = () => useContext(ChatContext);
