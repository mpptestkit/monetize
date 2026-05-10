"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { Play, RotateCcw, Loader2, Copy, Check, Terminal } from "lucide-react";

// ─── Types ───────────────────────────────────────────────────────────────────

type MonetizeEvent = {
  type:
    | "init" | "server_ready" | "request_in" | "challenge_sent"
    | "payment_received" | "verifying" | "verified" | "served"
    | "done" | "error";
  endpoint?: string;
  amount?: string;
  network?: string;
  recipient?: string;
  message?: string;
  method?: string;
  path?: string;
  ip?: string;
  index?: number;
  status?: number;
  signature?: string;
  earned?: number;
  total?: number;
  requests?: number;
  confirmed?: boolean;
};

type TerminalLine = {
  ts: number;
  tag: string;
  tagColor: string;
  message: string;
  textColor: string;
};

// ─── Step tracker ────────────────────────────────────────────────────────────

type StepId = "init" | "ready" | "request" | "challenge" | "verify" | "earn";

const FLOW_STEPS: { id: StepId; label: string }[] = [
  { id: "init",      label: "INIT"    },
  { id: "ready",     label: "READY"   },
  { id: "request",   label: "REQ IN"  },
  { id: "challenge", label: "402"     },
  { id: "verify",    label: "VERIFY"  },
  { id: "earn",      label: "EARN"    },
];

const STEP_ORDER: StepId[] = ["init", "ready", "request", "challenge", "verify", "earn"];

function eventToStep(type: MonetizeEvent["type"]): StepId | null {
  switch (type) {
    case "init":             return "init";
    case "server_ready":     return "ready";
    case "request_in":       return "request";
    case "challenge_sent":   return "challenge";
    case "payment_received":
    case "verifying":
    case "verified":         return "verify";
    case "served":
    case "done":             return "earn";
    default:                 return null;
  }
}

function StepTracker({ activeStep, status }: {
  activeStep: StepId | null;
  status: "idle" | "running" | "done" | "error";
}) {
  const activeIdx = activeStep ? STEP_ORDER.indexOf(activeStep) : -1;

  return (
    <div className="flex items-center gap-0 overflow-x-auto">
      {FLOW_STEPS.map((step, i) => {
        const idx     = STEP_ORDER.indexOf(step.id);
        const isActive = idx === activeIdx;
        const isDone   = idx < activeIdx || (status === "done" && idx <= activeIdx);
        const isError  = status === "error" && isActive;

        return (
          <div key={step.id} className="flex items-center shrink-0">
            <div className={`flex items-center gap-1 px-2 py-1 rounded text-[10px] font-mono font-semibold transition-all duration-300 ${
              isError   ? "text-red-400 bg-red-500/10"
              : isActive  ? "text-white bg-zinc-700"
              : isDone    ? "text-emerald-400 bg-emerald-500/10"
              : "text-zinc-700"
            }`}>
              {isDone && !isActive && <span className="text-[8px]">✓</span>}
              {step.label}
            </div>
            {i < FLOW_STEPS.length - 1 && (
              <div className={`w-4 h-px mx-0.5 transition-colors duration-500 ${
                idx < activeIdx ? "bg-emerald-500/40" : "bg-zinc-800"
              }`} />
            )}
          </div>
        );
      })}
    </div>
  );
}

// ─── Presets ─────────────────────────────────────────────────────────────────

const ENDPOINTS = [
  { id: "weather",   label: "Weather data",    sub: "temp · humidity · forecast",   amount: "0.001" },
  { id: "translate", label: "Translation API", sub: "text · language · confidence", amount: "0.001" },
  { id: "summarize", label: "AI summarizer",   sub: "tokens · ratio · model",       amount: "0.002" },
  { id: "prices",    label: "Market prices",   sub: "asset · change · volume",      amount: "0.001" },
] as const;
type EndpointId = (typeof ENDPOINTS)[number]["id"];

