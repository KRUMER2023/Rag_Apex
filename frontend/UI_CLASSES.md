# UI Classes & Containers Guide

Use this file to find **which container / class / id is which part of the UI**, and **where to connect your n8n RAG backend**.

- Every important element has a readable `className` (and some have an `id`).
- Names are in plain English: `chat-input`, `chat-send-btn`, `chat-messages` ...
- Naming style: `area-part` (example: `sidebar-new-chat-btn` = *new chat button inside the sidebar*).
- Modifiers use `--` (example: `chat-message--user` = *a message that belongs to the user*).

> **Note:** This project is styled with Chakra UI (style props like `bg='bg.muted'`), not with `.css` files.
> The class names below are *hooks* you can use for custom CSS, testing, or `document.querySelector(...)`.

---

## 1. Page layout (big picture)

```
#app-layout  (.app-layout)
├── #sidebar  (.app-sidebar)                  ← left panel, opens/closes
│   ├── .sidebar-header                       ← close + new chat buttons
│   ├── .sidebar-nav                          ← ChatGPT / Explore GPTs rows
│   └── .sidebar-upgrade                      ← "Upgrade plan" card at the bottom
│
└── #app-main  (.app-main)                    ← everything on the right
    ├── #topbar  (.topbar)                    ← model menu + user avatar
    ├── #chat-area  (.chat-area)              ← CENTER of the page
    │   ├── .chat-area--welcome               ← shown when there are NO messages
    │   │   ├── .chat-welcome-title
    │   │   ├── #chat-input-form  (the input box)
    │   │   └── .chat-suggestions
    │   └── .chat-area--conversation          ← shown once the chat has started
    │       ├── #chat-messages  (message list)
    │       └── #chat-input-form  (the input box)
    └── #app-footer  (.app-footer)            ← "ChatGPT can make mistakes..."
```

The center area switches automatically:
**no messages → welcome screen**, **at least one message → conversation view**.

---

## 2. The 6 elements you need for the backend

If you only read one section, read this one.

| What | Selector | Meaning |
|---|---|---|
| Form that wraps the input | `#chat-input-form` | Submitting it (Enter key or send button) sends the message. |
| Text box | `#chat-input` | Where the user types the question. |
| Send button | `#chat-send-btn` | Disabled when the box is empty or while waiting for a reply. |
| Message list | `#chat-messages` | Scrollable container holding all messages. |
| One message | `.chat-message` | Has `data-role="user"` or `data-role="assistant"` and a `data-message-id`. |
| "Thinking..." row | `.chat-typing-indicator` | Visible only while the app is waiting for n8n. |

You usually do **not** need to touch these from outside. The React code already does:
`type → submit → add user message → call backend → add assistant message`.
Your only job is to fill in **one function** (see section 5).

---

## 3. Full container / class reference

### 3.1 App shell — `src/App.tsx`

| Class | Id | Purpose |
|---|---|---|
| `app-layout` | `app-layout` | Outer wrapper. Full screen height, sidebar on the left + main on the right. |
| `app-main` | `app-main` | Right side: top bar + chat area + footer stacked vertically. |

### 3.2 Sidebar — `src/components/Sidebar.tsx`

| Class | Id | Purpose |
|---|---|---|
| `app-sidebar` | `sidebar` | The whole left panel. Width is `0` when closed and `260px` when open. |
| `sidebar-inner` | | Padded inner column of the sidebar. |
| `sidebar-header` | | Top row with the two icon buttons. |
| `sidebar-toggle-btn` | | Button that **closes** the sidebar. |
| `sidebar-new-chat-btn` | | Button that **starts a new chat** (clears messages). |
| `sidebar-nav` | | List area in the middle (grows to fill space). Place your **chat history** here later. |
| `sidebar-item` | | Any single row in the list. |
| `sidebar-item-chatgpt` | | The "ChatGPT" row (also clears the chat when clicked). |
| `sidebar-item-explore` | | The "Explore GPTs" row (static, link is `#`). |
| `sidebar-item-link` | | The clickable link inside a row. |
| `sidebar-item-label` | | The text of a row. |
| `sidebar-item-new-chat-icon` | | Small new-chat icon shown when hovering the ChatGPT row. |
| `sidebar-upgrade` | | "Upgrade plan" card pinned to the bottom. |
| `sidebar-upgrade-title` / `sidebar-upgrade-subtitle` | | Texts inside that card. |

### 3.3 Top bar — `src/components/TopBar.tsx`

| Class | Id | Purpose |
|---|---|---|
| `topbar` | `topbar` | The header strip at the top of the main area. |
| `topbar-left` | | Left group. Only rendered while the sidebar is **closed**. |
| `topbar-sidebar-toggle-btn` | | Button that **opens** the sidebar (visible when it is closed). |
| `topbar-new-chat-btn` | | New chat button (visible when the sidebar is closed). |
| `user-avatar` | | Round user avatar on the right. Change `name='User'` in `TopBar.tsx`. |

