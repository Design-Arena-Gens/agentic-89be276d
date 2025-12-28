"use server";

import { revalidatePath } from "next/cache";
import {
  DEFAULT_REPLICATE_MODEL,
  agentConfigSchema,
  type AgentConfig,
  upsertAgentConfig
} from "@/lib/config";
import { runDailyAgent, toggleAutopost } from "@/lib/agent";

export async function upsertConfigAction(formData: FormData) {
  const payload = buildConfigPayload(formData);
  await upsertAgentConfig(payload);
  revalidatePath("/");
}

export async function manualRunAction() {
  await runDailyAgent(true);
  revalidatePath("/");
}

export async function toggleAutopostAction(enabled: boolean) {
  await toggleAutopost(enabled);
  revalidatePath("/");
}

function buildConfigPayload(formData: FormData) {
  const existing = formData.get("has-config") === "true";
  const payload: Partial<AgentConfig> = {
    channelId: String(formData.get("channelId") ?? ""),
    autopostEnabled: formData.get("autopostEnabled") === "on",
    preferredTopics: parseList(formData.get("preferredTopics")),
    hashtagSeed: parseList(formData.get("hashtagSeed")),
    baseVideoPrompt: String(formData.get("baseVideoPrompt") ?? ""),
    timezone: String(formData.get("timezone") ?? ""),
    dailyHourUTC: Number(formData.get("dailyHourUTC") ?? 9),
    openaiModel: String(formData.get("openaiModel") ?? "")
  };

  const replicateVersion = String(formData.get("replicateModelVersion") ?? "");
  const replicatePrompt = String(formData.get("replicatePromptTemplate") ?? "");
  if (replicateVersion || replicatePrompt) {
    payload.replicateModel = {
      version: replicateVersion || DEFAULT_REPLICATE_MODEL.version,
      promptTemplate: replicatePrompt || DEFAULT_REPLICATE_MODEL.promptTemplate
    };
  }

  const clientId = String(formData.get("youtubeClientId") ?? "");
  if (clientId) {
    payload.youtubeClientId = clientId;
  }
  const clientSecret = String(formData.get("youtubeClientSecret") ?? "");
  if (clientSecret) {
    payload.youtubeClientSecret = clientSecret;
  }
  const refreshToken = String(formData.get("youtubeRefreshToken") ?? "");
  if (refreshToken) {
    payload.youtubeRefreshToken = refreshToken;
  }

  if (!existing) {
    return agentConfigSchema.parse({
      ...payload,
      youtubeClientId: payload.youtubeClientId ?? "",
      youtubeClientSecret: payload.youtubeClientSecret ?? "",
      youtubeRefreshToken: payload.youtubeRefreshToken ?? ""
    });
  }

  return agentConfigSchema.partial().parse(payload);
}

function parseList(value: FormDataEntryValue | null): string[] {
  if (!value) return [];
  return String(value)
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}
