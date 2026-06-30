# MDB Platform

Volledig enterprise werkbonnen- en beheersysteem voor MDB Networks B.V.

## Functionaliteiten

- **Werkbonnen** — Dynamische formulieren per klantprofiel (15 klanten), handtekeningen, uren, hardware, materialen, foto's, PDF export
- **Pakbonnen** — Digitale paklijsten met afvinken
- **PLUS Intake** — Intakeformulieren per locatie/type
- **Werkplekinspectie** — Inspecties met risiconiveaus
- **Declaraties** — Kostenposten indiening en goedkeuring
- **Verlofaanvragen** — Aanvragen met goedkeuringsworkflow
- **Taken** — Kanban-board met prioriteiten
- **Interne notities** — Gedeelde aantekeningen met pinnen
- **Gebruikersbeheer** — RBAC met drie rollen
- **Klantenbeheer** — 15 klantprofielen
- **Instellingen** — Platformconfiguratie

## Technische stack

| Laag | Technologie |
|------|-------------|
| Frontend | Next.js 15, React 19, TypeScript |
| Styling | TailwindCSS |
| Forms | React Hook Form + Zod |
| Tabel | TanStack Table |
| State | React Query |
| Database | PostgreSQL via Prisma |
| Auth | Auth.js (Next-Auth v5) |
| PDF | Puppeteer + QR Code |
| Uploads | Lokale opslag (S3-migratie klaar) |

## Installatie

### Vereisten

- Node.js 20+
- PostgreSQL 15+
- Chromium (voor PDF generatie)

### 1. Repository klonen

```bash
git clone <repository-url>
cd mdb-platform
```

### 2. Dependencies installeren

```bash
npm install
```

### 3. Environment variabelen

```bash
cp .env.example .env
```

Bewerk `.env`:

```env
DATABASE_URL="postgresql://postgres:wachtwoord@localhost:5432/mdb_platform"
AUTH_SECRET="een-willekeurige-string-van-minimaal-32-tekens"
AUTH_URL="http://localhost:3000"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

### 4. Database aanmaken

```bash
# Database schema pushen
npm run db:push

# Standaarddata laden (klanten, rollen, gebruikers)
npm run db:seed
```

### 5. Upload directory aanmaken

```bash
mkdir -p uploads/photos uploads/attachments
```

### 6. Applicatie starten

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

## Standaard accounts

| Rol | E-mail | Wachtwoord |
|-----|--------|------------|
| Administrator | admin@mdb-networks.nl | Admin@MDB2024! |
| Office | office@mdb-networks.nl | Office@MDB2024! |
| Engineer | engineer@mdb-networks.nl | Engineer@MDB2024! |

## Productie deployment

### Build

```bash
npm run build
npm run start
```

### Omgeving

Zorg dat in productie is ingesteld:

```env
NODE_ENV=production
AUTH_SECRET=<sterk-willekeurig-wachtwoord>
DATABASE_URL=<productie-database-url>
PUPPETEER_EXECUTABLE_PATH=/usr/bin/chromium-browser
UPLOAD_DIR=/var/mdb-platform/uploads
```

### Chromium installeren (Ubuntu/Debian)

```bash
apt-get install -y chromium-browser
```

## Structuur

```
src/
├── app/                    # Next.js App Router
│   ├── (auth)/             # Login pagina
│   ├── (dashboard)/        # Beveiligde pagina's
│   │   ├── dashboard/
│   │   ├── workorders/
│   │   ├── packing-slips/
│   │   ├── intake/
│   │   ├── inspection/
│   │   ├── expenses/
│   │   ├── leave/
│   │   ├── notes/
│   │   ├── tasks/
│   │   ├── users/
│   │   ├── customers/
│   │   └── settings/
│   └── api/                # API routes
├── components/
│   ├── ui/                 # MDB UI component library
│   ├── forms/              # Dynamische formulieren
│   ├── workorders/         # Werkbon componenten
│   ├── layout/             # Sidebar, TopBar
│   └── providers/          # React Query provider
├── lib/
│   ├── auth/               # Auth.js config + permissions
│   ├── db/                 # Prisma client, sequences, audit
│   ├── pdf/                # Puppeteer PDF generatie
│   ├── utils/              # Hulpfuncties
│   └── validations/        # Zod schemas
├── hooks/                  # Custom React hooks
└── types/                  # TypeScript types
```

## Klantprofielen

| Code | Klant | Formuliertype |
|------|-------|---------------|
| MC | M-Cube | Winkelinstallaties |
| AX | Axians | Netwerk/ICT |
| FI | First Impression | Horeca/retail |
| VM | Viewie Media | Digital signage |
| DA | Display4All | Displays |
| ND | NDI ICT | ICT systemen |
| IC | IP Care | Zorg |
| HF | Hofcon | Algemeen |
| VP | Virupa | Sites |
| MM | Merit Media | Campagnes |
| SL | Screenlink | Players |
| MB | Marketing in Beeld | Marketing |
| CS | Comsysco | Service |
| HQ | HQ Healthcare | Zorg/medical |
| MDB | MDB Networks | Intern |

## Werkbonnummering

```
{KLANTCODE}-WB-{VOLGNUMMER}   → AX-WB-000015
{KLANTCODE}-PAK-{VOLGNUMMER}  → AX-PAK-000001
INT-{VOLGNUMMER}              → INT-000001 (Intake)
INS-{VOLGNUMMER}              → INS-000001 (Inspectie)
EXP-{VOLGNUMMER}              → EXP-000001 (Declaratie)
LVR-{VOLGNUMMER}              → LVR-000001 (Verlof)
```

## Rollen & rechten

| Recht | Admin | Office | Engineer |
|-------|-------|--------|----------|
| Alle werkbonnen zien | ✅ | ✅ | Eigen |
| Werkbonnen goedkeuren | ✅ | ✅ | ❌ |
| Gebruikers beheren | ✅ | ❌ | ❌ |
| Records verwijderen | ✅ | ❌ | ❌ |
| PDF exporteren | ✅ | ✅ | ❌ |
| Klanten beheren | ✅ | ✅ | ❌ |
| Instellingen | ✅ | ❌ | ❌ |

## Licentie

Proprietary — MDB Networks B.V. Alle rechten voorbehouden.
