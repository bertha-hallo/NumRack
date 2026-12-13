const { buildSystemPrompt } = require("./prompt");
const {
  completeChat,
  streamChat,
  stripThink,
  publicErrorMessage,
  GENERIC_MESSAGE,
} = require("./groq");
const { appendUser, appendAssistant, getHistory, seedHistoryIfEmpty } = require("./memory");
const { isCasualChat, casualReply } = require("./smalltalk");

function jsonError(res, status, message, fallback) {
  const safe = publicErrorMessage(
    message,
    fallback ||
      (status >= 500
        ? GENERIC_MESSAGE
        : String(typeof message === "string" ? message : "That request didn't go through."))
  );
  return res.status(status).json({ error: safe });
}

/** Strip accidental markdown fences / preamble from model JSON */
function extractJson(raw) {
  const text = String(raw || "").trim();
  const fenced = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  const body = (fenced ? fenced[1] : text).trim();
  try {
    return JSON.parse(body);
  } catch {
    const start = body.indexOf("{");
    const end = body.lastIndexOf("}");
    if (start >= 0 && end > start) {
      return JSON.parse(body.slice(start, end + 1));
    }
    throw new Error("Invalid JSON from model");
  }
}

/**
 * @param {import("express").Router} router
 */
function registerAiRoutes(router) {
  router.post("/chat", async (req, res) => {
    try {
      const { sessionId, studentName, message, mode, notesContext, history } =
        req.body || {};

      if (!sessionId || typeof sessionId !== "string") {
        return jsonError(res, 400, "sessionId is required");
      }
      if (!message || typeof message !== "string" || !message.trim()) {
        return jsonError(res, 400, "message is required");
      }

      const VALID_MODES = ["tutor", "practice", "hint", "check"];
      const tutorMode = VALID_MODES.includes(mode) ? mode : "tutor";
      const trimmed = message.trim();

      const systemContent = buildSystemPrompt({
        studentName,
        notesContext,
        mode: tutorMode,
      });

      seedHistoryIfEmpty(sessionId, history);

      const meta = { usedNotes: !!(notesContext && String(notesContext).trim()) };

      if (isCasualChat(trimmed)) {
        const reply = casualReply(trimmed, studentName);
        appendUser(sessionId, trimmed, studentName);
        appendAssistant(sessionId, reply);
        return res.json({ reply, meta: { ...meta, usedNotes: false } });
      }

      const messages = [
        { role: "system", content: systemContent },
        ...getHistory(sessionId),
        { role: "user", content: trimmed },
      ];

      const wantsStream =
        req.body?.stream === true ||
        String(req.headers.accept || "").includes("text/event-stream");

      if (wantsStream) {
        res.status(200);
        res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
        res.setHeader("Cache-Control", "no-cache, no-transform");
        res.setHeader("Connection", "keep-alive");
        res.setHeader("X-Accel-Buffering", "no");
        if (typeof res.flushHeaders === "function") res.flushHeaders();

        let full = "";
        try {
          for await (const piece of streamChat(messages)) {
            full += piece;
            res.write(`data: ${JSON.stringify({ delta: piece })}\n\n`);
          }
        } catch (err) {
          console.error("POST /api/chat stream", err);
          res.write(
            `data: ${JSON.stringify({
              error: publicErrorMessage(err, GENERIC_MESSAGE),
            })}\n\n`
          );
          return res.end();
        }

        const reply = stripThink(full);
        appendUser(sessionId, trimmed, studentName);
        appendAssistant(sessionId, reply);
        res.write(`data: ${JSON.stringify({ done: true, reply, meta })}\n\n`);
        return res.end();
      }

      const reply = await completeChat(messages);
      appendUser(sessionId, trimmed, studentName);
      appendAssistant(sessionId, reply);

      return res.json({
        reply,
        meta,
      });
    } catch (err) {
      console.error("POST /api/chat", err);
      return jsonError(res, 502, err, GENERIC_MESSAGE);
    }
  });

  router.post("/practice/generate", async (req, res) => {
    try {
      const { sessionId, topic, notesContext, count, difficulty, missed } =
        req.body || {};
      if (!sessionId || typeof sessionId !== "string") {
        return jsonError(res, 400, "sessionId is required");
      }

      const n = Math.min(Math.max(Number(count) || 3, 1), 5);

      const DIFFICULTY_DESC = {
        easy: "Easy: one step, a rule used directly, friendly numbers.",
        medium:
          "Medium: two or three steps, like typical classwork.",
        challenge:
          "Challenge: several steps, word problems or two ideas combined, exam style.",
      };
      const diffLabel =
        DIFFICULTY_DESC[difficulty] || DIFFICULTY_DESC.medium;

      const missedList = Array.isArray(missed)
        ? missed.slice(0, 5)
        : [];

      const systemContent = buildSystemPrompt({ notesContext, mode: "tutor" });

      let userContent;
      if (missedList.length > 0) {
        const missedBlock = missedList
          .map((m, i) => `${i + 1}. ${m}`)
          .join("\n");
        userContent = `The student got these questions wrong. For EACH one, write ONE new question testing the same skill but with different numbers, in the same order.

Missed questions:
${missedBlock}

Difficulty: ${diffLabel}

Return ONLY valid JSON (no markdown) in this exact shape:
{
  "questions": [
    {
      "id": "q1",
      "question": "...",
      "answer": "...",
      "explanation": "..."
    }
  ]
}
Use ids q1, q2, q3, etc. Answers should be concise. Explanations are step-by-step for marking.`;
      } else {
        userContent = `Generate exactly ${n} secondary-school mathematics practice questions${
          topic ? ` on the topic: ${topic}` : ""
        }.

Difficulty: ${diffLabel}

Return ONLY valid JSON (no markdown) in this exact shape:
{
  "questions": [
    {
      "id": "q1",
      "question": "...",
      "answer": "...",
      "explanation": "..."
    }
  ]
}
Use ids q1, q2, q3, etc. Answers should be concise. Explanations are step-by-step for marking.`;
      }

      const attempt = async () => {
        const raw = await completeChat(
          [
            { role: "system", content: systemContent },
            { role: "user", content: userContent },
          ],
          { temperature: 0.6, max_tokens: 800 }
        );
        const parsed = extractJson(raw);
        if (!parsed?.questions || !Array.isArray(parsed.questions)) {
          throw new Error("Invalid questions array");
        }
        const questions = parsed.questions
          .map((q, i) => ({
            id: q.id || `q${i + 1}`,
            question: String(q.question || "").trim(),
            answer: String(q.answer || ""),
            explanation: String(q.explanation || ""),
          }))
          .filter((q) => q.question);
        if (questions.length === 0) {
          throw new Error("Invalid questions array");
        }
        return questions;
      };

      let questions;
      try {
        questions = await attempt();
      } catch {
        questions = await attempt();
      }

      return res.json({ questions });
    } catch (err) {
      console.error("POST /api/practice/generate", err);
      return jsonError(
        res,
        502,
        err,
        "Couldn't generate questions. Please try again."
      );
    }
  });

  router.post("/practice/check", async (req, res) => {
    try {
      const { sessionId, questionId, question, correctAnswer, studentAnswer } =
        req.body || {};

      if (!sessionId) return jsonError(res, 400, "sessionId is required");
      if (!question || !correctAnswer) {
        return jsonError(res, 400, "question and correctAnswer are required");
      }
      if (studentAnswer === undefined || studentAnswer === null) {
        return jsonError(res, 400, "studentAnswer is required");
      }

      const systemContent = `You are MathMate marking a student's practice answer. Be gentle and educational. Judge method, not only formatting. Secondary school level.`;

      const userContent = `Question (id: ${questionId || "unknown"}):
${question}

Correct answer (for marking):
${correctAnswer}

Student's answer:
${String(studentAnswer)}

Return ONLY valid JSON:
{"correct": true or false, "feedback": "gentle stepwise feedback"}`;

      const raw = await completeChat(
        [
          { role: "system", content: systemContent },
          { role: "user", content: userContent },
        ],
        { temperature: 0.3, max_tokens: 800 }
      );

      const parsed = extractJson(raw);
      const correct = Boolean(parsed.correct);
      const feedback = String(
        parsed.feedback ||
          "Thanks for your attempt. Review the steps and try again."
      );

      return res.json({ correct, feedback });
    } catch (err) {
      console.error("POST /api/practice/check", err);
      return jsonError(
        res,
        502,
        err,
        "Couldn't check your answer. Please try again."
      );
    }
  });
}

module.exports = { registerAiRoutes };