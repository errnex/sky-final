import { NextResponse } from "next/server";
import type { Hash } from "viem";
import { getTransactionStatus } from "@/services/blockchain/transaction.service";
import { getRateLimitKey, rateLimit } from "@/lib/rate-limit";

function isHash(value: string) {
  return /^0x[a-fA-F0-9]{64}$/.test(value);
}

export async function POST(request: Request) {
  const allowed = rateLimit(`tx-status:${getRateLimitKey(request)}`, 60);
  if (!allowed.allowed) {
    return NextResponse.json({ ok: false, error: "Rate limit exceeded." }, { status: 429 });
  }

  try {
    const body = await request.json();
    if (!isHash(body.hash ?? "")) {
      return NextResponse.json({ ok: false, error: "Invalid transaction hash." }, { status: 400 });
    }
    const data = await getTransactionStatus(body.hash as Hash);
    return NextResponse.json({ ok: true, data });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "Transaction status check failed." },
      { status: 500 }
    );
  }
}
