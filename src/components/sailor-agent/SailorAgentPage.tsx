"use client";

import { FormEvent, useMemo, useState } from "react";
import { Bot, Copy, Loader2, SendHorizontal } from "lucide-react";
import { Button, CopyButton, PageHeader, SoftCard } from "@/components/shared";
import type { SailorAgentMessage, SailorAgentResponse } from "@/types/agent";
import { cn } from "@/utils/cn";

const starterPrompts = [
  "Explain how to safely send PROS on Pharos.",
  "Help me review a token launch checklist.",
  "Create a Web3 campaign plan for a Pharos dApp."
];

function MessageBubble({ message }: { message: SailorAgentMessage }) {
  const isUser = message.role === "user";
  return (
    <div className={cn("flex", isUser ? "justify-end" : "justify-start")}>
      <div
        className={cn(
          "max-w-[86%] rounded-lg px-4 py-3 text-sm leading-6 shadow-soft",
          isUser
            ? "bg-gradient-to-br from-teal-500 to-sky-500 text-white"
            : "border border-white/80 bg-white/90 text-pharos-ink dark:border-white/10 dark:bg-slate-900/80 dark:text-teal-50"
        )}
      >
        <div className="whitespace-pre-wrap">{message.content}</div>
      </div>
    </div>
  );
}

export function SailorAgentPage() {
  const [messages, setMessages] = useState<SailorAgentMessage[]>([
    {
      role: "assistant",
      content:
        "Hi, I am Sailor Agent. Ask me about Pharos actions, token launches, scripts, airdrops, or any Web3 idea. I will use the first available AI provider and fallback automatically if one is limited."
    }
  ]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string>();
  const [lastResponse, setLastResponse] = useState<SailorAgentResponse>();

  const visibleMessages = useMemo(() => messages.slice(-20), [messages]);

  async function sendMessage(event?: FormEvent<HTMLFormElement>, forcedPrompt?: string) {
    event?.preventDefault();
    const content = (forcedPrompt ?? input).trim();
    if (!content || isSending) return;

    const nextMessages = [...messages, { role: "user" as const, content }];
    setMessages(nextMessages);
    setInput("");
    setError(undefined);
    setIsSending(true);

    try {
      const response = await fetch("/api/agent/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: nextMessages })
      });
      const payload = await response.json();
      if (!payload.ok) throw new Error(payload.error);

      setLastResponse(payload.data);
      setMessages((current) => [...current, { role: "assistant", content: payload.data.content }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sailor Agent failed.");
    } finally {
      setIsSending(false);
    }
  }

  return (
    <div>
      <PageHeader
        title="Sailor Agent"
        description="A soft AI workspace for asking anything about Pharos, Web3 flows, scripts, launches, and product ideas."
      />

      <div className="mx-auto max-w-5xl">
        <SoftCard className="flex min-h-[720px] flex-col p-0">
          <div className="flex items-center justify-between gap-3 border-b border-pharos-line px-5 py-4">
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-lg bg-gradient-to-br from-teal-200 to-sky-200 text-teal-800">
                <Bot className="h-5 w-5" />
              </div>
              <div>
                <h2 className="font-semibold text-pharos-ink dark:text-teal-50">Chat with Sailor</h2>
                <p className="text-xs text-pharos-muted dark:text-teal-50/60">Waiting for your prompt</p>
              </div>
            </div>
            {lastResponse?.content ? <CopyButton value={lastResponse.content} /> : <Copy className="h-4 w-4 text-slate-300" />}
          </div>

          <div className="flex-1 space-y-4 overflow-auto bg-gradient-to-b from-white/40 to-sky-50/45 p-5 pharos-scrollbar dark:from-slate-950/40 dark:to-teal-950/30">
            {visibleMessages.map((message, index) => (
              <MessageBubble key={`${message.role}-${index}-${message.content.slice(0, 12)}`} message={message} />
            ))}
            {isSending ? (
              <div className="flex justify-start">
                <div className="inline-flex items-center gap-2 rounded-lg border border-white/80 bg-white/90 px-4 py-3 text-sm text-pharos-muted shadow-soft dark:border-white/10 dark:bg-slate-900/80 dark:text-teal-50/70">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Searching the best available AI...
                </div>
              </div>
            ) : null}
          </div>

          <div className="border-t border-pharos-line bg-white/85 p-4 dark:border-white/10 dark:bg-slate-950/70">
            <div className="mb-3 flex flex-wrap gap-2">
              {starterPrompts.map((prompt) => (
                <button
                  className="rounded-full border border-sky-100 bg-sky-50 px-3 py-1.5 text-xs font-semibold text-sky-700 transition hover:bg-sky-100 dark:border-sky-300/20 dark:bg-sky-300/10 dark:text-sky-100"
                  disabled={isSending}
                  key={prompt}
                  onClick={() => sendMessage(undefined, prompt)}
                  type="button"
                >
                  {prompt}
                </button>
              ))}
            </div>
            <form className="flex gap-3" onSubmit={sendMessage}>
              <textarea
                className="min-h-[56px] flex-1 resize-none rounded-lg border border-pharos-line bg-white px-4 py-3 text-sm leading-6 text-pharos-ink outline-none transition placeholder:text-slate-400 focus:border-teal-200 focus:ring-2 focus:ring-teal-100 dark:border-white/10 dark:bg-slate-900 dark:text-teal-50 dark:placeholder:text-teal-50/35"
                onChange={(event) => setInput(event.target.value)}
                placeholder="Ask anything..."
                rows={2}
                value={input}
              />
              <Button className="self-end px-4" disabled={isSending || !input.trim()} type="submit">
                {isSending ? <Loader2 className="h-4 w-4 animate-spin" /> : <SendHorizontal className="h-4 w-4" />}
              </Button>
            </form>
            {error ? <p className="mt-3 text-sm text-red-700">{error}</p> : null}
          </div>
        </SoftCard>
      </div>
    </div>
  );
}
