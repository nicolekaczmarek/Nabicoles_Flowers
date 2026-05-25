const mysql = require('mysql2/promise');
const { seedProducts } = require('../data/catalog');

const pool = mysql.createPool({
  host: process.env.MYSQL_HOST || 'localhost',
  port: Number(process.env.MYSQL_PORT || 3306),
  user: process.env.MYSQL_USER || 'blumen',
  password: process.env.MYSQL_PASSWORD || 'blumen',
  database: process.env.MYSQL_DATABASE || 'blumenstudio',
  waitForConnections: true,
  connectionLimit: 10,
  charset: 'utf8mb4'
});

let ready = false, lastError = null, initializing = null;

async function createSchema() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS shop_products (
      id INT PRIMARY KEY,
      name_de VARCHAR(200) NOT NULL,
      name_en VARCHAR(200) NOT NULL,
      cat_de VARCHAR(80) NOT NULL,
      cat_en VARCHAR(80) NOT NULL,
      price DECIMAL(10,2) NOT NULL,
      desc_de TEXT NOT NULL,
      desc_en TEXT NOT NULL,
      color VARCHAR(20) NOT NULL DEFAULT '#cccccc',
      object_name VARCHAR(255) NOT NULL DEFAULT '',
      active BOOLEAN NOT NULL DEFAULT TRUE,
      updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS shop_orders (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      reference VARCHAR(40) NOT NULL UNIQUE,
      customer_name VARCHAR(160) NOT NULL,
      customer_email VARCHAR(180) NOT NULL,
      customer_address VARCHAR(255) NOT NULL,
      customer_city VARCHAR(120) NOT NULL,
      lang VARCHAR(5) NOT NULL DEFAULT 'de',
      status VARCHAR(32) NOT NULL DEFAULT 'received',
      total_amount DECIMAL(10,2) NOT NULL,
      created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);
  await pool.query(`
    CREATE TABLE IF NOT EXISTS shop_order_items (
      id BIGINT AUTO_INCREMENT PRIMARY KEY,
      order_id BIGINT NOT NULL,
      product_id INT NOT NULL,
      product_name VARCHAR(200) NOT NULL,
      quantity INT NOT NULL,
      unit_price DECIMAL(10,2) NOT NULL,
      line_total DECIMAL(10,2) NOT NULL,
      FOREIGN KEY (order_id) REFERENCES shop_orders(id) ON DELETE CASCADE
    )
  `);
}

async function seedCatalog() {
  await pool.query(
    `INSERT INTO shop_products (id, name_de, name_en, cat_de, cat_en, price, desc_de, desc_en, color, object_name, active) VALUES ?
     ON DUPLICATE KEY UPDATE name_de=VALUES(name_de), name_en=VALUES(name_en), cat_de=VALUES(cat_de), cat_en=VALUES(cat_en),
       price=VALUES(price), desc_de=VALUES(desc_de), desc_en=VALUES(desc_en), color=VALUES(color), object_name=VALUES(object_name), active=VALUES(active)`,
    [seedProducts.map((p) => [p.id, p.name_de, p.name_en, p.cat_de, p.cat_en, p.price, p.desc_de, p.desc_en, p.color, p.object_name, true])]
  );
}

async function ensureDatabase() {
  if (ready) return true;
  if (initializing) return initializing;
  initializing = (async () => {
    try { await createSchema(); await seedCatalog(); ready = true; lastError = null; return true; }
    catch (err) { ready = false; lastError = err; return false; }
    finally { initializing = null; }
  })();
  return initializing;
}

async function getProducts() {
  const [rows] = await pool.query(`SELECT id,name_de,name_en,cat_de,cat_en,price,desc_de,desc_en,color,object_name FROM shop_products WHERE active=TRUE ORDER BY id`);
  return rows.map((r) => ({ ...r, price: Number(r.price) }));
}

async function createOrder({ customer, items, lang }) {
  await ensureDatabase();
  const [productRows] = await pool.query(`SELECT id, name_de, name_en, price FROM shop_products WHERE id IN (?) AND active=TRUE`, [items.map((i) => i.id)]);
  const productMap = new Map(productRows.map((p) => [p.id, p]));
  const lines = items.map((item) => {
    const p = productMap.get(item.id);
    if (!p) throw Object.assign(new Error(`Produkt ${item.id} nicht gefunden.`), { statusCode: 400 });
    const unitPrice = Number(p.price);
    return { productId: p.id, name: lang === 'en' ? p.name_en : p.name_de, qty: item.qty, unitPrice, lineTotal: Number((unitPrice * item.qty).toFixed(2)) };
  });
  const total = Number(lines.reduce((s, l) => s + l.lineTotal, 0).toFixed(2));
  const reference = `SH-${Date.now().toString(36).toUpperCase()}`;
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    const [res] = await conn.query(
      `INSERT INTO shop_orders (reference, customer_name, customer_email, customer_address, customer_city, lang, total_amount) VALUES (?,?,?,?,?,?,?)`,
      [reference, customer.name, customer.email, customer.address, customer.city, lang, total]
    );
    await conn.query(
      `INSERT INTO shop_order_items (order_id, product_id, product_name, quantity, unit_price, line_total) VALUES ?`,
      [lines.map((l) => [res.insertId, l.productId, l.name, l.qty, l.unitPrice, l.lineTotal])]
    );
    await conn.commit();
    return { reference, status: 'received', total, items: lines };
  } catch (err) { await conn.rollback(); throw err; }
  finally { conn.release(); }
}

async function pingDatabase() { try { await pool.query('SELECT 1'); return true; } catch (err) { lastError = err; return false; } }
function getDatabaseStatus() { return { ready, error: lastError ? lastError.message : null }; }

module.exports = { createOrder, ensureDatabase, getDatabaseStatus, getProducts, pingDatabase };
