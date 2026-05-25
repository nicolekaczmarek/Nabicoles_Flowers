const mysql = require('mysql2/promise');
const { seedDurations, seedExtras, seedRooms, seedTreatments } = require('../data/options');

const pool = mysql.createPool({
  host: process.env.MYSQL_HOST || 'localhost',
  port: Number(process.env.MYSQL_PORT || 3306),
  user: process.env.MYSQL_USER || 'blumen',
  password: process.env.MYSQL_PASSWORD || 'blumen',
  database: process.env.MYSQL_DATABASE || 'blumenstudio',
  waitForConnections: true,
  connectionLimit: Number(process.env.MYSQL_CONNECTION_LIMIT || 10),
  charset: 'utf8mb4'
});

let ready = false;
let lastError = null;
let initializing = null;

async function createSchema() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS booking_durations (
      id VARCHAR(40) PRIMARY KEY,
      label_de VARCHAR(160) NOT NULL,
      label_en VARCHAR(160) NOT NULL,
      nights INT NOT NULL,
      price DECIMAL(10,2) NOT NULL,
      active BOOLEAN NOT NULL DEFAULT TRUE,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS booking_treatments (
      id VARCHAR(40) PRIMARY KEY,
      label_de VARCHAR(160) NOT NULL,
      label_en VARCHAR(160) NOT NULL,
      desc_de TEXT NOT NULL,
      desc_en TEXT NOT NULL,
      price DECIMAL(10,2) NOT NULL,
      active BOOLEAN NOT NULL DEFAULT TRUE,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS booking_rooms (
      id VARCHAR(40) PRIMARY KEY,
      label_de VARCHAR(160) NOT NULL,
      label_en VARCHAR(160) NOT NULL,
      desc_de TEXT NOT NULL,
      desc_en TEXT NOT NULL,
      price_per_night DECIMAL(10,2) NOT NULL,
      active BOOLEAN NOT NULL DEFAULT TRUE,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS booking_extras (
      id VARCHAR(40) PRIMARY KEY,
      label_de VARCHAR(160) NOT NULL,
      label_en VARCHAR(160) NOT NULL,
      desc_de TEXT NOT NULL,
      desc_en TEXT NOT NULL,
      price DECIMAL(10,2) NOT NULL DEFAULT 0,
      price_per_night DECIMAL(10,2) NOT NULL DEFAULT 0,
      active BOOLEAN NOT NULL DEFAULT TRUE,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS bookings (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      reference VARCHAR(40) NOT NULL UNIQUE,
      customer_name VARCHAR(160) NOT NULL,
      customer_email VARCHAR(180) NOT NULL,
      customer_phone VARCHAR(80) NOT NULL,
      customer_address VARCHAR(255) NOT NULL,
      customer_city VARCHAR(120) NOT NULL,
      delivery_date DATE NOT NULL,
      lang VARCHAR(5) NOT NULL DEFAULT 'de',
      status VARCHAR(32) NOT NULL DEFAULT 'received',
      duration_id VARCHAR(40) NOT NULL,
      duration_label VARCHAR(160) NOT NULL,
      nights INT NOT NULL,
      room_id VARCHAR(40) NOT NULL,
      room_label VARCHAR(160) NOT NULL,
      total_amount DECIMAL(10,2) NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (duration_id) REFERENCES booking_durations(id),
      FOREIGN KEY (room_id) REFERENCES booking_rooms(id)
    )
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS booking_line_items (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      booking_id BIGINT NOT NULL,
      item_type VARCHAR(32) NOT NULL,
      item_id VARCHAR(40) NOT NULL,
      item_label VARCHAR(160) NOT NULL,
      quantity INT NOT NULL DEFAULT 1,
      unit_price DECIMAL(10,2) NOT NULL,
      line_total DECIMAL(10,2) NOT NULL,
      FOREIGN KEY (booking_id) REFERENCES bookings(id) ON DELETE CASCADE
    )
  `);
}

async function seedOptions() {
  await pool.query(
    `INSERT INTO booking_durations (id, label_de, label_en, nights, price, active) VALUES ?
     ON DUPLICATE KEY UPDATE label_de=VALUES(label_de), label_en=VALUES(label_en), nights=VALUES(nights), price=VALUES(price), active=VALUES(active)`,
    [seedDurations.map((i) => [i.id, i.label_de, i.label_en, i.nights, i.price, true])]
  );
  await pool.query(
    `INSERT INTO booking_treatments (id, label_de, label_en, desc_de, desc_en, price, active) VALUES ?
     ON DUPLICATE KEY UPDATE label_de=VALUES(label_de), label_en=VALUES(label_en), desc_de=VALUES(desc_de), desc_en=VALUES(desc_en), price=VALUES(price), active=VALUES(active)`,
    [seedTreatments.map((i) => [i.id, i.label_de, i.label_en, i.desc_de, i.desc_en, i.price, true])]
  );
  await pool.query(
    `INSERT INTO booking_rooms (id, label_de, label_en, desc_de, desc_en, price_per_night, active) VALUES ?
     ON DUPLICATE KEY UPDATE label_de=VALUES(label_de), label_en=VALUES(label_en), desc_de=VALUES(desc_de), desc_en=VALUES(desc_en), price_per_night=VALUES(price_per_night), active=VALUES(active)`,
    [seedRooms.map((i) => [i.id, i.label_de, i.label_en, i.desc_de, i.desc_en, i.price_per_night, true])]
  );
  await pool.query(
    `INSERT INTO booking_extras (id, label_de, label_en, desc_de, desc_en, price, price_per_night, active) VALUES ?
     ON DUPLICATE KEY UPDATE label_de=VALUES(label_de), label_en=VALUES(label_en), desc_de=VALUES(desc_de), desc_en=VALUES(desc_en), price=VALUES(price), price_per_night=VALUES(price_per_night), active=VALUES(active)`,
    [seedExtras.map((i) => [i.id, i.label_de, i.label_en, i.desc_de, i.desc_en, i.price, i.price_per_night, true])]
  );
}

async function ensureDatabase() {
  if (ready) return true;
  if (initializing) return initializing;
  initializing = (async () => {
    try {
      await createSchema();
      await seedOptions();
      ready = true; lastError = null; return true;
    } catch (err) {
      ready = false; lastError = err; return false;
    } finally { initializing = null; }
  })();
  return initializing;
}

function addDays(date, days) {
  const d = new Date(date); d.setUTCDate(d.getUTCDate() + days); return d;
}
function dateKey(d) { return d.toISOString().slice(0, 10); }

function deliveryWindow() {
  const today = new Date();
  const start = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
  const days = Number(process.env.DELIVERY_AVAILABILITY_DAYS || 60);
  const end = addDays(start, Math.max(14, days) - 1);
  return { startDate: dateKey(start), endDate: dateKey(end), start, end };
}

async function getAvailability() {
  await ensureDatabase();
  const win = deliveryWindow();
  const capacity = Number(process.env.DELIVERY_DAILY_CAPACITY || 20);
  const [rows] = await pool.query(
    `SELECT delivery_date, COUNT(*) AS cnt FROM bookings WHERE status <> 'cancelled' AND delivery_date BETWEEN ? AND ? GROUP BY delivery_date`,
    [win.startDate, win.endDate]
  );
  const countByDate = new Map(rows.map((r) => [dateKey(new Date(r.delivery_date)), Number(r.cnt)]));
  const availableDates = [], unavailableDates = [];
  for (let cur = new Date(win.start); cur <= win.end; cur = addDays(cur, 1)) {
    const key = dateKey(cur);
    if ((countByDate.get(key) || 0) >= capacity) unavailableDates.push(key);
    else availableDates.push(key);
  }
  return { minDeliveryDate: win.startDate, maxDeliveryDate: win.endDate, availableDates, unavailableDates, capacityPerDay: capacity };
}

async function getOptions() {
  await ensureDatabase();
  const [durations] = await pool.query(`SELECT id, label_de, label_en, nights, price FROM booking_durations WHERE active=TRUE ORDER BY FIELD(id,'express','standard','planned','scheduled'), id`);
  const [treatments] = await pool.query(`SELECT id, label_de, label_en, desc_de, desc_en, price FROM booking_treatments WHERE active=TRUE ORDER BY FIELD(id,'romantic','wild','modern','tropical','seasonal','sympathy'), id`);
  const [rooms] = await pool.query(`SELECT id, label_de, label_en, desc_de, desc_en, price_per_night FROM booking_rooms WHERE active=TRUE ORDER BY FIELD(id,'standard','premium','luxus'), id`);
  const [extras] = await pool.query(`SELECT id, label_de, label_en, desc_de, desc_en, price, price_per_night FROM booking_extras WHERE active=TRUE ORDER BY FIELD(id,'card','vase','chocolate','care','ribbon','balloon'), id`);
  return {
    durations: durations.map(n),
    treatments: treatments.map(n),
    rooms: rooms.map(n),
    extras: extras.map(n)
  };
}

function n(row) {
  return { ...row, price: row.price !== undefined ? Number(row.price) : undefined, price_per_night: row.price_per_night !== undefined ? Number(row.price_per_night) : undefined };
}

function byId(rows) { return new Map(rows.map((r) => [r.id, r])); }

async function createBooking({ customer, selection, lang }) {
  await ensureDatabase();
  const avail = await getAvailability();
  if (selection.arrive < avail.minDeliveryDate || selection.arrive > avail.maxDeliveryDate || avail.unavailableDates.includes(selection.arrive)) {
    throw Object.assign(new Error('Das gewählte Lieferdatum ist nicht verfügbar.'), { statusCode: 400 });
  }
  const options = await getOptions();
  const duration = byId(options.durations).get(selection.durationId);
  const room = byId(options.rooms).get(selection.roomId);
  if (!duration) throw Object.assign(new Error(`Unbekannte Lieferoption: ${selection.durationId}`), { statusCode: 400 });
  if (!room) throw Object.assign(new Error(`Unbekannte Verpackung: ${selection.roomId}`), { statusCode: 400 });

  const lines = [];
  const durationLabel = lang === 'en' ? duration.label_en : duration.label_de;
  const roomLabel = lang === 'en' ? room.label_en : room.label_de;

  if (duration.price > 0) lines.push({ type: 'duration', itemId: duration.id, label: durationLabel, quantity: 1, unitPrice: duration.price, lineTotal: duration.price });
  if (room.price_per_night > 0) lines.push({ type: 'room', itemId: room.id, label: roomLabel, quantity: 1, unitPrice: room.price_per_night, lineTotal: room.price_per_night });

  const treatmentsById = byId(options.treatments);
  for (const id of selection.treatmentIds) {
    const t = treatmentsById.get(id);
    if (!t) throw Object.assign(new Error(`Unbekannter Stil: ${id}`), { statusCode: 400 });
    if (t.price > 0) lines.push({ type: 'treatment', itemId: t.id, label: lang === 'en' ? t.label_en : t.label_de, quantity: 1, unitPrice: t.price, lineTotal: t.price });
  }
  const extrasById = byId(options.extras);
  for (const id of selection.extraIds) {
    const e = extrasById.get(id);
    if (!e) throw Object.assign(new Error(`Unbekanntes Extra: ${id}`), { statusCode: 400 });
    const unitPrice = e.price;
    lines.push({ type: 'extra', itemId: e.id, label: lang === 'en' ? e.label_en : e.label_de, quantity: 1, unitPrice, lineTotal: unitPrice });
  }

  // Base bouquet price not captured in config lines — read from first treatment's implicit base
  // (shop handles product prices; here we just store the config surcharges + delivery fee)
  const total = Number(lines.reduce((s, l) => s + l.lineTotal, 0).toFixed(2));
  const reference = `BS-${Date.now().toString(36).toUpperCase()}`;
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [res] = await conn.query(
      `INSERT INTO bookings (reference, customer_name, customer_email, customer_phone, customer_address, customer_city, delivery_date, lang, duration_id, duration_label, nights, room_id, room_label, total_amount) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      [reference, customer.name, customer.email, customer.phone, customer.address, customer.city, selection.arrive, lang, duration.id, durationLabel, duration.nights, room.id, roomLabel, total]
    );
    if (lines.length > 0) {
      await conn.query(
        `INSERT INTO booking_line_items (booking_id, item_type, item_id, item_label, quantity, unit_price, line_total) VALUES ?`,
        [lines.map((l) => [res.insertId, l.type, l.itemId, l.label, l.quantity, l.unitPrice, l.lineTotal])]
      );
    }
    await conn.commit();
    return { reference, status: 'received', total, deliveryDate: selection.arrive, items: lines };
  } catch (err) {
    await conn.rollback(); throw err;
  } finally { conn.release(); }
}

async function pingDatabase() {
  try { await pool.query('SELECT 1'); return true; } catch (err) { lastError = err; return false; }
}
function getDatabaseStatus() { return { ready, error: lastError ? lastError.message : null }; }

module.exports = { createBooking, ensureDatabase, getAvailability, getDatabaseStatus, getOptions, pingDatabase };
