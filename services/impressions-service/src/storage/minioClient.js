const Minio = require('minio');
const fs = require('fs');
const path = require('path');

const bucketName = process.env.MINIO_BUCKET || 'nabicoles-inspirationen';
const endpoint = new URL(process.env.MINIO_ENDPOINT || 'http://localhost:9000');

const client = new Minio.Client({
  endPoint: endpoint.hostname,
  port: Number(endpoint.port || (endpoint.protocol === 'https:' ? 443 : 80)),
  useSSL: endpoint.protocol === 'https:',
  accessKey: process.env.MINIO_ROOT_USER || process.env.MINIO_ACCESS_KEY || 'minioadmin',
  secretKey: process.env.MINIO_ROOT_PASSWORD || process.env.MINIO_SECRET_KEY || 'minioadmin'
});

let ready = false;
let lastError = null;
let initializing = null;

async function seedBucket(bucket, folder) {
  if (!fs.existsSync(folder)) return;
  const files = fs.readdirSync(folder);
  for (const file of files) {
    const filePath = path.join(folder, file);
    try {
      await client.statObject(bucket, file);
    } catch (_) {
      await client.fPutObject(bucket, file, filePath, { 'content-type': 'image/jpeg', 'cache-control': 'public, max-age=3600' });
      console.log(`Seeded: ${bucket}/${file}`);
    }
  }
}

async function ensureStorage() {
  if (ready) return true;
  if (initializing) return initializing;
  initializing = (async () => {
    try {
      console.log('impressions: ensureStorage start, checking bucket...');
      const exists = await client.bucketExists(bucketName);
      if (!exists) await client.makeBucket(bucketName);
      console.log('impressions: bucket ok, seeding...');
      await seedBucket(bucketName, '/init-data/inspirationen');
      console.log('impressions: seed done');
      ready = true;
      lastError = null;
      return true;
    } catch (err) {
      console.error('impressions: ensureStorage error:', err.message);
      ready = false;
      lastError = err;
      return false;
    } finally {
      initializing = null;
    }
  })();
  return initializing;
}

async function statObject(objectName) {
  await ensureStorage();
  return client.statObject(bucketName, objectName);
}

async function getObjectStream(objectName) {
  await ensureStorage();
  return client.getObject(bucketName, objectName);
}

function getStorageStatus() {
  return { bucket: bucketName, ready, error: lastError ? lastError.message : null };
}

module.exports = { ensureStorage, getObjectStream, getStorageStatus, statObject };