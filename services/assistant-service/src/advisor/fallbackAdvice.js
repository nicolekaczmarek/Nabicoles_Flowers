const fallbacks = {
  de: [
    {
      trigger: ['hochzeit', 'braut', 'heirat', 'trauung'],
      title: 'Romantischer Brautstrauß',
      desc: 'Für einen unvergesslichen Tag empfehlen wir unsere „Weiße Eleganz" — ein edles weißes Arrangement mit Pfingstrosen und Lisianthus, das jeden Hochzeitstag unvergesslich macht.',
      product_id: 3,
      style: 'Romantisch',
      packaging: 'Luxus-Box',
      extras: ['Grußkarte', 'Schleife']
    },
    {
      trigger: ['geburtstag', 'jubilä'],
      title: 'Fröhlicher Geburtstagsstrauß',
      desc: 'Zum Geburtstag passt unser „Sonnengruß" — ein fröhlicher Strauß aus Sonnenblumen und Gerbera, der sofort ein Lächeln ins Gesicht zaubert.',
      product_id: 4,
      style: 'Wildblumen-Stil',
      packaging: 'Premium-Papier',
      extras: ['Grußkarte', 'Pralinen']
    },
    {
      trigger: ['trauer', 'beerdigung', 'kondolenz', 'mitgefühl', 'verlust'],
      title: 'Würdevolles Trauergesteck',
      desc: 'In stillen Momenten begleitet „Weiße Eleganz" würdevoll — ein zartes, respektvolles Arrangement in Weiß und Grün.',
      product_id: 3,
      style: 'Schlicht & Würdevoll',
      packaging: 'Standard',
      extras: ['Grußkarte']
    },
    {
      trigger: ['liebe', 'valentins', 'jahrestag', 'partner', 'freundin', 'freund'],
      title: 'Romantischer Rosentraum',
      desc: 'Nichts sagt "Ich liebe dich" so klar wie unser klassischer „Rosentraum" — 12 rote Rosen mit Schleierkraut und Eucalyptus, perfekt für jeden romantischen Anlass.',
      product_id: 1,
      style: 'Romantisch',
      packaging: 'Premium-Papier',
      extras: ['Grußkarte', 'Pralinen']
    }
  ],
  en: [
    {
      trigger: ['wedding', 'bride', 'marriage'],
      title: 'Romantic Bridal Bouquet',
      desc: 'For an unforgettable day we recommend our "White Elegance" — a noble white arrangement with peonies and lisianthus that makes every wedding day truly special.',
      product_id: 3,
      style: 'Romantic', packaging: 'Luxury Box', extras: ['Greeting Card', 'Ribbon']
    },
    {
      trigger: ['birthday', 'celebration', 'anniversary'],
      title: 'Cheerful Birthday Bouquet',
      desc: 'Our "Sunflower Greeting" is perfect for birthdays — a cheerful bouquet of sunflowers and gerberas that brings instant joy.',
      product_id: 4,
      style: 'Wildflower Style', packaging: 'Premium Paper', extras: ['Greeting Card', 'Chocolates']
    },
    {
      trigger: ['sympathy', 'condolence', 'funeral', 'grief', 'loss'],
      title: 'Dignified Sympathy Arrangement',
      desc: '"White Elegance" offers gentle dignity — a quiet, respectful arrangement in white and green.',
      product_id: 3,
      style: 'Simple & Dignified', packaging: 'Standard', extras: ['Greeting Card']
    },
    {
      trigger: ['love', 'valentine', 'partner', 'girlfriend', 'boyfriend', 'romantic'],
      title: 'Romantic Rose Dream',
      desc: 'Nothing says "I love you" like our classic "Rose Dream" — 12 red roses with gypsophila and eucalyptus, perfect for any romantic occasion.',
      product_id: 1,
      style: 'Romantic', packaging: 'Premium Paper', extras: ['Greeting Card', 'Chocolates']
    }
  ]
};

function getFallbackAdvice(input, lang) {
  const lower = input.toLowerCase();
  const list = fallbacks[lang] || fallbacks.de;
  for (const f of list) {
    if (f.trigger.some((t) => lower.includes(t))) return f;
  }
  return lang === 'en'
    ? { title: 'Our Bestseller', desc: 'Not sure what to pick? Our "Rose Dream" — 12 red roses with gypsophila and eucalyptus — is always a beautiful choice.', product_id: 1, style: 'Romantic', packaging: 'Standard', extras: ['Greeting Card'] }
    : { title: 'Unser Bestseller', desc: 'Nicht sicher? Unser „Rosentraum" — 12 rote Rosen mit Schleierkraut und Eucalyptus — ist immer eine wunderschöne Wahl.', product_id: 1, style: 'Romantisch', packaging: 'Standard', extras: ['Grußkarte'] };
}

module.exports = { getFallbackAdvice };
