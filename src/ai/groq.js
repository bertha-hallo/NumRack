const Groq = require("groq-sdk");

/** Groq on_demand OTPM for qwen/qwen3.8-27b is 1000; max_tokens is reserved up front. */
const GROQ_OTPM_CAP = Number(process.env.GROQ_MAX_TOKENS) || 800;

const BUSY_MESSAGE = "The tutor is busy. Wait a moment and try again.";
const GENERIC_MESSAGE =
  "The tutor couldn't complete that request. Please try again.";

function getClient() {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    throw new Error("GROQ_API_KEY is not configured on the server");
  }
  return new Groq({ apiKey });
}

function errorText(err) {
  if (typeof err === "string") return err;
  return String(err?.error?.message || err?.message || "");
}

function isRateLimit(err) {
  const status = err?.status || err?.statusCode;
  const msg = errorText(err);
  return (
    status === 429 ||
    /rate_limit_exceeded|OTPM|tokens per minute|Request too large/i.test(msg)
  );
}

function looksLikeProviderDump(text) {
  const s = String(text || "");
  if (!s) return false;
  return (
    /\bgroq\b|rate_limit_exceeded|\bOTPM\b|qwen\/|llama|mixtral|org_01|max_tokens|service tier|on_demand|tokens per minute|openai|api[_ ]?key|Request too large|expected output tokens/i.test(
      s
    ) ||
    s.includes('{"error"') ||
    s.includes('"error":{') ||
    /\[\w+\.js:\d+/i.test(s)
  );
}

function publicErrorMessage(err, fallback = GENERIC_MESSAGE) {
  const msg = errorText(err);
  if (msg === BUSY_MESSAGE || msg === GENERIC_MESSAGE) return msg;
  if (isRateLimit(err) || looksLikeProviderDump(msg)) {
    return isRateLimit(err) || /OTPM|rate_limit|429|tokens per minute|Request too large/i.test(msg)
      ? BUSY_MESSAGE
      : GENERIC_MESSAGE;
  }
  if (msg && msg.length <= 160 && !msg.includes("{")) {
    return msg;
  }
  const fb = String(fallback || GENERIC_MESSAGE);
  if (looksLikeProviderDump(fb) || fb.length > 160 || fb.includes("{")) {
    return GENERIC_MESSAGE;
  }
  return fb;
}

function groqError(err) {
  const status = err?.status || err?.statusCode;
  console.error("Groq failure", {
    status,
    detail: errorText(err).slice(0, 500),
  });
  return new Error(publicErrorMessage(err));
}

function retryDelayMs(err) {
  const msg = errorText(err);
  const match = msg.match(/try again in ([\d.]+)\s*s/i);
  if (match) {
    return Math.ceil(Number(match[1]) * 1000) + 250;
  }
  return 4000;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function buildParams(messages, options = {}) {
  const model = process.env.GROQ_MODEL || "qwen/qwen3.8-27b";
  const requested = options.max_tokens ?? GROQ_OTPM_CAP;
  const params = {
    model,
    messages,
    temperature: options.temperature ?? 0.5,
    max_tokens: Math.min(Math.max(1, requested), GROQ_OTPM_CAP),
  };
  if (String(model).toLowerCase().includes("qwen")) {
    params.reasoning_effort = "none";
  }
  return params;
}

function stripThink(text) {
  return String(text || "")
    .replace(/<think>[\s\S]*?<\/think>/gi, "")
    .trim();
}

async function withRetry(fn) {
  let lastErr;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      if (!isRateLimit(err) || attempt === 2) {
        throw groqError(err);
      }
      await sleep(retryDelayMs(err));
    }
  }
  throw groqError(lastErr);
}

/**
 * @param {Array<{ role: string, content: string }>} messages
 * @param {{ temperature?: number, max_tokens?: number }} options
 */
async function completeChat(messages, options = {}) {
  return withRetry(async () => {
    const groq = getClient();
    const completion = await groq.chat.completions.create(
      buildParams(messages, options)
    );
    const content = completion.choices?.[0]?.message?.content;
    if (!content) {
      throw new Error("Empty response from Groq");
    }
    return stripThink(content);
  });
}

/**
 * @param {Array<{ role: string, content: string }>} messages
 * @param {{ temperature?: number, max_tokens?: number }} options
 * @returns {AsyncGenerator<string>}
 */
async function* streamChat(messages, options = {}) {
  try {
    const groq = getClient();
    const stream = await withRetry(() =>
      groq.chat.completions.create({
        ...buildParams(messages, options),
        stream: true,
      })
    );
    for await (const chunk of stream) {
      const piece = chunk.choices?.[0]?.delta?.content;
      if (piece) yield piece;
    }
  } catch (err) {
    if (
      err instanceof Error &&
      (err.message === BUSY_MESSAGE || err.message === GENERIC_MESSAGE)
    ) {
      throw err;
    }
    throw groqError(err);
  }
}

module.exports = {
  completeChat,
  streamChat,
  stripThink,
  publicErrorMessage,
  BUSY_MESSAGE,
  GENERIC_MESSAGE,
};
