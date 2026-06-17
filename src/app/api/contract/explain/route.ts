import { NextResponse } from "next/server";
import { explainContract } from "@/services/ai/contract-explainer.service";
import { getRateLimitKey, rateLimit } from "@/lib/rate-limit";

export async function POST(request: Request) {
  const allowed = rateLimit(`contract-explain:${getRateLimitKey(request)}`, 20);
  if (!allowed.allowed) {
    return NextResponse.json({ ok: false, error: "Rate limit exceeded." }, { status: 429 });
  }

  try {
    const analysis = await request.json();
    const data = await explainContract(analysis);
    return NextResponse.json({ ok: true, data });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "Contract explanation failed." },
      { status: 500 }
    );
  }
}
