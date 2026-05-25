const Minio = require('minio');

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

async function ensureStorage() {
  if (ready) return true;
  if (initializing) return initializing;

  initializing = (async () => {
    try {
      const exists = await client.bucketExists(bucketName);
      if (!exists) await client.makeBucket(bucketName);
      ready = true;
      lastError = null;
      return true;
    } catch (err) {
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
