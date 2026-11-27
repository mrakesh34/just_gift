import { NextResponse } from "next/server";
import { getSessionUser, sanitizeUser } from "@/lib/auth/session";
import { getStoreRepository } from "@/lib/database";
import { ensureDynamicRequest } from "@/lib/utilities/next-dynamic";
import { updateProfileSchema } from "@/lib/validation/auth";

export async function GET() {
  await ensureDynamicRequest();
  const user = await getSessionUser();
  return NextResponse.json({ ok: true, user });
}

export async function PATCH(request: Request) {
  await ensureDynamicRequest();
  const sessionUser = await getSessionUser();
  if (!sessionUser) {
    return NextResponse.json({ ok: false, error: "Authentication required." }, { status: 401 });
  }

  try {
    const parsed = updateProfileSchema.safeParse(await request.json());
    if (!parsed.success) {
      return NextResponse.json(
        { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid profile data." },
        { status: 400 }
      );
    }

    const repo = getStoreRepository();
    const updated = await repo.updateUserProfile({
      userId: sessionUser.id,
      fullName: parsed.data.fullName,
      phone: parsed.data.phone ? parsed.data.phone : null,
      defaultAddress: parsed.data.defaultAddress ?? null,
    });

    return NextResponse.json({ ok: true, user: sanitizeUser(updated) });
  } catch (err) {
    console.error("[Profile Update] Error:", err);
    return NextResponse.json(
      { ok: false, error: "Unable to update profile details." },
      { status: 500 }
    );
  }
}
