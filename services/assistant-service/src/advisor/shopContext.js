function summarizeDelivery(booking) {
  if (!booking) return null;
  return {
    deliveryOptions: (booking.durations || []).map((i) => ({ id: i.id, label: i.label, price: i.price })),
    packaging: (booking.rooms || []).map((i) => ({ id: i.id, label: i.label, surcharge: i.pricePerNight })),
    styles: (booking.treatments || []).map((i) => ({ id: i.id, label: i.label, desc: i.desc, surcharge: i.price })),
    addons: (booking.extras || []).map((i) => ({ id: i.id, label: i.label, desc: i.desc, price: i.price }))
  };
}

function summarizeShop(shop) {
  if (!shop) return null;
  return {
    products: (shop.products || []).slice(0, 12).map((p) => ({
      id: p.id,                          // NEU
      name: p.name_de || p.name_en,
      category: p.cat_de || p.cat_en,
      price: p.price,
      description: p.desc_de || p.desc_en  // NEU
    }))
  };
}

function summarizeInspirations(impressions) {
  if (!impressions) return null;
  return {
    occasions: impressions.categories || [],
    highlights: (impressions.items || []).slice(0, 9).map((i) => i.label),
    tutorials: (impressions.videos || []).map((v) => v.title)
  };
}

function buildShopContext(data) {
  return {
    shop: {
      name: 'Nabicoles Flowers',
      location: 'Online-Blumenshop, Deutschland',
      focus: [
        'frische Schnittblumen und Sträuße',
        'individuelle Straußkonfiguration nach Anlass und Stil',
        'Lieferung am gleichen oder nächsten Tag',
        'nachhaltige Verpackung',
        'Add-ons wie Grußkarten, Vasen und Pralinen',
        'Inspirationen für Hochzeit, Geburtstag, Trauer und Alltag'
      ]
    },
    delivery: summarizeDelivery(data.booking),
    catalog: summarizeShop(data.shop),
    inspirations: summarizeInspirations(data.impressions)
  };
}

module.exports = { buildShopContext };