const NETWORKS = ["devnet", "testnet"] as const;
type Network = (typeof NETWORKS)[number];

// ─── Tag config ───────────────────────────────────────────────────────────────

function tagConfig(type: MonetizeEvent["type"]): { tag: string; tagColor: string; textColor: string } {
  switch (type) {
    case "init":             return { tag: "INIT",    tagColor: "text-zinc-500",    textColor: "text-zinc-400"    };
    case "server_ready":     return { tag: "READY",   tagColor: "text-emerald-400", textColor: "text-emerald-300" };
    case "request_in":       return { tag: "REQ",     tagColor: "text-yellow-400",  textColor: "text-yellow-200"  };
    case "challenge_sent":   return { tag: "402",     tagColor: "text-orange-400",  textColor: "text-orange-200"  };
    case "payment_received": return { tag: "PAY",     tagColor: "text-sky-400",     textColor: "text-sky-200"     };
    case "verifying":        return { tag: "VERIFY",  tagColor: "text-violet-400",  textColor: "text-violet-200"  };
    case "verified":         return { tag: "CONF",    tagColor: "text-violet-400",  textColor: "text-violet-200"  };
    case "served":           return { tag: "EARNED",  tagColor: "text-emerald-400", textColor: "text-emerald-300" };
    case "done":             return { tag: "DONE",    tagColor: "text-emerald-400", textColor: "text-emerald-300" };
    case "error":            return { tag: "ERR",     tagColor: "text-red-400",     textColor: "text-red-300"     };
    default:                 return { tag: "INFO",    tagColor: "text-zinc-600",    textColor: "text-zinc-500"    };
  }
}

function truncate(s: string, head = 6, tail = 4) {
  if (!s || s.length < head + tail + 3) return s;
  return `${s.slice(0, head)}…${s.slice(-tail)}`;
}

function buildLine(ev: MonetizeEvent, ts: number): TerminalLine {
  const cfg = tagConfig(ev.type);
  let message = "";
  switch (ev.type) {
    case "init":
      message = `MPP middleware - ${ev.endpoint} · ${ev.amount} SOL/req · ${ev.network}`;
      break;
    case "server_ready":
      message = `Server ready on ${ev.network} · wallet: ${truncate(ev.message ?? "")}`;
      break;
    case "request_in":
      message = `${ev.method} ${ev.path} ← ${ev.ip}`;
      break;
    case "challenge_sent":
      message = `402 Payment-Request sent · amount="${ev.amount}" recipient="${truncate(ev.recipient ?? "")}"`;
      break;
    case "payment_received":
      message = `Payment-Receipt received · sig: ${truncate(ev.signature ?? "")}`;
      break;
    case "verifying":
      message = `Checking on-chain · ${truncate(ev.signature ?? "")}`;
      break;
    case "verified":
      message = `Confirmed ✓ · signature valid`;
      break;
    case "served":
      message = `200 OK · +${ev.earned} SOL earned · total: ${ev.total} SOL`;
      break;
    case "done":
      message = `Session complete · ${ev.requests} requests · ${ev.total} SOL earned`;
      break;
    case "error":
      message = ev.message ?? "Unknown error";
      break;
    default:
      message = ev.message ?? "";
  }
  return { ts, tag: cfg.tag, tagColor: cfg.tagColor, message, textColor: cfg.textColor };
}

// ─── Terminal line ────────────────────────────────────────────────────────────

function TerminalLineRow({ line }: { line: TerminalLine }) {
  return (
    <div className="flex items-start gap-3 font-mono text-xs leading-relaxed">
      <span className="text-zinc-700 shrink-0 w-14 text-right tabular-nums">+{line.ts}ms</span>
      <span className={`shrink-0 w-[56px] font-bold ${line.tagColor}`}>[{line.tag}]</span>
      <span className={`${line.textColor} break-all`}>{line.message}</span>
    </div>
  );
}

// ─── Earnings panel ───────────────────────────────────────────────────────────

