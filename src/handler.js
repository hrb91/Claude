const { config } = require("./config");
const { chat } = require("./claude");
const { transcribe } = require("./voice");
const history = require("./history");

/**
 * Extract text from a message, handling both text and voice messages.
 * @param {import('whatsapp-web.js').Message} message
 * @returns {Promise<string|null>} extracted text or null if not processable
 */
async function extractText(message) {
  const isVoice = message.type === "ptt" || message.type === "audio";

  if (isVoice) {
    if (!config.voiceEnabled) return null;

    const media = await message.downloadMedia();
    if (!media) return null;

    const text = await transcribe(media);
    return text || null;
  }

  return message.body.trim() || null;
}

/**
 * Handle an incoming WhatsApp message.
 * @param {import('whatsapp-web.js').Message} message
 */
async function onMessage(message) {
  // Ignore messages sent by the bot itself.
  if (message.fromMe) return;

  const isVoice = message.type === "ptt" || message.type === "audio";

  // For text messages, check commands and prefix first.
  if (!isVoice) {
    const body = message.body.trim();
    if (!body) return;

    if (body.toLowerCase() === "!reset") {
      history.clear(message.from);
      await message.reply("Conversation history cleared.");
      return;
    }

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

    return await processMessage(message, userText);
  }

  // Voice message handling.
  try {
    const userText = await extractText(message);
    if (!userText) return;

    await processMessage(message, userText, true);
  } catch (err) {
    console.error("Voice processing error:", err.message);
    await message.reply(
      "Sorry, I couldn't process that voice message. Please try again or send a text message."
    );
  }
}

/**
 * Process extracted text through Claude and reply.
 * @param {import('whatsapp-web.js').Message} message
 * @param {string} userText
 * @param {boolean} [isVoice=false]
 */
async function processMessage(message, userText, isVoice = false) {
  const chatId = message.from;

  const content = isVoice ? `[Voice message] ${userText}` : userText;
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
