# Mat – matlogg med barkod, foto och näringsvärden

## Stack

| Lager | Teknik |
|-------|--------|
| Databas | PostgreSQL 16 (Docker) |
| ORM | Prisma |
| API | Node.js + Fastify + TypeScript |
| Produkter | Open Food Facts |
| Admin DB | pgAdmin |

## Snabbstart

### 1. Miljövariabler

```powershell
copy .env.example .env
```

### 2. Starta databas

```powershell
docker compose up -d
```

PostgreSQL: `localhost:5433`  
pgAdmin: http://localhost:5050 (`admin@mat.local` / `admin`)

### 3. Backend

```powershell
cd backend
npm install
npm run db:migrate
npm run db:seed
npm run dev
```

API: http://localhost:3000  
Health: http://localhost:3000/health

## API (MVP)

| Metod | Endpoint | Beskrivning |
|-------|----------|-------------|
| GET | `/health` | Hälsokontroll |
| POST | `/api/users` | Skapa användare |
| GET | `/api/products/barcode/:barcode` | Slå upp produkt |
| POST | `/api/products/scan` | Skanna barkod |
| POST | `/api/products` | Manuell produkt |
| GET | `/api/products?q=...` | Sök produkter |
| POST | `/api/meals` | Logga måltid |
| GET | `/api/meals?userId=&date=` | Dagens måltider |
| GET | `/api/nutrition/daily?userId=` | Dagssummering |
| POST | `/api/photos/meal/:mealId` | Ladda upp matfoto |

## Demo-användare (efter seed)

- E-post: `demo@mat.local`
- Kör `npm run db:seed` – skriver ut `userId` i terminalen

## Exempel: logga via barkod

```powershell
# 1. Skanna / slå upp
curl http://localhost:3000/api/products/barcode/7310865000000

# 2. Logga måltid (byt userId och productId)
curl -X POST http://localhost:3000/api/meals -H "Content-Type: application/json" -d "{\"userId\":\"<userId>\",\"mealType\":\"LUNCH\",\"items\":[{\"productId\":\"<productId>\",\"quantityG\":150}]}"
```

## Projektstruktur

```
Mat/
├── docker-compose.yml
├── backend/
├── web/
├── mobile/          # Android-app (Expo)
└── .cursor/rules/
```

## Android-app (`mobile/`)

Native app med **riktig kamera** och barkodsskanning. Projektet använder **Expo SDK 54** (matchar Expo Go i Play Store).

### Förutsättningar

1. Backend körs: `cd backend` → `npm run dev`
2. Telefon och dator på **samma WiFi**
3. Installera [Expo Go](https://play.google.com/store/apps/details?id=host.exp.exponent) på Android

### Starta

```powershell
cd mobile
copy .env.example .env
# Redigera .env om din IP inte är 192.168.1.230
npm start
```

Skanna QR-koden med Expo Go (Android).

### Bygg APK (valfritt)

```powershell
cd mobile
npx expo prebuild
npx expo run:android
```

Kräver Android Studio och USB-debugging eller emulator.

### Felsökning

| Problem | Lösning |
|---------|---------|
| Kan inte ansluta till API | Kontrollera `EXPO_PUBLIC_API_URL` i `mobile/.env` |
| Kamera nekad | Inställningar → Appar → Expo Go → Behörigheter → Kamera |
| Brandvägg | Tillåt port 3000 för backend på datorn |


## Webbapp

Mobilanpassad webbapp (fungerar i telefonens webbläsare, kan installeras som PWA).

```powershell
# Terminal 1 – backend (om den inte redan körs)
cd backend
npm run dev

# Terminal 2 – webb
cd web
npm install
npm run dev
```

Webb: http://localhost:5173

### Öppna på mobilen (samma WiFi)

1. Starta backend + web (se ovan)
2. Öppna brandväggen – **högerklicka** `scripts\open-mobile-access-admin.bat` → **Kör som administratör**  
   (Vanlig PowerShell räcker inte – du såg "kör som administratör"-felet.)

3. På mobilen, öppna i Safari/Chrome:

```
http://192.168.1.230:5173
```

4. **Kamera på mobil:** kör `npm run dev:https` i `web/` och öppna `https://192.168.1.230:5173`  
   Eller skriv in barkoden manuellt under **Skanna** (fungerar utan kamera).
5. iPhone: **Dela → Lägg till på hemskärmen** (PWA)

> API-anrop går via webbserverns proxy – du behöver bara öppna port **5173** i brandväggen för dev.

### Funktioner

- **Hem** – dagens kalorier och måltider
- **Skanna** – barkod via kameran (mobil) eller manuell inmatning
- **Lägg till** – sök produkt eller egen mat
- **Foto** – ta/välj bild och koppla till måltid

## Produktion (molnet)

Appen kan köras **utan din dator** med Supabase + Railway + Vercel.

Se **[DEPLOY.md](DEPLOY.md)** för steg-för-steg-guide.

## Produktion (Docker lokalt)

Kör hela stacken byggd för produktion på port **8080**:

```powershell
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build
```

App: http://localhost:8080 (eller `http://<din-ip>:8080` på mobilen)

Stoppa:

```powershell
docker compose -f docker-compose.yml -f docker-compose.prod.yml down
```
