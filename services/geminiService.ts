
import { GoogleGenAI, Chat, Content } from "@google/genai";
import { SYSTEM_INSTRUCTION } from '../constants';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

export function createChatSession(history?: Content[]): Chat {
  const chat: Chat = ai.chats.create({
    model: 'gemini-3-flash-preview',
    history: history || [],
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      // Disabling thinking to make it a faster coding assistant
      thinkingConfig: { thinkingBudget: 0 } 
    },
  });
  return chat;
}
