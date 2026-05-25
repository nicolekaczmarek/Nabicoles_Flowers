const pageText = {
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
    categories: ['Alle', 'Sträuße', 'Einzelblumen', 'Pflanzen', 'Vasen & Zubehör']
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
    categories: ['All', 'Bouquets', 'Single Flowers', 'Plants', 'Vases & Accessories']
  }
};

// object_name = Pfad im MinIO-Bucket "nabicoles-shop"
// Bilder werden manuell über die MinIO-Konsole hochgeladen (http://localhost:9011)
const seedProducts = [
  { id: 1,  name_de: 'Rosentraum',          name_en: 'Rose Dream',          cat_de: 'Sträuße',         cat_en: 'Bouquets',            price: 34.90, desc_de: '12 rote Rosen mit Schleierkraut und Eucalyptus',                  desc_en: '12 red roses with gypsophila and eucalyptus',               color: '#c0304a', object_name: '12 rote Rosen mit Schleierkraut und Eucalyptus.jpg' },
  { id: 2,  name_de: 'Frühlingswiese',      name_en: 'Spring Meadow',       cat_de: 'Sträuße',         cat_en: 'Bouquets',            price: 28.90, desc_de: 'Bunter Wiesenstrauß mit Tulpen, Ranunkeln und Vergissmeinnicht', desc_en: 'Colourful meadow bouquet with tulips and ranunculus',        color: '#f4a261', object_name: 'Bunter Wiesenstrauß mit Tulpen, Ranunkeln und Vergissmeinnicht.jpg' },
  { id: 3,  name_de: 'Weiße Eleganz',       name_en: 'White Elegance',      cat_de: 'Sträuße',         cat_en: 'Bouquets',            price: 42.00, desc_de: 'Edler weißer Strauß mit Pfingstrosen und Lisianthus',           desc_en: 'Noble white bouquet with peonies and lisianthus',           color: '#e8e0d5', object_name: 'Edler weißer Strauß mit Pfingstrosen und Lisianthus.jpg' },
  { id: 4,  name_de: 'Sonnengruß',          name_en: 'Sunflower Greeting',  cat_de: 'Sträuße',         cat_en: 'Bouquets',            price: 24.90, desc_de: 'Fröhlicher Strauß aus Sonnenblumen und Gerbera',               desc_en: 'Cheerful bouquet of sunflowers and gerberas',              color: '#f4c430', object_name: 'Fröhlicher Strauß aus Sonnenblumen und Gerbera.jpg' },
  { id: 5,  name_de: 'Lavendel & Lila',     name_en: 'Lavender & Lilac',    cat_de: 'Sträuße',         cat_en: 'Bouquets',            price: 32.00, desc_de: 'Romantischer Strauß in Lila- und Lavendeltönen',              desc_en: 'Romantic bouquet in purple and lavender tones',            color: '#9b59b6', object_name: 'Romantischer Strauß in Lila- und Lavendeltönen.jpg' },
  { id: 6,  name_de: 'Rote Rose (Einzeln)', name_en: 'Red Rose (Single)',   cat_de: 'Einzelblumen',    cat_en: 'Single Flowers',      price:  4.50, desc_de: 'Premium-Rose aus nachhaltigem Anbau, Stiel ca. 60 cm',         desc_en: 'Premium rose, sustainably grown, stem approx. 60 cm',      color: '#c0304a', object_name: 'Premium-Rose aus nachhaltigem Anbau, Stiel ca. 60 cm.jpg' },
  { id: 7,  name_de: 'Tulpe (Einzeln)',     name_en: 'Tulip (Single)',      cat_de: 'Einzelblumen',    cat_en: 'Single Flowers',      price:  2.20, desc_de: 'Frische holländische Tulpe in versch. Farben',                desc_en: 'Fresh Dutch tulip in various colours',                      color: '#e84393', object_name: 'Frische holländische Tulpe in versch. Farben.jpg',
    variants: [
      { label_de: 'Rot',    label_en: 'Red',    color: '#c0304a' },
      { label_de: 'Orange', label_en: 'Orange', color: '#e8601c' },
      { label_de: 'Gelb',   label_en: 'Yellow', color: '#f4c430' },
      { label_de: 'Pink',   label_en: 'Pink',   color: '#e84393' },
      { label_de: 'Lila',   label_en: 'Purple', color: '#9b59b6' }
    ]
  },
  { id: 8,  name_de: 'Friedenslilie',       name_en: 'Peace Lily',          cat_de: 'Pflanzen',        cat_en: 'Plants',              price: 18.90, desc_de: 'Pflegeleichte Zimmerpflanze, luftreinigend, im Übertopf',     desc_en: 'Easy-care houseplant, air-purifying, in decorative pot',   color: '#2ecc71', object_name: 'Pflegeleichte Zimmerpflanze, luftreinigend, im Übertopf.jpg' },
  { id: 9,  name_de: 'Klarglasvase',        name_en: 'Clear Glass Vase',    cat_de: 'Vasen & Zubehör', cat_en: 'Vases & Accessories', price: 14.90, desc_de: 'Zylindrische Klarglasvase, Höhe 25 cm',                       desc_en: 'Cylindrical clear glass vase, height 25 cm',               color: '#a8c5d8', object_name: 'Zylindrische Klarglasvase, Höhe 25 cm.jpg' }
];

function getPageText(lang) { return pageText[lang === 'en' ? 'en' : 'de']; }
module.exports = { getPageText, seedProducts };
