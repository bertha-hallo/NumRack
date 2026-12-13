/** @type {Map<string, { studentName?: string, messages: Array<{role:string,content:string}> }>} */
const sessions = new Map();

const MAX_MESSAGES = 20;

function getSession(sessionId) {
  if (!sessions.has(sessionId)) {
    sessions.set(sessionId, { messages: [] });
  }
  return sessions.get(sessionId);
}

function trimMessages(messages) {
  if (messages.length <= MAX_MESSAGES) return messages;
  return messages.slice(-MAX_MESSAGES);
}

function appendUser(sessionId, content, studentName) {
  const session = getSession(sessionId);
  if (studentName) session.studentName = studentName;
  session.messages.push({ role: "user", content });
  session.messages = trimMessages(session.messages);
}

function appendAssistant(sessionId, content) {
  const session = getSession(sessionId);
  session.messages.push({ role: "assistant", content });
  session.messages = trimMessages(session.messages);
}

function getHistory(sessionId) {
  return [...getSession(sessionId).messages];
}

function normalizeHistory(history) {
  if (!Array.isArray(history)) return [];
  return history
    .filter(
      (m) =>
        m &&
        (m.role === "user" || m.role === "assistant") &&
        typeof m.content === "string" &&
        m.content.trim()
    )
    .map((m) => ({ role: m.role, content: m.content }))
    .slice(-MAX_MESSAGES);
}

/** When RAM is empty (restart), take the client's thread. Do not seed if we already have turns. */
function seedHistoryIfEmpty(sessionId, history) {
  const session = getSession(sessionId);
  if (session.messages.length > 0) return;
  const normalized = normalizeHistory(history);
  if (normalized.length) {
    session.messages = trimMessages(normalized);
  }
}

module.exports = {
  appendUser,
  appendAssistant,
  getHistory,
  seedHistoryIfEmpty,
  normalizeHistory,
};