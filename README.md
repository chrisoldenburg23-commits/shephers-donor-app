# Speed-to-Lead MVP

Solving the #1 pain point real estate agents discuss: **lead response time.**
The average agent takes ~15 hours to respond to a new lead, but **78% of buyers
hire whoever responds first**, and a 5-minute response converts ~21× better than
a 30-minute one.

This MVP closes that gap. **Step one is the [HelloDondi](https://www.hellodondi.com)
answering system**: the moment a lead arrives, it's handed to HelloDondi so the
prospect is engaged within seconds — then a persistent follow-up cadence keeps
the lead warm (80% of sales need 5+ touches).

## Flow

```
Lead arrives (web form / portal email / FB lead ad / missed call)
        │
        ▼
1. HelloDondi engages instantly   ← STEP ONE (the answering system)
        │
        ▼
2. Speed-to-lead recorded (target: 60s)
        │
        ▼
3. Follow-up cadence scheduled (5min → 1h → day 1 → day 3 → day 7)
```

## Run it

```bash
npm install
npm run seed     # optional: load demo leads through the real flow
npm start        # http://localhost:3000
```

Open the dashboard at http://localhost:3000 to capture leads and watch
speed-to-lead metrics update live.

## HelloDondi integration (step one)

HelloDondi is wired through a configurable connector (`src/helloDondi.js`).
Out of the box it runs in **SIMULATION mode** so the whole funnel is demoable.
To go live, copy `.env.example` to `.env` and fill in:

```
HELLODONDI_API_KEY=...        # from your HelloDondi account
HELLODONDI_API_URL=...        # the engage/answer endpoint they provide
HELLODONDI_AGENT_NUMBER=...   # the number HelloDondi answers as
HELLODONDI_CHANNEL=auto       # call | sms | auto
```

> Note: HelloDondi's exact API shape isn't confirmed yet — their site was not
> reachable from the build environment (egress policy blocked `hellodondi.com`).
> The connector posts a clean `{ channel, agent_number, lead, external_id }`
> payload with bearer auth; adjust `src/helloDondi.js` to match their docs once
> available. There's also a callback endpoint (`POST /api/hellodondi/callback`)
> ready for HelloDondi to push call/text outcomes back into the lead timeline.

## API

| Method | Path | Purpose |
|--------|------|---------|
| POST | `/api/leads` | Capture a lead → engage via HelloDondi → schedule follow-ups |
| GET | `/api/leads` | List leads |
| GET | `/api/leads/:id` | One lead with full timeline |
| GET | `/api/metrics` | Speed-to-lead dashboard metrics |
| GET | `/api/followups/due` | Follow-ups due now (for a worker/cron) |
| POST | `/api/hellodondi/callback` | HelloDondi status webhook (stub) |

## Project layout

```
server.js              Express app + routes
src/speedToLead.js     Orchestration: capture → engage → follow up
src/helloDondi.js      HelloDondi connector (STEP ONE)
src/followups.js       Follow-up cadence engine
src/leads.js           JSON-file lead store (swap for a DB later)
public/                Dashboard (vanilla HTML/CSS/JS)
scripts/seed.js        Demo data through the real flow
```

## Roadmap (next steps after step one)

- Confirm HelloDondi's live API + callback schema and flip off simulation.
- Real follow-up delivery (SMS/email/HelloDondi) via a background worker.
- Lead-source intake adapters (Zillow/Realtor.com email parsing, FB lead ads).
- Lead scoring to prioritize high-intent prospects.
- Auth + multi-agent / brokerage accounts; move store to Postgres.

---

_The original Shepherds donor-prospecting app (`index.html`) is unrelated to this
build and intentionally left untouched._