function EarningsPanel({ total, requests, maxRequests, status }: {
  total: number;
  requests: number;
  maxRequests: number;
  status: "idle" | "running" | "done" | "error";
}) {
  const pct = maxRequests > 0 ? (requests / maxRequests) * 100 : 0;
  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-900/40 p-4">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-mono text-zinc-500 uppercase tracking-wider">Earnings</span>
        {status === "running" && (
          <span className="flex items-center gap-1 text-[10px] font-mono text-emerald-400">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            live
          </span>
        )}
        {status === "done" && (
          <span className="text-[10px] font-mono text-emerald-500">session complete</span>
        )}
      </div>
      <div className="flex items-end gap-4 mb-4">
        <div>
          <div className="font-mono text-3xl font-bold text-white tabular-nums transition-all duration-500">
            {total.toFixed(3)}
          </div>
          <div className="text-xs text-zinc-600 mt-0.5">SOL earned</div>
        </div>
        <div className="pb-1">
          <div className="font-mono text-xl font-semibold text-zinc-400 tabular-nums">{requests}</div>
          <div className="text-xs text-zinc-600">requests served</div>
        </div>
      </div>
      <div className="h-1 rounded-full bg-zinc-800 overflow-hidden">
        <div
          className="h-full rounded-full bg-emerald-500 transition-all duration-700"
          style={{ width: `${pct}%` }}
        />
      </div>
      <div className="flex justify-between mt-1.5 text-[10px] font-mono text-zinc-700">
        <span>0</span>
        <span>{maxRequests} req</span>
      </div>
    </div>
  );
}

// ─── SDK hint ─────────────────────────────────────────────────────────────────

