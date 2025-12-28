import { z } from "zod";
import type { AgentConfig } from "./config";
import { buildContentPlanPrompt, buildMetadataPrompt } from "./prompts";
import { getOpenAIClient } from "./openai";

const planSchema = z.object({
  topic: z.string(),
  visual_beats: z.array(z.string()),
  narration: z.string(),
  call_to_action: z.string()
});

const metadataSchema = z.object({
  title: z.string(),
  description: z.string(),
  hashtags: z.array(z.string()),
  keywords: z.array(z.string())
});

export interface ContentPlan extends z.infer<typeof planSchema> {}

export interface VideoMetadata extends z.infer<typeof metadataSchema> {}

export async function buildDailyPlan(config: AgentConfig): Promise<ContentPlan> {
  const client = getOpenAIClient();
  const completion = await client.responses.create({
    model: config.openaiModel,
    reasoning: { effort: "medium" },
    input: [
      {
        role: "system",
        content: "You are a senior AI content strategist specializing in short-form video."
      },
      {
        role: "user",
        content: buildContentPlanPrompt(config)
      }
    ]
  });
  const text = completion.output_text;
  const parsed = planSchema.parse(JSON.parse(text));
  return parsed;
}

export async function buildVideoMetadata(
  config: AgentConfig,
  plan: ContentPlan
): Promise<VideoMetadata> {
  const client = getOpenAIClient();
  const completion = await client.responses.create({
    model: config.openaiModel,
    input: [
      {
        role: "system",
        content: "You are an expert YouTube SEO strategist."
      },
      {
        role: "user",
        content: buildMetadataPrompt(plan.topic, plan.narration, config.hashtagSeed)
      }
    ]
  });
  const text = completion.output_text;
  const parsed = metadataSchema.parse(JSON.parse(text));
  return parsed;
}
