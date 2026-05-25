#!/bin/sh
echo "Warte auf MinIO..."
until curl -s http://minio:9000/minio/health/live > /dev/null 2>&1; do
  sleep 2
done
echo "MinIO ist bereit."

mc alias set local http://minio:9000 ${MINIO_ROOT_USER:-minioadmin} ${MINIO_ROOT_PASSWORD:-minioadmin}

mc mb --ignore-existing local/nabicoles-shop
mc mb --ignore-existing local/nabicoles-inspirationen
mc mb --ignore-existing local/nabicole-home

echo "Lade Shop-Bilder hoch..."
mc cp /init-data/shop/* local/nabicoles-shop/

echo "Lade Inspirations-Bilder hoch..."
mc cp /init-data/inspirationen/* local/nabicoles-inspirationen/

echo "Lade Home-Bilder hoch..."
mc cp /init-data/home/* local/nabicole-home/

echo "Alle Bilder wurden hochgeladen!"