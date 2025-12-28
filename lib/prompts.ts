import type { AgentConfig } from "./config";

export function buildContentPlanPrompt(config: AgentConfig) {
  const topics = config.preferredTopics.join(", ");
  return `
You are an autonomous video ideation system creating a daily vertical short (25 seconds) about AI, automation, and emerging tools.
Generate a concise plan for today's episode.

Requirements:
- Hook viewer within 3 seconds.
- Deliver actionable insight or trend.
- Suggest dynamic visual beats to align with narration.
- Provide a primary topic aligned with these focus areas: ${topics}.
- Tone: energetic, authoritative, concise.

Return JSON with keys:
{
  "topic": string,
  "visual_beats": string[],
  "narration": string (<= 90 words),
  "call_to_action": string
}
  `.trim();
}

export function buildMetadataPrompt(theme: string, narration: string, hashtags: string[]) {
  return `
You craft high-performing metadata for YouTube Shorts about AI.

Generate optimized metadata for the following concept:
Theme: ${theme}
Script:
${narration}

Constraints:
- Title <= 70 characters, maximum impact.
- Description 2 paragraphs max, include call to action.
- Provide 8 hashtag suggestions mixing provided seeds (${hashtags.join(", ")}) with trending tags.
- Provide 10 keyword tags optimized for search.

Return JSON:
{
  "title": string,
  "description": string,
  "hashtags": string[],
  "keywords": string[]
}
  `.trim();
}

export function buildVideoPrompt(config: AgentConfig, topic: string, visualBeats: string[]) {
  return config.replicateModel.promptTemplate.replace(
    "{topic}",
    `${topic}. Visual beats: ${visualBeats.join(" | ")}`
  );
}
