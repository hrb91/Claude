const Anthropic = require("@anthropic-ai/sdk");
const { config } = require("./config");

let client;

function getClient() {
  if (!client) {
    client = new Anthropic({ apiKey: config.anthropicApiKey });
  }
  return client;
}

/**
 * Send a conversation to Claude and return the assistant reply.
 * @param {Array<{role: string, content: string}>} messages  conversation history
 * @returns {Promise<string>} assistant text
 */
async function chat(messages) {
  const response = await getClient().messages.create({
    model: config.claudeModel,
    max_tokens: config.maxTokens,
    system: config.systemPrompt,
    messages,
  });

  const text = response.content
    .filter((block) => block.type === "text")
    .map((block) => block.text)
    .join("\n");

  return text;
}

module.exports = { chat };
