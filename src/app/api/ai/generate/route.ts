import { NextResponse } from "next/server";
import { generateAIResponse } from "@/services/ai/ai-gateway.service";
import { getRateLimitKey, rateLimit } from "@/lib/rate-limit";

export async function POST(request: Request) {
  const allowed = rateLimit(`ai:${getRateLimitKey(request)}`, 20);
  if (!allowed.allowed) {
    return NextResponse.json({ ok: false, error: "Rate limit exceeded." }, { status: 429 });
  }

  try {
    const body = await request.json();
    const data = await generateAIResponse(body);
    return NextResponse.json({ ok: true, data });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "AI provider error." },
      { status: 500 }
    );
  }
}
