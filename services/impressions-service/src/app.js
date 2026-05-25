require('dotenv').config();
const express = require('express');
const { getPageText, galleryItems, videos } = require('./data/impressions');
const { ensureStorage, getObjectStream, getStorageStatus, statObject } = require('./storage/minioClient');

const app = express();
const serviceName = process.env.SERVICE_NAME || 'impressions-service';
const port = Number(process.env.PORT || 3000);

app.use(express.json({ limit: '1mb' }));

function langFrom(req) { return req.query.lang === 'en' ? 'en' : 'de'; }
function objectNameFrom(req) { return decodeURIComponent(req.params[0] || '').replace(/^\/+/, ''); }

app.get('/health', async (_req, res) => {
  const storageReady = await ensureStorage();
  res.status(storageReady ? 200 : 503).json({
    status: storageReady ? 'ok' : 'degraded',
    service: serviceName,
    storage: getStorageStatus()
  });
});

app.get('/impressions', async (req, res) => {
  await ensureStorage();
  const lang = langFrom(req);
  const text = getPageText(lang);
  return res.json({
    ...text,
    items: galleryItems.map((i) => ({
      id: i.id,
      cat_de: i.cat_de, cat_en: i.cat_en,
      label_de: i.label_de, label_en: i.label_en,
      color1: i.color1, color2: i.color2,
      media: i.object_name ? { objectName: i.object_name } : null
    })),
    videos: videos.map((v) => ({
      id: v.id,
      youtubeId: v.youtubeId,
      title: lang === 'en' ? v.title_en : v.title_de,
      desc:  lang === 'en' ? v.desc_en  : v.desc_de
    }))
  });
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

ensureStorage().then((ok) => { if (!ok) console.warn(`${serviceName}: MinIO nicht erreichbar.`); });
app.listen(port, () => console.log(`${serviceName} listening on ${port}`));
