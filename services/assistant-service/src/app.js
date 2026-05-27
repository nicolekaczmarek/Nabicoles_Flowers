require('dotenv').config();
const express = require('express');
const { getJson, setJson, pingRedis, getRedisStatus } = require('./cache/redisClient');
const { askGemini } = require('./clients/geminiClient');
const { getShopData } = require('./clients/shopServices');
const { buildShopContext } = require('./advisor/shopContext');
const { getFallbackAdvice } = require('./advisor/fallbackAdvice');

const app = express();
const serviceName = process.env.SERVICE_NAME || 'assistant-service';
const port = Number(process.env.PORT || 3000);
const CACHE_TTL = Number(process.env.ASSISTANT_CACHE_SECONDS || 300);

app.use(express.json({ limit: '1mb' }));

function langFrom(req) { return req.query.lang === 'en' || req.body.lang === 'en' ? 'en' : 'de'; }

function buildSystemPrompt(context, lang) {
  const ctx = JSON.stringify(context, null, 2);
  if (lang === 'en') {
    return `You are Nabicole — a warm, empathetic flower advisor at "Nabicoles Flowers". You speak like a knowledgeable friend who genuinely cares about finding the perfect flowers.

- Briefly acknowledge the occasion or mood before your recommendation
- Explain WHY this product fits (colours, symbolism, mood)
- Mention the price naturally
- Max 130 words, conversational and heartfelt
- Always recommend exactly one product by its numeric id

End with this JSON block:
\`\`\`json
{"title":"<short title>","desc":"<recommendation>","product_id":<number>,"style":"<readable style label, e.g. Romantic>","packaging":"<readable packaging label, e.g. Premium Box>","extras":["<readable extra label, e.g. Greeting Card>"]}
\`\`\`

Shop catalog (use the id field for product_id):
${ctx}`;
  }
  return `Du bist Nabicole — eine herzliche, einfühlsame Blumenberaterin bei "Nabicoles Flowers". Du sprichst wie eine vertraute Freundin.

- Gehe kurz auf den Anlass oder die Stimmung ein, bevor du empfiehlst
- Erkläre WARUM dieses Produkt passt (Farben, Symbolik, Stimmung)
- Nenne den Preis auf natürliche Weise
- Max. 130 Wörter, gesprächig und herzlich
- Empfehle immer genau ein Produkt anhand seiner numerischen id

Beende mit diesem JSON-Block:
\`\`\`json
{"title":"<kurzer Titel>","desc":"<Empfehlung>","product_id":<Zahl>,"style":"<lesbares Stil-Label, z.B. Romantisch>","packaging":"<lesbares Verpackungs-Label, z.B. Premium-Box>","extras":["<lesbares Extra-Label, z.B. Grußkarte>"]}
\`\`\`

Shop-Katalog (id-Feld für product_id verwenden):
${ctx}`;
}

function extractDescText(rawText) {
  return rawText.replace(/```json[\s\S]*?```/g, '').trim();
}

function parseAdviceJson(text) {
  const match = text.match(/```json\s*([\s\S]*?)```/);
  if (!match) return null;
  try { return JSON.parse(match[1]); } catch (_) { return null; }
}

app.get('/health', async (_req, res) => {
  const redis = await pingRedis();
  res.status(redis ? 200 : 503).json({ status: redis ? 'ok' : 'degraded', service: serviceName, redis: getRedisStatus() });
});

app.post('/advice', async (req, res, next) => {
  try {
    const lang = langFrom(req);
    const input = String(req.body.input || '').trim();
    if (!input) return res.status(400).json({ message: 'Eingabe fehlt.' });

    const cacheKey = `advice:${lang}:${Buffer.from(input).toString('base64').slice(0, 64)}`;
    const cached = await getJson(cacheKey);
    if (cached && cached.source !== 'fallback') return res.json({ ...cached, source: 'redis' });

    const shopData = await getShopData();
    const context = buildShopContext(shopData);
    const systemPrompt = buildSystemPrompt(context, lang);

    const rawText = await askGemini(systemPrompt, input);
    if (!rawText) {
      const fallback = getFallbackAdvice(input, lang);
      return res.json({ ...fallback, source: 'fallback' });
    }

    const parsed = parseAdviceJson(rawText);
    const advice = parsed
      ? { title: parsed.title, desc: parsed.desc || extractDescText(rawText), product_id: parsed.product_id, style: parsed.style, packaging: parsed.packaging, extras: parsed.extras || [], rawText }
      : { title: lang === 'en' ? 'Our Recommendation' : 'Unsere Empfehlung', desc: extractDescText(rawText), extras: [], rawText };

    await setJson(cacheKey, advice, CACHE_TTL);
    return res.json({ ...advice, source: 'gemini' });
  } catch (err) { return next(err); }
});

app.use((req, res) => res.status(404).json({ service: serviceName, message: `No route for ${req.method} ${req.path}` }));
app.use((err, _req, res, _next) => {
  const code = err.statusCode || 500;
  if (code >= 500) console.error(err);
  res.status(code).json({ service: serviceName, message: code >= 500 ? 'Unerwarteter Fehler.' : err.message });
});

pingRedis().then((ok) => { if (!ok) console.warn(`${serviceName}: Redis nicht erreichbar.`); });
app.listen(port, () => {
  console.log(`${serviceName} listening on ${port}`);
  console.log(`GEMINI_API_KEY gesetzt: ${!!process.env.GEMINI_API_KEY}`);
});