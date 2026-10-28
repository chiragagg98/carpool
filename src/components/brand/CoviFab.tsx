"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Covi } from "@/components/brand/Covi";
import { COVI_GREETING, COVI_SUGGESTIONS } from "@/lib/covi";

type Turn = { role: "user" | "assistant"; text: string };

const FALLBACK_LINKS = [
  { href: "/#how", label: "How pooling works" },
  { href: "/#faq", label: "Read the FAQs" },
  { href: "/cars", label: "Browse active pools" },
  { href: "/about", label: "About Covo" },
];

/**
 * The floating assistant from spec §3, wired to /api/chat.
 *
 * `enabled` is false when the server has no ANTHROPIC_API_KEY, in which case
 * this falls back to a panel of real links rather than a chat box that
 * errors on every message.
 */
export function CoviFab({ enabled }: { enabled: boolean }) {
  const [isOpen, setIsOpen] = useState(false);
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [savedLead, setSavedLead] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setIsOpen(false);
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  // Keep the newest message in view as it streams in.
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [turns, isStreaming]);

  useEffect(() => {
    if (isOpen && enabled) inputRef.current?.focus();
  }, [isOpen, enabled]);

  // Don't leave a request streaming into a closed panel.
  useEffect(() => () => abortRef.current?.abort(), []);

  async function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed || isStreaming) return;

    setError(null);
    setDraft("");

    const next: Turn[] = [...turns, { role: "user", text: trimmed }];
    setTurns([...next, { role: "assistant", text: "" }]);
    setIsStreaming(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next.slice(-24) }),
        signal: controller.signal,
      });

      if (!res.ok || !res.body) {
        const detail = await res.json().catch(() => null);
        throw new Error(detail?.error ?? "Covi is unavailable right now.");
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      // Newline-delimited JSON: a chunk can split a line, so only parse
      // complete ones and keep the remainder for the next read.
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const raw of lines) {
          if (!raw.trim()) continue;
          let event: { type: string; text?: string; message?: string };
          try {
            event = JSON.parse(raw);
          } catch {
            continue;
          }

          if (event.type === "text" && event.text) {
            const chunk = event.text;
            setTurns((prev) => {
              const copy = [...prev];
              const last = copy[copy.length - 1];
              copy[copy.length - 1] = { ...last, text: last.text + chunk };
              return copy;
            });
          } else if (event.type === "saved") {
            setSavedLead(true);
          } else if (event.type === "error") {
            setError(event.message ?? "Something went wrong.");
          }
        }
      }
    } catch (err) {
      if ((err as Error).name !== "AbortError") {
        setError((err as Error).message);
      }
    } finally {
      setIsStreaming(false);
      abortRef.current = null;
      // Drop the placeholder if nothing ever arrived.
      setTurns((prev) =>
        prev.length > 0 &&
        prev[prev.length - 1].role === "assistant" &&
        prev[prev.length - 1].text === ""
          ? prev.slice(0, -1)
          : prev
      );
    }
  }

  const showGreeting = turns.length === 0;

  return (
    <div className="fixed bottom-5 right-5 z-[85] flex flex-col items-end gap-3 sm:bottom-6 sm:right-6">
      {isOpen &&
        (enabled ? (
          <div className="flex h-[min(540px,calc(100vh-7rem))] w-[min(380px,calc(100vw-2.5rem))] animate-fade-up flex-col overflow-hidden rounded-[20px] bg-white shadow-[0_24px_60px_rgba(11,11,12,.22)]">
            {/* Header */}
            <div className="flex shrink-0 items-center gap-3 bg-dark px-5 py-4 text-white">
              <Covi className="h-9 w-9 shrink-0" />
              <div className="min-w-0">
                <p className="text-sm font-bold">Covi</p>
                <p className="text-[11px] text-muted-dark">
                  Covo&apos;s assistant
                </p>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                aria-label="Close chat"
                className="ml-auto text-lg leading-none text-muted-dark transition hover:text-white"
              >
                ✕
              </button>
            </div>

            {/* Transcript */}
            <div
              ref={scrollRef}
              className="flex-1 overflow-y-auto bg-surface px-4 py-4"
              aria-live="polite"
            >
              <div className="flex flex-col gap-3">
                {showGreeting && (
                  <div className="max-w-[85%] self-start rounded-2xl rounded-bl-md bg-white px-3.5 py-2.5 text-[13px] leading-relaxed shadow-sm">
                    {COVI_GREETING}
                  </div>
                )}

                {turns.map((t, i) => (
                  <div
                    key={i}
                    className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed ${
                      t.role === "user"
                        ? "self-end rounded-br-md bg-brand text-white"
                        : "self-start rounded-bl-md bg-white shadow-sm"
                    }`}
                  >
                    {t.text ||
                      (isStreaming && i === turns.length - 1 ? (
                        <span className="inline-flex gap-1 py-1">
                          {[0, 1, 2].map((d) => (
                            <span
                              key={d}
                              className="h-1.5 w-1.5 animate-pulse rounded-full bg-muted-dark"
                              style={{ animationDelay: `${d * 150}ms` }}
                            />
                          ))}
                        </span>
                      ) : null)}
                  </div>
                ))}

                {savedLead && (
                  <p className="self-center rounded-full bg-brand-tint px-3 py-1 text-[11px] font-bold text-brand-700">
                    ✓ Details passed to the team
                  </p>
                )}

                {error && (
                  <p className="self-center rounded-xl bg-red-50 px-3 py-2 text-center text-[11px] font-semibold leading-relaxed text-red-700">
                    {error}
                  </p>
                )}
              </div>

              {showGreeting && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {COVI_SUGGESTIONS.map((s) => (
                    <button
                      key={s}
                      onClick={() => send(s)}
                      className="rounded-full border border-line-strong bg-white px-3 py-1.5 text-[11px] font-bold text-muted transition hover:border-brand hover:text-brand"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Composer */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                send(draft);
              }}
              className="flex shrink-0 items-center gap-2 border-t border-line bg-white px-3 py-3"
            >
              <input
                ref={inputRef}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder="Ask about pools, pricing, timing…"
                maxLength={1000}
                className="min-w-0 flex-1 rounded-full bg-surface px-4 py-2.5 text-[13px] outline-none placeholder:text-muted-dark"
              />
              <button
                type="submit"
                disabled={!draft.trim() || isStreaming}
                aria-label="Send"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand text-white transition hover:bg-brand-hover disabled:opacity-40"
              >
                ↑
              </button>
            </form>

            <p className="shrink-0 bg-white px-4 pb-3 text-center text-[10px] leading-relaxed text-muted">
              Covi is an AI assistant and can make mistakes. Never share
              passwords, OTPs or card details.
            </p>
          </div>
        ) : (
          // No API key configured — real links beat a chat box that errors.
          <div className="w-[270px] animate-fade-up overflow-hidden rounded-[20px] bg-dark text-white shadow-drop">
            <div className="flex items-center gap-3 border-b border-dark-line px-5 py-4">
              <Covi className="h-8 w-8 shrink-0" />
              <div className="min-w-0">
                <p className="text-sm font-bold">Covi</p>
                <p className="text-[11px] text-muted-dark">Quick answers</p>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                aria-label="Close"
                className="ml-auto text-lg leading-none text-muted-dark transition hover:text-white"
              >
                ✕
              </button>
            </div>
            <div className="flex flex-col p-2">
              {FALLBACK_LINKS.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  onClick={() => setIsOpen(false)}
                  className="rounded-xl px-3 py-2.5 text-sm font-semibold text-on-dark-2 transition hover:bg-dark-2 hover:text-white"
                >
                  {l.label}
                </Link>
              ))}
            </div>
            <p className="border-t border-dark-line px-5 py-3.5 text-[11px] leading-relaxed text-dim">
              Chat isn&apos;t switched on yet. For anything else, use the
              contact details on our About page.
            </p>
          </div>
        ))}

      <button
        onClick={() => setIsOpen((v) => !v)}
        aria-expanded={isOpen}
        aria-label={isOpen ? "Close Covi" : "Ask Covi"}
        className="flex items-center gap-3"
      >
        {!isOpen && (
          <span className="hidden rounded-full border border-[#E6E8EC] bg-white px-4 py-2.5 text-[13px] font-bold text-ink shadow-[0_8px_24px_rgba(11,11,12,.14)] sm:inline">
            Ask Covi 👋
          </span>
        )}
        <span className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-brand bg-dark shadow-fab transition hover:scale-105">
          <Covi className="h-[42px] w-[42px]" />
        </span>
      </button>
    </div>
  );
}