### 3.4 Model dropdown — `src/components/ModelMenu.tsx`

The "Chat GPT ⌄" button and the menu that opens under it.

| Class | Purpose |
|---|---|
| `model-menu-trigger` | The "Chat GPT ⌄" button. |
| `model-menu-content` | The dropdown panel. |
| `model-menu-item` | One row inside the dropdown (Plus / ChatGPT / Temporary chat). |
| `model-menu-item-detail` | Layout wrapper inside a row. |
| `model-menu-item-icon` | Round icon on the left of a row. |
| `model-menu-item-text` | Title + description block. |
| `model-menu-item-title` / `model-menu-item-description` | The two text lines. |
| `model-menu-item-action` | Right side of a row (button, check mark or switch). |

> This menu is **visual only** (nothing happens when you pick an item). Rename the labels to your own bot name or models.

### 3.5 Chat area — `src/components/ChatArea.tsx`

| Class | Id | Purpose |
|---|---|---|
| `chat-area` | `chat-area` | Center of the page. Always present. |
| `chat-area--welcome` | | Added when there are **no messages yet**. |
| `chat-area--conversation` | | Added **after the first message** is sent. |
| `chat-welcome` | | Column holding title + input + suggestions (welcome only). |
| `chat-welcome-title` | | The "What can I help with?" heading. |
| `chat-suggestions` | | Row of pill buttons under the input (welcome only). |
| `chat-suggestion-btn` | | One pill button ("Code", "Analyze data" ...). Currently does nothing; see section 6. |

### 3.6 Input box — `src/components/ChatInput.tsx`

| Class | Id | Purpose |
|---|---|---|
| `chat-input-form` | `chat-input-form` | `<form>` wrapper. `onSubmit` sends the message. |
| `chat-attachments` | | Row of file chips shown **above** the box after the user picks files (removed on send). |
| `chat-attachment-chip` | | One chosen file (icon + name + remove button). |
| `chat-attachment-remove-btn` | | The small "x" that removes a chosen file before sending. |
| `chat-input-group` | | Rounded grey box that holds the three items below. |
| `chat-attach` | | Wrapper of the attach (paperclip) button. |
| `chat-attach-btn` | | The paperclip **button**. Click opens the file picker. |
| `chat-file-input` | `chat-file-input` | The hidden `<input type="file" multiple>` behind the paperclip. |
| `chat-input` | `chat-input` | The text `<input>`. |
| `chat-send-btn` | `chat-send-btn` | Round arrow button (`type="submit"`). |

### 3.7 Messages — `src/components/ChatMessages.tsx`

| Class | Id | Purpose |
|---|---|---|
| `chat-messages` | `chat-messages` | Scrollable area. Auto-scrolls to the newest message. |
| `chat-messages-list` | | Centered column (max width 768px) that stacks the messages. |
| `chat-message` | | **One** message row. |
| `chat-message--user` | | Modifier: message written by the user (grey bubble, right side). |
| `chat-message--assistant` | | Modifier: reply from your backend (plain text, left side, with logo). |
| `chat-message-avatar` | | Small round logo next to assistant messages. |
| `chat-message-content` | | The actual text of the message. Line breaks are kept (`pre-wrap`). |
| `chat-message-attachments` | | Inside a user message: list of the files that were sent with it. |
| `chat-message-attachment` | | One file name in that list. |
| `chat-typing-indicator` | | Spinner + "Thinking..." while waiting for the backend. |
| `chat-messages-end` | | Invisible element at the very bottom, used for auto-scroll. |

Each `.chat-message` also carries data attributes:

```html
<div class="chat-message chat-message--assistant" data-role="assistant" data-message-id="...">
```

### 3.8 Footer — `src/components/Footer.tsx`

| Class | Id | Purpose |
|---|---|---|
| `app-footer` | `app-footer` | Bottom strip. |
| `footer-disclaimer` | | The "ChatGPT can make mistakes..." text. Edit it freely. |

---

## 4. Where the data lives (React state)

You do not need to write DOM code. The state is already shared through two contexts.

| File | Gives you | Used by |
|---|---|---|
| `src/context/ChatContext.tsx` | `messages`, `isLoading`, `sendMessage(text)`, `startNewChat()` | Input, message list, new-chat buttons |
| `src/context/SidebarContext.tsx` | `sideBarVisible`, `toggleSidebar()` | Sidebar, top bar |

Message shape (`src/types.ts`):

```ts
interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  attachments?: string[]; // file names attached to a user message
}
```

Flow when the user presses Enter:

