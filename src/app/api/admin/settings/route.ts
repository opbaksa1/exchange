import { NextResponse } from "next/server";
import { isAdminRequest } from "@/lib/admin-auth";
import { readSettingsFresh } from "@/lib/settings/cache";
import { updateSettings, type SettingsPatch } from "@/lib/settings/service";

export const dynamic = "force-dynamic";

const unauthorized = () => NextResponse.json({ error: "unauthorized" }, { status: 401 });

export async function GET(req: Request) {
  if (!isAdminRequest(req)) return unauthorized();
  return NextResponse.json(await readSettingsFresh());
}

export async function PUT(req: Request) {
  if (!isAdminRequest(req)) return unauthorized();
  try {
    const patch = (await req.json()) as SettingsPatch;
    return NextResponse.json(await updateSettings(patch));
  } catch (e) {
    return NextResponse.json({ error: (e as Error).message }, { status: 400 });
  }
}
