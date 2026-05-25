const fallbacks = {
  de: [
    {
      trigger: ['hochzeit', 'braut', 'heirat', 'trauung'],
      title: 'Romantischer Brautstrauß',
      desc: 'Für einen unvergesslichen Tag empfehlen wir unsere „Weiße Eleganz" oder „Lavendel & Lila" — zeitlos schöne Arrangements, die perfekt zur Hochzeit passen.',
      products: ['Weiße Eleganz', 'Lavendel & Lila'],
      style: 'romantic',
      packaging: 'luxus',
      extras: ['card', 'ribbon']
    },
    {
      trigger: ['geburtstag', 'birthday', 'jubilä'],
      title: 'Fröhlicher Geburtstagsstrauß',
      desc: 'Zum Geburtstag passt unser „Sonnengruß" oder die farbenfrohe „Frühlingswiese" — bunt, freudig und voller Leben.',
      products: ['Sonnengruß', 'Frühlingswiese'],
      style: 'wild',
      packaging: 'premium',
      extras: ['card', 'chocolate']
    },
    {
      trigger: ['trauer', 'beerdigung', 'kondolenz', 'mitgefühl', 'verlust'],
      title: 'Würdevolles Trauergesteck',
      desc: 'In stillen Momenten begleitet „Weiße Eleganz" würdevoll — ein zartes, respektvolles Arrangement in Weiß und Grün.',
      products: ['Weiße Eleganz'],
      style: 'sympathy',
      packaging: 'standard',
      extras: ['card']
    },
    {
      trigger: ['liebe', 'valentins', 'jahrestag', 'partner', 'freundin', 'freund'],
      title: 'Romantischer Rosentraum',
      desc: 'Nichts sagt "Ich liebe dich" so klar wie ein klassischer „Rosentraum" — 12 rote Rosen, mit Schleierkraut und Eucalyptus.',
      products: ['Rosentraum'],
      style: 'romantic',
      packaging: 'premium',
      extras: ['card', 'chocolate']
    }
  ],
  en: [
    {
      trigger: ['wedding', 'bride', 'marriage'],
      title: 'Romantic Bridal Bouquet',
      desc: 'For an unforgettable day we recommend "White Elegance" or "Lavender & Lilac" — timeless arrangements perfect for weddings.',
      products: ['White Elegance', 'Lavender & Lilac'],
      style: 'romantic', packaging: 'luxus', extras: ['card', 'ribbon']
    },
    {
      trigger: ['birthday', 'celebration', 'anniversary'],
      title: 'Cheerful Birthday Bouquet',
      desc: 'Our "Sunflower Greeting" or colourful "Spring Meadow" bring joy to any birthday — vibrant and full of life.',
      products: ['Sunflower Greeting', 'Spring Meadow'],
      style: 'wild', packaging: 'premium', extras: ['card', 'chocolate']
    },
    {
      trigger: ['sympathy', 'condolence', 'funeral', 'grief', 'loss'],
      title: 'Dignified Sympathy Arrangement',
      desc: '"White Elegance" offers gentle dignity — a quiet, respectful arrangement in white and green.',
      products: ['White Elegance'],
      style: 'sympathy', packaging: 'standard', extras: ['card']
    },
    {
      trigger: ['love', 'valentine', 'partner', 'girlfriend', 'boyfriend', 'romantic'],
      title: 'Romantic Rose Dream',
      desc: 'Nothing says "I love you" like a classic "Rose Dream" — 12 red roses with gypsophila and eucalyptus.',
      products: ['Rose Dream'],
      style: 'romantic', packaging: 'premium', extras: ['card', 'chocolate']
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
    ? { title: 'Our Bestseller', desc: 'Not sure what to pick? Our "Rose Dream" is always a safe and beautiful choice.', products: ['Rose Dream'], style: 'romantic', packaging: 'standard', extras: ['card'] }
    : { title: 'Unser Bestseller', desc: 'Nicht sicher? Unser „Rosentraum" ist immer eine sichere und schöne Wahl.', products: ['Rosentraum'], style: 'romantic', packaging: 'standard', extras: ['card'] };
}

module.exports = { getFallbackAdvice };
