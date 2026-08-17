import { llmClient } from '../llm/client';
import parkInfo from '../llm/prompts/WonderWorld.md' with { type: 'text' };
import template from '../llm/prompts/chatbot.txt';
import { conversationRepository } from '../repositories/conversation.repository';

// Implementation detail
const instructions = template.replace('{{parkInfo}}', parkInfo);

type ChatResponse = {
  id: string;
  message: string;
};

// Public interface
export const chatService = {
  async sendMessage(
    prompt: string,
    conversationId: string,
  ): Promise<ChatResponse> {
    const response = await llmClient.generateText({
      model: 'gpt-4.1',
      prompt,
      instructions,
      temperature: 0.2,
      maxTokens: 200,
      previousResponseId:
        conversationRepository.getLastResponseId(conversationId),
    });

    conversationRepository.setLastResponseId(conversationId, response.id);

    return {
      id: response.id,
      message: response.text,
    };
  },
};
