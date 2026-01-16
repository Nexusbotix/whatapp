import express, { Request, Response } from 'express';
import { WhatsAppAPIService } from './services/whatsapp-api.service';
import { AIService } from './services/ai.service';
import { ChatHistoryService } from './services/chat-history.service';
import { WhatsAppWebhookPayload, WhatsAppMessage } from './types';
import { config } from './config/config';

class WhatsAppBot {
  private app: express.Application;
  private whatsapp: WhatsAppAPIService;
  private ai: AIService;
  private chatHistory: ChatHistoryService;

  constructor() {
    this.app = express();
    this.app.use(express.json());
    
    this.whatsapp = new WhatsAppAPIService();
    this.ai = new AIService();
    this.chatHistory = new ChatHistoryService();

    this.setupRoutes();
  }

  private setupRoutes(): void {
    // Webhook verification (GET)
    this.app.get(config.server.webhookPath, (req: Request, res: Response) => {
      const mode = req.query['hub.mode'];
      const token = req.query['hub.verify_token'];
      const challenge = req.query['hub.challenge'];

      const result = this.whatsapp.verifyWebhook(
        mode as string,
        token as string,
        challenge as string
      );

      if (result) {
        res.status(200).send(result);
      } else {
        res.sendStatus(403);
      }
    });

    // Webhook for incoming messages (POST)
    this.app.post(config.server.webhookPath, async (req: Request, res: Response) => {
      const body: WhatsAppWebhookPayload = req.body;

      // Always respond with 200 quickly
      res.sendStatus(200);

      if (body.object !== 'whatsapp_business_account') {
        return;
      }

      // Process messages asynchronously
      for (const entry of body.entry) {
        for (const change of entry.changes) {
          const value = change.value;

          if (value.messages) {
            for (const message of value.messages) {
              await this.handleIncomingMessage(message);
            }
          }
        }
      }
    });

    // Health check
    this.app.get('/health', (req: Request, res: Response) => {
      res.json({
        status: 'ok',
        timestamp: new Date().toISOString(),
        chats: this.chatHistory.getAllChats().length,
        messages: this.chatHistory.getTotalMessages(),
      });
    });
  }

  private async handleIncomingMessage(message: WhatsAppMessage): Promise {
    const from = message.from;
    console.log(`📩 Received ${message.type} message from ${from}`);

    try {
      await this.whatsapp.markAsRead(message.id);

      let userMessage = '';

      switch (message.type) {
        case 'text':
          userMessage = message.text?.body || '';
          break;

        case 'image':
          if (message.image) {
            const imageBuffer = await this.whatsapp.downloadMedia(message.image.id);
            const analysis = await this.ai.analyzeImage(imageBuffer);
            await this.whatsapp.sendTextMessage(from, `🖼️ Image Analysis:\n\n${analysis}`);
            return;
          }
          break;

        case 'audio':
          if (message.audio) {
            const audioBuffer = await this.whatsapp.downloadMedia(message.audio.id);
            userMessage = await this.ai.transcribeAudio(audioBuffer);
            await this.whatsapp.sendTextMessage(from, `🎤 Transcribed: "${userMessage}"`);
          }
          break;

        case 'document':
          await this.whatsapp.sendTextMessage(
            from,
            '📄 Document received! Document processing coming soon.'
          );
          return;

        default:
          await this.whatsapp.sendTextMessage(
            from,
            'Sorry, I can only process text, images, and audio messages right now.'
          );
          return;
      }

      if (!userMessage) return;

      // Add user message to history
      this.chatHistory.addMessage(from, {
        role: 'user',
        content: userMessage,
      });

      // Get conversation history
      const history = this.chatHistory.getHistory(from);

      // Generate AI response
      const response = await this.ai.generateResponse(history);

      // Add assistant response to history
      this.chatHistory.addMessage(from, {
        role: 'assistant',
        content: response,
      });

      // Send response
      await this.whatsapp.sendTextMessage(from, response);

    } catch (error) {
      console.error('❌ Error handling message:', error);
      await this.whatsapp.sendTextMessage(
        from,
        'Sorry, I encountered an error. Please try again.'
      );
    }
  }

  start(): void {
    this.app.listen(config.server.port, () => {
      console.log('🤖 WhatsApp Bot started successfully!');
      console.log(`📡 Webhook listening on port ${config.server.port}`);
      console.log(`🔗 Webhook URL: http://localhost:${config.server.port}${config.server.webhookPath}`);
      console.log(`✨ Ready to receive messages!\n`);
    });
  }
}

// Start the bot
const bot = new WhatsAppBot();
bot.start();
