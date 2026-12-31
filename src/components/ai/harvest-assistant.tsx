"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Bot,
  CalendarDays,
  Database,
  Leaf,
  Loader2,
  LogIn,
  MapPin,
  MessageCircle,
  Package,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  Sprout,
  Trash2,
  UserRound,
} from "lucide-react";
import { useAuth } from "@/components/providers/auth-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AI_MAX_MESSAGE_LENGTH,
  AI_SUGGESTED_QUESTIONS,
  askHarvestAssistant,
} from "@/lib/api/ai";
import { ApiClientError } from "@/lib/api/client";
import { formatBdt, formatHarvestDate, formatKg } from "@/lib/format";
import { HARVEST_EASE } from "@/lib/motion";
import { cn } from "@/lib/utils";
import type { AiHistoryMessage, AiRecommendedBatch } from "@/types/api";

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  batches?: AiRecommendedBatch[];
  followUps?: string[];
  snapshot?: { openBatches: number; activeCrops: number };
}

interface AssistantError {
  title: string;
  message: string;
  code: string;
  status: number;
  /** Present when the same question can simply be retried. */
  retry?: { question: string; history: AiHistoryMessage[] };
  needsLogin?: boolean;
}

const MAX_HISTORY_MESSAGES = 4;
const HISTORY_ITEM_LIMIT = 1400;

function buildHistory(messages: ChatMessage[]): AiHistoryMessage[] {
  const turns = messages
    .filter((message) => message.content.trim().length > 0)
    .slice(-MAX_HISTORY_MESSAGES)
    .map((message) => ({
      role: message.role,
      content: message.content.slice(0, HISTORY_ITEM_LIMIT),
    }));

  // Keep the combined history comfortably under the server's 6000-char cap.
  while (turns.length > 0 && turns.reduce((sum, item) => sum + item.content.length, 0) > 5000) {
    turns.shift();
  }
  return turns;
}

function toAssistantError(error: unknown, retryQuestion?: string, retryHistory?: AiHistoryMessage[]): AssistantError {
  const retry =
    retryQuestion !== undefined && retryHistory !== undefined
      ? { question: retryQuestion, history: retryHistory }
      : undefined;

  if (error instanceof DOMException && error.name === "AbortError") {
    return {
      title: "Request cancelled",
      message: "The question was cancelled before Haat Mitra finished answering.",
      code: "ABORTED",
      status: 0,
      retry,
    };
  }

  if (!(error instanceof ApiClientError)) {
    return {
      title: "Connection problem",
      message:
        "We could not reach the KrishiHaat server. Check your internet connection and try again.",
      code: "NETWORK_ERROR",
      status: 0,
      retry,
    };
  }

  const { status, code, message } = error;

  if (status === 401) {
    return {
      title: "Please sign in again",
      message: "Your session has expired. Sign in to continue chatting with Haat Mitra.",
      code,
      status,
      needsLogin: true,
    };
  }

  if (status === 403) {
    return {
      title: "Buyer accounts only",
      message: "The Harvest Assistant is available to buyer accounts. Operators and admins can keep using their dashboards.",
      code,
      status,
    };
  }

  if (code === "AI_NOT_CONFIGURED" || status === 503) {
    return {
      title: "AI assistant not configured",
      message:
        message ||
        "The AI assistant is not configured on this server yet. No answer was generated.",
      code: code || "AI_NOT_CONFIGURED",
      status,
      retry,
    };
  }

  if (code === "AI_RATE_LIMITED") {
    return { title: "Slow down for a moment", message, code, status, retry };
  }

  if (code === "AI_QUOTA_EXCEEDED") {
    return { title: "Gemini free-tier limit reached", message, code, status, retry };
  }

  if (code === "AI_BLOCKED" || status === 422) {
    return { title: "Question not answered", message, code, status, retry };
  }

  if (code === "VALIDATION_ERROR" || status === 400) {
    return { title: "Check your question", message, code, status };
  }

  return {
    title: "Haat Mitra could not answer",
    message:
      message || "The assistant is temporarily unavailable. Please try again in a moment.",
    code,
    status,
    retry,
  };
}

