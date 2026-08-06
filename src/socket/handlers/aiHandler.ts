import { Server, Socket } from 'socket.io';
import OpenAI from 'openai';

const apiKey = process.env.NVIDIA_NIM_API_KEY;
const baseURL = process.env.NVIDIA_NIM_BASE_URL || 'https://integrate.api.nvidia.com/v1';

export const registerAiHandlers = (io: Server, socket: Socket) => {
  socket.on('ai:message', async (data: { prompt: string }) => {
    const { prompt } = data;

    if (!prompt) {
      socket.emit('ai:error', { message: 'Prompt is required.' });
      return;
    }

    if (!apiKey) {
      // Mock streaming fallback
      const mockReply = generateLocalMockAiResponse(prompt);
      const words = mockReply.split(' ');
      
      for (const word of words) {
        socket.emit('ai:chunk', { text: word + ' ' });
        await new Promise(resolve => setTimeout(resolve, 50));
      }
      
      socket.emit('ai:complete');
      return;
    }

    try {
      const openai = new OpenAI({ baseURL, apiKey, timeout: 10000 });
      
      const stream = await openai.chat.completions.create({
        model: 'meta/llama-3.3-70b-instruct',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.2,
        max_tokens: 2048,
        stream: true,
      });

      for await (const chunk of stream) {
        const text = chunk.choices[0]?.delta?.content || '';
        if (text) {
          socket.emit('ai:chunk', { text });
        }
      }

      socket.emit('ai:complete');
    } catch (error) {
      console.error('[Socket AI Error]:', error);
      socket.emit('ai:error', { message: 'Failed to process AI request.' });
    }
  });
};

function generateLocalMockAiResponse(prompt: string) {
  const lower = prompt.toLowerCase();
  if (lower.includes('laptop') || lower.includes('computer')) {
    return 'Here are the top-rated laptops currently available in our catalog.';
  }

  return "I am ShoPilot AI! How can I assist with your shopping today?";
}
