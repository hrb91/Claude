require("dotenv").config();

const config = {
  anthropicApiKey: process.env.ANTHROPIC_API_KEY,
  claudeModel: process.env.CLAUDE_MODEL || "claude-sonnet-4-20250514",
  maxTokens: parseInt(process.env.MAX_TOKENS, 10) || 1024,
  systemPrompt:
    process.env.SYSTEM_PROMPT ||
    "You are a helpful assistant responding via WhatsApp. Keep responses concise and well-formatted for mobile reading.",
  triggerPrefix: process.env.TRIGGER_PREFIX ?? "!claude",
  historyLimit: parseInt(process.env.HISTORY_LIMIT, 10) || 20,
};

function validate() {
  if (!config.anthropicApiKey) {
    console.error("Error: ANTHROPIC_API_KEY is required. See .env.example");
    process.exit(1);
  }
}

module.exports = { config, validate };
