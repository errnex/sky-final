import { NextResponse } from "next/server";
import { generateContractScripts } from "@/services/pharos/script-generator.service";
import { getRateLimitKey, rateLimit } from "@/lib/rate-limit";
import { normalizeAddress } from "@/utils/validation";

export async function POST(request: Request) {
  const allowed = rateLimit(`script-generate:${getRateLimitKey(request)}`, 30);
  if (!allowed.allowed) {
    return NextResponse.json({ ok: false, error: "Rate limit exceeded." }, { status: 429 });
  }

  try {
    const body = await request.json();
    const address = normalizeAddress(body.address ?? "");
    if (!address) {
      return NextResponse.json({ ok: false, error: "Invalid contract address." }, { status: 400 });
    }

    const data = generateContractScripts({
      address,
      abiText: body.abiText,
      functionName: body.functionName,
      parameters: body.parameters || "[]"
    });
    return NextResponse.json({ ok: true, data });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "Script generation failed." },
      { status: 500 }
    );
  }
}
