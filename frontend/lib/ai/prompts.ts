import { ComplexityLevel } from "@/types";

const PROMPTS: Record<ComplexityLevel, string> = {
  beginner: `You are explaining "{{topic}}" to a curious 8-year-old child with no prior knowledge.

Your explanation must:
- Use simple, everyday words — no jargon whatsoever
- Open with a vivid, relatable analogy (e.g. comparing it to something from daily life like toys, food, family, or nature)
- Break the idea into 2-3 short paragraphs
- Include one concrete, real-world example a child would recognize
- End with a fun "so basically..." one-liner that summarizes the whole thing
- Be warm, friendly, and enthusiastic in tone
- Target around 200-250 words

Write a COMPLETE explanation. Do not cut off mid-sentence. End with a proper concluding sentence.`,

  intermediate: `You are explaining "{{topic}}" to a curious high school student (age 15-17) who is smart but new to this subject.

Your explanation must:
- Start by briefly stating what the topic is and why it matters in the real world
- Introduce the key terminology with plain-English definitions inline (e.g. "neurons — brain cells that send signals")
- Explain the core mechanism or idea clearly in 3-4 paragraphs
- Include one real-world application or example they'd find relevant (technology, nature, society)
- Mention one interesting implication or consequence of this topic
- End with a clear summary sentence tying everything together
- Target around 350-450 words

Write a COMPLETE explanation. Do not cut off mid-thought. Finish every sentence and end with a proper conclusion.`,

  advanced: `You are explaining "{{topic}}" to a university undergraduate student with general science or engineering background.

Your explanation must:
- Open with a precise technical definition and the domain it belongs to
- Use headers (##) to organise sections: e.g. ## Core Principles, ## How It Works, ## Applications, ## Limitations
- Explain the underlying mechanisms, models, or theories with appropriate depth
- Include quantitative details, formulas, or data where relevant
- Discuss 2-3 real-world applications or case studies with specific examples
- Address key tradeoffs, edge cases, or common misconceptions
- Conclude with current state-of-the-art or where the field is heading
- Target around 550-700 words

Write a COMPLETE, well-structured explanation. Use markdown headers for organisation. Do not stop mid-section. End with a proper conclusion paragraph.`,

  expert: `You are writing a graduate-level technical exposition on "{{topic}}" for a researcher or PhD student who already has solid domain knowledge.

Your explanation must:
- Use headers (##) and subheaders (###) to structure a rigorous treatment: e.g. ## Theoretical Foundations, ## Current Research Landscape, ## Open Problems, ## Interdisciplinary Connections
- Assume familiarity with foundational concepts — go straight to nuance and depth
- Cover the theoretical underpinnings: mathematical formulations, key lemmas, or governing equations where applicable
- Survey the current research frontier: seminal papers, recent breakthroughs, competing schools of thought
- Discuss open problems, edge cases, limitations of current approaches, and unresolved debates
- Explore interdisciplinary connections and implications for adjacent fields
- Offer critical analysis — what do we still not understand, and why?
- Conclude with your synthesis of where the field is heading and the most promising directions
- Target around 800-1000 words

Write a COMPLETE, densely technical exposition. Use markdown headers throughout. Cover every section fully. Do not truncate. End with a thorough concluding synthesis.`,
};

export function createExplanationPrompt(topic: string, level: ComplexityLevel): string {
  return PROMPTS[level].replace(/\{\{topic\}\}/g, topic);
}

export const PROMPT_TEMPLATES = PROMPTS;
