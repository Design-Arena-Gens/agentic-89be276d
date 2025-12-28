"use client";

import { useMemo, useState, useTransition } from "react";
import type { AgentConfig } from "@/lib/config";
import { manualRunAction, toggleAutopostAction, upsertConfigAction } from "@/app/actions";
import clsx from "clsx";

interface Props {
  config: Partial<AgentConfig> | null;
}

export function ConfigForm({ config }: Props) {
  const hasConfig = Boolean(config);
  const [isPending, startTransition] = useTransition();
  const [manualPending, setManualPending] = useState(false);
  const [togglePending, setTogglePending] = useState(false);

  const autopostEnabled = config?.autopostEnabled ?? false;

  return (
    <section className="space-y-6">
      <header className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold">Automation Pipeline</h2>
          <p className="text-sm text-neutral-400">
            Configure credentials, creative direction, and scheduling. Secrets are encrypted
            server-side.
          </p>
        </div>
        <div className="flex flex-col items-end gap-2">
          <button
            className={clsx(
              "rounded-full px-4 py-2 text-sm font-medium",
              autopostEnabled ? "bg-emerald-500/20 text-emerald-300" : "bg-neutral-800 text-neutral-300",
              togglePending && "opacity-60"
            )}
            disabled={togglePending || !hasConfig}
            onClick={() => {
              setTogglePending(true);
              startTransition(async () => {
                await toggleAutopostAction(!autopostEnabled);
                setTogglePending(false);
              });
            }}
          >
            {autopostEnabled ? "Autopost Enabled" : "Autopost Paused"}
          </button>
          <button
            className="rounded-md bg-sky-500 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-sky-400 disabled:opacity-50"
            disabled={!hasConfig || manualPending}
            onClick={() => {
              setManualPending(true);
              startTransition(async () => {
                await manualRunAction();
                setManualPending(false);
              });
            }}
          >
            {manualPending ? "Triggering…" : "Run Once Now"}
          </button>
        </div>
      </header>

      <form
        action={(formData) => {
          startTransition(async () => {
            await upsertConfigAction(formData);
          });
        }}
        className="grid gap-6 rounded-2xl border border-neutral-800 bg-neutral-900/40 p-6"
      >
        <input type="hidden" name="has-config" value={hasConfig ? "true" : "false"} />
        <div className="grid gap-2">
          <label className="text-sm font-medium text-neutral-200" htmlFor="channelId">
            YouTube Channel ID
          </label>
          <input
            required={!hasConfig}
            id="channelId"
            name="channelId"
            defaultValue={config?.channelId ?? ""}
            placeholder="UCxxxxxxxxxxxx"
            className="rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <CredentialField
            label="Google OAuth Client ID"
            name="youtubeClientId"
            placeholder="123.apps.googleusercontent.com"
            required={!hasConfig}
          />
          <CredentialField
            label="Google OAuth Client Secret"
            name="youtubeClientSecret"
            placeholder="••••••••"
            required={!hasConfig}
          />
          <CredentialField
            label="YouTube Refresh Token"
            name="youtubeRefreshToken"
            placeholder="refresh_token"
            required={!hasConfig}
          />
        </div>

        <fieldset className="grid gap-3 rounded-xl border border-neutral-800 p-4">
          <legend className="px-2 text-sm font-semibold text-neutral-200">
            Creative Direction
          </legend>
          <div className="grid gap-2">
            <label htmlFor="preferredTopics" className="text-xs uppercase tracking-wide text-neutral-400">
              Topic Seed Keywords
            </label>
            <input
              id="preferredTopics"
              name="preferredTopics"
              defaultValue={config?.preferredTopics?.join(", ")}
              placeholder="emerging ai tools, automation, productivity"
              className="rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
            />
          </div>

          <div className="grid gap-2">
            <label htmlFor="baseVideoPrompt" className="text-xs uppercase tracking-wide text-neutral-400">
              Base Visual Prompt
            </label>
            <textarea
              id="baseVideoPrompt"
              name="baseVideoPrompt"
              defaultValue={config?.baseVideoPrompt}
              className="min-h-[100px] rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
            />
          </div>

          <div className="grid gap-2">
            <label htmlFor="replicateModelVersion" className="text-xs uppercase tracking-wide text-neutral-400">
              Replicate Model Version
            </label>
            <input
              id="replicateModelVersion"
              name="replicateModelVersion"
              defaultValue={config?.replicateModel?.version}
              placeholder="luma-labs/luma-phoenix:latest"
              className="rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
            />
          </div>

          <div className="grid gap-2">
            <label htmlFor="replicatePromptTemplate" className="text-xs uppercase tracking-wide text-neutral-400">
              Prompt Template
            </label>
            <textarea
              id="replicatePromptTemplate"
              name="replicatePromptTemplate"
              defaultValue={config?.replicateModel?.promptTemplate}
              placeholder="Create a cinematic, vertical video about: {topic}"
              className="rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
            />
          </div>
        </fieldset>

        <fieldset className="grid gap-3 rounded-xl border border-neutral-800 p-4">
          <legend className="px-2 text-sm font-semibold text-neutral-200">
            Metadata Strategy
          </legend>
          <div className="grid gap-2">
            <label htmlFor="hashtagSeed" className="text-xs uppercase tracking-wide text-neutral-400">
              Hashtag Seeds
            </label>
            <input
              id="hashtagSeed"
              name="hashtagSeed"
              defaultValue={config?.hashtagSeed?.join(", ")}
              placeholder="#ai, #shorts, #automation"
              className="rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
            />
          </div>
          <div className="grid gap-2">
            <label htmlFor="openaiModel" className="text-xs uppercase tracking-wide text-neutral-400">
              OpenAI Model
            </label>
            <input
              id="openaiModel"
              name="openaiModel"
              defaultValue={config?.openaiModel}
              placeholder="gpt-4.1-mini"
              className="rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
            />
          </div>
        </fieldset>

        <fieldset className="grid gap-3 rounded-xl border border-neutral-800 p-4">
          <legend className="px-2 text-sm font-semibold text-neutral-200">Scheduling</legend>
          <div className="grid gap-2">
            <label htmlFor="timezone" className="text-xs uppercase tracking-wide text-neutral-400">
              Timezone (IANA)
            </label>
            <input
              id="timezone"
              name="timezone"
              defaultValue={config?.timezone ?? "America/Los_Angeles"}
              placeholder="America/Los_Angeles"
              className="rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
            />
          </div>
          <div className="grid gap-2">
            <label htmlFor="dailyHourUTC" className="text-xs uppercase tracking-wide text-neutral-400">
              Daily Run Hour (UTC)
            </label>
            <input
              id="dailyHourUTC"
              name="dailyHourUTC"
              type="number"
              min={0}
              max={23}
              defaultValue={config?.dailyHourUTC ?? 9}
              className="rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
            />
          </div>
        </fieldset>

        <button
          type="submit"
          className="inline-flex items-center justify-center rounded-md bg-emerald-500 px-4 py-2 text-sm font-semibold text-black shadow-sm hover:bg-emerald-400 disabled:opacity-50"
          disabled={isPending}
        >
          {isPending ? "Saving…" : hasConfig ? "Update Configuration" : "Save & Activate"}
        </button>
      </form>
    </section>
  );
}

interface CredentialFieldProps {
  label: string;
  name: string;
  placeholder?: string;
  required?: boolean;
}

function CredentialField({ label, name, placeholder, required }: CredentialFieldProps) {
  return (
    <label className="grid gap-2 text-sm" htmlFor={name}>
      <span className="text-xs uppercase tracking-wide text-neutral-400">{label}</span>
      <input
        id={name}
        name={name}
        type="password"
        required={required}
        placeholder={placeholder}
        className="rounded-md border border-neutral-700 bg-neutral-950 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
      />
    </label>
  );
}