```
ChatInput  →  ChatContext.sendMessage(text, files)
                 1. adds the user message to `messages`
                 2. sets isLoading = true   (shows .chat-typing-indicator)
                 3. await sendMessageToBackend(text, sessionId, files)   ← YOUR n8n CALL
                 4. adds the assistant reply to `messages`
                 5. sets isLoading = false
```

`startNewChat()` clears all messages and creates a **new `sessionId`**, so n8n memory starts fresh.

---

## 5. Connecting n8n (the only code change you need)

Open **`src/services/chatService.ts`**. It currently returns a demo reply. Replace it with a call to your n8n webhook.

### Step 1: Create the webhook in n8n

1. Add a **Webhook** node: Method `POST`, choose a path (example: `rag-chat`).
2. Set **Respond** to `Using 'Respond to Webhook' Node` (or "When Last Node Finishes").
3. Build your RAG flow after it (vector store retrieval + AI Agent / LLM chain).
4. End with a **Respond to Webhook** node that returns JSON:
   ```json
   { "output": "the answer text" }
   ```
5. In the Webhook node → **Options → Allowed Origins (CORS)** add your UI address, for example `http://localhost:5173` (or `*` while testing). Without this the browser will block the request.
6. Use the **Test URL** while building, and the **Production URL** (workflow must be *Active*) when done.

### Step 2: Put the URL in `.env`

Copy `.env.example` to `.env`:

```
VITE_N8N_WEBHOOK_URL=https://your-n8n-domain/webhook/rag-chat
```

Restart `npm run dev` after changing `.env`.

### Step 3: Replace the function in `src/services/chatService.ts`

```ts
const WEBHOOK_URL = import.meta.env.VITE_N8N_WEBHOOK_URL as string;

export async function sendMessageToBackend(
  userMessage: string,
  sessionId: string,
  files: File[] = []
): Promise<string> {
  let response: Response;

  if (files.length > 0) {
    // With attachments: send multipart form data (n8n Webhook receives them as binary)
    const form = new FormData();
    form.append('chatInput', userMessage);
    form.append('sessionId', sessionId);
    files.forEach((file) => form.append('files', file));
    response = await fetch(WEBHOOK_URL, { method: 'POST', body: form });
  } else {
    response = await fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chatInput: userMessage, sessionId }),
    });
  }

  if (!response.ok) {
    throw new Error(`n8n returned status ${response.status}`);
  }

  const data = await response.json();
  const item = Array.isArray(data) ? data[0] : data; // n8n sometimes returns a list
  return item.output ?? item.text ?? JSON.stringify(item);
}
```

What n8n receives (Webhook node → `body`):

| Field | Meaning |
|---|---|
| `chatInput` | The user's question. |
| `files` | *(only when the user attached files)* the uploaded files, as binary data. Send them to your ingestion branch (extract text, chunk, embed, store). |
| `sessionId` | Unique id of the current chat. Use it as the **session key** of Simple Memory / Postgres Chat Memory. A new id is created on every "New chat". |

What the UI expects back: JSON with the answer in `output` (or `text`).
If your workflow uses different field names, change only the last two lines of the function above.

If the request fails, the UI shows *"Something went wrong. Please try again."* as an assistant message (handled in `ChatContext.tsx`).

---

## 6. What is still "visual only"

These parts look like ChatGPT but are not wired to anything yet.

| Element | Class | Status | If you need it |
|---|---|---|---|
| Attach button | `chat-attach-btn` | **Works in the UI** (file picker, chips, files shown in the message). Files are passed to `sendMessageToBackend`, but the demo ignores their content. | The `fetch` example in section 5 already uploads them as `FormData`; build the ingestion flow in n8n. |
| Suggestion pills | `chat-suggestion-btn` | No click action. | Call `sendMessage('Code')` or fill the input on click, or delete the pills. |
| Model dropdown | `model-menu-*` | Static. | Remove it, or use it to choose between n8n workflows. |
| Sidebar rows | `sidebar-item-*` | Only "ChatGPT" works (new chat). | Render stored chat history inside `.sidebar-nav`. |
| Upgrade card | `sidebar-upgrade` | Static. | Safe to delete. |
| Dark mode | | Provider is ready, no button. | Use `useColorMode()` from `src/components/ui/color-mode.tsx`. |

---

## 7. Tips when editing

- **Do not put a custom `id` on Chakra trigger elements** (menu triggers, tooltip triggers). Chakra sets its own ids on them to position the popup; overriding the id makes the menu appear off-screen. Use `className` for those.
- To restyle with plain CSS, target the classes, e.g. `.chat-message--user .chat-message-content { background: #e8f0fe; }`. If a Chakra style prop wins, add `!important` or change the prop in the component.
- To rename the bot, search the project for `ChatGPT` and `Chat GPT` (sidebar label, model menu, input placeholder, footer text).
- Changing a class name? Search for the old name here and in your own CSS/tests so nothing is left behind.
