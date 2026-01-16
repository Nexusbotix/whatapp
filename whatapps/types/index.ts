export interface WhatsAppMessage {
    from: string;
    id: string;
    timestamp: string;
    type: 'text' | 'image' | 'audio' | 'document' | 'video';
    text?: {
      body: string;
    };
    image?: {
      id: string;
      mime_type: string;
      sha256: string;
    };
    audio?: {
      id: string;
      mime_type: string;
    };
    document?: {
      id: string;
      filename: string;
      mime_type: string;
    };
  }
  
  export interface WhatsAppWebhookPayload {
    object: string;
    entry: Array;
          messages?: WhatsAppMessage[];
        };
        field: string;
      }>;
    }>;
  }
  
  export interface ChatMessage {
    role: 'user' | 'assistant' | 'system';
    content: string;
    timestamp?: Date;
  }
  
  export interface ChatHistory {
    [userId: string]: ChatMessage[];
  }
  ```
  
  ---
  
  ## File: src/services/whatsapp-api.service.ts
  ```typescript
  import axios from 'axios';
  import { config } from '../config/config';
  
  export class WhatsAppAPIService {
    private baseUrl: string;
    private accessToken: string;
    private phoneNumberId: string;
  
    constructor() {
      this.accessToken = config.whatsapp.accessToken;
      this.phoneNumberId = config.whatsapp.phoneNumberId;
      this.baseUrl = `https://graph.facebook.com/${config.whatsapp.apiVersion}/${this.phoneNumberId}`;
    }
  
    async sendTextMessage(to: string, text: string): Promise {
      try {
        await axios.post(
          `${this.baseUrl}/messages`,
          {
            messaging_product: 'whatsapp',
            recipient_type: 'individual',
            to,
            type: 'text',
            text: { body: text },
          },
          {
            headers: {
              Authorization: `Bearer ${this.accessToken}`,
              'Content-Type': 'application/json',
            },
          }
        );
        console.log(`✅ Message sent to ${to}`);
      } catch (error: any) {
        console.error('❌ Error sending message:', error.response?.data || error.message);
        throw error;
      }
    }
  
    async markAsRead(messageId: string): Promise {
      try {
        await axios.post(
          `${this.baseUrl}/messages`,
          {
            messaging_product: 'whatsapp',
            status: 'read',
            message_id: messageId,
          },
          {
            headers: {
              Authorization: `Bearer ${this.accessToken}`,
              'Content-Type': 'application/json',
            },
          }
        );
      } catch (error: any) {
        console.error('❌ Error marking message as read:', error.response?.data || error.message);
      }
    }
  
    async downloadMedia(mediaId: string): Promise {
      try {
        // Step 1: Get media URL
        const mediaUrlResponse = await axios.get(
          `https://graph.facebook.com/${config.whatsapp.apiVersion}/${mediaId}`,
          {
            headers: {
              Authorization: `Bearer ${this.accessToken}`,
            },
          }
        );
  
        const mediaUrl = mediaUrlResponse.data.url;
  
        // Step 2: Download the media
        const mediaResponse = await axios.get(mediaUrl, {
          headers: {
            Authorization: `Bearer ${this.accessToken}`,
          },
          responseType: 'arraybuffer',
        });
  
        return Buffer.from(mediaResponse.data);
      } catch (error: any) {
        console.error('❌ Error downloading media:', error.response?.data || error.message);
        throw error;
      }
    }
  
    verifyWebhook(mode: string, token: string, challenge: string): string | null {
      if (mode === 'subscribe' && token === config.whatsapp.webhookVerifyToken) {
        console.log('✅ Webhook verified');
        return challenge;
      }
      console.log('❌ Webhook verification failed');
      return null;
    }
  }