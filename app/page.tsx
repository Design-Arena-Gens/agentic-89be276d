import { ConfigForm } from "@/components/ConfigForm";
import { RunHistory } from "@/components/RunHistory";
import { getAgentConfig } from "@/lib/config";
import { getRunHistory } from "@/lib/state";

function computeNextRun(configTimezone: string, dailyHourUTC: number) {
  const now = new Date();
  const next = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), dailyHourUTC, 0, 0));
  if (next <= now) {
    next.setUTCDate(next.getUTCDate() + 1);
  }
  const formatter = new Intl.DateTimeFormat("en-US", {
    timeZone: configTimezone,
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZoneName: "short"
  });
  const localized = formatter.format(next);
  return { next, localized };
}

export default async function Page() {
  const config = await getAgentConfig();
  const history = await getRunHistory();
  const nextRun = config
    ? computeNextRun(config.timezone ?? "UTC", config.dailyHourUTC ?? 9)
    : null;
  const safeConfig = config
    ? {
        channelId: config.channelId,
        autopostEnabled: config.autopostEnabled,
        preferredTopics: config.preferredTopics,
        hashtagSeed: config.hashtagSeed,
        baseVideoPrompt: config.baseVideoPrompt,
        replicateModel: config.replicateModel,
        openaiModel: config.openaiModel,
        timezone: config.timezone,
        dailyHourUTC: config.dailyHourUTC
      }
    : null;

  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col gap-10 px-6 py-10">
      <header className="space-y-2">
        <h1 className="text-3xl font-semibold">AI Shorts Autoposter</h1>
        <p className="max-w-3xl text-sm text-neutral-400">
          Daily 25-second AI-generated videos piped straight to your channel with autonomous metadata,
          powered by OpenAI, Replicate, and YouTube Data API.
        </p>
        {config && nextRun && (
          <div className="flex flex-wrap items-center gap-4 text-sm text-neutral-300">
            <span className="rounded-full bg-neutral-800 px-3 py-1 text-xs uppercase tracking-wide text-neutral-400">
              Next Scheduled Flight
            </span>
            <span>{nextRun.localized}</span>
          </div>
        )}
      </header>

      <ConfigForm config={safeConfig} />

      <RunHistory history={history} />
    </main>
  );
}
