const pageText = {
  de: {
    title: 'Strauß konfigurieren',
    subtitle: 'Gestalten Sie Ihren persönlichen Blumenstrauß Schritt für Schritt.',
    durationTitle: 'Wann soll geliefert werden?',
    flowersTitle: 'Welche Blumen möchten Sie?',
    colorsTitle: 'Welche Farben bevorzugen Sie?',
    sizeTitle: 'Wie groß soll der Strauß sein?',
    treatmentsTitle: 'Blumenstil wählen',
    roomTitle: 'Verpackung wählen',
    extrasTitle: 'Extras & Add-ons',
    formTitle: 'Bestellung abschließen',
    total: 'Voraussichtlicher Gesamtpreis',
    submit: 'Jetzt verbindlich bestellen',
    nightsLabel: 'Tage',
    included: 'Inkl.',
    labels: {
      name: 'Vor- & Nachname',
      email: 'E-Mail-Adresse',
      phone: 'Telefon',
      address: 'Lieferadresse',
      city: 'PLZ & Ort',
      arrive: 'Lieferdatum'
    }
  },
  en: {
    title: 'Configure Your Bouquet',
    subtitle: 'Build your personal flower bouquet step by step.',
    durationTitle: 'When should it be delivered?',
    flowersTitle: 'Which flowers would you like?',
    colorsTitle: 'Which colours do you prefer?',
    sizeTitle: 'How large should the bouquet be?',
    treatmentsTitle: 'Choose a flower style',
    roomTitle: 'Choose packaging',
    extrasTitle: 'Extras & Add-ons',
    formTitle: 'Complete Order',
    total: 'Estimated Total',
    submit: 'Order now',
    nightsLabel: 'days',
    included: 'Included',
    labels: {
      name: 'Full Name',
      email: 'Email Address',
      phone: 'Phone',
      address: 'Delivery Address',
      city: 'ZIP & City',
      arrive: 'Delivery Date'
    }
  }
};

const seedDurations = [
  { id: 'express',   label_de: 'Express (heute)',   label_en: 'Express (today)',     nights: 0, price: 9.90 },
  { id: 'standard',  label_de: 'Standard (morgen)', label_en: 'Standard (tomorrow)', nights: 1, price: 4.90 },
  { id: 'planned',   label_de: 'Geplant (3 Tage)',  label_en: 'Planned (3 days)',    nights: 3, price: 0 },
  { id: 'scheduled', label_de: 'Terminlieferung',   label_en: 'Scheduled delivery',  nights: 7, price: 0 }
];

const seedFlowers = [
  { id: 'roses',       icon: '🌹', label_de: 'Rosen',        label_en: 'Roses',        desc_de: 'Klassisch & romantisch',         desc_en: 'Classic & romantic',       price: 0 },
  { id: 'tulips',      icon: '🌷', label_de: 'Tulpen',       label_en: 'Tulips',       desc_de: 'Frisch & farbenfroh',            desc_en: 'Fresh & colourful',        price: 0 },
  { id: 'sunflowers',  icon: '🌻', label_de: 'Sonnenblumen', label_en: 'Sunflowers',   desc_de: 'Fröhlich & sommerlich',          desc_en: 'Cheerful & summery',       price: 0 },
  { id: 'peonies',     icon: '🌸', label_de: 'Pfingstrosen', label_en: 'Peonies',      desc_de: 'Üppig & romantisch',             desc_en: 'Lush & romantic',          price: 4 },
  { id: 'orchids',     icon: '🪷', label_de: 'Orchideen',    label_en: 'Orchids',      desc_de: 'Elegant & exotisch',             desc_en: 'Elegant & exotic',         price: 8 },
  { id: 'wildflowers', icon: '🌼', label_de: 'Wildblumen',   label_en: 'Wildflowers',  desc_de: 'Natürlich & ungezwungen',        desc_en: 'Natural & carefree',       price: 0 },
  { id: 'lavender',    icon: '💜', label_de: 'Lavendel',     label_en: 'Lavender',     desc_de: 'Duftend & beruhigend',           desc_en: 'Fragrant & calming',       price: 0 },
  { id: 'mixed',       icon: '💐', label_de: 'Gemischt',     label_en: 'Mixed',        desc_de: 'Überraschung vom Floristen',     desc_en: 'Florist\'s surprise mix',  price: 0 }
];

const seedColors = [
  { id: 'red_pink',    icon: '🔴', label_de: 'Rot & Rosa',       label_en: 'Red & Pink',       desc_de: 'Leidenschaft & Liebe',       desc_en: 'Passion & love' },
  { id: 'white_cream', icon: '⚪', label_de: 'Weiß & Creme',     label_en: 'White & Cream',    desc_de: 'Reinheit & Eleganz',         desc_en: 'Purity & elegance' },
  { id: 'yellow',      icon: '🟡', label_de: 'Gelb & Orange',    label_en: 'Yellow & Orange',  desc_de: 'Freude & Energie',           desc_en: 'Joy & energy' },
  { id: 'purple_blue', icon: '🟣', label_de: 'Lila & Blau',      label_en: 'Purple & Blue',    desc_de: 'Romantik & Geheimnis',       desc_en: 'Romance & mystery' },
  { id: 'colorful',    icon: '🌈', label_de: 'Bunt gemischt',    label_en: 'Colourful mix',    desc_de: 'Fröhlich & lebendig',        desc_en: 'Cheerful & vibrant' },
  { id: 'pastel',      icon: '🎨', label_de: 'Pastell',          label_en: 'Pastel',           desc_de: 'Sanft & zart',               desc_en: 'Soft & delicate' }
];

