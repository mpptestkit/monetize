export const runtime = "edge";

const BASE58 = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";

function randomBase58(len: number): string {
  let s = "";
  for (let i = 0; i < len; i++) {
    s += BASE58[Math.floor(Math.random() * BASE58.length)];
  }
  return s;
}

function fakeAddr() { return randomBase58(44); }
function fakeSig()  { return randomBase58(87); }
function fakeIP()   {
  const o = () => Math.floor(Math.random() * 254) + 1;
  return `${o()}.${o()}.${Math.floor(Math.random() * 255)}.${o()}`;
}
function sleep(ms: number) { return new Promise((r) => setTimeout(r, ms)); }

const ENDPOINT_MAP: Record<string, { path: string; amount: string }> = {
  weather:   { path: "/api/weather",   amount: "0.001" },
  translate: { path: "/api/translate", amount: "0.001" },
  summarize: { path: "/api/summarize", amount: "0.002" },
  prices:    { path: "/api/prices",    amount: "0.001" },
};

export async function GET(req: Request) {
  const url      = new URL(req.url);
  const epKey    = url.searchParams.get("endpoint") ?? "weather";
  const network  = url.searchParams.get("network")  ?? "devnet";
  const ep       = ENDPOINT_MAP[epKey] ?? ENDPOINT_MAP.weather;
  const amount   = parseFloat(ep.amount);
  const recipient = fakeAddr();
  const REQUEST_COUNT = 3;

  const encoder = new TextEncoder();
  const send = (data: object) =>
    encoder.encode(`data: ${JSON.stringify(data)}\n\n`);

  const stream = new ReadableStream({
    async start(controller) {
      controller.enqueue(send({ type: "init", endpoint: ep.path, amount: ep.amount, network, recipient }));
      await sleep(500);
      controller.enqueue(send({ type: "server_ready", message: `MPP middleware active - ${ep.path}` }));
      await sleep(700);

      let totalEarned = 0;

      for (let i = 0; i < REQUEST_COUNT; i++) {
        const ip  = fakeIP();
        const sig = fakeSig();

        await sleep(900);
        controller.enqueue(send({ type: "request_in", method: "GET", path: ep.path, ip, index: i + 1 }));
        await sleep(350);
        controller.enqueue(send({ type: "challenge_sent", status: 402, recipient, amount: ep.amount }));
        await sleep(700);
        controller.enqueue(send({ type: "payment_received", signature: sig, amount: ep.amount }));
        await sleep(450);
        controller.enqueue(send({ type: "verifying", signature: sig }));
        await sleep(900);
        controller.enqueue(send({ type: "verified", signature: sig, confirmed: true }));
        await sleep(300);

        totalEarned = Math.round((totalEarned + amount) * 1000) / 1000;
        controller.enqueue(send({ type: "served", status: 200, earned: amount, total: totalEarned, requests: i + 1 }));

        if (i < REQUEST_COUNT - 1) await sleep(600);
      }

      await sleep(300);
      controller.enqueue(send({ type: "done", total: totalEarned, requests: REQUEST_COUNT }));
      controller.close();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      "Connection": "keep-alive",
    },
  });
}
