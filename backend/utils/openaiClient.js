// ==================================================
// OpenAI client wrapper (Day 4 / Day 7)
// ==================================================
// Key idea: the app must work EVEN IF there is no OpenAI key.
// If the key is missing, isAIEnabled() returns false and callers
// fall back to simple local logic. This keeps the whole platform
// usable for testing before you add billing/keys.
// ==================================================

const OpenAI = require("openai");

// Only build a real client when a key is present.
let client = null;
if (process.env.OPENAI_API_KEY) {
  client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
}

// Lets other files check whether AI features are live.
const isAIEnabled = () => Boolean(client);

/**
 * Send a chat prompt to the model and return the text answer.
 * Throws if AI is not configured — callers should catch and fall back.
 */
const chatComplete = async (messages, { temperature = 0.7, max_tokens = 500 } = {}) => {
  if (!client) throw new Error("OpenAI is not configured");
  const response = await client.chat.completions.create({
    model: "gpt-4o-mini", // small, fast, inexpensive model
    messages,
    temperature,
    max_tokens,
  });
  return response.choices[0].message.content.trim();
};

module.exports = { isAIEnabled, chatComplete };