const seedSizes = [
  { id: 'small',  icon: '🌿', label_de: 'Klein (~5 Stiele)',   label_en: 'Small (~5 stems)',   desc_de: 'Zart & persönlich',          desc_en: 'Delicate & personal',    price: 0 },
  { id: 'medium', icon: '💐', label_de: 'Medium (~10 Stiele)', label_en: 'Medium (~10 stems)', desc_de: 'Klassische Größe',           desc_en: 'Classic size',           price: 8 },
  { id: 'large',  icon: '🌺', label_de: 'Groß (~20 Stiele)',   label_en: 'Large (~20 stems)',  desc_de: 'Üppig & beeindruckend',      desc_en: 'Lush & impressive',      price: 18 },
  { id: 'xxl',    icon: '👑', label_de: 'XXL (~30 Stiele)',    label_en: 'XXL (~30 stems)',    desc_de: 'Maximaler Wow-Effekt',       desc_en: 'Maximum wow factor',     price: 32 }
];

const seedTreatments = [
  { id: 'romantic',  label_de: 'Romantisch',              label_en: 'Romantic',           desc_de: 'Rosen, Pfingstrosen & zartes Beiwerk',     desc_en: 'Roses, peonies & delicate fillers', price: 0 },
  { id: 'wild',      label_de: 'Wildblumen',              label_en: 'Wildflowers',         desc_de: 'Natürlich & locker, wie frisch gepflückt', desc_en: 'Natural & loose, like freshly picked', price: 0 },
  { id: 'modern',    label_de: 'Modern & Minimalistisch', label_en: 'Modern & Minimalist', desc_de: 'Klare Linien, edle Einzelblüten',          desc_en: 'Clean lines, noble single blooms', price: 0 },
  { id: 'tropical',  label_de: 'Tropisch',                label_en: 'Tropical',            desc_de: 'Exotische Blüten & kräftige Farben',       desc_en: 'Exotic blooms & vibrant colours', price: 8 },
  { id: 'seasonal',  label_de: 'Saisonal',                label_en: 'Seasonal',            desc_de: 'Das Beste aus der aktuellen Saison',       desc_en: 'The best of the current season', price: 0 },
  { id: 'sympathy',  label_de: 'Trauer & Mitgefühl',      label_en: 'Sympathy',            desc_de: 'Würdevolle, stille Arrangements',          desc_en: 'Dignified, quiet arrangements', price: 0 }
];

const seedRooms = [
  { id: 'standard', label_de: 'Einwickelpapier',    label_en: 'Wrapping Paper',  desc_de: 'Recyceltes Kraftpapier, stilvoll & nachhaltig', desc_en: 'Recycled kraft paper, stylish & sustainable', price_per_night: 0 },
  { id: 'premium',  label_de: 'Premium-Box',        label_en: 'Premium Box',     desc_de: 'Schöne Geschenkbox mit Seidenpapier',           desc_en: 'Beautiful gift box with tissue paper',        price_per_night: 6 },
  { id: 'luxus',    label_de: 'Luxus-Hutschachtel', label_en: 'Luxury Hat Box',  desc_de: 'Edle runde Hutschachtel, ideal als Geschenk',   desc_en: 'Elegant round hat box, perfect as a gift',    price_per_night: 14 }
];

const seedExtras = [
  { id: 'card',      label_de: 'Grußkarte',        label_en: 'Greeting Card',   desc_de: 'Handgeschriebene persönliche Nachricht',    desc_en: 'Handwritten personal message',              price: 3.50, price_per_night: 0 },
  { id: 'vase',      label_de: 'Glasvase',          label_en: 'Glass Vase',      desc_de: 'Einfache Klarglasvase, passend zum Strauß', desc_en: 'Simple clear glass vase, matching bouquet', price: 12,   price_per_night: 0 },
  { id: 'chocolate', label_de: 'Pralinenschachtel', label_en: 'Chocolates',      desc_de: 'Auswahl feiner belgischer Pralinen',        desc_en: 'Selection of fine Belgian chocolates',      price: 14.90,price_per_night: 0 },
  { id: 'care',      label_de: 'Blumenpflegeset',   label_en: 'Flower Care Kit', desc_de: 'Schnittblumennahrung & Pflegetipps',        desc_en: 'Cut flower food & care tips',               price: 4,    price_per_night: 0 },
  { id: 'ribbon',    label_de: 'Satinschleife',     label_en: 'Satin Ribbon',    desc_de: 'Edle Schleife in Wunschfarbe',              desc_en: 'Elegant ribbon in chosen colour',           price: 2.50, price_per_night: 0 },
  { id: 'balloon',   label_de: 'Herzballon',        label_en: 'Heart Balloon',   desc_de: 'Roter Herzluftballon als süße Überraschung',desc_en: 'Red heart balloon as a sweet surprise',     price: 5.90, price_per_night: 0 }
];

function getPageText(lang) {
  return pageText[lang === 'en' ? 'en' : 'de'];
}

module.exports = { getPageText, seedDurations, seedFlowers, seedColors, seedSizes, seedExtras, seedRooms, seedTreatments };