function TypingIndicator() {
  return (
    <div
      data-testid="ai-typing"
      role="status"
      aria-live="polite"
      className="flex items-start gap-3"
    >
      <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-forest text-brand-gold shadow-soft">
        <Bot className="size-4.5" aria-hidden />
      </div>
      <div className="rounded-2xl rounded-tl-md border border-brand-line bg-white px-4 py-3 shadow-soft">
        <div className="flex items-center gap-2.5">
          <span className="flex items-center gap-1" aria-hidden>
            {[0, 1, 2].map((dot) => (
              <span
                key={dot}
                className="size-1.5 animate-bounce rounded-full bg-brand-leaf"
                style={{ animationDelay: `${dot * 140}ms`, animationDuration: "1.05s" }}
              />
            ))}
          </span>
          <span className="text-sm font-medium text-brand-forest">
            Reading today&apos;s open harvests&hellip;
          </span>
        </div>
        <p className="mt-1 text-xs text-brand-muted">
          Haat Mitra is checking live prices, stock and harvest dates.
        </p>
      </div>
    </div>
  );
}

function RecommendationCard({ batch }: { batch: AiRecommendedBatch }) {
  return (
    <Link
      href={`/batches/${batch.id}`}
      data-testid="ai-recommendation"
      data-batch-id={batch.id}
      className="group flex h-full flex-col rounded-2xl border border-brand-line bg-brand-cream/50 p-4 transition-[transform,box-shadow,border-color] duration-300 hover:-translate-y-0.5 hover:border-brand-leaf/45 hover:bg-white hover:shadow-soft motion-reduce:transform-none"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge variant="harvest" className="text-[0.65rem]">
            {batch.category}
          </Badge>
          <span className="inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[0.65rem] font-semibold text-brand-forest ring-1 ring-brand-line">
            <Leaf className="size-3" aria-hidden />
            {batch.cropName}
          </span>
        </div>
        <ArrowUpRight
          className="size-4 shrink-0 text-brand-muted transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand-forest"
          aria-hidden
        />
      </div>

      <h4 className="mt-2.5 font-display text-base leading-snug font-semibold text-brand-forest">
        {batch.title}
      </h4>

      <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-brand-muted">
        <span className="inline-flex items-center gap-1">
          <Sprout className="size-3.5" aria-hidden />
          {batch.farmName}
        </span>
        <span className="inline-flex items-center gap-1">
          <MapPin className="size-3.5" aria-hidden />
          {batch.district}
        </span>
      </p>

      <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 border-t border-dashed border-brand-line pt-3 text-xs">
        <div>
          <dt className="text-brand-muted">Price</dt>
          <dd className="font-semibold text-brand-forest">{formatBdt(batch.pricePerKg)}/kg</dd>
        </div>
        <div>
          <dt className="text-brand-muted">Available</dt>
          <dd className="font-semibold text-brand-forest">{formatKg(batch.availableKg)}</dd>
        </div>
        <div>
          <dt className="text-brand-muted">Harvest</dt>
          <dd className="inline-flex items-center gap-1 font-semibold text-brand-forest">
            <CalendarDays className="size-3" aria-hidden />
            {formatHarvestDate(batch.harvestDate)}
          </dd>
        </div>
        <div>
          <dt className="text-brand-muted">Min order</dt>
          <dd className="font-semibold text-brand-forest">{formatKg(batch.minOrderKg)}</dd>
        </div>
      </dl>

      <div className="mt-3 flex items-center justify-between gap-2 text-[0.7rem] text-brand-muted">
        <span>
          Delivery {batch.deliveryCharge > 0 ? formatBdt(batch.deliveryCharge) : "free"}
        </span>
        <span className="inline-flex items-center gap-1 font-semibold text-brand-forest group-hover:text-brand-leaf-deep">
          View harvest
          <ArrowRight className="size-3.5" aria-hidden />
        </span>
      </div>
    </Link>
  );
}

