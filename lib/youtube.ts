import { OAuth2Client } from "google-auth-library";
import { createReadStream } from "fs";
import type { AgentConfig } from "./config";
import { google } from "googleapis";

interface UploadResponse {
  id: string;
}

function getOAuthClient(config: AgentConfig): OAuth2Client {
  const client = new OAuth2Client({
    clientId: config.youtubeClientId,
    clientSecret: config.youtubeClientSecret,
    redirectUri: "https://localhost/oauth2callback"
  });
  client.setCredentials({
    refresh_token: config.youtubeRefreshToken
  });
  return client;
}

export async function uploadShortToYouTube(
  config: AgentConfig,
  filePath: string,
  metadata: {
    title: string;
    description: string;
    tags: string[];
  }
): Promise<string> {
  const client = getOAuthClient(config);
  await client.getAccessToken();
  const youtube = google.youtube({
    version: "v3",
    auth: client
  });

  const response = await youtube.videos.insert({
    part: ["snippet", "status"],
    requestBody: {
      snippet: {
        title: metadata.title,
        description: metadata.description,
        tags: metadata.tags,
        categoryId: "28" // Science & Technology
      },
      status: {
        privacyStatus: "public",
        selfDeclaredMadeForKids: false
      }
    },
    media: {
      body: createReadStream(filePath)
    }
  });

  const data = response.data as UploadResponse;
  if (!data?.id) {
    throw new Error("YouTube upload did not return a video ID.");
  }
  return data.id;
}
