const fs = require("fs");
const path = require("path");
const os = require("os");
const OpenAI = require("openai");
const { config } = require("./config");

let client;

function getClient() {
  if (!client) {
    client = new OpenAI({ apiKey: config.openaiApiKey });
  }
  return client;
}

/**
 * Transcribe audio from a WhatsApp media attachment using OpenAI Whisper.
 * @param {import('whatsapp-web.js').MessageMedia} media
 * @returns {Promise<string>} transcribed text
 */
async function transcribe(media) {
  const ext = media.mimetype.includes("ogg")
    ? ".ogg"
    : media.mimetype.includes("mp4")
      ? ".mp4"
      : ".webm";

  const tmpFile = path.join(
    os.tmpdir(),
    `wa-voice-${Date.now()}${ext}`
  );

  try {
    fs.writeFileSync(tmpFile, Buffer.from(media.data, "base64"));

    const transcription = await getClient().audio.transcriptions.create({
      file: fs.createReadStream(tmpFile),
      model: config.whisperModel,
    });

    return transcription.text;
  } finally {
    if (fs.existsSync(tmpFile)) {
      fs.unlinkSync(tmpFile);
    }
  }
}

module.exports = { transcribe };
