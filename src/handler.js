const { config } = require("./config");
const { chat } = require("./claude");
const history = require("./history");

/**
 * Handle an incoming WhatsApp message.
 * @param {import('whatsapp-web.js').Message} message
 */
async function onMessage(message) {
  // Ignore messages sent by the bot itself.
  if (message.fromMe) return;

  const body = message.body.trim();
  if (!body) return;

  // Check for special commands.
  if (body.toLowerCase() === "!reset") {
    history.clear(message.from);
    await message.reply("Conversation history cleared.");
    return;
  }

  // If a trigger prefix is configured, only respond to matching messages.
  const prefix = config.triggerPrefix;
  let userText = body;

  if (prefix) {
    if (!body.startsWith(prefix)) return;
    userText = body.slice(prefix.length).trim();
    if (!userText) {
      await message.reply(
        `Usage: ${prefix} <your message>\nSend !reset to clear history.`
      );
      return;
    }
  }

  // Build conversation history and ask Claude.
  const chatId = message.from;
  history.append(chatId, "user", userText);

  try {
    const reply = await chat(history.get(chatId));
    history.append(chatId, "assistant", reply);
    await message.reply(reply);
  } catch (err) {
    console.error("Claude API error:", err.message);
    await message.reply("Sorry, something went wrong. Please try again.");
  }
}

module.exports = { onMessage };