function SDKHint({ endpoint }: { endpoint: typeof ENDPOINTS[number] }) {
  const [copied, setCopied] = useState(false);
  const code = `const server = await createTestServer();\n\napp.get("${endpoint.id === "weather" ? "/api/weather" : endpoint.id === "translate" ? "/api/translate" : endpoint.id === "summarize" ? "/api/summarize" : "/api/prices"}",\n  server.charge({ amount: "${endpoint.amount}" })(\n    (req, res) => res.json(data)\n  )\n);`;

  return (
    <div className="rounded-lg border border-zinc-800 bg-zinc-900/40 overflow-hidden">
      <div className="flex items-center justify-between px-3 py-2 border-b border-zinc-800">
        <span className="text-[10px] font-mono text-zinc-600">server.ts</span>
        <button
          onClick={() => { navigator.clipboard.writeText(code); setCopied(true); setTimeout(() => setCopied(false), 2000); }}
          className="text-zinc-600 hover:text-zinc-400 transition-colors"
        >
          {copied ? <Check size={11} className="text-emerald-400" /> : <Copy size={11} />}
        </button>
      </div>
      <pre className="px-3 py-3 text-[11px] font-mono text-zinc-400 leading-relaxed overflow-x-auto">
        <span className="text-zinc-600">const </span><span className="text-white">server</span>
        <span className="text-zinc-600"> = await </span>
        <span className="text-emerald-400">createTestServer</span>
        <span className="text-zinc-600">();{"\n\n"}</span>
        <span className="text-white">app</span>
        <span className="text-zinc-600">.get(</span>
        <span className="text-yellow-300">&quot;{endpoint.id === "weather" ? "/api/weather" : endpoint.id === "translate" ? "/api/translate" : endpoint.id === "summarize" ? "/api/summarize" : "/api/prices"}&quot;</span>
        <span className="text-zinc-600">,{"\n"}  </span>
        <span className="text-white">server</span>
        <span className="text-zinc-600">.</span>
        <span className="text-emerald-400">charge</span>
        <span className="text-zinc-600">{"({ amount: "}</span>
        <span className="text-yellow-300">&quot;{endpoint.amount}&quot;</span>
        <span className="text-zinc-600">{" })(\n    handler\n  )\n);"}</span>
      </pre>
    </div>
  );
}

// ─── Main demo ────────────────────────────────────────────────────────────────

export function MonetizeDemo() {
  const [status, setStatus]           = useState<"idle" | "running" | "done" | "error">("idle");
  const [lines, setLines]             = useState<TerminalLine[]>([]);
  const [activeStep, setActiveStep]   = useState<StepId | null>(null);
  const [earnings, setEarnings]       = useState({ total: 0, requests: 0 });
  const [selectedEp, setSelectedEp]   = useState<EndpointId>("weather");
  const [network, setNetwork]         = useState<Network>("devnet");
  const terminalRef                   = useRef<HTMLDivElement>(null);
  const startRef                      = useRef<number>(0);
  const abortRef                      = useRef<AbortController | null>(null);

  const endpoint = ENDPOINTS.find((e) => e.id === selectedEp) ?? ENDPOINTS[0];

  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [lines]);

  const reset = useCallback(() => {
    abortRef.current?.abort();
    setStatus("idle");
    setLines([]);
    setActiveStep(null);
    setEarnings({ total: 0, requests: 0 });
  }, []);

  const run = useCallback(async () => {
    if (status === "running") return;
    reset();
    await new Promise((r) => setTimeout(r, 50));

    setStatus("running");
    startRef.current = Date.now();

    const ctrl = new AbortController();
    abortRef.current = ctrl;

    try {
      const res = await fetch(
        `/api/monetize?endpoint=${selectedEp}&network=${network}`,
        { signal: ctrl.signal }
      );
      if (!res.body) throw new Error("No stream");

      const reader  = res.body.getReader();
      const decoder = new TextDecoder();
      let   buffer  = "";
      let   reading = true;

      while (reading) {
        const { done, value } = await reader.read();
        if (done) { reading = false; break; }

        buffer += decoder.decode(value, { stream: true });
        const parts = buffer.split("\n\n");
        buffer = parts.pop() ?? "";

        for (const part of parts) {
          const line = part.trim();
          if (!line.startsWith("data: ")) continue;
          const raw = line.slice(6).trim();
          if (!raw) continue;

          let ev: MonetizeEvent;
          try { ev = JSON.parse(raw); } catch { continue; }

          const ts = Date.now() - startRef.current;
          const step = eventToStep(ev.type);
          if (step) setActiveStep(step);

          if (ev.type !== "done") {
            setLines((prev) => [...prev, buildLine(ev, ts)]);
          }

          if (ev.type === "served" && ev.total !== undefined && ev.requests !== undefined) {
            setEarnings({ total: ev.total, requests: ev.requests });
          }

          if (ev.type === "done") {
            setLines((prev) => [...prev, buildLine(ev, ts)]);
            setStatus("done");
            reading = false;
          }

          if (ev.type === "error") {
            setStatus("error");
            reading = false;
          }
        }
      }
    } catch (err) {
      if (err instanceof Error && err.name !== "AbortError") {
        setStatus("error");
      }
    }
  }, [status, selectedEp, network, reset]);

  const borderColor =
    status === "running" ? "border-zinc-700 shadow-[0_0_20px_rgba(255,255,255,0.03)]"
    : status === "done"  ? "border-emerald-500/30 shadow-[0_0_20px_rgba(16,185,129,0.05)]"
    : status === "error" ? "border-red-500/30"
    : "border-zinc-800";

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-6">
      {/* Left column */}
      <div className="flex flex-col gap-4">
        {/* Endpoint selector */}
        <div>
          <span className="text-[10px] font-mono text-zinc-600 uppercase tracking-wider mb-2 block">
            Endpoint type
          </span>
          <div className="grid grid-cols-2 gap-2">
            {ENDPOINTS.map((ep) => (
              <button
                key={ep.id}
                onClick={() => { if (status !== "running") setSelectedEp(ep.id); }}
                disabled={status === "running"}
                className={`text-left rounded-lg border px-3 py-2.5 transition-all duration-150 ${
                  selectedEp === ep.id
                    ? "border-emerald-500/40 bg-emerald-500/5 text-white"
                    : "border-zinc-800 hover:border-zinc-700 text-zinc-500 hover:text-zinc-300"
                } disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                <div className="text-xs font-medium leading-tight">{ep.label}</div>
                <div className="text-[10px] font-mono text-zinc-600 mt-0.5">{ep.sub}</div>
                <div className={`text-[10px] font-mono mt-1.5 ${selectedEp === ep.id ? "text-emerald-400" : "text-zinc-700"}`}>
                  {ep.amount} SOL/req
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Network selector */}
        <div>
          <span className="text-[10px] font-mono text-zinc-600 uppercase tracking-wider mb-2 block">
            Network
          </span>
          <div className="flex gap-2">
            {NETWORKS.map((n) => (
              <button
                key={n}
                onClick={() => { if (status !== "running") setNetwork(n); }}
                disabled={status === "running"}
                className={`flex-1 py-1.5 rounded-md border text-xs font-mono transition-all ${
                  network === n
                    ? "border-zinc-600 text-white bg-zinc-800"
                    : "border-zinc-800 text-zinc-600 hover:border-zinc-700 hover:text-zinc-400"
                } disabled:opacity-50 disabled:cursor-not-allowed`}
              >
                {n}
              </button>
            ))}
          </div>
        </div>

        {/* Run button */}
        <button
          onClick={status === "running" ? undefined : run}
          disabled={status === "running"}
          className={`flex items-center justify-center gap-2 w-full rounded-lg py-2.5 text-sm font-medium transition-all ${
            status === "running"
              ? "bg-zinc-800 text-zinc-500 cursor-not-allowed"
              : "bg-emerald-600 hover:bg-emerald-500 text-white"
          }`}
        >
          {status === "running" ? (
            <><Loader2 size={14} className="animate-spin" /> Simulating…</>
          ) : (
            <><Play size={14} /> Simulate Requests</>
          )}
        </button>

        {status !== "idle" && (
          <button
            onClick={reset}
            className="flex items-center justify-center gap-2 w-full rounded-lg border border-zinc-800 py-2 text-xs font-mono text-zinc-500 hover:border-zinc-700 hover:text-zinc-300 transition-all"
          >
            <RotateCcw size={12} /> Reset
          </button>
        )}

        {/* Earnings */}
        <EarningsPanel
          total={earnings.total}
          requests={earnings.requests}
          maxRequests={3}
          status={status}
        />

        {/* SDK hint */}
        <SDKHint endpoint={endpoint} />
      </div>

      {/* Right column - terminal */}
      <div className={`rounded-xl border ${borderColor} bg-zinc-950 overflow-hidden transition-all duration-500 flex flex-col`}>
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-zinc-800 bg-zinc-900/60">
          <div className="flex items-center gap-2">
            <Terminal size={13} className="text-zinc-600" />
            <span className="text-xs font-mono text-zinc-500">server log</span>
            {status === "running" && (
              <span className="flex items-center gap-1 text-[10px] font-mono text-emerald-400 ml-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                receiving requests
              </span>
            )}
          </div>
          <StepTracker activeStep={activeStep} status={status} />
        </div>

        {/* Body */}
        <div
          ref={terminalRef}
          className="flex-1 overflow-y-auto terminal-scroll p-4 space-y-2.5 min-h-[380px] max-h-[480px]"
        >
          {lines.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 gap-3">
              <div className="w-8 h-8 rounded-lg border border-zinc-800 flex items-center justify-center">
                <Terminal size={14} className="text-zinc-700" />
              </div>
              <p className="text-xs font-mono text-zinc-700">
                Select an endpoint and simulate requests
              </p>
            </div>
          ) : (
            lines.map((line, i) => <TerminalLineRow key={i} line={line} />)
          )}
        </div>
      </div>
    </div>
  );
}
