import { ChatMessage, ChatHistory } from '../types';
import { config } from '../config/config';

export class ChatHistoryService {
  private history: ChatHistory = {};

  addMessage(userId: string, message: ChatMessage): void {
    if (!this.history[userId]) {
      this.history[userId] = [];
    }

    this.history[userId].push({
      ...message,
      timestamp: new Date(),
    });

    // Keep only recent messages
    if (this.history[userId].length > config.bot.maxHistoryLength) {
      this.history[userId] = this.history[userId].slice(-config.bot.maxHistoryLength);
    }
  }

  getHistory(userId: string): ChatMessage[] {
    return this.history[userId] || [];
  }

  clearHistory(userId: string): void {
    delete this.history[userId];
  }

  getAllChats(): string[] {
    return Object.keys(this.history);
  }

  getTotalMessages(): number {
    return Object.values(this.history).reduce((sum, msgs) => sum + msgs.length, 0);
  }
}
