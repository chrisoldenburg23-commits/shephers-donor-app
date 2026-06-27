# Speed-to-Lead MVP

Solving the #1 pain point real estate agents discuss: **lead response time.**
The average agent takes ~15 hours to respond to a new lead, but **78% of buyers
hire whoever responds first**, and a 5-minute response converts ~21× better than
a 30-minute one.

This MVP closes that gap. **Step one is the [HelloDondi](https://www.hellodondi.com)
answering system**: the moment a lead arrives, it's handed to HelloDondi so the
prospect is engaged within seconds — then a persistent follow-up cadence keeps
the lead warm (80% of sales need 5+ touches).

## The call-handoff flow (primary path)

```
1. Caller phones the realtor → HelloDondi answers
   and collects name, phone, email (+ transcript)
        │
        ▼  HelloDondi POSTs the completed call to /api/hellodondi/callback
        │
        ├─ 2. Transcript emailed to the REALTOR
        ├─ 3. Confirmation emailed to the CALLER ("your agent got your call")
        │
        ▼  ← the new system takes over here
4. Follow-up EMAIL sequence starts automatically
   (intro @5min → day 1 → day 3 → day 7), sent by a background worker
```

There's also a non-call path (web form / portal email / FB lead ad) at
`POST /api/leads`, which hands the lead to HelloDondi to engage outbound and
then schedules the same follow-ups.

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
| POST | `/api/hellodondi/callback` | **Call handoff.** HelloDondi POSTs a completed call → emails transcript to realtor, confirmation to caller, starts follow-ups. Body: `{ name, phone, email, transcript, summary?, callId? }` |
| POST | `/api/leads` | Non-call lead → engage via HelloDondi → schedule follow-ups |
| GET | `/api/leads` | List leads (with transcript, emails sent, follow-up status) |
| GET | `/api/leads/:id` | One lead with full timeline |
| GET | `/api/metrics` | Speed-to-lead dashboard metrics |
| GET | `/api/followups/due` | Follow-ups due now |
| POST | `/api/followups/run` | Force-process due follow-ups (demo/cron) |

### Configure HelloDondi to call this
Point HelloDondi's post-call webhook at:
`https://<your-replit-app>/api/hellodondi/callback`
with a JSON body containing the caller's `name`, `phone`, `email`, and the
`transcript`. That's the only integration needed for the handoff.

## Email

Transcript-to-realtor, caller-confirmation, and follow-ups all go through
`src/email.js`. Set `SMTP_*` + `REALTOR_*` in `.env` (or Replit Secrets) to
send for real; leave `SMTP_HOST` blank to run in simulation mode. Works with
any SMTP provider (Resend, SendGrid, Mailgun, Gmail app password).

## Deploy on Replit

This repo includes a `.replit` config. Import the repo into Replit, add your
secrets (`REALTOR_NAME`, `REALTOR_EMAIL`, `SMTP_*`, `HELLODONDI_*`) in the
Secrets pane, and hit Run. The dashboard is served at the Repl's URL, and
`/api/hellodondi/callback` is your HelloDondi webhook endpoint.

> Tip for demos: set `FOLLOWUP_SPEED` high (e.g. `20000`) to watch the whole
> follow-up sequence fire in seconds instead of days.

## Project layout

```
server.js              Express app + routes + follow-up worker
src/speedToLead.js     Orchestration (incl. handleHelloDondiCall handoff)
src/helloDondi.js      HelloDondi connector (outbound engage path)
src/email.js           SMTP/simulation email sender (nodemailer)
src/templates.js       Email copy: transcript, confirmation, follow-up sequence
src/followups.js       Follow-up EMAIL engine + worker logic
src/leads.js           JSON-file lead store (swap for a DB later)
public/                Dashboard (vanilla HTML/CSS/JS)
scripts/seed.js        Demo HelloDondi call through the real flow
.replit                Replit run/deploy config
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
