import { randomUUID } from "crypto";
import { formatISO } from "date-fns";
import type { AgentConfig } from "./config";
import { getAgentConfig, saveAgentConfig } from "./config";
import {
  buildDailyPlan,
  buildVideoMetadata,
  type ContentPlan,
  type VideoMetadata
} from "./metadata";
import { buildVideoPrompt } from "./prompts";
import { disposeVideo, generateVideoAsset } from "./video";
import { uploadShortToYouTube } from "./youtube";
import { logRunFailure, logRunStart, logRunSuccess } from "./state";

export interface AgentRunResult {
  id: string;
  plan: ContentPlan;
  metadata: VideoMetadata;
  videoId?: string;
  executedAt: string;
}

export async function runDailyAgent(manual = false): Promise<AgentRunResult> {
  const config = await ensureConfig();
  if (!config.autopostEnabled && !manual) {
    throw new Error("Agent is paused. Enable autoposting to resume daily runs.");
  }
  const runId = randomUUID();
  await logRunStart(runId);
  try {
    const plan = await buildDailyPlan(config);
    const metadata = await buildVideoMetadata(config, plan);
    const prompt = buildVideoPrompt(config, plan.topic, plan.visual_beats);
    const videoPath = await generateVideoAsset(prompt, 25);
    try {
      let videoId: string | undefined;
      if (config.autopostEnabled || manual) {
        videoId = await uploadShortToYouTube(config, videoPath, {
          title: metadata.title,
          description: composeDescription(metadata.description, metadata.hashtags),
          tags: metadata.keywords
        });
      }
      const result: AgentRunResult = {
        id: runId,
        plan,
        metadata,
        videoId,
        executedAt: formatISO(new Date())
      };
      await logRunSuccess(runId, {
        videoId,
        title: metadata.title,
        description: metadata.description
      });
      return result;
    } finally {
      await disposeVideo(videoPath);
    }
  } catch (error) {
    await logRunFailure(runId, error instanceof Error ? error.message : "Unknown error");
    throw error;
  }
}

function composeDescription(body: string, hashtags: string[]) {
  const normalized = hashtags.map((tag) => (tag.startsWith("#") ? tag : `#${tag}`));
  return `${body}\n\n${normalized.join(" ")}`.trim();
}

async function ensureConfig(): Promise<AgentConfig> {
  const config = await getAgentConfig();
  if (!config) {
    throw new Error("Agent configuration is missing. Set it up in the dashboard first.");
  }
  return config;
}

export async function toggleAutopost(enabled: boolean) {
  const config = await ensureConfig();
  await saveAgentConfig({
    ...config,
    autopostEnabled: enabled
  });
}
