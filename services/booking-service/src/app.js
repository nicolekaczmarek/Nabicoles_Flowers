require('dotenv').config();
const express = require('express');
const { getPageText, seedFlowers, seedColors, seedSizes } = require('./data/options');
const { createBooking, ensureDatabase, getAvailability, getDatabaseStatus, getOptions, pingDatabase } = require('./db/mysqlClient');
const { deleteKey, getJson, getRedisStatus, pingRedis, setJson } = require('./cache/redisClient');

const app = express();
const serviceName = process.env.SERVICE_NAME || 'booking-service';
const port = Number(process.env.PORT || 3000);

app.use(express.json({ limit: '1mb' }));

function langFrom(req) { return req.query.lang === 'en' || req.body.lang === 'en' ? 'en' : 'de'; }
function asArray(v) { if (Array.isArray(v)) return v; if (!v) return []; return [v]; }

function validateBooking(body) {
  const customer = {
    name: String(body.name || '').trim(),
    email: String(body.email || '').trim(),
    phone: String(body.phone || '').trim(),
    address: String(body.address || '').trim(),
    city: String(body.city || '').trim()
  };
  const selection = {
    durationId: String(body.duration || '').trim(),
    roomId: String(body.room || '').trim(),
    treatmentIds: asArray(body.treatments).map((id) => String(id).trim()).filter(Boolean),
    flowerIds: asArray(body.flowers).map((id) => String(id).trim()).filter(Boolean),
    colorId: String(body.color || '').trim(),
    sizeId: String(body.size || '').trim(),
    extraIds: asArray(body.extras).map((id) => String(id).trim()).filter(Boolean),
    arrive: String(body.arrive || '').trim()
  };
  if (!customer.name || !customer.email || !customer.phone || !customer.address || !customer.city)
    throw Object.assign(new Error('Name, E-Mail, Telefon, Adresse und Ort sind erforderlich.'), { statusCode: 400 });
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(customer.email))
    throw Object.assign(new Error('Bitte eine gültige E-Mail-Adresse angeben.'), { statusCode: 400 });
  if (!selection.durationId || !selection.roomId || !selection.arrive)
    throw Object.assign(new Error('Lieferoption, Verpackung und Lieferdatum sind erforderlich.'), { statusCode: 400 });
  const d = new Date(`${selection.arrive}T00:00:00Z`);
  if (Number.isNaN(d.getTime()))
    throw Object.assign(new Error('Bitte ein gültiges Lieferdatum angeben.'), { statusCode: 400 });
  return { customer, selection };
}

async function buildOptions(lang) {
  const [options, availability] = await Promise.all([getOptions(), getAvailability()]);
  return {
    ...getPageText(lang),
    availability,
    durations: options.durations.map((i) => ({ id: i.id, label: lang === 'en' ? i.label_en : i.label_de, nights: i.nights, price: i.price })),
    flowers: seedFlowers.map((i) => ({ id: i.id, icon: i.icon, label: lang === 'en' ? i.label_en : i.label_de, desc: lang === 'en' ? i.desc_en : i.desc_de, price: i.price })),
    colors: seedColors.map((i) => ({ id: i.id, icon: i.icon, label: lang === 'en' ? i.label_en : i.label_de, desc: lang === 'en' ? i.desc_en : i.desc_de })),
    sizes: seedSizes.map((i) => ({ id: i.id, icon: i.icon, label: lang === 'en' ? i.label_en : i.label_de, desc: lang === 'en' ? i.desc_en : i.desc_de, price: i.price })),
    treatments: options.treatments.map((i) => ({ id: i.id, label: lang === 'en' ? i.label_en : i.label_de, desc: lang === 'en' ? i.desc_en : i.desc_de, price: i.price })),
    rooms: options.rooms.map((i) => ({ id: i.id, label: lang === 'en' ? i.label_en : i.label_de, desc: lang === 'en' ? i.desc_en : i.desc_de, pricePerNight: i.price_per_night })),
    extras: options.extras.map((i) => ({ id: i.id, label: lang === 'en' ? i.label_en : i.label_de, desc: lang === 'en' ? i.desc_en : i.desc_de, price: i.price, pricePerNight: i.price_per_night }))
  };
}

app.get('/health', async (_req, res) => {
  const [db, redis] = await Promise.all([ensureDatabase().then(() => pingDatabase()), pingRedis()]);
  const ok = db && redis;
  res.status(ok ? 200 : 503).json({ status: ok ? 'ok' : 'degraded', service: serviceName, database: getDatabaseStatus(), redis: getRedisStatus() });
});

app.get('/options', async (req, res) => {
  await ensureDatabase();
  const lang = langFrom(req);
  const cacheKey = `booking:options:${lang}`;
  const cached = await getJson(cacheKey);
  if (cached) return res.json({ ...cached, source: 'redis' });
  const options = await buildOptions(lang);
  await setJson(cacheKey, options, Number(process.env.BOOKING_OPTIONS_CACHE_SECONDS || 120));
  return res.json({ ...options, source: 'mysql' });
});

app.get('/availability', async (_req, res) => {
  await ensureDatabase();
  return res.json(await getAvailability());
});

app.post('/bookings', async (req, res, next) => {
  try {
    const lang = langFrom(req);
    const { customer, selection } = validateBooking(req.body);
    const result = await createBooking({ customer, selection, lang });
    await deleteKey('booking:options:de');
    await deleteKey('booking:options:en');
    return res.status(201).json(result);
  } catch (err) { return next(err); }
});

app.use((req, res) => res.status(404).json({ service: serviceName, message: `No route for ${req.method} ${req.path}` }));
app.use((err, _req, res, _next) => {
  const code = err.statusCode || 500;
  if (code >= 500) console.error(err);
  res.status(code).json({ service: serviceName, message: code >= 500 ? 'Unerwarteter Fehler.' : err.message });
});

Promise.all([ensureDatabase(), pingRedis()]).then(([db, redis]) => {
  if (!db || !redis) console.warn(`${serviceName} started before all dependencies were ready.`);
});
app.listen(port, () => console.log(`${serviceName} listening on ${port}`));