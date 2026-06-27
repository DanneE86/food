# Deploy – Mat i molnet (Supabase + Railway + Vercel)

Så här får du appen att fungera **utan att din dator är igång**.

## Översikt

```
[Mobil/Webb]  →  [Railway: API]  →  [Supabase: PostgreSQL]
     Vercel              ↑
   (webb UI)        (backend)
```

| Del | Tjänst | Kostnad |
|-----|--------|---------|
| Databas | [Supabase](https://supabase.com) | Gratis nivå |
| Backend API | [Railway](https://railway.app) | Gratis kredit/månad |
| Webb | [Vercel](https://vercel.com) | Gratis |
| Android | Expo Go (dev) eller EAS Build (senare) | Varierar |

---

## Steg 1: Supabase (databas)

1. Skapa konto på [supabase.com](https://supabase.com)
2. **New project** → välj region (t.ex. Frankfurt)
3. Gå till **Project Settings → Database**
4. Kopiera **Connection string → URI** (Direct connection, port **5432**)
5. Byt `[YOUR-PASSWORD]` till ditt databaslösenord
6. Lägg till `?sslmode=require` i slutet om det saknas

Exempel:
```
postgresql://postgres.xxxx:password@aws-0-eu-central-1.pooler.supabase.com:5432/postgres?sslmode=require
```

### Kör migrationer mot Supabase (en gång)

På din dator:

```powershell
cd backend
$env:DATABASE_URL="postgresql://..."   # din Supabase-URL
npx prisma migrate deploy
npm run db:seed
```

---

## Steg 2: Railway (backend API)

1. Skapa konto på [railway.app](https://railway.app)
2. **New Project → Deploy from GitHub repo**
3. Välj repot [DanneE86/food](https://github.com/DanneE86/food)
4. **Settings → Root Directory** → sätt till `backend`
5. Railway hittar `Dockerfile` och `railway.toml` automatiskt

### Miljövariabler (Railway → Variables)

| Variabel | Värde |
|----------|-------|
| `DATABASE_URL` | Supabase connection string |
| `JWT_SECRET` | Lång slumpsträng (minst 32 tecken) |
| `NODE_ENV` | `production` |
| `HOST` | `0.0.0.0` |
| `UPLOAD_DIR` | `/app/uploads` |
| `OPEN_FOOD_FACTS_BASE_URL` | `https://world.openfoodfacts.org` |

`PORT` sätts automatiskt av Railway.

6. **Deploy** – vänta tills status är grön
7. **Settings → Networking → Generate Domain**  
   Du får t.ex. `https://food-production-xxxx.up.railway.app`
8. Testa: `https://DIN-URL/health` → ska visa `{"status":"ok",...}`

---

## Steg 3: Vercel (webb)

1. Skapa konto på [vercel.com](https://vercel.com)
2. **Add New → Project** → importera `DanneE86/food`
3. **Root Directory** → `web`
4. Lägg till miljövariabel:

| Variabel | Värde |
|----------|-------|
| `VITE_API_URL` | Din Railway-URL (t.ex. `https://food-production-xxxx.up.railway.app`) |

5. **Deploy**

Webben får en URL som `https://mat-xxx.vercel.app`.

### CORS (om webben inte når API)

I Railway, lägg till variabel:

```
CORS_ORIGINS=https://din-app.vercel.app
```

Deploya om backend.

---

## Steg 4: Android-app (mobil)

Uppdatera `mobile/.env`:

```
EXPO_PUBLIC_API_URL=https://DIN-RAILWAY-URL.up.railway.app
```

Starta om Expo:

```powershell
cd mobile
npm start
```

Appen pratar nu med molnet – **datorn behöver inte köra backend**.

För en fristående APK (utan Expo Go): använd [EAS Build](https://docs.expo.dev/build/introduction/) senare.

---

## Checklista efter deploy

- [ ] `https://RAILWAY-URL/health` fungerar
- [ ] `https://RAILWAY-URL/api/users` returnerar demo-användare (efter seed)
- [ ] Vercel-webben laddar dagens mat
- [ ] Mobil med `EXPO_PUBLIC_API_URL` når API utan lokal backend

---

## Vanliga problem

| Problem | Lösning |
|---------|---------|
| API timeout från mobil | Kontrollera `EXPO_PUBLIC_API_URL` (https, ingen port) |
| CORS-fel i webbläsaren | Sätt `CORS_ORIGINS` i Railway |
| Databasfel | Kör `prisma migrate deploy` mot Supabase |
| Foton försvinner | Railway har tillfälligt lagring – Supabase Storage kan läggas till senare |

---

## Lokal utveckling (oförändrat)

```powershell
docker compose up -d
cd backend && npm run dev
cd web && npm run dev
cd mobile && npm start
```
