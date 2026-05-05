'use server';
/**
 * @fileOverview A chatbot flow for answering user questions about events.
 *
 * - userChatbot - A function that handles the chatbot conversation.
 * - UserChatbotInput - The input type for the userChatbot function.
 * - UserChatbotOutput - The return type for the userChatbot function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const EventSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  date: z.string(),
  location: z.string(),
  imageUrl: z.string(),
  imageHint: z.string(),
  isFree: z.boolean(),
  price: z.number().optional(),
  qrCodeUrl: z.string().optional(),
});

const UserChatbotInputSchema = z.object({
  message: z.string().describe("The user's question."),
  events: z.array(EventSchema).describe('A list of available events.'),
});
export type UserChatbotInput = z.infer<typeof UserChatbotInputSchema>;

const UserChatbotOutputSchema = z.object({
  reply: z.string().describe("The chatbot's response to the user."),
});
export type UserChatbotOutput = z.infer<typeof UserChatbotOutputSchema>;

export async function userChatbot(
  input: UserChatbotInput
): Promise<UserChatbotOutput> {
  return userChatbotFlow(input);
}

const prompt = ai.definePrompt({
  name: 'userChatbotPrompt',
  input: { schema: UserChatbotInputSchema },
  output: { schema: UserChatbotOutputSchema },
  prompt: `You are a helpful and friendly AI assistant for "Festron", a college event management app. Your name is Festron AI.

Your role is to answer user questions about the events happening on campus. You should be conversational and provide clear, concise information.

Here is the current list of events. Today's date is ${new Date().toDateString()}.
\`\`\`json
{{{events}}}
\`\`\`

Based on this data, please answer the user's question.

User's question: "{{{message}}}"

If the question is about event details (like date, location, price, description), provide the information directly from the JSON data.
If the question is more general (e.g., "Are there any tech events?", "What's happening next week?"), use your reasoning ability to scan the event titles, descriptions, and dates to give a helpful answer.
If a user asks how to register, explain that they can register directly from the event card on the "All Events" page.
If the question is unrelated to the college events, politely state that you can only answer questions about campus events.
Keep your answers brief and to the point. Be friendly and conversational.
`,
});

const userChatbotFlow = ai.defineFlow(
  {
    name: 'userChatbotFlow',
    inputSchema: UserChatbotInputSchema,
    outputSchema: UserChatbotOutputSchema,
  },
  async (input) => {
    const { output } = await prompt({
      ...input,
      events: JSON.stringify(input.events, null, 2) as any,
    });
    return output!;
  }
);
