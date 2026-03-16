const { config } = require("./config");
const { chat } = require("./claude");
const history = require("./history");

/** Map WhatsApp MIME types to Claude-supported media types. */
const SUPPORTED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
]);

/**
 * Build the content payload for a user message, handling text and images.
 * @param {import('whatsapp-web.js').Message} message
 * @param {string} userText
 * @returns {Promise<string|Array>} content for the Claude API
 */
async function buildContent(message, userText) {
  if (!message.hasMedia) return userText;

  try {
    const media = await message.downloadMedia();
    if (!media || !SUPPORTED_IMAGE_TYPES.has(media.mimetype)) {
      // Unsupported media — fall back to text only.
      return userText || "(Unsupported media type)";
    }

    const parts = [
      {
        type: "image",
        source: {
          type: "base64",
          media_type: media.mimetype,
          data: media.data,
        },
      },
    ];

    if (userText) {
      parts.push({ type: "text", text: userText });
    }

    return parts;
  } catch {
    return userText || "(Could not download media)";
  }
}

/**
 * Handle an incoming WhatsApp message.
 * @param {import('whatsapp-web.js').Message} message
 */
async function onMessage(message) {
  // Ignore messages sent by the bot itself.
  if (message.fromMe) return;

  const body = message.body.trim();
  if (!body && !message.hasMedia) return;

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
    if (!body.startsWith(prefix) && !message.hasMedia) return;
    if (body.startsWith(prefix)) {
      userText = body.slice(prefix.length).trim();
    }
    if (!userText && !message.hasMedia) {
      await message.reply(
        `Usage: ${prefix} <your message>\nSend !reset to clear history.`
      );
      return;
    }
  }

  // Build conversation history and ask Claude.
  const chatId = message.from;
  const content = await buildContent(message, userText);
  history.append(chatId, "user", content);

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
