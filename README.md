Hier ist die aktualisierte `README.md`:

```markdown
# Nabicoles Flowers

Online-Blumenshop mit Microservice-Architektur — frisch, lokal, mit Liebe.

## Features

- 🌸 **Shop** mit Produktkatalog, Kategoriefilter und Warenkorb (persistent via localStorage)
- 💐 **Strauss-Konfigurator** — individuell nach Anlass, Stil und Extras
- 🖼️ **Inspirationen** — Bildergalerie mit Lightbox und Kategorie-Filter
- 🎬 **Tutorials** — eingebettete YouTube-Videos
- 🤖 **KI-Blumenberatung** — powered by Google Gemini
- 🌍 **Mehrsprachig** — Deutsch & Englisch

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
        ├── booking-service     (Express, Port 3000) → MySQL + Redis
        ├── shop-service        (Express, Port 3000) → MySQL + Redis + MinIO
        ├── impressions-service (Express, Port 3000) → MinIO
        └── assistant-service   (Express, Port 3000) → Redis + Gemini API
```

**Infrastruktur:** MySQL 8.4 · Redis 7 · MinIO (S3-kompatibel)

## Schnellstart

```bash
# 1. Repository klonen
git clone https://github.com/nicolekaczmarek/Nabicoles_Flowers.git
cd Nabicoles_Flowers

# 2. Umgebungsvariablen anlegen
cp .env.example .env
# Optional: GEMINI_API_KEY in .env eintragen für die KI-Beratung

# 3. Starten
docker compose up --build
```

➡️ **http://localhost:8090** öffnen

> Die Bilder werden beim ersten Start automatisch in MinIO hochgeladen — kein manueller Schritt nötig.

## Umgebungsvariablen (.env)

| Variable                   | Standard                  | Beschreibung                          |
|----------------------------|---------------------------|---------------------------------------|
| `FRONTEND_PORT`            | `8090`                    | Externer Port des Frontends           |
| `SESSION_SECRET`           | `nabicoles-secret-2026`   | Express-Session Secret                |
| `MYSQL_DATABASE`           | `nabicoles`               | Datenbankname                         |
| `MYSQL_USER`               | `blumen`                  | DB-Benutzer                           |
| `MYSQL_PASSWORD`           | `blumen`                  | DB-Passwort                           |
| `MYSQL_ROOT_PASSWORD`      | `blumen_root`             | DB-Root-Passwort                      |
| `MINIO_ROOT_USER`          | `minioadmin`              | MinIO-Benutzername                    |
| `MINIO_ROOT_PASSWORD`      | `minioadmin`              | MinIO-Passwort                        |
| `MINIO_SHOP_BUCKET`        | `nabicoles-shop`          | Bucket für Produktbilder              |
| `MINIO_IMPRESSIONS_BUCKET` | `nabicoles-inspirationen` | Bucket für Galerie                    |
| `GEMINI_API_KEY`           | *(leer)*                  | Google Gemini API Key (optional)      |
| `GEMINI_MODEL`             | `gemini-2.0-flash`        | Gemini-Modell                         |

## Projektstruktur

```
nabicoles-flowers/
├── frontend-web/          # Express + EJS Frontend
│   ├── public/            # CSS, JS
│   ├── src/               # Routes, Services
│   └── views/             # EJS Templates
├── services/
│   ├── assistant-service/ # KI-Beratung (Gemini)
│   ├── booking-service/   # Strauss-Konfigurator
│   ├── impressions-service/ # Galerie
│   └── shop-service/      # Produktkatalog
├── init-data/             # Bilder für automatischen MinIO-Upload
│   ├── home/
│   ├── shop/
│   └── inspirationen/
├── init-minio.sh          # Auto-Init Script für Bilder
├── Dockerfile.minio-init
└── docker-compose.yml
```
```

Dann committen und pushen:

```bash
git add README.md
git commit -m "README aktualisiert"
git push
```