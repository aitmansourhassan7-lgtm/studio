'use server';

/**
 * @fileOverview Generates TikTok video ideas based on user input.
 *
 * - generateTikTokIdeas - A function that generates TikTok video ideas.
 * - TikTokIdeasInput - The input type for the generateTikTokIdeas function.
 * - TikTokIdeasOutput - The return type for the generateTikTokIdeas function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const TikTokIdeasInputSchema = z.object({
  topic: z
    .string()
    .describe('The topic or niche for which TikTok video ideas should be generated.'),
});
export type TikTokIdeasInput = z.infer<typeof TikTokIdeasInputSchema>;

const TikTokIdeasOutputSchema = z.object({
  ideas: z
    .array(z.string())
    .describe('An array of creative TikTok video ideas based on the provided topic.'),
});
export type TikTokIdeasOutput = z.infer<typeof TikTokIdeasOutputSchema>;

export async function generateTikTokIdeas(input: TikTokIdeasInput): Promise<TikTokIdeasOutput> {
  return generateTikTokIdeasFlow(input);
}

const prompt = ai.definePrompt({
  name: 'tiktokIdeaPrompt',
  input: {schema: TikTokIdeasInputSchema},
  output: {schema: TikTokIdeasOutputSchema},
  prompt: `You are a creative TikTok content creator specializing in generating engaging video ideas.

  Generate a list of TikTok video ideas based on the following topic or niche:
  {{{topic}}}

  The ideas should be diverse, attention-grabbing, and suitable for the TikTok platform. Focus on ideas that are trendy, funny, educational, or otherwise likely to resonate with a wide audience. Return 5 ideas.
  Format the response as a JSON array of strings.
  `,
});

const generateTikTokIdeasFlow = ai.defineFlow(
  {
    name: 'generateTikTokIdeasFlow',
    inputSchema: TikTokIdeasInputSchema,
    outputSchema: TikTokIdeasOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
