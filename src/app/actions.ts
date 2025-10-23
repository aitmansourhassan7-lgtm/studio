"use server";

import { z } from 'zod';

const ideaSchema = z.object({
  title: z.string(),
  description: z.string(),
});

export async function generateTikTokIdeas(prevState: any, formData: FormData) {
  const topic = formData.get('topic') as string;

  if (!topic || topic.trim().length < 3) {
    return { ideas: [], error: "Please enter a topic with at least 3 characters." };
  }

  try {
    // This is a placeholder for an actual GenAI call.
    await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate network delay
    
    // Mock response
    const mockIdeas = [
        { title: `3 Surprising Facts about ${topic}`, description: `A quick-cut video showing three little-known facts. Use trending audio.` },
        { title: `My Top 5 ${topic} Tools`, description: `Screen recording or point-of-view showing your favorite tools or products related to the topic.` },
        { title: `A Day in the Life: ${topic} Edition`, description: `Follow a "day in the life" format but focus it entirely on your niche topic.` },
        { title: `Reacting to Common ${topic} Myths`, description: `Use the green screen effect to react to common misconceptions or bad advice in your niche.` },
        { title: `How I Got Started with ${topic}`, description: `A personal story about your journey. Use text overlays to highlight key moments.` },
        { title: `Unboxing the latest in ${topic}`, description: `A classic unboxing video, focused on a product relevant to your niche.` },
    ];

    return { ideas: mockIdeas, error: null };

  } catch (e) {
    console.error(e);
    return { ideas: [], error: "Failed to generate ideas. Please try again later." };
  }
}
