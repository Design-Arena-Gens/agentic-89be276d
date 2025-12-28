import { randomUUID } from "crypto";
import { downloadToTempFile, removeFile } from "./util";

interface ReplicatePrediction {
  id: string;
  status: string;
  output?: string[] | string;
  error?: string;
}

const MODEL_VERSION_DEFAULT =
  "luma-labs/luma-phoenix:9f15956e3e8215dac6ad0ac19481f801a0d41135cc867fb803978f12f63f7fc3";

export async function generateVideoAsset(prompt: string, durationSeconds = 25): Promise<string> {
  const token = process.env.REPLICATE_API_TOKEN;
  if (!token) {
    throw new Error("REPLICATE_API_TOKEN environment variable is required.");
  }
  const body = {
    version: MODEL_VERSION_DEFAULT,
    input: {
      prompt,
      duration: durationSeconds,
      aspect_ratio: "9:16",
      guidance: 12
    }
  };
  const response = await fetch("https://api.replicate.com/v1/predictions", {
    method: "POST",
    headers: {
      Authorization: `Token ${token}`,
      "Content-Type": "application/json"
    },
    body: JSON.stringify(body)
  });
  if (!response.ok) {
    throw new Error(`Replicate request failed: ${response.status} ${response.statusText}`);
  }
  const prediction = (await response.json()) as ReplicatePrediction;
  const result = await pollPrediction(prediction.id, token);
  const outputUrl = extractVideoUrl(result);
  if (!outputUrl) {
    throw new Error("Video generation failed: no output URL returned.");
  }
  const filePath = await downloadToTempFile(outputUrl, ".mp4");
  return filePath;
}

async function pollPrediction(id: string, token: string) {
  let attempts = 0;
  while (attempts < 100) {
    const res = await fetch(`https://api.replicate.com/v1/predictions/${id}`, {
      headers: {
        Authorization: `Token ${token}`,
        "Content-Type": "application/json"
      }
    });
    if (!res.ok) {
      throw new Error(`Failed to poll prediction: ${res.status}`);
    }
    const prediction = (await res.json()) as ReplicatePrediction;
    if (prediction.status === "succeeded") {
      return prediction;
    }
    if (prediction.status === "failed" || prediction.status === "canceled") {
      throw new Error(prediction.error ?? "Video generation failed");
    }
    await new Promise((resolve) => setTimeout(resolve, 5000));
    attempts += 1;
  }
  throw new Error("Video generation timed out.");
}

function extractVideoUrl(prediction: ReplicatePrediction): string | null {
  if (typeof prediction.output === "string") {
    return prediction.output;
  }
  if (Array.isArray(prediction.output)) {
    return prediction.output[prediction.output.length - 1] ?? null;
  }
  return null;
}

export async function disposeVideo(path: string) {
  await removeFile(path);
}
