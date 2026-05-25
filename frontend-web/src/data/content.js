const navItems = {
  de: [
    { id: 'home',         href: '/',             label: 'Start' },
    { id: 'configurator', href: '/konfigurator',  label: 'Strauß konfigurieren' },
    { id: 'shop',         href: '/shop',          label: 'Shop' },
    { id: 'impressions',  href: '/inspirationen', label: 'Inspirationen' },
    { id: 'assistant',    href: '/beratung',      label: 'Blumen-Beratung' }
  ],
  en: [
    { id: 'home',         href: '/',             label: 'Home' },
    { id: 'configurator', href: '/konfigurator',  label: 'Build a Bouquet' },
    { id: 'shop',         href: '/shop',          label: 'Shop' },
    { id: 'impressions',  href: '/inspirationen', label: 'Inspiration' },
    { id: 'assistant',    href: '/beratung',      label: 'Flower Advisor' }
  ]
};

const home = {
  de: {
    heroSub: 'Täglich frisch gebunden, direkt an Ihre Tür geliefert.',
    heroTitle: 'Blumen, die Momente unvergesslich machen',
    ctaPrimary: 'Strauß konfigurieren',
    ctaSecondary: 'Shop entdecken',
    featuresTitle: 'Warum Nabicoles Flowers?',
    features: [
      { icon: '🌿', title: 'Saisonal & Regional',      desc: 'Wir arbeiten mit lokalen Gärtnereien — was blüht, kommt in euren Strauß.' },
      { icon: '🚚', title: 'Tagesfrische Lieferung',   desc: 'Morgens gebunden, mittags geliefert. Direkt an die Haustür.' },
      { icon: '✂️', title: 'Individuell konfiguriert', desc: 'Stil, Verpackung, Extras — ihr entscheidet, wir binden nach euren Wünschen.' },
      { icon: '🎉', title: 'Für jeden Anlass',         desc: 'Geburtstag, Hochzeit, Trauer, Jubiläum — wir haben das passende Arrangement.' },
      { icon: '♻️', title: 'Nachhaltig verpackt',      desc: 'Recyceltes Kraftpapier, keine Plastikfolie, kompostierbare Bänder.' },
      { icon: '💌', title: 'Persönliche Note',         desc: 'Grußkarte, handgeschriebene Nachricht, Pralinen — wir machen es besonders.' }
    ],
    ctaTitle: 'Ihr persönlicher Strauß wartet',
    ctaText: 'Konfigurieren Sie jetzt Ihren individuellen Blumenstrauß — abgestimmt auf Anlass, Stil und Budget.',
    ctaButton: 'Jetzt gestalten'
  },
  en: {
    heroSub: 'Tied fresh daily, delivered straight to your door.',
    heroTitle: 'Flowers that make moments unforgettable',
    ctaPrimary: 'Build a Bouquet',
    ctaSecondary: 'Explore Shop',
    featuresTitle: 'Why Nabicoles Flowers?',
    features: [
      { icon: '🌿', title: 'Seasonal & Local',       desc: 'We work with local growers — what blooms goes into your bouquet.' },
      { icon: '🚚', title: 'Same-Day Delivery',      desc: 'Tied in the morning, delivered at noon. Straight to the door.' },
      { icon: '✂️', title: 'Fully Customisable',     desc: 'Style, packaging, extras — you decide, we arrange it to your wishes.' },
      { icon: '🎉', title: 'For Every Occasion',     desc: 'Birthday, wedding, sympathy, anniversary — we have the right arrangement.' },
      { icon: '♻️', title: 'Sustainably Packaged',   desc: 'Recycled kraft paper, no plastic film, compostable ribbons.' },
      { icon: '💌', title: 'Personal Touch',         desc: 'Greeting card, handwritten message, chocolates — we make it special.' }
    ],
    ctaTitle: 'Your personal bouquet awaits',
    ctaText: 'Configure your individual flower bouquet now — tailored to occasion, style and budget.',
    ctaButton: 'Start Designing'
  }
};

const assistant = {
  de: {
    title: 'KI-Blumenberatung',
    subtitle: 'Beschreiben Sie den Anlass oder Ihre Stimmung.',
    placeholder: 'Für wen ist der Strauß? Was soll er ausdrücken?',
    send: 'Beratung starten',
    examplesTitle: 'Beispiele:',
    examples: [
      'Ich suche etwas für den Hochzeitstag meiner Eltern.',
      'Meine Freundin hat Geburtstag — sie liebt bunte Blumen.',
      'Wir haben einen Trauerfall in der Familie.',
      'Ich möchte meiner Partnerin eine Überraschung schicken.'
    ],
    bookCta: 'Strauß bestellen'
  },
  en: {
    title: 'AI Flower Advisor',
    subtitle: 'Describe the occasion or your mood.',
    placeholder: 'Who are the flowers for? What should they express?',
    send: 'Get Advice',
    examplesTitle: 'Examples:',
    examples: [
      "My parents' anniversary — classic and elegant.",
      "My friend's birthday — she loves colourful flowers.",
      'We have a bereavement in the family.',
      'I want to surprise my partner with flowers.'
    ],
    bookCta: 'Order Bouquet'
  }
};

// Fallback-Daten falls shop-service / booking-service nicht erreichbar sind
const shop = {
  de: {
    title: 'Blumen Shop',
    subtitle: 'Frische Sträuße & Einzelblumen, täglich neu.',
    cartTitle: 'Warenkorb',
    checkoutTitle: 'Kasse',
    add: 'In den Warenkorb',
    total: 'Gesamt',
    submit: 'Kaufen',
    empty: 'Ihr Warenkorb ist leer.',
    labels: { name: 'Vor- & Nachname', email: 'E-Mail', address: 'Lieferadresse', city: 'PLZ & Ort' },
    categories: ['Alle', 'Sträuße', 'Einzelblumen', 'Pflanzen', 'Vasen & Zubehör'],
    products: []
  },
  en: {
    title: 'Flower Shop',
    subtitle: 'Fresh bouquets & single flowers, renewed daily.',
    cartTitle: 'Shopping Cart',
    checkoutTitle: 'Checkout',
    add: 'Add to Cart',
    total: 'Total',
    submit: 'Buy Now',
    empty: 'Your cart is empty.',
    labels: { name: 'Full Name', email: 'Email', address: 'Delivery Address', city: 'ZIP & City' },
    categories: ['All', 'Bouquets', 'Single Flowers', 'Plants', 'Vases & Accessories'],
    products: []
  }
};

const booking = {
  de: {
    title: 'Strauß konfigurieren',
    products: []
  },
  en: {
    title: 'Build a Bouquet',
    products: []
  }
};

module.exports = { navItems, home, assistant, shop, booking };