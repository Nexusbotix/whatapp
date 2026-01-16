# WhatsApp AI Bot

A production-ready WhatsApp chatbot using Meta's official WhatsApp Business Cloud API with AI integration (OpenAI/Gemini).

## Features

- ✅ Official Meta WhatsApp Business API
- ✅ AI-powered responses (OpenAI GPT / Google Gemini)
- ✅ Multi-modal support (text, images, audio)
- ✅ Conversation memory/context
- ✅ Image analysis with GPT-4 Vision
- ✅ Audio transcription with Whisper
- ✅ Webhook-based architecture
- ✅ TypeScript with full type safety

## Quick Start

### 1. Install Dependencies

\`\`\`bash
npm install
\`\`\`

### 2. Configure Environment

\`\`\`bash
cp .env.example .env
\`\`\`

Edit `.env` with your credentials:
- Get WhatsApp credentials from [Meta Developer Dashboard](https://developers.facebook.com/)
- Get OpenAI API key from [OpenAI Platform](https://platform.openai.com/)
- Or get Gemini API key from [Google AI Studio](https://makersuite.google.com/)

### 3. Setup Webhook

\`\`\`bash
# Install ngrok
brew install ngrok  # macOS
# or download from https://ngrok.com/

# Start ngrok
ngrok http 3000
\`\`\`

Copy the HTTPS URL and configure it in Meta Developer Dashboard.

### 4. Run the Bot

\`\`\`bash
# Development
npm run dev

# Production
npm run build
npm start
\`\`\`

## Project Structure

\`\`\`
whatsapp-ai-bot/
├── src/
│   ├── config/
│   │   └── config.ts           # Configuration management
│   ├── services/
│   │   ├── whatsapp-api.service.ts   # WhatsApp API integration
│   │   ├── ai.service.ts             # AI service (OpenAI/Gemini)
│   │   └── chat-history.service.ts   # Conversation memory
│   ├── types/
│   │   └── index.ts            # TypeScript types
│   └── index.ts                # Main application
├── .env                        # Environment variables
├── package.json
├── tsconfig.json
└── README.md
\`\`\`

## Usage

Send messages to your WhatsApp Business number:

**Text Message:**
\`\`\`
You: Hello bot!
Bot: Hi! How can I help you today? 👋
\`\`\`

**Image:**
\`\`\`
You: [Sends photo]
Bot: 🖼️ Image Analysis: This is a beautiful sunset...
\`\`\`

**Voice Note:**
\`\`\`
You: [Sends voice message]
Bot: 🎤 Transcribed: "Hello, how are you?"
Bot: I'm doing great! How can I assist you?
\`\`\`

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| WHATSAPP_PHONE_NUMBER_ID | WhatsApp phone number ID | Yes |
| WHATSAPP_ACCESS_TOKEN | Meta access token | Yes |
| WEBHOOK_VERIFY_TOKEN | Webhook verification token | Yes |
| AI_PROVIDER | AI provider (openai/gemini) | Yes |
| OPENAI_API_KEY | OpenAI API key | If using OpenAI |
| GEMINI_API_KEY | Gemini API key | If using Gemini |

## Deployment

### Heroku

\`\`\`bash
heroku create your-app-name
heroku config:set WHATSAPP_ACCESS_TOKEN=your_token
git push heroku main
\`\`\`

### Docker

\`\`\`bash
docker build -t whatsapp-bot .
docker run -p 3000:3000 --env-file .env whatsapp-bot
\`\`\`

## Troubleshooting

**Webhook not receiving messages:**
- Verify webhook URL is HTTPS
- Check webhook is subscribed to "messages" field
- Ensure verify token matches

**AI not responding:**
- Check API keys are valid
- Verify API quota/billing

**"User cannot receive message" error:**
- User must message you first
- Add user as test recipient in Meta dashboard

## Resources

- [WhatsApp Business API Docs](https://developers.facebook.com/docs/whatsapp)
- [OpenAI API Docs](https://platform.openai.com/docs)
- [Gemini API Docs](https://ai.google.dev/docs)

## License

MIT
\`\`\`

---

## File: src/config/config.ts
```typescript
import dotenv from 'dotenv';
dotenv.config();

export const config = {
  whatsapp: {
    phoneNumberId: process.env.WHATSAPP_PHONE_NUMBER_ID || '',
    businessAccountId: process.env.WHATSAPP_BUSINESS_ACCOUNT_ID || '',
    accessToken: process.env.WHATSAPP_ACCESS_TOKEN || '',
    webhookVerifyToken: process.env.WEBHOOK_VERIFY_TOKEN || 'your-verify-token-here',
    apiVersion: process.env.WHATSAPP_API_VERSION || 'v21.0',
  },
  ai: {
    provider: process.env.AI_PROVIDER || 'openai',
    openai: {
      apiKey: process.env.OPENAI_API_KEY || '',
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
    },
    gemini: {
      apiKey: process.env.GEMINI_API_KEY || '',
      model: process.env.GEMINI_MODEL || 'gemini-pro',
    },
    maxTokens: parseInt(process.env.AI_MAX_TOKENS || '1000'),
    temperature: parseFloat(process.env.AI_TEMPERATURE || '0.7'),
  },
  server: {
    port: parseInt(process.env.PORT || '3000'),
    webhookPath: process.env.WEBHOOK_PATH || '/webhook',
  },
  bot: {
    maxHistoryLength: parseInt(process.env.MAX_HISTORY_LENGTH || '20'),
    systemPrompt: process.env.SYSTEM_PROMPT || 
      `You are a helpful WhatsApp AI assistant. Be friendly, concise, and use emojis when appropriate. Keep responses brief for mobile readability.`,
  },
};
```

---