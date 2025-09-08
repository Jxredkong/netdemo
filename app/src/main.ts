import { connect, NatsConnection, Subscription } from "nats";
import os from "node:os";

const NODE_ID = process.env.NODE_ID || os.hostname();
const NATS_URL = process.env.NATS_URL || "nats://nats:4222";

async function run() {
  const nc: NatsConnection = await connect({ servers: NATS_URL });
  const subject = `direct.${NODE_ID}`;

  console.log(`[${NODE_ID}] connected to ${NATS_URL}, listening on ${subject}`);

  const sub: Subscription = nc.subscribe(subject);
  (async () => {
    for await (const m of sub) {
      let text = "";
      try {
        text = new TextDecoder().decode(m.data);
      } catch {
        text = `<${m.data.length} bytes binary>`;
      }
      console.log(`[${NODE_ID}] got message on ${m.subject}: ${text}`);
    }
  })().catch((e) => console.error("subscription error", e));

  // Keep alive
  process.on("SIGTERM", async () => { await nc.close(); process.exit(0); });
  process.on("SIGINT", async () => { await nc.close(); process.exit(0); });
}

run().catch((err) => {
  console.error("fatal:", err);
  process.exit(1);
});
