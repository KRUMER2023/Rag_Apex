# RAG Chat UI (ChatGPT-style frontend for n8n)

A clean, ChatGPT-style chat interface built with **React + TypeScript + Vite + Chakra UI v3**.
It is the **frontend only**. Your RAG backend runs in **n8n** and is connected through a single webhook call.

Design based on [estheragbaje/chat-gpt-clone](https://github.com/estheragbaje/chat-gpt-clone), cleaned up for use as a RAG front end.

## What you get

- Collapsible sidebar, top bar with model dropdown, user avatar
- Welcome screen ("What can I help with?") with message box and suggestion pills
- Working chat view: user bubbles, assistant replies, "Thinking..." indicator, auto-scroll
- Working attach button: pick files, see them as removable chips, they are sent with the message
- "New chat" buttons that reset the conversation and create a fresh `sessionId`
- Readable class names and ids on every container, documented in **[UI_CLASSES.md](./UI_CLASSES.md)**

Until you connect n8n, the app answers with demo replies (try "hello", "how does this work?", or attach a file) so you can try the whole UI.

## Quick start

Requires **Node.js 20+**.

```bash
npm install
npm run dev
```

Open http://localhost:5173

Other commands:

```bash
npm run build     # type-check + production build into dist/
npm run preview   # serve the production build locally
npm run lint      # run ESLint
```

## Connect your n8n RAG backend

1. Create an n8n **Webhook** node (POST) that returns `{ "output": "answer text" }`.
2. Copy `.env.example` to `.env` and set `VITE_N8N_WEBHOOK_URL`.
3. Replace the function in `src/services/chatService.ts` with the `fetch` example.

Full step-by-step (including CORS and `sessionId` for memory) is in **[UI_CLASSES.md → section 5](./UI_CLASSES.md)**.

## Project structure

```
.
├── index.html
├── UI_CLASSES.md              ← class / container / id reference + n8n guide
├── .env.example               ← n8n webhook URL
└── src
    ├── main.tsx               ← app entry
    ├── App.tsx                ← page layout
    ├── types.ts               ← ChatMessage type
    ├── services
    │   └── chatService.ts     ← ★ the ONE file where you call n8n
    ├── context
    │   ├── ChatContext.tsx    ← messages, loading state, sendMessage, startNewChat
    │   └── SidebarContext.tsx ← sidebar open / closed
    ├── components
    │   ├── Sidebar.tsx
    │   ├── TopBar.tsx
    │   ├── ModelMenu.tsx      ← "Chat GPT ⌄" dropdown
    │   ├── ChatArea.tsx       ← welcome screen / conversation switch
    │   ├── ChatInput.tsx      ← message box
    │   ├── ChatMessages.tsx   ← message list
    │   ├── Footer.tsx
    │   └── ui                 ← Chakra UI helper components (avatar, button, menu ...)
    └── icons                  ← SVG icons
```

## What was changed from the original repo

**Removed**
- ~40 unused Chakra UI helper components (accordion, pagination, steps, ...)
- 7 unused icons, tutorial README, demo assets (`vite.svg`, `react.svg`), the old lock file
- The hard-coded "Esther" name (avatar now shows `User`)

**Added**
- Message list, loading indicator and chat state (the original had only the welcome screen)
- `className` / `id` hooks on all containers
- Form submit with the Enter key
- `services/chatService.ts` as the single backend connection point

**Fixed**
- Icons outside buttons rendered at the wrong size (huge "Explore GPTs" icon, missing attach and check icons)
- Input had a fixed `768px` width; it is now responsive
- Tooltip on the top bar said "Close sidebar" while the sidebar was closed; now "Open sidebar"
- TypeScript build error (`e` had an implicit `any` type)

## Tech stack

Vite · React 18 · TypeScript · Chakra UI v3 · next-themes · react-icons
