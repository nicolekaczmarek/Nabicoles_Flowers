const GEMINI_API_BASE_URL = process.env.GEMINI_API_BASE_URL || 'https://generativelanguage.googleapis.com/v1beta';
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.0-flash';
const GEMINI_TIMEOUT_MS = Number(process.env.GEMINI_TIMEOUT_MS || 8000);

let lastError = null;

function isConfigured() {
  return Boolean(process.env.GEMINI_API_KEY);
}

function extractText(responseBody) {
  const parts = responseBody && responseBody.candidates && responseBody.candidates[0]
    && responseBody.candidates[0].content && responseBody.candidates[0].content.parts;
  if (!Array.isArray(parts)) return '';
  return parts.map((part) => part.text || '').join('').trim();
}

async function askGemini(systemPrompt, userMessage) {
  if (!isConfigured()) {
    lastError = new Error('GEMINI_API_KEY is not configured.');
    console.error('Gemini: API key not configured.');
    return null;
  }

  console.log('Calling Gemini, key starts with:', process.env.GEMINI_API_KEY.slice(0, 8));

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), GEMINI_TIMEOUT_MS);
  const url = `${GEMINI_API_BASE_URL}/models/${encodeURIComponent(GEMINI_MODEL)}:generateContent`;

  try {
    const response = await fetch(url, {
      method: 'POST',
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        'x-goog-api-key': process.env.GEMINI_API_KEY
      },
      body: JSON.stringify({
        contents: [
          {
            role: 'user',
            parts: [{ text: `${systemPrompt}\n\n---\n\nNutzeranfrage: ${userMessage}` }]
          }
        ],
        generationConfig: {
          temperature: 0.7
        }
      })
    });

    const body = await response.json().catch(() => ({}));

    if (!response.ok) {
      lastError = new Error(body.error && body.error.message ? body.error.message : `Gemini returned ${response.status}.`);
      console.error('Gemini HTTP error:', response.status, body.error && body.error.message);
      return null;
    }

    const text = extractText(body);
    console.log('Gemini response ok, text length:', text.length);
    lastError = null;
    return text;
  } catch (err) {
    lastError = err;
    console.error('Gemini fetch error:', err.message);
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

function getGeminiStatus() {
  return {
    configured: isConfigured(),
    model: GEMINI_MODEL,
    error: lastError ? lastError.message : null
  };
}

module.exports = { askGemini, getGeminiStatus };