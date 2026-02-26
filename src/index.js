const { validate } = require("./config");
const { createClient } = require("./whatsapp");
const { onMessage } = require("./handler");

// ---- Bootstrap ----
validate();

const client = createClient();

client.on("ready", () => {
  console.log("WhatsApp-Claude bridge is running!");
});

client.on("message", onMessage);

client.initialize();

// Graceful shutdown.
process.on("SIGINT", async () => {
  console.log("\nShutting down...");
  await client.destroy();
  process.exit(0);
});
