import { NextResponse } from "next/server";
import { executeSkill } from "@/services/skills/skill-executor.service";
import { getRateLimitKey, rateLimit } from "@/lib/rate-limit";
import { toJsonSafe } from "@/utils/json";

export async function POST(request: Request) {
  const allowed = rateLimit(`skill-execute:${getRateLimitKey(request)}`, 40);
  if (!allowed.allowed) {
    return NextResponse.json({ ok: false, error: "Rate limit exceeded." }, { status: 429 });
  }

  try {
    const body = await request.json();
    const data = await executeSkill(body.skillId, body.inputs ?? {});
    return NextResponse.json({ ok: true, data: toJsonSafe(data) });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "Skill execution failed." },
      { status: 500 }
    );
  }
}
