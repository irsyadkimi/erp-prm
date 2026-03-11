# ERP Majelis

Sistem ERP internal untuk manajemen pengajuan, anggaran, aset, dan vendor.

---

## 🚀 Deploy Production (Docker)

### Prasyarat
- Docker ≥ 24
- Docker Compose ≥ v2

### 1. Clone & masuk folder
```bash
git clone <repo-url> erp-majelis
cd erp-majelis
```

### 2. (Opsional) Konfigurasi domain & SSL

Edit `nginx/nginx.conf` dan ganti `server_name _;` dengan domain kamu:
```nginx
server_name erp.majelis.org;
```

Untuk HTTPS, letakkan sertifikat di `nginx/certs/`:
```
nginx/certs/fullchain.pem
nginx/certs/privkey.pem
```
Lalu tambahkan blok `listen 443 ssl` di `nginx/nginx.conf`.

### 3. Build & jalankan

```bash
docker compose up -d --build
```

Aplikasi langsung live di **http://localhost** (port 80).

### 4. Update / re-deploy

```bash
git pull
docker compose up -d --build
```

### 5. Cek logs

```bash
# semua service
docker compose logs -f

# app saja
docker compose logs -f app

# nginx saja
docker compose logs -f nginx
```

### 6. Stop

```bash
docker compose down
```

---

## 🛠️ Development Lokal

```bash
npm install
npm run dev
```

Buka http://localhost:5173

---

## 📁 Struktur Docker

| File | Fungsi |
|---|---|
| `Dockerfile` | Multi-stage build (Node 22 Alpine) |
| `docker-compose.yml` | Orkestrasi app + nginx |
| `nginx/nginx.conf` | Reverse proxy, gzip, cache headers |
| `.dockerignore` | Exclude file tidak perlu dari image |

---

## 🔑 Environment Variables

Inject via `docker-compose.yml` di bagian `environment:` atau gunakan Docker Secrets.

| Variable | Default | Keterangan |
|---|---|---|
| `NODE_ENV` | `production` | Mode runtime |
| `PORT` | `3000` | Port internal Node |

---

## 👤 Demo Login

| Role | Username | Password |
|---|---|---|
| Admin | `admin` | `admin123` |
| PRM | `prm` | `prm123` |
| Ketua Majelis | `ketua1` | `ketua123` |
| Sekretaris | `sekretaris` | `sek123` |
| PIC | `pic1` | `pic123` |
