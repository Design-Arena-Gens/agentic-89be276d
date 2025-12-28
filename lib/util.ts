import { createWriteStream, promises as fs } from "fs";
import { tmpdir } from "os";
import { dirname, join } from "path";
import { randomUUID } from "crypto";
import type { Readable } from "stream";

export async function downloadToTempFile(url: string, extension = ".mp4"): Promise<string> {
  const response = await fetch(url);
  if (!response.ok || !response.body) {
    throw new Error(`Failed to download asset: ${response.status} ${response.statusText}`);
  }
  const filePath = join(tmpdir(), `${randomUUID()}${extension}`);
  await streamToFile(response.body as unknown as Readable, filePath);
  return filePath;
}

export async function streamToFile(stream: Readable, filePath: string): Promise<void> {
  await fs.mkdir(dirname(filePath), { recursive: true }).catch(() => undefined);
  const fileStream = createWriteStream(filePath);
  await new Promise<void>((resolve, reject) => {
    stream.pipe(fileStream);
    stream.on("error", reject);
    fileStream.on("finish", resolve);
    fileStream.on("error", reject);
  });
}

export async function removeFile(path: string) {
  await fs.unlink(path).catch(() => undefined);
}
