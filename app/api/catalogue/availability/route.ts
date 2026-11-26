import { NextResponse } from "next/server";
import { getStorefrontInventoryMap } from "@/lib/inventory";
import { ensureDynamicRequest } from "@/lib/utilities/next-dynamic";

export async function GET() {
  await ensureDynamicRequest();
  try {
    const inventory = await getStorefrontInventoryMap();
    return NextResponse.json({ ok: true, inventory });
  } catch (err) {
    console.error("[Inventory API] Failed to load availability:", err);
    return NextResponse.json(
      { ok: false, error: "Unable to load inventory availability." },
      { status: 500 }
    );
  }
}
