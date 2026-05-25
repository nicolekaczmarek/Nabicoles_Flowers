const { GoogleGenerativeAI } = require('@google/generative-ai');

let genAI = null;

function getClient() {
  if (!genAI) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) throw new Error('GEMINI_API_KEY nicht gesetzt.');
    genAI = new GoogleGenerativeAI(key);
  }
  return genAI;
}

async function askGemini(systemPrompt, userMessage) {
  const client = getClient();
  const model = client.getGenerativeModel({ model: process.env.GEMINI_MODEL || 'gemini-2.0-flash' });

  const timeout = Number(process.env.GEMINI_TIMEOUT_MS || 8000);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeout);

  try {
    const result = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: `${systemPrompt}\n\n---\n\nNutzeranfrage: ${userMessage}` }] }]
    });
    return result.response.text();
  } finally { clearTimeout(timer); }
}

module.exports = { askGemini };
