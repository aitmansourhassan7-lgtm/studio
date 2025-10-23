"use server";

import { z } from 'zod';
import { generateTikTokIdeas as genAITikTokIdeas, TikTokIdeasOutput } from '@/ai/ai-tiktok-idea-generator';

const ideaSchema = z.object({
  ideas: z.array(z.string()),
});

export async function generateTikTokIdeas(prevState: any, formData: FormData): Promise<{ideas: {title: string, description: string}[], error: string | null}> {
  const topic = formData.get('topic') as string;

  if (!topic || topic.trim().length < 3) {
    return { ideas: [], error: "Please enter a topic with at least 3 characters." };
  }

  try {
    const result: TikTokIdeasOutput = await genAITikTokIdeas({ topic });
    const formattedIdeas = result.ideas.map(idea => ({ title: idea, description: `A creative concept for ${topic}.` }));
    return { ideas: formattedIdeas, error: null };

  } catch (e) {
    console.error(e);
    return { ideas: [], error: "Failed to generate ideas. Please try again later." };
  }
}