function AssistantBubble({ message }: { message: ChatMessage }) {
  return (
    <div data-testid="ai-assistant-message" className="flex items-start gap-3">
      <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-forest text-brand-gold shadow-soft">
        <Bot className="size-4.5" aria-hidden />
      </div>
      <div className="min-w-0 flex-1 space-y-3">
        <div className="rounded-2xl rounded-tl-md border border-brand-line bg-white px-4 py-3.5 shadow-soft sm:px-5 sm:py-4">
          <div className="mb-1.5 flex flex-wrap items-center gap-2">
            <span className="text-[0.68rem] font-bold tracking-[0.14em] text-brand-leaf-deep uppercase">
              Haat Mitra
            </span>
            {message.snapshot && (
              <span className="inline-flex items-center gap-1 text-[0.68rem] text-brand-muted">
                <Database className="size-3" aria-hidden />
                {message.snapshot.openBatches} open batch
                {message.snapshot.openBatches === 1 ? "" : "es"} checked
              </span>
            )}
          </div>
          <p
            data-testid="ai-answer"
            className="text-sm leading-relaxed whitespace-pre-wrap text-brand-forest sm:text-[0.95rem]"
          >
            {message.content}
          </p>
        </div>

        {message.batches && message.batches.length > 0 && (
          <div data-testid="ai-recommendations" className="space-y-2">
            <p className="pl-1 text-[0.68rem] font-bold tracking-[0.14em] text-brand-muted uppercase">
              Recommended from live harvests
            </p>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {message.batches.map((batch) => (
                <RecommendationCard key={batch.id} batch={batch} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function UserBubble({ message }: { message: ChatMessage }) {
  return (
    <div data-testid="ai-user-message" className="flex items-start justify-end gap-3">
      <div className="max-w-[85%] rounded-2xl rounded-tr-md bg-brand-forest px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap text-brand-paper shadow-soft">
        {message.content}
      </div>
      <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand-gold text-brand-forest shadow-soft">
        <UserRound className="size-4.5" aria-hidden />
      </div>
    </div>
  );
}

function EmptyConversation({
  onPick,
  disabled,
}: {
  onPick: (question: string) => void;
  disabled: boolean;
}) {
  return (
    <div data-testid="ai-empty" className="flex flex-col items-center px-2 py-6 text-center sm:py-10">
      <div className="relative">
        <div
          aria-hidden
          className="absolute inset-0 -z-10 rounded-full bg-brand-gold/35 blur-2xl"
        />
        <div className="flex size-16 items-center justify-center rounded-2xl bg-brand-forest text-brand-gold shadow-lift">
          <Sparkles className="size-7" aria-hidden />
        </div>
      </div>
      <h2 className="mt-5 font-display text-2xl font-semibold text-brand-forest sm:text-3xl">
        Ask Haat Mitra what to pre-order
      </h2>
      <p className="mt-2 max-w-lg text-sm leading-relaxed text-brand-muted">
        Haat Mitra reads today&apos;s open KrishiHaat harvests &mdash; real stock, prices, farms
        and harvest dates &mdash; before answering. Pick a question below or type your own.
      </p>

      <div className="mt-6 grid w-full max-w-2xl gap-2.5 sm:grid-cols-2">
        {AI_SUGGESTED_QUESTIONS.map((question) => (
          <button
            key={question}
            type="button"
            data-testid="ai-suggestion"
            disabled={disabled}
            onClick={() => onPick(question)}
            className="group flex items-center justify-between gap-3 rounded-2xl border border-brand-line bg-white px-4 py-3 text-left text-sm font-medium text-brand-forest shadow-soft transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-0.5 hover:border-brand-leaf/50 hover:shadow-lift disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transform-none"
          >
            <span className="flex items-start gap-2.5">
              <MessageCircle
                className="mt-0.5 size-4 shrink-0 text-brand-leaf-deep"
                aria-hidden
              />
              {question}
            </span>
            <ArrowUpRight
              className="size-4 shrink-0 text-brand-muted transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand-forest"
              aria-hidden
            />
          </button>
        ))}
      </div>
    </div>
  );
}

function AuthLoading() {
  return (
    <div data-testid="ai-auth-loading" className="mx-auto max-w-5xl space-y-5 px-4 py-12">
      <Skeleton className="h-8 w-64 rounded-xl" />
      <Skeleton className="h-4 w-full max-w-xl rounded-lg" />
      <Skeleton className="h-72 w-full rounded-[1.8rem]" />
    </div>
  );
}

function GateCard({
  testId,
  icon,
  title,
  description,
  children,
}: {
  testId: string;
  icon: React.ReactNode;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div
      data-testid={testId}
      className="relative mx-auto w-full max-w-2xl overflow-hidden rounded-[1.9rem] border border-brand-line bg-white p-7 text-center shadow-lift sm:p-10"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -top-20 -right-16 size-56 rounded-full bg-brand-gold/20 blur-3xl"
      />
      <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-brand-forest text-brand-gold shadow-lift">
        {icon}
      </div>
      <h2 className="mt-5 font-display text-2xl font-semibold text-brand-forest sm:text-3xl">
        {title}
      </h2>
      <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-brand-muted">
        {description}
      </p>
      <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">{children}</div>
    </div>
  );
}

/** Buyer-only Gemini Harvest Assistant page body. */
export function HarvestAssistant() {
  const { user, token, loading } = useAuth();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<AssistantError | null>(null);
  const idCounter = useRef(0);
  const threadEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);

  const nextId = () => {
    idCounter.current += 1;
    return `msg-${idCounter.current}`;
  };

  useEffect(() => {
    threadEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }, [messages, pending, error]);

  const runQuestion = async (
    rawQuestion: string,
    history: AiHistoryMessage[],
    appendUserMessage: boolean,
  ) => {
    const question = rawQuestion.trim();
    if (!question || pending) return;

    if (question.length < 3) {
      setError({
        title: "Add a little more detail",
        message: "Please ask at least 3 characters so Haat Mitra can help.",
        code: "CLIENT_VALIDATION",
        status: 400,
      });
      return;
    }

    if (!token) {
      setError({
        title: "Please sign in",
        message: "Sign in with a buyer account to ask Haat Mitra.",
        code: "AUTH_REQUIRED",
        status: 401,
        needsLogin: true,
      });
      return;
    }

    setError(null);
    setPending(true);
    if (appendUserMessage) {
      setMessages((previous) => [
        ...previous,
        { id: nextId(), role: "user", content: question },
      ]);
    }

    try {
      const data = await askHarvestAssistant({ message: question, history }, token);
      setMessages((previous) => [
        ...previous,
        {
          id: nextId(),
          role: "assistant",
          content: data.answer,
          batches: data.recommendedBatches,
          followUps: data.followUpQuestions,
          snapshot: {
            openBatches: data.context.openBatches,
            activeCrops: data.context.activeCrops,
          },
        },
      ]);
    } catch (caught) {
      setError(toAssistantError(caught, question, history));
    } finally {
      setPending(false);
    }
  };

  const handleSubmit = (event?: React.FormEvent) => {
    event?.preventDefault();
    if (pending) return;
    const question = input.trim();
    if (!question) return;
    if (question.length > AI_MAX_MESSAGE_LENGTH) {
      setError({
        title: "Question too long",
        message: `Keep your question under ${AI_MAX_MESSAGE_LENGTH} characters.`,
        code: "CLIENT_VALIDATION",
        status: 400,
      });
      return;
    }
    const history = buildHistory(messages);
    setInput("");
    void runQuestion(question, history, true);
  };

  const handlePick = (question: string) => {
    if (pending) return;
    const history = buildHistory(messages);
    setError(null);
    void runQuestion(question, history, true);
  };

  const handleRetry = () => {
    if (!error?.retry || pending) return;
    const { question, history } = error.retry;
    void runQuestion(question, history, false);
  };

  const handleClear = () => {
    if (pending) return;
    setMessages([]);
    setError(null);
    setInput("");
    inputRef.current?.focus();
  };

  const lastAssistant = [...messages].reverse().find((message) => message.role === "assistant");
  const followUps = lastAssistant?.followUps?.filter((item) => !messages.some((m) => m.content === item)) ?? [];
  const isBuyer = user?.role === "user";

  if (loading) return <AuthLoading />;

  return (
    <section data-testid="ai-assistant" className="relative overflow-hidden">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[420px] bg-gradient-to-b from-brand-leaf-soft/70 via-brand-cream/40 to-transparent"
      />

      <div className="mx-auto w-full max-w-7xl px-4 pt-10 pb-16 sm:px-6 lg:px-8 lg:pt-14">
        {/* Hero */}
        <div className="mx-auto max-w-3xl text-center">
          <span className="eyebrow inline-flex items-center gap-1.5">
            <Sparkles className="size-3.5" aria-hidden />
            Gemini-powered &middot; Live harvest data
          </span>
          <h1 className="mt-3 font-display text-4xl leading-[1.08] font-semibold text-brand-forest sm:text-5xl">
            Meet <span className="text-brand-leaf-deep">Haat Mitra</span>, your Harvest Assistant
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-brand-muted sm:text-base">
            Ask which harvests fit your budget, district or table. Every answer is grounded in
            the open KrishiHaat batches available right now &mdash; generated on our server with
            Google Gemini, never a canned reply.
          </p>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-line bg-white/85 px-3 py-1.5 text-xs font-semibold text-brand-forest shadow-soft">
              <ShieldCheck className="size-3.5 text-brand-leaf-deep" aria-hidden />
              Buyer-only access
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-line bg-white/85 px-3 py-1.5 text-xs font-semibold text-brand-forest shadow-soft">
              <Database className="size-3.5 text-brand-leaf-deep" aria-hidden />
              Real MongoDB batches
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-line bg-white/85 px-3 py-1.5 text-xs font-semibold text-brand-forest shadow-soft">
              <Leaf className="size-3.5 text-brand-leaf-deep" aria-hidden />
              API key stays on the server
            </span>
          </div>
        </div>

        {!user && (
          <div className="mt-10">
            <GateCard
              testId="ai-guest-gate"
              icon={<Sparkles className="size-6" aria-hidden />}
              title="Sign in as a buyer to chat with Haat Mitra"
              description="Haat Mitra is reserved for signed-in buyer accounts so questions are rate-limited and tailored to real orders. Sign in, or create a free buyer account in under a minute."
            >
              <Button asChild size="lg" className="rounded-full">
                <Link href="/login">
                  <LogIn className="size-4" aria-hidden />
                  Sign in to ask
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="rounded-full">
                <Link href="/register">Create buyer account</Link>
              </Button>
              <Button asChild size="lg" variant="ghost" className="rounded-full">
                <Link href="/batches">Browse harvests instead</Link>
              </Button>
            </GateCard>
          </div>
        )}

        {user && !isBuyer && (
          <div className="mt-10">
            <GateCard
              testId="ai-role-gate"
              icon={<ShieldCheck className="size-6" aria-hidden />}
              title="Haat Mitra is for buyer accounts"
              description="The Harvest Assistant helps buyers choose what to pre-order from live harvest batches. Operator and admin tools live in your own dashboard."
            >
              <Button asChild size="lg" className="rounded-full">
                <Link href="/dashboard">Go to my dashboard</Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="rounded-full">
                <Link href="/batches">Browse harvests</Link>
              </Button>
            </GateCard>
          </div>
        )}

        {user && isBuyer && (
          <div className="mt-10 grid gap-6 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-start">
            {/* Chat panel */}
            <div
              data-testid="ai-chat-panel"
              className="flex min-h-[560px] flex-col overflow-hidden rounded-[1.9rem] border border-brand-line bg-brand-cream/45 shadow-card"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-brand-line bg-white/85 px-4 py-3.5 backdrop-blur sm:px-6">
                <div className="flex items-center gap-3">
                  <div className="relative flex size-10 items-center justify-center rounded-xl bg-brand-forest text-brand-gold shadow-soft">
                    <Bot className="size-5" aria-hidden />
                    <span className="absolute -right-0.5 -bottom-0.5 size-3 rounded-full border-2 border-white bg-brand-leaf" />
                  </div>
                  <div>
                    <p className="font-display text-base leading-tight font-semibold text-brand-forest">
                      Haat Mitra
                    </p>
                    <p className="text-xs text-brand-muted">
                      Hello {user.name.split(" ")[0]}, what are you planning to pre-order?
                    </p>
                  </div>
                </div>
                {messages.length > 0 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    data-testid="ai-clear"
                    onClick={handleClear}
                    disabled={pending}
                    className="rounded-full"
                  >
                    <Trash2 className="size-4" aria-hidden />
                    New chat
                  </Button>
                )}
              </div>

              <div
                data-testid="ai-thread"
                aria-live="polite"
                className="flex-1 space-y-6 px-4 py-6 sm:px-6"
              >
                {messages.length === 0 && !pending && (
                  <EmptyConversation onPick={handlePick} disabled={pending} />
                )}

                {messages.map((message) =>
                  message.role === "user" ? (
                    <motion.div
                      key={message.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.28, ease: HARVEST_EASE }}
                    >
                      <UserBubble message={message} />
                    </motion.div>
                  ) : (
                    <motion.div
                      key={message.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.28, ease: HARVEST_EASE }}
                    >
                      <AssistantBubble message={message} />
                    </motion.div>
                  ),
                )}

                {pending && <TypingIndicator />}

                {error && (
                  <div
                    role="alert"
                    data-testid="ai-error"
                    data-error-code={error.code}
                    className={cn(
                      "rounded-2xl border px-4 py-4 shadow-soft sm:px-5",
                      error.needsLogin
                        ? "border-brand-gold/60 bg-brand-gold-soft/60"
                        : "border-brand-clay/30 bg-[#fdf3ee] dark:bg-brand-clay/10",
                    )}
                  >
                    <div className="flex items-start gap-3">
                      <span
                        className={cn(
                          "flex size-9 shrink-0 items-center justify-center rounded-xl",
                          error.needsLogin
                            ? "bg-brand-gold/30 text-brand-forest"
                            : "bg-brand-clay/15 text-brand-clay",
                        )}
                      >
                        <AlertTriangle className="size-4.5" aria-hidden />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="font-display text-base font-semibold text-brand-forest">
                          {error.title}
                        </p>
                        <p className="mt-1 text-sm leading-relaxed text-brand-muted">
                          {error.message}
                        </p>
                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          {error.needsLogin && (
                            <Button asChild size="sm" className="rounded-full">
                              <Link href="/login">
                                <LogIn className="size-3.5" aria-hidden />
                                Sign in
                              </Link>
                            </Button>
                          )}
                          {error.retry && !error.needsLogin && (
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              data-testid="ai-retry"
                              onClick={handleRetry}
                              disabled={pending}
                              className="rounded-full"
                            >
                              <RotateCcw className="size-3.5" aria-hidden />
                              Try again
                            </Button>
                          )}
                          <span className="text-[0.68rem] font-semibold tracking-wide text-brand-muted/80 uppercase">
                            {error.code}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <div ref={threadEndRef} />
              </div>

              {/* Follow-up chips + composer */}
              <div className="border-t border-brand-line bg-white/90 px-4 py-4 backdrop-blur sm:px-6">
                {followUps.length > 0 && !pending && (
                  <div className="mb-3 flex flex-wrap gap-2">
                    {followUps.map((question) => (
                      <button
                        key={question}
                        type="button"
                        data-testid="ai-follow-up"
                        onClick={() => handlePick(question)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-brand-line bg-brand-cream/70 px-3 py-1.5 text-xs font-medium text-brand-forest transition-colors hover:border-brand-leaf/50 hover:bg-brand-leaf-soft/60"
                      >
                        <Sparkles className="size-3 text-brand-leaf-deep" aria-hidden />
                        {question}
                      </button>
                    ))}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-2">
                  <label htmlFor="ai-question" className="sr-only">
                    Ask Haat Mitra a question
                  </label>
                  <div className="flex items-end gap-2 rounded-2xl border border-brand-line bg-white p-2 shadow-soft transition-colors focus-within:border-brand-leaf/60 focus-within:ring-2 focus-within:ring-brand-leaf/15">
                    <textarea
                      id="ai-question"
                      ref={inputRef}
                      data-testid="ai-input"
                      rows={2}
                      maxLength={AI_MAX_MESSAGE_LENGTH}
                      value={input}
                      onChange={(event) => setInput(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" && !event.shiftKey) {
                          event.preventDefault();
                          handleSubmit();
                        }
                      }}
                      disabled={pending}
                      placeholder="Ask about mangoes, rice, fish, your budget or a district&hellip;"
                      className="max-h-40 min-h-[3.25rem] flex-1 resize-none bg-transparent px-2.5 py-2 text-sm leading-relaxed text-brand-forest outline-none placeholder:text-brand-muted/75 disabled:opacity-60"
                    />
                    <Button
                      type="submit"
                      data-testid="ai-send"
                      disabled={pending || input.trim().length === 0}
                      size="default"
                      className="h-11 shrink-0 rounded-xl px-4"
                    >
                      {pending ? (
                        <>
                          <Loader2 className="size-4 animate-spin" aria-hidden />
                          <span className="hidden sm:inline">Thinking</span>
                        </>
                      ) : (
                        <>
                          <Send className="size-4" aria-hidden />
                          <span className="hidden sm:inline">Ask</span>
                        </>
                      )}
                    </Button>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 px-1 text-[0.7rem] text-brand-muted">
                    <span>
                      Enter to ask &middot; Shift + Enter for a new line
                    </span>
                    <span className={cn(input.length > AI_MAX_MESSAGE_LENGTH - 60 && "font-semibold text-brand-clay")}>
                      {input.length}/{AI_MAX_MESSAGE_LENGTH}
                    </span>
                  </div>
                </form>
              </div>
            </div>

            {/* Side rail */}
            <aside className="space-y-4">
              <div className="rounded-[1.6rem] border border-brand-line bg-white p-5 shadow-soft">
                <div className="flex items-center gap-2">
                  <Database className="size-4 text-brand-leaf-deep" aria-hidden />
                  <h2 className="font-display text-lg font-semibold text-brand-forest">
                    Grounded in live harvests
                  </h2>
                </div>
                <ul className="mt-4 space-y-3.5 text-sm text-brand-muted">
                  <li className="flex gap-3">
                    <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg bg-brand-leaf-soft text-brand-leaf-deep">
                      <Package className="size-3.5" aria-hidden />
                    </span>
                    <span>
                      <strong className="font-semibold text-brand-forest">Real stock only.</strong>{" "}
                      Every answer reads open batches from MongoDB with stock still available and
                      a harvest date ahead.
                    </span>
                  </li>
                  <li className="flex gap-3">
                    <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg bg-brand-leaf-soft text-brand-leaf-deep">
                      <ShieldCheck className="size-3.5" aria-hidden />
                    </span>
                    <span>
                      <strong className="font-semibold text-brand-forest">Server-side key.</strong>{" "}
                      Gemini is called from our Express server; the API key never reaches your
                      browser.
                    </span>
                  </li>
                  <li className="flex gap-3">
                    <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg bg-brand-leaf-soft text-brand-leaf-deep">
                      <Sparkles className="size-3.5" aria-hidden />
                    </span>
                    <span>
                      <strong className="font-semibold text-brand-forest">Honest limits.</strong>{" "}
                      Questions are rate-limited per buyer. If Gemini is unavailable or not
                      configured, you get a clear message &mdash; never a made-up answer.
                    </span>
                  </li>
                </ul>
              </div>

              <div className="rounded-[1.6rem] border border-brand-gold/50 bg-gradient-to-br from-brand-gold-soft/80 to-white p-5 shadow-soft">
                <div className="flex items-center gap-2">
                  <Sprout className="size-4 text-brand-forest" aria-hidden />
                  <h2 className="font-display text-lg font-semibold text-brand-forest">
                    Good to know
                  </h2>
                </div>
                <p className="mt-2 text-sm leading-relaxed text-brand-muted">
                  Haat Mitra explains and recommends, but it cannot place or pay for an order.
                  Always confirm price, stock and harvest date on the batch page before
                  pre-ordering &mdash; stock only drops after a validated payment.
                </p>
                <Button asChild variant="outline" size="sm" className="mt-4 rounded-full">
                  <Link href="/batches">
                    Browse all harvests
                    <ArrowRight className="size-3.5" aria-hidden />
                  </Link>
                </Button>
              </div>

              {messages.length === 0 && (
                <div className="rounded-[1.6rem] border border-brand-line bg-white/70 p-5 shadow-soft">
                  <p className="text-[0.68rem] font-bold tracking-[0.14em] text-brand-muted uppercase">
                    Example questions
                  </p>
                  <ul className="mt-3 space-y-2 text-sm text-brand-muted">
                    {AI_SUGGESTED_QUESTIONS.slice(0, 4).map((question) => (
                      <li key={question} className="flex gap-2">
                        <span aria-hidden className="text-brand-leaf-deep">
                          &bull;
                        </span>
                        {question}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </aside>
          </div>
        )}
      </div>
    </section>
  );
}
