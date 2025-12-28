import { formatISO } from "date-fns";
import { kvClient } from "./store";

const RUN_HISTORY_KEY = "agent:run_history";

export type AgentRunStatus = "queued" | "running" | "success" | "failed";

export interface AgentRunRecord {
  id: string;
  status: AgentRunStatus;
  requestedAt: string;
  startedAt?: string;
  finishedAt?: string;
  error?: string;
  videoId?: string;
  title?: string;
  description?: string;
}

export async function logRunStart(id: string, title?: string) {
  const record: AgentRunRecord = {
    id,
    status: "running",
    requestedAt: formatISO(new Date()),
    startedAt: formatISO(new Date()),
    title
  };
  await kvClient.lpush(RUN_HISTORY_KEY, JSON.stringify(record));
  await kvClient.ltrim(RUN_HISTORY_KEY, 0, 19);
}

export async function logRunSuccess(id: string, payload: Partial<AgentRunRecord>) {
  await updateRun(id, {
    status: "success",
    finishedAt: formatISO(new Date()),
    ...payload
  });
}

export async function logRunFailure(id: string, error: string) {
  await updateRun(id, {
    status: "failed",
    finishedAt: formatISO(new Date()),
    error
  });
}

export async function getRunHistory(): Promise<AgentRunRecord[]> {
  const entries = await kvClient.lrange<string>(RUN_HISTORY_KEY, 0, 19);
  return (entries ?? []).map((entry) => JSON.parse(entry) as AgentRunRecord);
}

async function updateRun(id: string, patch: Partial<AgentRunRecord>) {
  const entries = await getRunHistory();
  const updated = entries.map((entry) => {
    if (entry.id === id) {
      return {
        ...entry,
        ...patch
      };
    }
    return entry;
  });
  await kvClient.del(RUN_HISTORY_KEY);
  if (updated.length > 0) {
    await kvClient.rpush(
      RUN_HISTORY_KEY,
      updated.map((item) => JSON.stringify(item))
    );
  }
}
