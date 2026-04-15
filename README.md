# Voice Document Chat

Upload a document and have a real-time voice conversation about it. Ask questions by speaking, get spoken answers back — naturally, with sub-second latency.

## How It Works

```
Your voice → Vocal Bridge (STT/WebRTC) → AI Agent query → Claude API (reads document) → Vocal Bridge (TTS) → Spoken answer
```

1. You upload a text-based document in the browser
2. Click "Start Voice Chat" — your mic connects via WebRTC
3. You speak a question about the document
4. Vocal Bridge transcribes your speech and delegates the question to your backend
5. Claude API reads the full document and generates an answer
6. Vocal Bridge speaks the answer back to you

## Tech Stack

- **[Vocal Bridge](https://vocalbridgeai.com)** — Real-time voice AI agents over WebRTC. Handles speech-to-text, conversation flow, and text-to-speech as a managed service.
- **[Claude API](https://docs.anthropic.com)** (Anthropic) — The LLM brain that reads your document and answers questions grounded only in its content.
- **Next.js** — React framework for the frontend UI and backend API routes.
- **Vocal Bridge React SDK** — `@vocalbridgeai/react` provides hooks for voice connection, transcripts, and AI Agent integration.

## Prerequisites

- [Node.js](https://nodejs.org/) (v20+)
- A [Vocal Bridge](https://vocalbridgeai.com) account and API key (free tier works)
- An [Anthropic API key](https://console.anthropic.com/)
- Python 3.9+ (for the `vocal-bridge` CLI to configure the agent)

## Setup

### 1. Clone and install

```bash
git clone https://github.com/bakhtbasaram/voice-ui-app.git
cd voice-ui-app
npm install
```

### 2. Set up environment variables

```bash
cp .env.example .env
```

Edit `.env` and add your keys:

```
CLAUDE_API_KEY=sk-ant-...
VOCAL_BRIDGE_API_KEY=vb_...
```

### 3. Enable AI Agent mode on your Vocal Bridge agent

This step is required so the voice agent delegates document questions to your app instead of answering on its own.

```bash
python3 -m venv venv
source venv/bin/activate
pip install vocal-bridge

vb auth login YOUR_VOCAL_BRIDGE_API_KEY
vb config set --ai-agent-enabled true --ai-agent-description "Document Q&A assistant. When the user asks ANY question about their document, delegate to this agent."
```

### 4. Run the app

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000), upload a document, and start talking.

## Supported File Types

`.txt`, `.md`, `.json`, `.csv`, `.html`, `.xml`

## Project Structure

```
app/
  page.tsx                    # Main UI — document upload + voice chat
  api/voice-token/route.ts    # Proxies Vocal Bridge token requests
  api/ask/route.ts            # Sends document + question to Claude API
  layout.tsx                  # Root layout
  globals.css                 # Styles
```

## Cost

- **Vocal Bridge**: Free tier covers web deployment
- **Claude API**: ~$0.003 per question. $1 gets you ~300+ questions
- **Total to test**: Under $1

## License

MIT
