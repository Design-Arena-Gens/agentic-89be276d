import { NextResponse } from "next/server";
import { runDailyAgent } from "@/lib/agent";

function assertAuthorized(request: Request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return;
  const header = request.headers.get("authorization");
  if (!header || header !== `Bearer ${secret}`) {
    throw new Error("Unauthorized cron invocation.");
  }
}

export async function GET(request: Request) {
  try {
    assertAuthorized(request);
    const result = await runDailyAgent(false);
    return NextResponse.json({ ok: true, result });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "Unknown error"
      },
      { status: 500 }
    );
  }
}
