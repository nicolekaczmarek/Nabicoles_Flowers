const express = require('express');
const content = require('../data/content');
const clients = require('../services/serviceClients');

const router = express.Router();

function lang(req) { return req.query.lang === 'en' || req.body.lang === 'en' ? 'en' : 'de'; }

function render(res, view, options) {
  const l = options.lang || 'de';
  res.render(view, {
    ...options,
    navItems: content.navItems[l],
    langSwitch: l === 'de' ? 'en' : 'de'
  });
}

// Shop Bestellung
router.post('/shop', async (req, res, next) => {
  try {
    const l = lang(req);
    const result = await clients.postShopOrder({ ...req.body, lang: l });
    render(res, 'success', {
      page: 'shop', lang: l,
      title: l === 'en' ? 'Order Confirmed' : 'Bestellung bestätigt',
      reference: result.reference,
      total: result.total,
      message: l === 'en'
        ? `Thank you! Your order ${result.reference} has been received.`
        : `Danke! Ihre Bestellung ${result.reference} wurde entgegengenommen.`
    });
  } catch (err) {
    try {
      const l = lang(req);
      const data = await clients.getShopCatalog(l);
      render(res, 'shop', { page: 'shop', lang: l, title: data.title, shop: data, error: err.message });
    } catch (e2) { next(e2); }
  }
});

// Konfigurator Bestellung
router.post('/konfigurator', async (req, res, next) => {
  try {
    const l = lang(req);
    const result = await clients.postBooking({ ...req.body, lang: l });
    render(res, 'success', {
      page: 'configurator', lang: l,
      title: l === 'en' ? 'Order Confirmed' : 'Bestellung bestätigt',
      reference: result.reference,
      total: result.total,
      deliveryDate: result.deliveryDate,
      message: l === 'en'
        ? `Your bouquet will be delivered on ${result.deliveryDate}. Reference: ${result.reference}`
        : `Ihr Strauß wird am ${result.deliveryDate} geliefert. Referenz: ${result.reference}`
    });
  } catch (err) {
    try {
      const l = lang(req);
      const data = await clients.getBookingOptions(l);
      render(res, 'configurator', { page: 'configurator', lang: l, title: data.title, booking: data, error: err.message });
    } catch (e2) { next(e2); }
  }
});

// KI Beratung
router.post('/beratung', async (req, res, next) => {
  try {
    const l = lang(req);
    const input = String(req.body.input || '').trim();
    if (!input) {
      render(res, 'assistant', {
        page: 'assistant', lang: l,
        title: content.assistant[l].title,
        assistant: content.assistant[l],
        advice: null, input: '',
        error: l === 'en' ? 'Please enter a description.' : 'Bitte eine Beschreibung eingeben.'
      });
      return;
    }
    const advice = await clients.postAdvice({ input, lang: l });

    if (!advice) {
      render(res, 'assistant', {
        page: 'assistant', lang: l,
        title: content.assistant[l].title,
        assistant: content.assistant[l],
        advice: null, input,
        error: l === 'en'
          ? 'The AI advisor is currently unavailable. Please try again in a moment.'
          : 'Die KI-Beratung ist gerade nicht erreichbar. Bitte versuche es in einem Moment erneut.',
        recommendedProduct: null
      });
      return;
    }

    // Empfohlenes Produkt aus dem Katalog holen
    let recommendedProduct = null;
    if (advice.product_id) {
      const catalog = await clients.getShopCatalog(l);
      recommendedProduct = (catalog.products || []).find(p => p.id === Number(advice.product_id)) || null;
    }

    render(res, 'assistant', {
      page: 'assistant', lang: l,
      title: content.assistant[l].title,
      assistant: content.assistant[l],
      advice, input, error: null,
      recommendedProduct
    });
  } catch (err) {
    const l = lang(req);
    render(res, 'assistant', {
      page: 'assistant', lang: l,
      title: content.assistant[l].title,
      assistant: content.assistant[l],
      advice: null, input: req.body.input || '', error: err.message,
      recommendedProduct: null
    });
  }
});

module.exports = router;
