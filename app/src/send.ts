import { connect } from "nats";

const NATS_URL = process.env.NATS_URL || "nats://nats:4222";

async function main() {
  const [, , target, ...rest] = process.argv;
  if (!target || rest.length === 0) {
    console.log('Usage: node dist/send.js <target-node-id> "message text"');
    process.exit(1);
  }
  const message = rest.join(" ");

  const nc = await connect({ servers: NATS_URL });
  const subject = `direct.${target}`;
  await nc.publish(subject, new TextEncoder().encode(message));
  console.log(`sent to ${subject}: ${message}`);
  await nc.flush();
  await nc.close();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
