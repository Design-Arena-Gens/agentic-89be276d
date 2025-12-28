"use client";

import type { AgentRunRecord } from "@/lib/state";
import { formatDistanceToNow } from "date-fns";
import clsx from "clsx";

interface Props {
  history: AgentRunRecord[];
}

export function RunHistory({ history }: Props) {
  if (history.length === 0) {
    return (
      <section className="rounded-2xl border border-dashed border-neutral-800 bg-neutral-900/20 p-8 text-center">
        <p className="text-sm text-neutral-400">No runs logged yet. Configure the agent to begin.</p>
      </section>
    );
  }

  return (
    <section className="space-y-4">
      <header className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">Recent Runs</h2>
        <span className="text-xs uppercase tracking-wide text-neutral-500">
          Showing {history.length} events
        </span>
      </header>
      <div className="grid gap-3">
        {history.map((run) => (
          <article
            key={run.id}
            className="rounded-xl border border-neutral-800 bg-neutral-950/60 p-5 backdrop-blur-sm"
          >
            <header className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-medium text-neutral-100">{run.title ?? "Daily Automation"}</p>
                <p className="text-xs text-neutral-500">
                  Requested {formatDistanceToNow(new Date(run.requestedAt), { addSuffix: true })}
                </p>
              </div>
              <StatusPill status={run.status} />
            </header>
            <dl className="mt-4 grid gap-2 text-sm text-neutral-400 md:grid-cols-4">
              <div>
                <dt className="text-xs uppercase tracking-wide text-neutral-500">Video ID</dt>
                <dd className="truncate">{run.videoId ?? "—"}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-neutral-500">Started</dt>
                <dd>{run.startedAt ? formatDistanceToNow(new Date(run.startedAt), { addSuffix: true }) : "—"}</dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-neutral-500">Finished</dt>
                <dd>
                  {run.finishedAt
                    ? formatDistanceToNow(new Date(run.finishedAt), { addSuffix: true })
                    : "—"}
                </dd>
              </div>
              <div>
                <dt className="text-xs uppercase tracking-wide text-neutral-500">Notes</dt>
                <dd>{run.error ?? "Posted successfully"}</dd>
              </div>
            </dl>
          </article>
        ))}
      </div>
    </section>
  );
}

function StatusPill({ status }: { status: AgentRunRecord["status"] }) {
  const label = status.toUpperCase();
  const colors: Record<AgentRunRecord["status"], string> = {
    queued: "bg-neutral-800 text-neutral-200",
    running: "bg-sky-500/20 text-sky-300",
    success: "bg-emerald-500/20 text-emerald-300",
    failed: "bg-rose-500/20 text-rose-300"
  };
  return (
    <span className={clsx("rounded-full px-3 py-1 text-xs font-medium", colors[status])}>{label}</span>
  );
}
