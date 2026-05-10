import { MonetizeDemo } from "@/components/monetize-demo";
import { ExternalLink } from "lucide-react";

// ─── Nav ─────────────────────────────────────────────────────────────────────

function Nav() {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 border-b border-zinc-800/50 bg-zinc-950/90 backdrop-blur-md">
      <div className="max-w-6xl mx-auto px-6 h-12 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="font-mono font-bold text-white tracking-widest text-sm">MONETIZE</span>
          <span className="px-1 py-px rounded text-[9px] font-mono bg-emerald-500/10 text-emerald-400/80 border border-emerald-500/15 tracking-wider">β</span>
        </div>
        <nav className="flex items-center gap-6">
          <a href="#demo" className="text-xs font-mono text-zinc-500 hover:text-zinc-300 transition-colors">demo</a>
          <a href="#code" className="text-xs font-mono text-zinc-500 hover:text-zinc-300 transition-colors">code</a>
          <a
            href="https://mpptestkit.com"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-xs font-mono text-zinc-400 hover:text-white transition-colors"
          >
            mpptestkit.com <ExternalLink className="w-2.5 h-2.5" />
          </a>
        </nav>
      </div>
    </header>
  );
}

// ─── Hero ─────────────────────────────────────────────────────────────────────

function Hero() {
  return (
    <section className="pt-28 pb-16 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="max-w-3xl">
          {/* Status */}
          <div className="flex items-center gap-2 mb-6">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-xs font-mono text-emerald-400 tracking-widest uppercase">
              Live on devnet · testnet
            </span>
          </div>

          {/* Heading */}
          <h1 className="text-4xl sm:text-5xl font-bold text-white leading-tight tracking-tight mb-4">
            Monetize any endpoint.
            <br />
            <span className="text-zinc-600">No billing infra needed.</span>
          </h1>

          <p className="text-base text-zinc-500 max-w-xl leading-relaxed mb-10">
            Wrap your handler with one function. Your API charges per request via
            HTTP 402 on Solana - no Stripe, no database, no subscriptions. Clients
            pay automatically with the MPP SDK.
          </p>

          {/* Stats */}
          <div className="flex flex-wrap gap-8 mb-10">
            {[
              { value: "1",     label: "function to add"   },
              { value: "0",     label: "billing infra"     },
              { value: "< 1s",  label: "payment verify"    },
              { value: "any",   label: "framework"         },
            ].map((s) => (
              <div key={s.label} className="flex items-baseline gap-1.5">
                <span className="font-mono text-2xl font-bold text-white">{s.value}</span>
                <span className="text-xs text-zinc-600">{s.label}</span>
              </div>
            ))}
          </div>

          {/* Protocol visualization */}
          <div className="inline-block rounded-xl border border-zinc-800 bg-zinc-900/60 p-5 font-mono text-xs">
            <div className="text-zinc-600 mb-3 text-[11px] uppercase tracking-wider">Payment flow</div>
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <span className="text-zinc-700 w-16 text-right shrink-0">client →</span>
                <span className="text-zinc-400">GET /api/data</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-zinc-700 w-16 text-right shrink-0">server ←</span>
                <span className="text-yellow-300">402</span>
                <span className="text-zinc-600 text-[11px]">Payment-Request: amount=&quot;0.001&quot;</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-zinc-700 w-16 text-right shrink-0">client →</span>
                <span className="text-zinc-400">GET /api/data</span>
                <span className="text-zinc-600 text-[11px]">Payment-Receipt: sig=&quot;3xKm…&quot;</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-zinc-700 w-16 text-right shrink-0">server ←</span>
                <span className="text-emerald-400">200 OK</span>
                <span className="text-zinc-600 text-[11px]">+ SOL transferred on-chain</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── Demo section ─────────────────────────────────────────────────────────────

function DemoSection() {
  return (
    <section id="demo" className="px-6 pb-24">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8 flex items-center gap-3">
          <span className="font-mono text-[11px] text-zinc-600 uppercase tracking-widest">Interactive demo</span>
          <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-zinc-800 text-zinc-500 border border-zinc-700">devnet</span>
        </div>
        <MonetizeDemo />
      </div>
    </section>
  );
}

// ─── Code section ─────────────────────────────────────────────────────────────

function CodeSection() {
  const before = `// plain Express handler - free, no payment
app.get("/api/data", (req, res) => {
  res.json({ result: "premium data" });
});`;

  const after = `// monetized with MPP - earns SOL per request
import { createTestServer } from "mpp-test-sdk";

const server = await createTestServer({
  network: "devnet", // or "testnet", "mainnet"
});

app.get("/api/data",
  server.charge({ amount: "0.001" })(
    (req, res) => {
      res.json({ result: "premium data" });
    }
  )
);`;

  return (
    <section id="code" className="px-6 pb-24">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <span className="font-mono text-[11px] text-zinc-600 uppercase tracking-wider">Before & after</span>
          <h2 className="mt-2 text-2xl font-semibold text-white">One function. That&apos;s it.</h2>
          <p className="mt-2 text-sm text-zinc-500 max-w-md leading-relaxed">
            Your handler stays the same. MPP wraps it and handles the entire 402 cycle -
            challenge, verify, serve.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Before */}
          <div className="rounded-xl border border-zinc-800 overflow-hidden">
            <div className="px-4 py-2.5 border-b border-zinc-800 bg-zinc-900/60 flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-red-500/60" />
              <span className="text-[11px] font-mono text-zinc-600">before.ts - free endpoint</span>
            </div>
            <pre className="p-4 text-xs font-mono text-zinc-400 leading-relaxed overflow-x-auto bg-zinc-950">
              <code>{before}</code>
            </pre>
          </div>

          {/* After */}
          <div className="rounded-xl border border-emerald-500/20 overflow-hidden">
            <div className="px-4 py-2.5 border-b border-emerald-500/15 bg-emerald-950/20 flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-emerald-500" />
              <span className="text-[11px] font-mono text-emerald-600">after.ts - earns SOL per request</span>
            </div>
            <pre className="p-4 text-xs font-mono text-zinc-300 leading-relaxed overflow-x-auto bg-zinc-950">
              <code>{after}</code>
            </pre>
          </div>
        </div>

        {/* Multi-language note */}
        <div className="mt-6 flex flex-wrap gap-3">
          {[
            { lang: "TypeScript", pkg: "mpp-test-sdk",    href: "https://www.npmjs.com/package/mpp-test-sdk" },
            { lang: "Python",     pkg: "mpp-test-sdk",    href: "https://pypi.org/project/mpp-test-sdk" },
            { lang: "Go",         pkg: "mpp-test-sdk-go", href: "https://pkg.go.dev/github.com/mpptestkit/mpp-test-sdk-go" },
          ].map((s) => (
            <a
              key={s.lang}
              href={s.href}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 rounded-md border border-zinc-800 bg-zinc-900/40 px-3 py-1.5 text-xs font-mono text-zinc-500 hover:border-zinc-700 hover:text-zinc-300 transition-all"
            >
              <span className="text-zinc-400">{s.lang}</span>
              <span className="text-zinc-700">·</span>
              <span>{s.pkg}</span>
              <ExternalLink size={10} className="text-zinc-700" />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── How it works ─────────────────────────────────────────────────────────────

function HowItWorks() {
  const steps = [
    {
      n: "01",
      title: "Wrap your handler",
      body: "Call server.charge({ amount }) around any route handler. That's the only code change you make.",
      code: `server.charge({ amount: "0.001" })(handler)`,
    },
    {
      n: "02",
      title: "Server issues 402",
      body: "MPP returns HTTP 402 with a Payment-Request header containing your Solana address and the required amount.",
      code: `Payment-Request: solana; amount="0.001"; recipient="9WzD..."`,
    },
    {
      n: "03",
      title: "Earn per request",
      body: "MPP verifies the on-chain transaction, then calls your handler. SOL lands in your wallet - no middleman.",
      code: `Payment-Receipt: solana; signature="3xKm..."; amount="0.001"`,
    },
  ];

  return (
    <section className="px-6 pb-24">
      <div className="max-w-6xl mx-auto">
        <div className="mb-12">
          <span className="font-mono text-[11px] text-zinc-600 uppercase tracking-wider">How it works</span>
          <h2 className="mt-2 text-2xl font-semibold text-white">From free to paid in 30 seconds.</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {steps.map((s) => (
            <div key={s.n} className="rounded-xl border border-zinc-800 bg-zinc-900/30 p-6">
              <div className="font-mono text-3xl font-bold text-zinc-800 mb-4">{s.n}</div>
              <h3 className="text-base font-semibold text-white mb-2">{s.title}</h3>
              <p className="text-sm text-zinc-500 leading-relaxed mb-4">{s.body}</p>
              <div className="rounded-md bg-zinc-950 border border-zinc-800 px-3 py-2 font-mono text-[11px] text-zinc-500 break-all">
                {s.code}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── CTA strip ────────────────────────────────────────────────────────────────

function CTAStrip() {
  return (
    <section className="px-6 pb-24">
      <div className="max-w-6xl mx-auto">
        <div className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <h3 className="text-lg font-semibold text-white mb-1">Ready to monetize?</h3>
            <p className="text-sm text-zinc-500">
              Free on devnet. One npm install, one function call.
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <a
              href="https://www.npmjs.com/package/mpp-test-sdk"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 px-4 py-2 text-sm font-medium text-white transition-colors"
            >
              npm install mpp-test-sdk
              <ExternalLink size={12} />
            </a>
            <a
              href="https://mpptestkit.com/docs"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 rounded-lg border border-zinc-700 hover:border-zinc-600 px-4 py-2 text-sm font-medium text-zinc-400 hover:text-white transition-all"
            >
              Read the docs
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── Footer ───────────────────────────────────────────────────────────────────

function Footer() {
  return (
    <footer className="border-t border-zinc-800/60 px-6 py-8">
      <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
        <span className="text-xs font-mono text-zinc-700">
          <a href="https://mpptestkit.com" target="_blank" rel="noopener noreferrer" className="hover:text-zinc-500 transition-colors">
            mpptestkit.com
          </a>
          {" · "}MONETIZE · HTTP 402 on Solana
        </span>
        <div className="flex items-center gap-4">
          <a href="https://www.npmjs.com/package/mpp-test-sdk" target="_blank" rel="noopener noreferrer" className="text-xs font-mono text-zinc-700 hover:text-zinc-400 transition-colors">npm</a>
          <a href="https://pypi.org/project/mpp-test-sdk" target="_blank" rel="noopener noreferrer" className="text-xs font-mono text-zinc-700 hover:text-zinc-400 transition-colors">PyPI</a>
          <a href="https://pkg.go.dev/github.com/mpptestkit/mpp-test-sdk-go" target="_blank" rel="noopener noreferrer" className="text-xs font-mono text-zinc-700 hover:text-zinc-400 transition-colors">Go</a>
          <a href="https://github.com/mpptestkit" target="_blank" rel="noopener noreferrer" className="text-xs font-mono text-zinc-700 hover:text-zinc-400 transition-colors">GitHub</a>
        </div>
      </div>
    </footer>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function MonetizePage() {
  return (
    <main className="min-h-screen bg-zinc-950">
      <Nav />
      <Hero />
      <DemoSection />
      <CodeSection />
      <HowItWorks />
      <CTAStrip />
      <Footer />
    </main>
  );
}
