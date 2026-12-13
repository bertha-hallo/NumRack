const MATHY =
  /[0-9]|[=+\-*/^]|x\s*\^|equation|factor|solve|simplify|expand|fraction|algebra|triangle|homework|derivative|integral|percent|quadratic|linear|geometry|pythagoras|calculate|explain how|help me with/i;

const CASUAL = [
  "hi",
  "hii",
  "hiii",
  "hello",
  "helloo",
  "hey",
  "heya",
  "hiya",
  "yo",
  "sup",
  "what's up",
  "whats up",
  "how are you",
  "how are you doing",
  "how's it going",
  "hows it going",
  "how r you",
  "good morning",
  "good afternoon",
  "good evening",
  "thanks",
  "thank you",
  "thx",
  "ok",
  "okay",
  "bye",
  "goodbye",
  "see you",
  "who are you",
  "what's your name",
  "whats your name",
  "what is your name",
  "nice to meet you",
  "gm",
];

function normalize(text) {
  return String(text || "")
    .trim()
    .toLowerCase()
    .replace(/[!.?,]+/g, " ")
    .replace(/\s+/g, " ")
    .replace(/\b(mathmate|mate)\b/g, "")
    .trim();
}

function isCasualChat(text) {
  const t = normalize(text);
  if (!t || t.length > 72) return false;
  if (MATHY.test(t)) return false;
  return CASUAL.some(
    (g) => t === g || t.startsWith(`${g} `) || t.endsWith(` ${g}`)
  );
}

function casualReply(text, studentName) {
  const t = normalize(text);
  const name = studentName ? `, ${studentName}` : "";

  if (/^(thanks|thank you|thx)\b/.test(t)) {
    return `You're welcome${name}. What would you like to work on next?`;
  }
  if (/^(bye|goodbye|see you)\b/.test(t)) {
    return `See you soon${name}. Come back whenever you want to practise some maths.`;
  }
  if (/^(ok|okay)\b/.test(t)) {
    return `Got it${name}. Send a question whenever you're ready.`;
  }
  if (/name/.test(t) || /who are you/.test(t)) {
    return `I'm MathMate, your maths tutor${name ? ` — nice to meet you, ${studentName}` : ""}. How are you, and what shall we look at today?`;
  }
  if (/how are you|how's it going|hows it going|how r you/.test(t)) {
    return `I'm doing well${name}, thanks for asking. Ready when you are — a homework question, a topic that didn't click, or just a chat first.`;
  }

  return `Hi${name}! I'm MathMate. We can have a quick chat, then jump into any maths you want — homework, a topic you missed, or a step that didn't click. How are you today?`;
}

module.exports = { isCasualChat, casualReply };
