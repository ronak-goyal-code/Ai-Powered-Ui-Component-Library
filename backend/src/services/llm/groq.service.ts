import Groq from 'groq-sdk';
import { env } from '../../config/env';
import { buildSystemPrompt, buildUserPrompt } from './promptBuilder';
import { ComponentSchema, UIComponentSchema } from '../../models/schemas';

const groq = new Groq({ apiKey: env.GROQ_API_KEY });

export class GroqService {
  public static async generateComponentSchema(prompt: string): Promise<UIComponentSchema> {
    try {
      const completion = await groq.chat.completions.create({
        messages: [
          { role: 'system', content: buildSystemPrompt() },
          { role: 'user', content: buildUserPrompt(prompt) }
        ],
        model: env.GROQ_MODEL,
        temperature: 0.2,
        response_format: { type: 'json_object' }
      });

      const responseText = completion.choices[0]?.message?.content;
      if (!responseText) {
        throw new Error('No response from Groq');
      }

      // Parse JSON
      const cleanText = responseText.replace(/```json/gi, '').replace(/```/g, '').trim();
      const json = JSON.parse(cleanText);
      
      // Validate with Zod
      const parsed = ComponentSchema.safeParse(json);
      if (!parsed.success) {
        console.error('Invalid schema from LLM:', parsed.error);
        throw new Error('LLM generated invalid schema format');
      }

      return parsed.data;
    } catch (error) {
      console.error('Groq Service Error:', error);
      throw error;
    }
  }
}
