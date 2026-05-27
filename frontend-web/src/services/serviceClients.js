const content = require('../data/content');

const SERVICE_TIMEOUT_MS = Number(process.env.SERVICE_TIMEOUT_MS || 1500);
const ASSISTANT_TIMEOUT_MS = Number(process.env.ASSISTANT_TIMEOUT_MS || 10000);

const serviceUrls = {
  booking:     process.env.BOOKING_SERVICE_URL     || 'http://booking-service:3000',
  shop:        process.env.SHOP_SERVICE_URL         || 'http://shop-service:3000',
  impressions: process.env.IMPRESSIONS_SERVICE_URL  || 'http://impressions-service:3000',
  assistant:   process.env.ASSISTANT_SERVICE_URL    || 'http://assistant-service:3000'
};

// Graceful GET — returns null on any failure (used for catalog, options, impressions)
async function requestJson(url, options = {}) {
  if (!url) return null;

  const controller = new AbortController();
  const timeoutMs = options.timeoutMs || SERVICE_TIMEOUT_MS;
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  const { timeoutMs: _t, ...fetchOptions } = options;

  try {
    const res = await fetch(url, {
      ...fetchOptions,
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        ...(fetchOptions.body ? { 'Content-Type': 'application/json' } : {}),
        ...(fetchOptions.headers || {})
      }
    });
    if (!res.ok) return null;
    return await res.json();
  } catch (_err) {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

// Strict POST — throws on failure (used for bookings and orders)
async function postJsonStrict(url, payload) {
  if (!url) {
    throw new Error('Required backend service URL is not configured.');
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), SERVICE_TIMEOUT_MS);

  try {
    const res = await fetch(url, {
      method: 'POST',
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });
    const body = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(body.message || `Backend service returned ${res.status}.`);
    }
    return body;
  } finally {
    clearTimeout(timer);
  }
}

// ── BOOKING ──────────────────────────────────────────────────────────────────

async function getBookingOptions(lang) {
  const remote = await requestJson(`${serviceUrls.booking}/options?lang=${lang}`);
  return remote || (content.booking ? content.booking[lang] : { title: '', products: [] });
}

async function postBooking(payload) {
  return postJsonStrict(`${serviceUrls.booking}/bookings`, payload);
}

// ── SHOP ─────────────────────────────────────────────────────────────────────

async function getShopCatalog(lang) {
  const remote = await requestJson(`${serviceUrls.shop}/catalog?lang=${lang}`);
  const base = content.shop ? content.shop[lang] : null;
  const data = remote || (base ? { ...base } : { products: [] });

  return {
    ...data,
    products: (data.products || []).map((product) => ({
      ...product,
      mediaUrl: product.media && product.media.objectName
        ? `/shop/media/${encodeURIComponent(product.media.objectName)}`
        : null
    }))
  };
}

async function postShopOrder(payload) {
  return postJsonStrict(`${serviceUrls.shop}/orders`, payload);
}

async function getShopMedia(objectName) {
  if (!serviceUrls.shop || !objectName) return null;
  try {
    const res = await fetch(`${serviceUrls.shop}/media/${encodeURIComponent(objectName)}`, {
      headers: { Accept: '*/*' }
    });
    if (!res.ok) return null;
    return res;
  } catch (_err) {
    return null;
  }
}

// ── IMPRESSIONS ───────────────────────────────────────────────────────────────

async function getImpressions(lang) {
  const remote = await requestJson(`${serviceUrls.impressions}/impressions?lang=${lang}`);
  const base = content.impressions ? content.impressions[lang] : null;
  const data = remote || (base ? { ...base } : { items: [], videos: [] });

  return {
    ...data,
    items: (data.items || []).map((item) => ({
      ...item,
      mediaUrl: item.media && item.media.objectName
        ? `/inspirationen/media/${encodeURIComponent(item.media.objectName)}`
        : null
    }))
  };
}

async function getImpressionMedia(objectName) {
  if (!serviceUrls.impressions || !objectName) return null;
  try {
    const res = await fetch(`${serviceUrls.impressions}/media/${encodeURIComponent(objectName)}`, {
      headers: { Accept: '*/*' }
    });
    if (!res.ok) return null;
    return res;
  } catch (_err) {
    return null;
  }
}

// ── HOME MEDIA ────────────────────────────────────────────────────────────────

const Minio = require('minio');

const homeMinioEndpoint = new URL(process.env.MINIO_ENDPOINT || 'http://minio:9000');
const homeMinioClient = new Minio.Client({
  endPoint: homeMinioEndpoint.hostname,
  port: Number(homeMinioEndpoint.port || (homeMinioEndpoint.protocol === 'https:' ? 443 : 80)),
  useSSL: homeMinioEndpoint.protocol === 'https:',
  accessKey: process.env.MINIO_ROOT_USER || 'minioadmin',
  secretKey: process.env.MINIO_ROOT_PASSWORD || 'minioadmin'
});

const HOME_BUCKET = process.env.MINIO_HOME_BUCKET || 'nabicole-home';

async function getHomeMedia(objectName) {
  if (!objectName) return null;
  try {
    const stream = await homeMinioClient.getObject(HOME_BUCKET, objectName);
    return stream;
  } catch (_err) {
    return null;
  }
}

// ── ASSISTANT ─────────────────────────────────────────────────────────────────

async function postAdvice(payload) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ASSISTANT_TIMEOUT_MS);
  try {
    const res = await fetch(`${serviceUrls.assistant}/advice`, {
      method: 'POST',
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    });
    if (!res.ok) {
      const body = await res.json().catch(() => ({}));
      console.error('postAdvice HTTP error:', res.status, body.message || '');
      return null;
    }
    return await res.json();
  } catch (err) {
    console.error('postAdvice error:', err.message);
    return null;
  } finally {
    clearTimeout(timer);
  }
}

// ── EXPORTS ───────────────────────────────────────────────────────────────────

module.exports = {
  getBookingOptions,
  postBooking,
  getShopCatalog,
  postShopOrder,
  getShopMedia,
  getImpressions,
  getImpressionMedia,
  getHomeMedia,
  postAdvice
};