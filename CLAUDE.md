# leymaken-erp-manager

Sistema standalone para gestionar las suites ERP de Leymaken. **Repo hermano** de `leymaken-agent-manager`. Ambos son sistemas independientes que comparten diseño y pueden compartir clientes vía API.

> **IMPORTANTE:** Este repo NO toca `soymatt-platform` ni `leymaken-hub`. Es un sistema nuevo desde cero.

---

## Stack

```
frontend/   React 19 + Vite + TypeScript + Tailwind v4 + Zustand 5  → puerto 5174 dev
backend/    Laravel 12 + Sanctum                                      → puerto 8001 dev
```

**DB:** `leymaken_erp_manager` (MySQL, independiente de leymaken_hub)

---

## Estructura

```
leymaken-erp-manager/
├── frontend/
│   └── src/
│       ├── pages/
│       │   ├── Login.tsx
│       │   ├── Dashboard.tsx       ← KPIs: total clientes, por suite, trials
│       │   ├── Suites.tsx          ← 7 tiles + tabla filtrable por suite
│       │   ├── Clientes.tsx        ← lista completa con búsqueda
│       │   └── ClienteDetail.tsx   ← tabs: General | Base de datos | Módulos | Actividad
│       ├── components/Layout.tsx   ← top bar: Dashboard · Suites · Clientes
│       ├── stores/authStore.ts
│       ├── api/client.ts
│       └── types/index.ts
└── backend/
    ├── routes/api.php
    ├── app/Http/Controllers/Api/
    │   ├── AuthController.php
    │   ├── DashboardController.php
    │   ├── ClienteController.php
    │   ├── SuiteController.php
    │   └── ApiKeyController.php
    ├── app/Models/
    │   ├── Cliente.php
    │   ├── Suite.php
    │   └── ApiKey.php
    └── database/migrations/
        ├── ..._create_suites_table.php      ← seed con las 7 suites
        ├── ..._create_clientes_table.php
        └── ..._create_api_keys_table.php
```

---

## Setup inicial del backend

El backend necesita un scaffold de Laravel 12 base. Ejecutar UNA VEZ:

```bash
cd leymaken-erp-manager/

# 1. Crear el proyecto Laravel en /backend
composer create-project laravel/laravel backend

# 2. Copiar los archivos custom de este repo a /backend
# (routes/api.php, app/Http/Controllers/Api/*, app/Models/*, database/migrations/*)

# 3. Instalar Sanctum
cd backend
composer require laravel/sanctum
php artisan vendor:publish --provider="Laravel\Sanctum\SanctumServiceProvider"

# 4. Configurar .env
cp .env.example .env
php artisan key:generate
# Editar DB_DATABASE, DB_USERNAME, DB_PASSWORD

# 5. Migrar (crea tablas + seed de las 7 suites)
php artisan migrate

# 6. Crear usuario admin
php artisan tinker
# >>> \App\Models\User::create(['name'=>'Matt','email'=>'matt@leymaken.com','password'=>bcrypt('password'),'role'=>'admin'])

# 7. En config/cors.php — agregar el frontend:
# 'allowed_origins' => ['http://localhost:5174', 'https://erp-manager.leymaken.com']

# 8. En bootstrap/app.php — asegurarse de que api.php usa Sanctum:
# ->withMiddleware(fn($m) => $m->statefulApi())
```

---

## Desarrollo

```bash
# Frontend
cd frontend
pnpm install
pnpm dev        # → http://localhost:5174

# Backend
cd backend
php artisan serve --port=8001
```

---

## API Keys — Arquitectura

Cada cliente puede tener su API habilitada desde el tab **Base de datos** en su perfil:

```
POST /api/clientes/:id/api-keys
→ Genera: lk_live_<32 chars random>
→ Guarda: SHA-256 hash (nunca el plain text)
→ Devuelve: plain key UNA SOLA VEZ al frontend
```

El WA Agent Manager consumirá estas keys para:
- `GET /api/v1/:slug/catalog` — catálogo de productos
- `GET /api/v1/:slug/clients` — clientes del ERP
- `POST /api/v1/:slug/orders` — crear pedido desde WhatsApp

Los endpoints de consumo público (con API key en header `X-ERP-Key`) se implementarán en la siguiente fase.

---

## Tablas DB

| Tabla | Propósito |
|-------|-----------|
| `users` | Admins del manager (Matt) |
| `suites` | Catálogo de las 7 suites (seed en migration) |
| `clientes` | Empresas usando ERP — una DB aislada cada una |
| `api_keys` | Keys generadas por cliente, SHA-256 hasheadas |

---

## Design system

Apple minimalist — mismo que `leymaken-agent-manager` (hermanos visuales).

| Token | Valor |
|-------|-------|
| `--app-bg` | `#0d0d10` |
| `--surface` | `#141418` |
| `--border` | `rgba(255,255,255,0.065)` |
| `--text-1` | `#f5f5f7` |
| `--text-2` | `#636366` |
| `--accent` | `#059669` |

---

## Deploy en VPS (Coolify)

**Dominio:** `erp-manager.leymaken.com`
**Puertos:** frontend 8104 (expuesto) · backend nginx+fpm en red interna
**DB:** `leymaken_erp_manager` en `leymaken_mysql` (red Docker `leymaken_leymaken`)

### 1 · Cloudflare DNS

En cloudflare.com → DNS del dominio `leymaken.com`:
```
Tipo: A
Nombre: erp-manager
IPv4: 217.77.7.129
Proxy: ON (nube naranja)
```

### 2 · Crear DB en MySQL del VPS

```bash
# Encontrar el container MySQL
docker exec leymaken_mysql mysql -u root -p -e "
  CREATE DATABASE IF NOT EXISTS leymaken_erp_manager CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
  CREATE USER IF NOT EXISTS 'erp_manager'@'%' IDENTIFIED BY 'TU_PASSWORD_AQUI';
  GRANT ALL PRIVILEGES ON leymaken_erp_manager.* TO 'erp_manager'@'%';
  FLUSH PRIVILEGES;
"
```

### 3 · Generar APP_KEY

```bash
# En cualquier máquina con PHP:
php -r "echo 'base64:'.base64_encode(random_bytes(32)).PHP_EOL;"
# Guardar este valor como APP_KEY en Coolify
```

### 4 · Configurar en Coolify

1. **New Project** → "leymaken-erp-manager"
2. **New Resource** → "Docker Compose" → GitHub repo `MattLpzZ/leymaken-erp-manager`
3. **Branch:** main · **Docker Compose:** `docker-compose.yml`
4. **Environment variables:**
   ```
   APP_KEY=base64:XXXX   ← el que generaste arriba
   DB_USERNAME=erp_manager
   DB_PASSWORD=TU_PASSWORD_AQUI
   DB_DATABASE=leymaken_erp_manager
   ```
5. **Domain:** `erp-manager.leymaken.com` → Port `8104`
6. **Deploy**

### 5 · Crear usuario admin (primera vez)

```bash
# En el container backend
docker exec -it erp_manager_backend php artisan tinker
>>> \App\Models\User::create(['name'=>'Matt','email'=>'matt@leymaken.com','password'=>bcrypt('TU_PASSWORD_AQUI')])
```

### Ops habituales

```bash
# Ver logs
docker logs erp_manager_backend -f
docker logs erp_manager_frontend -f

# Limpiar cache tras cambiar env vars en Coolify
docker exec erp_manager_backend php artisan optimize:clear

# Migraciones manuales
docker exec erp_manager_backend php artisan migrate --force
```

### Re-deploy tras cambios de código

Push a `main` → Coolify auto-deploya (igual que hub y soymatt-platform).
