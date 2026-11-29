# FootprintX — OSINT Aggregation Platform

**Working product name:** FootprintX  
**Description:** Open-Source Intelligence Aggregation Platform  
**Status:** Frontend MVP complete (Checkpoint 1) — backend integration pending (Checkpoint 2)

## Overview

FootprintX is a professional cyber-intelligence dashboard for aggregating permitted, publicly accessible information from supported discovery sources into a unified investigation record. It accepts usernames, email addresses and phone numbers, then presents normalized results with clear separation between verified profiles and possible matches.

## Technology stack

Frontend (this release):
- React 19 with TypeScript
- Tailwind CSS
- Lucide React icons
- Vite

Backend (planned):
- Python + FastAPI
- Pydantic validation
- SQLite
- httpx HTTP client

## Installation

```bash
cd frontend
npm install
npm run dev        # start development server on http://localhost:5173
npm run build      # production build
npm run lint       # run oxlint
npm run preview    # preview production build
```

No backend is required for this checkpoint. All investigation output is synthetic demonstration data and no external requests are issued.

## Screens

1. **Dashboard** — overview statistics, synthetic discovery activity chart, quick investigation form, recent investigations, source connector coverage
2. **New Investigation** — identifier input (username/email/phone), input validation, authorisation declaration, depth selector (quick/standard/deep)
3. **Investigation Results** — summary statistics, discovered profiles table with filters (platform, match status, search), confidence bars, source attribution, match methodology
4. **Reports** — investigation history, per-report JSON export, printable A4-ready report
5. **Settings** — discovery connector toggles, retention preferences, default depth, synthetic-record tags, responsible-use policy

## Architecture

```
frontend/
  src/components/{layout,dashboard,investigation,results,reports,common}
  src/pages/
  src/context/       investigations, settings, toasts
  src/services/      mockInvestigation, export, storage
  src/types/         domain interfaces
  src/utils/         formatting, validation, ids, activity series
  src/data/          connectors, investigations, platforms, sources
```

## Responsible OSINT boundaries

FootprintX only supports legitimate investigations using publicly accessible information or authorized APIs. It intentionally does not support authentication bypass, private account access, credential harvesting, password-reset account enumeration, circumvention of platform restrictions, or unauthorized access to leaked or private datasets.

Every record in this frontend checkpoint is synthetic demonstration data.

## Git requirements

- Git is the authoritative source of truth
- Commit completed checkpoints with meaningful messages
- Push approved changes only to the configured remote repository
- Never deploy through FTP or manual production file copying
- Never edit production source files directly
- Never commit secrets or environment files
- Do not deploy without explicit authorization

## Checkpoint audit

See `docs/audit/2026-11-29-footprintx-checkpoint-1-frontend.md` for the implementation audit report.
