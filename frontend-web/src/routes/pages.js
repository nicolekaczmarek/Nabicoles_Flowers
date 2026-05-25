const express = require('express');
const { Readable } = require('stream');
const content = require('../data/content');
const clients = require('../services/serviceClients');

const router = express.Router();

function lang(req) { return req.query.lang === 'en' ? 'en' : 'de'; }

function render(res, view, options) {
  const l = options.lang || 'de';
  res.render(view, {
    ...options,
    navItems: content.navItems[l],
    langSwitch: l === 'de' ? 'en' : 'de'
  });
}

// Home
router.get('/', (req, res, next) => {
  try {
    const l = lang(req);
    render(res, 'home', { page: 'home', lang: l, title: 'Nabicoles Flowers', home: content.home[l] });
  } catch (err) { next(err); }
});

router.get(/^\/home\/media\/(.+)$/, async (req, res, next) => {
  try {
    const name = decodeURIComponent(req.params[0] || '');
    const stream = await clients.getHomeMedia(name);
    if (!stream) return res.status(404).send('Nicht gefunden');
    const ext = name.split('.').pop().toLowerCase();
    const mime = { jpg: 'image/jpeg', jpeg: 'image/jpeg', png: 'image/png', webp: 'image/webp' }[ext] || 'application/octet-stream';
    res.setHeader('Content-Type', mime);
    res.setHeader('Cache-Control', 'public, max-age=3600');
    return stream.pipe(res);
  } catch (err) { return next(err); }
});

// Shop
router.get('/shop', async (req, res, next) => {
  try {
    const l = lang(req);
    const data = await clients.getShopCatalog(l);
    render(res, 'shop', { page: 'shop', lang: l, title: data.title, shop: data });
  } catch (err) { next(err); }
});

// Media: Shop
router.get(/^\/shop\/media\/(.+)$/, async (req, res, next) => {
  try {
    const name = decodeURIComponent(req.params[0] || '');
    const media = await clients.getShopMedia(name);
    if (!media) return res.status(404).send('Nicht gefunden');
    const ct = media.headers.get('content-type');
    const cc = media.headers.get('cache-control');
    const cl = media.headers.get('content-length');
    if (ct) res.setHeader('Content-Type', ct);
    if (cc) res.setHeader('Cache-Control', cc);
    if (cl) res.setHeader('Content-Length', cl);
    return Readable.fromWeb(media.body).pipe(res);
  } catch (err) { return next(err); }
});

// Konfigurator
router.get('/konfigurator', async (req, res, next) => {
  try {
    const l = lang(req);
    const data = await clients.getBookingOptions(l);
    render(res, 'configurator', { page: 'configurator', lang: l, title: data.title, booking: data });
  } catch (err) { next(err); }
});

// Inspirationen
router.get('/inspirationen', async (req, res, next) => {
  try {
    const l = lang(req);
    const data = await clients.getImpressions(l);
    const items = (data.items || []).map((i) => ({
      ...i,
      cat: l === 'en' ? i.cat_en : i.cat_de,
      label: l === 'en' ? i.label_en : i.label_de
    }));
    render(res, 'inspirations', { page: 'inspirations', lang: l, title: data.title, inspirations: { ...data, items } });
  } catch (err) { next(err); }
});

// Media: Inspirationen
router.get(/^\/inspirationen\/media\/(.+)$/, async (req, res, next) => {
  try {
    const name = decodeURIComponent(req.params[0] || '');
    const media = await clients.getImpressionMedia(name);
    if (!media) return res.status(404).send('Nicht gefunden');
    const ct = media.headers.get('content-type');
    const cc = media.headers.get('cache-control');
    const cl = media.headers.get('content-length');
    if (ct) res.setHeader('Content-Type', ct);
    if (cc) res.setHeader('Cache-Control', cc);
    if (cl) res.setHeader('Content-Length', cl);
    return Readable.fromWeb(media.body).pipe(res);
  } catch (err) { return next(err); }
});

// Beratung
router.get('/beratung', (req, res, next) => {
  try {
    const l = lang(req);
    render(res, 'assistant', { page: 'assistant', lang: l, title: content.assistant[l].title, assistant: content.assistant[l], advice: null, input: '', error: null });
  } catch (err) { next(err); }
});

module.exports = router;
