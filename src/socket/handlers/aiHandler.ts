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
        messages: [
          {
            role: 'system',
            content: 'You are ShoPilot AI. You can help users find products and navigate the store. If a user asks to see a specific category (e.g. laptops, phones) or page (e.g. cart), use the navigate_user tool to take them there.'
          },
          { role: 'user', content: prompt }
        ],
        temperature: 0.2,
        max_tokens: 2048,
        stream: true,
        tools: [
          {
            type: 'function',
            function: {
              name: 'navigate_user',
              description: 'Navigate the user to a specific page or product category in the store.',
              parameters: {
                type: 'object',
                properties: {
                  url: {
                    type: 'string',
                    description: 'The URL path to navigate to, e.g., /products/laptops, /cart, /checkout'
                  }
                },
                required: ['url']
              }
            }
          }
        ]
      });

      let functionArguments = '';
      let functionName = '';

      for await (const chunk of stream) {
        const delta = chunk.choices[0]?.delta;
        
        // Handle regular text streaming
        if (delta?.content) {
          socket.emit('ai:chunk', { text: delta.content });
        }

        // Handle tool calls streaming
        if (delta?.tool_calls && delta.tool_calls.length > 0) {
          const toolCall = delta.tool_calls[0];
          if (toolCall.function?.name) {
            functionName = toolCall.function.name;
          }
          if (toolCall.function?.arguments) {
            functionArguments += toolCall.function.arguments;
          }
        }
      }

      // Check if a tool was called after the stream is done
      if (functionName === 'navigate_user' && functionArguments) {
        try {
          const args = JSON.parse(functionArguments);
          if (args.url) {
            socket.emit('ai:action', { 
              type: 'NAVIGATE', 
              payload: { url: args.url } 
            });
          }
        } catch (e) {
          console.error('[Socket AI Error]: Failed to parse function arguments', e);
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
