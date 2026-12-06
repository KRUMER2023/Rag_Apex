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
  files: File[] = [],
): Promise<string> {

  console.log(files);
  

  void sessionId; // remove this line once you use sessionId

  const send_message = {
    message : userMessage,
    session_id : sessionId
    // attachments : files
  }

  const response = await fetch("http://localhost:8000/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(send_message),
  });

  const data = await response.json();

  console.log(data.response);

  return data.response;
}
