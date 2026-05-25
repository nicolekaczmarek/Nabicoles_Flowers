# Nabicoles Flowers

Microservice-Architektur für den Online-Blumenshop Nabicoles Flowers.

## Ports

| Dienst            | Host-Port | Beschreibung              |
|-------------------|-----------|---------------------------|
| Frontend          | **8090**  | http://localhost:8090      |
| MinIO API         | **9010**  | http://localhost:9010      |
| MinIO Konsole     | **9011**  | http://localhost:9011      |

## Architektur

```
Browser
  └── frontend-web (Express + EJS, Port 8090)
        ├── booking-service  (Express, Port 3000) → MySQL + Redis
        ├── shop-service     (Express, Port 3000) → MySQL + Redis + MinIO
        ├── impressions-service (Express, Port 3000) → MinIO
        └── assistant-service   (Express, Port 3000) → Redis + Gemini API
```

**Infrastruktur:** MySQL 8.4 · Redis 7 · MinIO (S3-kompatibel)

## Schnellstart

```bash
# 1. Umgebungsvariablen anlegen
cp .env.example .env
# .env editieren: GEMINI_API_KEY setzen (optional)

# 2. Starten
docker compose up --build

# 3. MinIO-Konsole öffnen
# http://localhost:9011  (Login: minioadmin / minioadmin)
# Buckets anlegen: nabicoles-shop, nabicoles-inspirationen
# Bilder hochladen – Pfade müssen mit object_name in catalog.js / impressions.js übereinstimmen
```

## MinIO – Bilder hochladen

### Shop-Produkte (Bucket: `nabicoles-shop`)

Lade Produktbilder unter folgenden Pfaden hoch:

```
shop/products/01-rose-dream.jpg
shop/products/02-spring-meadow.jpg
shop/products/03-white-elegance.jpg
shop/products/04-sunflower-greeting.jpg
shop/products/05-lavender-lilac.jpg
shop/products/06-red-rose-single.jpg
shop/products/07-tulip-single.jpg
shop/products/08-peace-lily.jpg
shop/products/09-clear-glass-vase.jpg
```

### Inspirationen (Bucket: `nabicoles-inspirationen`)

```
gallery/01-bridal-white-blush.jpg
gallery/02-birthday-colourful.jpg
gallery/03-wedding-boho-table.jpg
gallery/04-spring-sunflower.jpg
gallery/05-sympathy-white.jpg
gallery/06-wildflower-regional.jpg
gallery/07-rose-surprise-box.jpg
gallery/08-bridesmaid-lilac.jpg
gallery/09-houseplant.jpg
```

> Dateinamen und Pfade können in `services/shop-service/src/data/catalog.js`  
> und `services/impressions-service/src/data/impressions.js` angepasst werden.

## Umgebungsvariablen (.env)

| Variable               | Standard            | Beschreibung                     |
|------------------------|---------------------|----------------------------------|
| `FRONTEND_PORT`        | `8090`              | Externer Port des Frontends      |
| `SESSION_SECRET`       | `nabicoles-secret-2026` | Express-Session Secret       |
| `MYSQL_DATABASE`       | `nabicoles`         | Datenbankname                    |
| `MYSQL_USER`           | `blumen`            | DB-Benutzer                      |
| `MYSQL_PASSWORD`       | `blumen`            | DB-Passwort                      |
| `MYSQL_ROOT_PASSWORD`  | `blumen_root`       | DB-Root-Passwort                 |
| `MINIO_ROOT_USER`      | `minioadmin`        | MinIO-Benutzername               |
| `MINIO_ROOT_PASSWORD`  | `minioadmin`        | MinIO-Passwort                   |
| `MINIO_SHOP_BUCKET`    | `nabicoles-shop`    | Bucket für Produktbilder         |
| `MINIO_IMPRESSIONS_BUCKET` | `nabicoles-inspirationen` | Bucket für Galerie     |
| `GEMINI_API_KEY`       | *(leer)*            | Google Gemini API Key (optional) |
| `GEMINI_MODEL`         | `gemini-2.0-flash`  | Gemini-Modell                    |
