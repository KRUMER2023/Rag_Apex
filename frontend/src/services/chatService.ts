/**
 * ============================================================
 *  BACKEND CONNECTION POINT  (the ONLY file you need to edit)
 * ============================================================
 * This function is called every time the user sends a message.
 * Right now it returns a DEMO reply so the UI can be previewed.
 *
 * To connect your n8n RAG workflow, replace the body with a fetch()
 * to your n8n Webhook URL. A ready-to-use example is in
 * UI_CLASSES.md -> "Connecting n8n".
 *
 * @param userMessage text typed by the user (can be empty if only files were sent)
 * @param sessionId   unique id for the current chat (new one per "New chat");
 *                    send it to n8n if you use chat memory
 * @param files       files attached with the paperclip button (may be empty)
 * @returns           the assistant's reply text
 */
export async function sendMessageToBackend(
  userMessage: string,
  sessionId: string,
  files: File[] = []
): Promise<string> {
  void sessionId; // remove this line once you use sessionId

  // --- DEMO REPLY (delete everything below when n8n is connected) ---
  await new Promise((resolve) => setTimeout(resolve, 900));
  return buildDemoReply(userMessage, files);
}

function buildDemoReply(userMessage: string, files: File[]): string {
  const text = userMessage.toLowerCase();
  const parts: string[] = [];

  if (files.length > 0) {
    const names = files.map((f) => f.name).join(', ');
    parts.push(
      `I received ${files.length} file${files.length > 1 ? 's' : ''}: ${names}.\n` +
        `In the real app these would be sent to your n8n workflow, split into chunks and stored in the vector database.`
    );
  }

  if (/^(hi|hello|hey)\b/.test(text)) {
    parts.push('Hello! I am a demo assistant. Ask me anything about your documents.');
  } else if (text.includes('how') && text.includes('work')) {
    parts.push(
      'Here is how a RAG chat works:\n' +
        '1. Your question is turned into an embedding.\n' +
        '2. The most similar chunks are fetched from the vector store.\n' +
        '3. The LLM writes an answer using those chunks.'
    );
  } else if (userMessage.trim()) {
    parts.push(
      `Demo answer for: "${userMessage.trim()}"\n\n` +
        'This is a placeholder reply. Once your n8n webhook is connected, the answer ' +
        'will come from your RAG workflow, based on your documents.\n\n' +
        'Sources (demo): handbook.pdf - page 4, faq.docx - section 2'
    );
  }

  return parts.join('\n\n');
}
