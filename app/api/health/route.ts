import { NextResponse } from "next/server";
import { getEnvironmentReadiness } from "@/lib/config/env";
import { ensureDynamicRequest } from "@/lib/utilities/next-dynamic";

export async function GET() {
  await ensureDynamicRequest();
  try {
    const readiness = getEnvironmentReadiness();
    return NextResponse.json({
      ok: true,
      readiness,
    });
  } catch (err) {
    return NextResponse.json(
      {
        ok: false,
        error: err instanceof Error ? err.message : "Configuration error",
      },
      { status: 500 }
    );
  }
}
