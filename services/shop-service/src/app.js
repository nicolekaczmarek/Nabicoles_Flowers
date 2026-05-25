require('dotenv').config();
const express = require('express');
const { getPageText } = require('./data/catalog');
const { createOrder, ensureDatabase, getDatabaseStatus, getProducts, pingDatabase } = require('./db/mysqlClient');
const { deleteKey, getJson, getRedisStatus, pingRedis, setJson } = require('./cache/redisClient');
const { ensureStorage, getObjectStream, getStorageStatus, statObject } = require('./storage/minioClient');

const app = express();
const serviceName = process.env.SERVICE_NAME || 'shop-service';
const port = Number(process.env.PORT || 3000);

app.use(express.json({ limit: '1mb' }));

function langFrom(req) { return req.query.lang === 'en' || req.body.lang === 'en' ? 'en' : 'de'; }
function objectNameFrom(req) { return decodeURIComponent(req.params[0] || '').replace(/^\/+/, ''); }

function parseItems(v) {
  if (Array.isArray(v)) return v;
  if (!v) return [];
  try { const p = typeof v === 'string' ? JSON.parse(v) : v; return Array.isArray(p) ? p : []; } catch (_) { return []; }
}

function validateOrder(body) {
  const customer = {
    name:    String(body.name    || '').trim(),
    email:   String(body.email   || '').trim(),
    address: String(body.address || '').trim(),
    city:    String(body.city    || '').trim()
  };
  const items = parseItems(body.items)
    .map((i) => ({ id: Number(i.id), qty: Number(i.qty || i.quantity || 1) }))
    .filter((i) => Number.isInteger(i.id) && i.id > 0 && Number.isFinite(i.qty) && i.qty > 0);
  if (!customer.name || !customer.email || !customer.address || !customer.city)
    throw Object.assign(new Error('Name, E-Mail, Adresse und Ort sind erforderlich.'), { statusCode: 400 });
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(customer.email))
    throw Object.assign(new Error('Bitte eine gültige E-Mail angeben.'), { statusCode: 400 });
  if (items.length === 0)
    throw Object.assign(new Error('Mindestens ein Artikel erforderlich.'), { statusCode: 400 });
  return { customer, items };
}

async function buildCatalog(lang) {
  const products = await getProducts();
  const { seedProducts } = require('./data/catalog');
  return {
    ...getPageText(lang),
    products: products.map((p) => {
      const seed = seedProducts.find(s => s.id === p.id);
      return {
        id: p.id,
        name_de: p.name_de, name_en: p.name_en,
        cat_de: p.cat_de, cat_en: p.cat_en,
        price: p.price,
        desc_de: p.desc_de, desc_en: p.desc_en,
        color: p.color,
        media: { objectName: p.object_name, type: 'image/jpeg' },
        variants: seed && seed.variants ? seed.variants : []
      };
    })
  };
}

app.get('/health', async (_req, res) => {
  const [databaseReady, redisReady, storageReady] = await Promise.all([
    ensureDatabase().then(() => pingDatabase()),
    pingRedis(),
    ensureStorage()
  ]);
  const ok = databaseReady && redisReady && storageReady;
  res.status(ok ? 200 : 503).json({
    status: ok ? 'ok' : 'degraded',
    service: serviceName,
    database: getDatabaseStatus(),
    redis: getRedisStatus(),
    storage: getStorageStatus()
  });
});

app.get('/catalog', async (req, res) => {
  await Promise.all([ensureDatabase(), ensureStorage()]);
  const lang = langFrom(req);
  const cacheKey = `shop:catalog:${lang}`;
  const cached = await getJson(cacheKey);
  if (cached) return res.json({ ...cached, source: 'redis' });
  const catalog = await buildCatalog(lang);
  await setJson(cacheKey, catalog, Number(process.env.CATALOG_CACHE_SECONDS || 120));
  return res.json({ ...catalog, source: 'mysql' });
});

app.post('/orders', async (req, res, next) => {
  try {
    const lang = langFrom(req);
    const { customer, items } = validateOrder(req.body);
    const result = await createOrder({ customer, items, lang });
    await deleteKey('shop:catalog:de');
    await deleteKey('shop:catalog:en');
    return res.status(201).json(result);
  } catch (err) { return next(err); }
});

app.get(/^\/media\/(.+)$/, async (req, res, next) => {
  try {
    const objectName = objectNameFrom(req);
    if (!objectName) return res.status(400).json({ message: 'Objektname fehlt.' });
    const stat = await statObject(objectName);
    res.setHeader('Content-Type', stat.metaData['content-type'] || 'application/octet-stream');
    res.setHeader('Cache-Control', stat.metaData['cache-control'] || 'public, max-age=300');
    res.setHeader('Content-Length', stat.size);
    const stream = await getObjectStream(objectName);
    stream.on('error', next);
    return stream.pipe(res);
  } catch (err) {
    if (err.code === 'NotFound' || err.code === 'NoSuchKey') return res.status(404).json({ message: 'Medienobjekt nicht gefunden.' });
    return next(err);
  }
});

app.use((req, res) => res.status(404).json({ service: serviceName, message: `No route for ${req.method} ${req.path}` }));
app.use((err, _req, res, _next) => {
  const code = err.statusCode || 500;
  if (code >= 500) console.error(err);
  res.status(code).json({ service: serviceName, message: code >= 500 ? 'Unerwarteter Fehler.' : err.message });
});

Promise.all([ensureDatabase(), ensureStorage(), pingRedis()]).then(([db, storage, redis]) => {
  if (!db || !storage || !redis) console.warn(`${serviceName} started before all dependencies were ready.`);
});

app.listen(port, () => console.log(`${serviceName} listening on ${port}`));
