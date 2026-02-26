const { config } = require("./config");

/** Per-chat conversation history.  Key = WhatsApp chat ID. */
const store = new Map();

function get(chatId) {
  return store.get(chatId) || [];
}

function append(chatId, role, content) {
  const history = get(chatId);
  history.push({ role, content });

  // Trim to keep at most historyLimit messages (always keep pairs intact).
  while (history.length > config.historyLimit) {
    history.shift();
  }

  store.set(chatId, history);
  return history;
}

function clear(chatId) {
  store.delete(chatId);
}

module.exports = { get, append, clear };
