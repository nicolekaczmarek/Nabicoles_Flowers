const pageText = {
  de: {
    title: 'Inspirationen',
    subtitle: 'Lass dich von unseren Arrangements und Anlässen inspirieren.',
    photosTitle: 'Bildergalerie',
    videosTitle: 'Tutorials & Einblicke',
    categories: ['Alle', 'Hochzeit', 'Geburtstag', 'Trauer', 'Alltag']
  },
  en: {
    title: 'Inspiration',
    subtitle: 'Get inspired by our arrangements and occasions.',
    photosTitle: 'Photo Gallery',
    videosTitle: 'Tutorials & Insights',
    categories: ['All', 'Wedding', 'Birthday', 'Sympathy', 'Everyday']
  }
};

// object_name = Pfad im MinIO-Bucket "nabicoles-inspirationen"
// Leer lassen wenn noch kein Bild hochgeladen; dann wird kein Bild angezeigt.
const galleryItems = [
  { id: 1, cat_de: 'Hochzeit',   cat_en: 'Wedding',   label_de: 'Brautstrauß Weiß & Blush',    label_en: 'Bridal Bouquet White & Blush',  color1: '#f9e4ec', color2: '#e8b4c8', object_name: 'Brautstrauß Weiß & Blush.jpg' },
  { id: 2, cat_de: 'Geburtstag', cat_en: 'Birthday',  label_de: 'Bunter Geburtstagsstrauß',     label_en: 'Colourful Birthday Bouquet',    color1: '#f4a261', color2: '#e76f51', object_name: 'Bunter Geburtstagsstrauß.jpg' },
  { id: 3, cat_de: 'Hochzeit',   cat_en: 'Wedding',   label_de: 'Tischdekoration Boho',         label_en: 'Boho Table Decoration',         color1: '#d4c4a0', color2: '#a89070', object_name: 'Tischdekoration Boho.jpg' },
  { id: 4, cat_de: 'Alltag',     cat_en: 'Everyday',  label_de: 'Frühlingsstrauß Sonnenblumen', label_en: 'Spring Sunflower Bouquet',      color1: '#f4c430', color2: '#d4a010', object_name: 'Frühlingsstrauß Sonnenblumen.jpg' },
  { id: 5, cat_de: 'Trauer',     cat_en: 'Sympathy',  label_de: 'Weißes Trauergesteck',         label_en: 'White Sympathy Arrangement',    color1: '#e8e8e8', color2: '#b0b0b0', object_name: 'Weißes Trauergesteck.jpg' },
  { id: 6, cat_de: 'Alltag',     cat_en: 'Everyday',  label_de: 'Wildblumenstrauß Regional',    label_en: 'Local Wildflower Bouquet',      color1: '#b8d4a0', color2: '#78a460', object_name: 'Wildblumenstrauß Regional.jpg' },
  { id: 7, cat_de: 'Geburtstag', cat_en: 'Birthday',  label_de: 'Rosen Überraschungsbox',       label_en: 'Rose Surprise Box',             color1: '#c0304a', color2: '#8a1a2e', object_name: 'Rosen Überraschungsbox.jpg' },
  { id: 8, cat_de: 'Hochzeit',   cat_en: 'Wedding',   label_de: 'Brautjungfernstrauß Lila',     label_en: 'Bridesmaid Bouquet Lilac',      color1: '#9b59b6', color2: '#6c3483', object_name: 'Brautjungfernstrauß Lila.jpg' },
  { id: 9, cat_de: 'Alltag',     cat_en: 'Everyday',  label_de: 'Zimmerpflanzen Arrangement',   label_en: 'Houseplant Arrangement',        color1: '#2ecc71', color2: '#1a8a4a', object_name: 'Zimmerpflanzen Arrangement.jpg' }
];

const videos = [
  { id: 'bind1',  youtubeId: '7UgqWVqoVRA', title_de: 'Rundes Binden für Anfänger',             title_en: 'Round Binding for Beginners',          desc_de: 'Schritt für Schritt zum perfekten runden Strauß.',             desc_en: 'Step by step to the perfect round bouquet.' },
  { id: 'season', youtubeId: '8eYRcJC56ZU', title_de: 'Saisonale Blumen im Frühling',           title_en: 'Seasonal Flowers in Spring',           desc_de: 'Welche Blumen jetzt Saison haben und wie man sie kombiniert.', desc_en: 'Which flowers are in season and how to combine them.' },
  { id: 'care',   youtubeId: 'F4f4Il2nq48', title_de: 'So bleiben Schnittblumen länger frisch', title_en: 'How to Keep Cut Flowers Fresh Longer',  desc_de: 'Profi-Tipps für lange Haltbarkeit.',                          desc_en: 'Pro tips for longer vase life.' }
];

function getPageText(lang) { return pageText[lang === 'en' ? 'en' : 'de']; }
module.exports = { getPageText, galleryItems, videos };
