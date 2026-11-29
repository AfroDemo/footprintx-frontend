# FootprintX Checkpoint Report — FastAPI Backend (Checkpoint 2)

**Date:** 2026-11-29
**Project:** FootprintX — Open-Source Intelligence Aggregation Platform
**Status:** Complete — FastAPI backend implemented and committed

## Summary

The Checkpoint 2 FastAPI backend has been implemented in the `backend/` repository. It provides genuine discovery (no simulated results) using real, publicly accessible APIs, with a modular connector architecture where one connector failure never terminates an investigation.

## Repository

`backend/` — independent Git repository at `https://github.com/AfroDemo/footprintx-backend`
Commit: pushed to `main`

## Technology

- Python 3.12
- FastAPI 0.165
- Pydantic v2
- SQLAlchemy 2.0 (async) + SQLite
- httpx (async HTTP client)
- pytest / pytest-asyncio

## Installation

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -e ".[dev]"
cp .env.example .env
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

API docs: http://127.0.0.1:8000/docs

## API Contract

Endpoints compatible with the existing React frontend:

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/v1/investigations` | Create and run an investigation |
| GET | `/api/v1/investigations` | List investigations |
| GET | `/api/v1/investigations/{id}` | Get an investigation |
| GET | `/api/v1/investigations/{id}/results` | Get investigation results |
| GET | `/api/v1/investigations/{id}/export` | Export investigation as JSON |
| GET | `/api/v1/connectors` | List discovery connectors |
| GET | `/health` | Health check |

CORS is configured for `http://localhost:5173` and `http://127.0.0.1:5173`.

## Connector Architecture

Every discovery source implements `app.connectors.base.BaseConnector`, exposing:
- Connector name, platform, category, description
- Supported identifier types
- Availability/status
- Async `search()` method
- Structured `ConnectorResult` format (platform, username, profile_url, source, source_url, discovery_method, match_status, confidence, discovered_at, verification_status, note, error, duration_ms)
- Error reporting

Connectors operate independently:
- A failure in one connector (network error, non-200 response, parse error) is captured as a `ConnectorResult` with `error` populated — it never terminates the investigation.
- All I/O is asynchronous with per-request timeouts (10s) and total investigation timeout (30s).
- Async rate limiting (no blocking `time.sleep`) preserves concurrent execution.

## Working Connectors (tested against real sources)

| Connector | Platform | Identifier Type | Status |
|-----------|----------|-----------------|--------|
| GitHub REST API | github | username | Operational |
| Reddit Public JSON | reddit | username | Operational |
| Bluesky AppView | bluesky | username | Operational |
| Hacker News (Algolia) | hackernews | username | Operational |
| npm Registry | npm | username | Operational |
| Gravatar Profile Lookup | gravatar | email | Operational |
| Keybase Lookup | keybase | username, email | Operational |
| Mastodon Account Lookup | mastodon | username | Degraded |

Username discovery is the primary focus, as recommended. Email and phone modules perform supported validation and public discovery checks without claiming unverifiable account associations.

## Normalized Result Model

Each result contains:
- `platform`, `username`, `profileUrl`, `source`, `sourceUrl`
- `discoveryMethod`, `matchStatus` (verified/possible/unverified)
- `confidence` (0–100), `lastChecked`, `verificationStatus`
- `note` (human-readable), `error` (if connector failed)

Confidence → match status mapping:
- ≥78: verified
- ≥45: possible
- <45: unverified

A matching username alone is never treated as proof of common identity. Every result carries source attribution and a verification status.

## Result Credibility

Every result identifies its source, discovery method, timestamp, and verification status. Confidence scores are heuristic indicators derived from source response metadata, not identity proof.

## Testing

13 tests pass:

| Test File | Tests |
|-----------|-------|
| `tests/test_investigations.py` | 9 (create/list/get/export, validation, empty input, not found, connectors endpoint) |
| `tests/test_connectors.py` | 4 (GitHub success/404/wrong-type, connector independence on failure) |

Tests cover: all identifier types, connector success, connector failure, connector independence (one failure does not abort others), result normalization, database persistence, API responses, empty results, invalid inputs.

Build a fresh in-memory SQLite DB for tests; no external network calls are made during testing (connector runs are mocked).

## Git

- Work performed locally inside `backend/`
- Committed to `main` branch
- Pushed to `https://github.com/AfroDemo/footprintx-backend`
- No secrets committed (`.env` is gitignored, `.env.example` provided)

## Responsible Use

Only publicly accessible information and authorized APIs are in scope. The backend does NOT implement:
- Authentication bypass
- Private account access
- Credential harvesting
- Password-reset enumeration
- Unauthorized breach-data searches
- Platform restriction circumvention

Input validation, rate limits, and data-retention controls are applied.

## Known Limitations

- Mastodon connector is marked degraded (federated instance lookup can be slow/rate-limited).
- Email discovery is limited to Gravatar hash lookup and Keybase — no claim of account ownership is made.
- Phone discovery performs format validation only; no public phone-to-profile mapping is available from the configured sources.
- Confidence scores are heuristic, not identity proof.

## Next (Checkpoint 3)

Frontend/backend integration: replace `frontend/src/services/mockInvestigation.ts` with httpx calls to the FastAPI backend, wire up the API contract, and test end-to-end.
