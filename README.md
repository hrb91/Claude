# WhatsApp-Claude Bridge

A bridge that connects Claude AI to WhatsApp, letting you chat with Claude directly from any WhatsApp conversation.

## Features

- **Trigger-based replies** — only responds to messages starting with a configurable prefix (default: `!claude`)
- **Conversation memory** — maintains per-chat history so Claude has context across messages
- **`!reset` command** — clears conversation history for a chat
- **QR code login** — authenticates with WhatsApp via QR code in the terminal
- **Persistent sessions** — stays logged in between restarts (stored in `.wwebjs_auth/`)

## Prerequisites

- Node.js 18+
- An Anthropic API key ([get one here](https://console.anthropic.com/))
- A WhatsApp account to link

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env
# Edit .env and add your ANTHROPIC_API_KEY

# 3. Start the bridge
npm start
```

On first run a QR code will appear in the terminal — scan it with **WhatsApp > Linked Devices > Link a Device**.

## Usage

From any WhatsApp chat (or group where the linked number is a member):

| Message | What happens |
|---|---|
| `!claude What is the capital of France?` | Claude responds with an answer |
| `!claude Summarise our last conversation` | Claude uses conversation history for context |
| `!reset` | Clears the conversation history for that chat |

### Configuration

All settings live in `.env` (see `.env.example` for defaults):

| Variable | Description | Default |
|---|---|---|
| `ANTHROPIC_API_KEY` | Your Anthropic API key | *(required)* |
| `CLAUDE_MODEL` | Claude model to use | `claude-sonnet-4-20250514` |
| `MAX_TOKENS` | Max tokens per response | `1024` |
| `SYSTEM_PROMPT` | System prompt sent to Claude | A short mobile-friendly prompt |
| `TRIGGER_PREFIX` | Prefix that activates the bot | `!claude` |
| `HISTORY_LIMIT` | Messages kept per chat | `20` |

Set `TRIGGER_PREFIX=` (empty) to make the bot respond to **every** incoming message.

## Project Structure

```
src/
├── index.js      # Entry point — wires everything together
├── config.js     # Loads and validates environment variables
├── claude.js     # Anthropic SDK wrapper
├── whatsapp.js   # WhatsApp Web client setup
├── handler.js    # Message routing and bridge logic
└── history.js    # Per-chat conversation history store
```

## License

MIT
