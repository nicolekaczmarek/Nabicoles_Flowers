const timeout = Number(process.env.SERVICE_TIMEOUT_MS || 2000);

async function fetchJson(url) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeout);
  try {
    const res = await fetch(url, { signal: ctrl.signal });
    if (!res.ok) return null;
    return res.json();
  } catch (_) { return null; }
  finally { clearTimeout(timer); }
}

async function getShopData() {
  const [booking, shop, impressions] = await Promise.all([
    fetchJson(`${process.env.BOOKING_SERVICE_URL}/options?lang=en`),
    fetchJson(`${process.env.SHOP_SERVICE_URL}/catalog?lang=en`),
    fetchJson(`${process.env.IMPRESSIONS_SERVICE_URL}/impressions?lang=en`)
  ]);
  return { booking, shop, impressions };
}

module.exports = { getShopData };
