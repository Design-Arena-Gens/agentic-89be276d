import { z } from "zod";
import { decrypt, encrypt } from "./crypto";
import { kvClient } from "./store";

const CONFIG_KEY = "agent:config";

export const DEFAULT_REPLICATE_MODEL = {
  version: "lumaLabs/phoenix",
  promptTemplate: "Create a cinematic, vertical video about: {topic}"
};

export const agentConfigSchema = z.object({
  channelId: z.string().min(3),
  youtubeClientId: z.string().min(10),
  youtubeClientSecret: z.string().min(10),
  youtubeRefreshToken: z.string().min(10),
  openaiModel: z.string().default("gpt-4.1-mini"),
  replicateModel: z
    .object({
      version: z.string().default(DEFAULT_REPLICATE_MODEL.version),
      promptTemplate: z.string().default(DEFAULT_REPLICATE_MODEL.promptTemplate)
    })
    .default(DEFAULT_REPLICATE_MODEL),
  baseVideoPrompt: z
    .string()
    .max(600)
    .default("A vibrant cinematic short with upbeat pacing, delivered in vertical format."),
  autopostEnabled: z.boolean().default(true),
  preferredTopics: z.array(z.string()).default(["emerging ai tools", "automation hacks"]),
  hashtagSeed: z.array(z.string()).default(["#ai", "#shorts", "#automation"]),
  timezone: z.string().default("America/Los_Angeles"),
  dailyHourUTC: z.number().int().min(0).max(23).default(9)
});

export type AgentConfig = z.infer<typeof agentConfigSchema>;

export async function getAgentConfig(): Promise<AgentConfig | null> {
  const raw = await kvClient.get<string>(CONFIG_KEY);
  if (!raw) {
    return null;
  }
  const parsed = agentConfigSchema.parse(JSON.parse(decrypt(raw)));
  return parsed;
}

export async function saveAgentConfig(input: AgentConfig): Promise<AgentConfig> {
  const payload = encrypt(JSON.stringify(agentConfigSchema.parse(input)));
  await kvClient.set(CONFIG_KEY, payload);
  return input;
}

export async function upsertAgentConfig(partial: Partial<AgentConfig>): Promise<AgentConfig> {
  const existing = await getAgentConfig();
  const merged = agentConfigSchema.parse({
    ...existing,
    ...partial
  });
  return saveAgentConfig(merged);
}
