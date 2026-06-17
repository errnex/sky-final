import { NextResponse } from "next/server";
import { getPharosMarketData } from "@/services/market/pharos-market.service";

export async function GET() {
  try {
    const data = await getPharosMarketData();
    return NextResponse.json({ ok: true, data });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "Market data fetch failed." },
      { status: 500 }
    );
  }
}
