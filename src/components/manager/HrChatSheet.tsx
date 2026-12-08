"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import type { FormEvent } from "react";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import { SendHorizontal, Sparkles, X } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Skeleton } from "@/components/ui/Skeleton";
import { useLoad } from "@/hooks/useLoad";
import { askHrAssistant } from "@/lib/ai/hrAssistant";
import { getAllReviews } from "@/lib/data/reviews";
import { formatMonth } from "@/lib/months";
import { soft } from "@/lib/motion";
import type { User } from "@/types";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  employees: User[];
  month: string;
};

type ChatMessage = {
  id: number;
  role: "user" | "assistant";
  text: string;
  isError?: boolean;
  retryQuestion?: string;
};

const SUGGESTIONS = [
  "Who hasn't been reviewed this month?",
  "Who has the lowest scores?",
  "Who improved the most?",
];

function subscribeDesktop(callback: () => void): () => void {
  const mql = window.matchMedia("(min-width: 768px)");
  mql.addEventListener("change", callback);
  return () => mql.removeEventListener("change", callback);
}

function getDesktopSnapshot(): boolean {
  return window.matchMedia("(min-width: 768px)").matches;
}

function getDesktopServerSnapshot(): boolean {
  return true;
}

export function HrChatSheet({ open, onOpenChange, employees, month }: Props) {
  const isDesktop = useSyncExternalStore(
    subscribeDesktop,
    getDesktopSnapshot,
    getDesktopServerSnapshot,
  );

  const loadAll = useCallback(() => getAllReviews(), []);
  const { data: allReviews, isLoading: isContextLoading, error: contextError, reload } =
    useLoad(loadAll);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [isReplying, setIsReplying] = useState(false);
  const nextIdRef = useRef(0);
  const listEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (open) {
      reload();
    }
  }, [open, reload]);

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isReplying]);

  async function submitQuestion(rawQuestion: string) {
    const question = rawQuestion.trim();
    if (!question || isReplying || !allReviews) {
      return;
    }

    nextIdRef.current += 1;
    const userMsg: ChatMessage = { id: nextIdRef.current, role: "user", text: question };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsReplying(true);

    try {
      const answer = await askHrAssistant(question, {
        employees,
        reviews: allReviews,
        month,
      });
      nextIdRef.current += 1;
      setMessages((prev) => [
        ...prev,
        { id: nextIdRef.current, role: "assistant", text: answer },
      ]);
    } catch {
      nextIdRef.current += 1;
      setMessages((prev) => [
        ...prev,
        {
          id: nextIdRef.current,
          role: "assistant",
          text: "Couldn't generate this. Try again.",
          isError: true,
          retryQuestion: question,
        },
      ]);
    } finally {
      setIsReplying(false);
    }
  }

  function handleFormSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void submitQuestion(input);
  }

  const isDisabled = isContextLoading || Boolean(contextError) || isReplying;

  return (
    <DialogPrimitive.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open ? (
          <DialogPrimitive.Portal forceMount>
            <DialogPrimitive.Overlay asChild forceMount>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.15 }}
                className="fixed inset-0 z-40 bg-black/60 backdrop-blur-[2px]"
              />
            </DialogPrimitive.Overlay>

            <div className="pointer-events-none fixed inset-0 z-50 flex items-end md:items-stretch md:justify-end">
              <DialogPrimitive.Content asChild forceMount>
                <motion.div
                  initial={isDesktop ? { x: "100%" } : { y: "100%" }}
                  animate={
                    isDesktop
                      ? { x: 0, transition: soft }
                      : { y: 0, transition: soft }
                  }
                  exit={
                    isDesktop
                      ? { x: "100%", transition: { duration: 0.2, ease: "easeIn" } }
                      : { y: "100%", transition: { duration: 0.2, ease: "easeIn" } }
                  }
                  className="pointer-events-auto flex h-[85dvh] w-full flex-col rounded-t-2xl border border-b-0 border-line bg-surface shadow-2xl shadow-black/50 focus-visible:outline-hidden md:h-dvh md:max-w-md md:rounded-none md:rounded-l-xl md:border-b md:border-r-0"
                >
                  <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3.5 md:px-5">
                    <div className="flex items-center gap-2">
                      <Sparkles className="size-4 text-brand" aria-hidden="true" />
                      <DialogPrimitive.Title className="text-base font-semibold tracking-tight text-fg">
                        HR assistant
                      </DialogPrimitive.Title>
                      <Badge variant="brand">AI</Badge>
                    </div>
                    <DialogPrimitive.Close asChild>
                      <button
                        type="button"
                        aria-label="Close"
                        className="inline-flex size-11 shrink-0 items-center justify-center rounded-md text-muted transition-colors hover:bg-raised hover:text-fg focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-brand/50 md:size-9"
                      >
                        <X className="size-4" aria-hidden="true" />
                      </button>
                    </DialogPrimitive.Close>
                  </div>

                  <DialogPrimitive.Description className="sr-only">
                    Ask questions about team reviews for {formatMonth(month)}.
                  </DialogPrimitive.Description>

                  <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4 md:px-5">
                    {isContextLoading ? (
                      <div aria-busy="true" className="space-y-3">
                        <Skeleton className="h-12 w-4/5" />
                        <Skeleton className="h-10 w-3/5" />
                      </div>
                    ) : contextError ? (
                      <div className="space-y-2 rounded-lg border border-line bg-raised p-3">
                        <p className="text-sm text-muted">
                          Couldn&apos;t load review data. Try again.
                        </p>
                        <Button
                          variant="secondary"
                          onClick={reload}
                          className="border-brand/30"
                        >
                          Try again
                        </Button>
                      </div>
                    ) : messages.length === 0 ? (
                      <p className="text-sm text-muted">
                        Ask about review status, low scores, or score trends for{" "}
                        {formatMonth(month)}.
                      </p>
                    ) : null}

                    {messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`flex ${
                          msg.role === "user" ? "justify-end" : "justify-start"
                        }`}
                      >
                        <div
                          className={`animate-fade-in max-w-[85%] space-y-2 rounded-lg border px-3 py-2.5 text-sm leading-relaxed ${
                            msg.role === "user"
                              ? "border-brand/40 bg-brand-strong text-fg"
                              : "border-brand/20 bg-raised text-fg"
                          }`}
                        >
                          {msg.role === "assistant" ? (
                            <div className="flex items-center gap-1.5">
                              <Sparkles className="size-3.5 text-brand" aria-hidden="true" />
                              <Badge variant="brand">AI</Badge>
                            </div>
                          ) : null}
                          <p>{msg.text}</p>
                          {msg.isError && msg.retryQuestion ? (
                            <Button
                              variant="secondary"
                              disabled={isReplying}
                              onClick={() => void submitQuestion(msg.retryQuestion ?? "")}
                              className="h-9 border-brand/30 px-3 text-xs"
                            >
                              Try again
                            </Button>
                          ) : null}
                        </div>
                      </div>
                    ))}

                    {isReplying ? (
                      <div className="flex justify-start">
                        <div
                          aria-label="Generating reply"
                          className="flex items-center gap-1.5 rounded-lg border border-brand/20 bg-raised px-3.5 py-3"
                        >
                          <span className="size-1.5 animate-pulse rounded-full bg-brand" />
                          <span className="size-1.5 animate-pulse rounded-full bg-brand [animation-delay:150ms]" />
                          <span className="size-1.5 animate-pulse rounded-full bg-brand [animation-delay:300ms]" />
                        </div>
                      </div>
                    ) : null}
                    <div ref={listEndRef} />
                  </div>

                  <div className="space-y-2.5 border-t border-line px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] md:px-5">
                    <div className="flex flex-wrap gap-1.5">
                      {SUGGESTIONS.map((suggestion) => (
                        <button
                          key={suggestion}
                          type="button"
                          disabled={isDisabled}
                          onClick={() => void submitQuestion(suggestion)}
                          className="min-h-9 rounded-full border border-brand/30 bg-raised px-3 py-1.5 text-xs text-fg transition-colors hover:border-brand/60 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-brand/50 disabled:pointer-events-none disabled:opacity-50"
                        >
                          {suggestion}
                        </button>
                      ))}
                    </div>

                    <form onSubmit={handleFormSubmit} className="flex items-center gap-2">
                      <label htmlFor="hr-chat-input" className="sr-only">
                        Ask a question
                      </label>
                      <input
                        id="hr-chat-input"
                        type="text"
                        disabled={isDisabled}
                        value={input}
                        onChange={(event) => setInput(event.target.value)}
                        placeholder="Ask about team reviews..."
                        className="h-11 md:h-10 min-w-0 flex-1 rounded-md border border-line-strong bg-raised px-3 text-base text-fg placeholder:text-faint transition-colors focus:border-brand focus:outline-hidden focus:ring-2 focus:ring-brand/50 disabled:opacity-50"
                      />
                      <Button
                        type="submit"
                        variant="primary"
                        disabled={isDisabled || !input.trim()}
                        aria-label="Send message"
                        className="px-3"
                      >
                        <SendHorizontal className="size-4" aria-hidden="true" />
                      </Button>
                    </form>
                  </div>
                </motion.div>
              </DialogPrimitive.Content>
            </div>
          </DialogPrimitive.Portal>
        ) : null}
      </AnimatePresence>
    </DialogPrimitive.Root>
  );
}
