import { NextResponse } from "next/server";
import { getRateLimitKey, rateLimit } from "@/lib/rate-limit";
import { runSailorAgent } from "@/services/ai/sailor-agent.service";
import type { SailorAgentMessage } from "@/types/agent";

function isValidMessage(value: unknown): value is SailorAgentMessage {
  if (!value || typeof value !== "object") return false;
  const message = value as SailorAgentMessage;
  return (message.role === "user" || message.role === "assistant") && typeof message.content === "string";
}

export async function POST(request: Request) {
  const allowed = rateLimit(`agent-chat:${getRateLimitKey(request)}`, 30);
  if (!allowed.allowed) {
    return NextResponse.json({ ok: false, error: "Rate limit exceeded." }, { status: 429 });
  }

  try {
    const body = await request.json();
    const messages = Array.isArray(body.messages) ? body.messages.filter(isValidMessage) : [];
    const lastMessage = messages[messages.length - 1];

    if (!lastMessage || lastMessage.role !== "user" || !lastMessage.content.trim()) {
      return NextResponse.json({ ok: false, error: "Send at least one user message." }, { status: 400 });
    }

    const data = await runSailorAgent({
      messages: messages.slice(-12),
      providerOrder: Array.isArray(body.providerOrder) ? body.providerOrder : undefined,
      temperature: typeof body.temperature === "number" ? body.temperature : undefined,
      maxTokens: typeof body.maxTokens === "number" ? body.maxTokens : undefined
    });

    return NextResponse.json({ ok: true, data });
  } catch (error) {
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "Sailor Agent failed." },
      { status: 500 }
    );
  }
}
