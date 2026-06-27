// Speed-to-Lead MVP server.
// Step one of the build: HelloDondi answers every inbound lead within seconds.

import "./src/loadEnv.js";
import express from "express";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { handleNewLead, handleHelloDondiCall, computeMetrics } from "./src/speedToLead.js";
import { getLeads, getLead } from "./src/leads.js";
import { dueFollowups, processDue } from "./src/followups.js";
import { isLive } from "./src/helloDondi.js";
import { isEmailLive } from "./src/email.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(join(__dirname, "public")));

// --- Lead intake ---------------------------------------------------------
// Web form, portal email parser, Facebook lead ad, or HelloDondi missed-call
// can all POST here. This is the front door of the speed-to-lead funnel.
app.post("/api/leads", async (req, res) => {
  const { name, phone, email, source, message } = req.body || {};
  if (!phone && !email) {
    return res.status(400).json({ error: "A phone or email is required." });
  }
  const result = await handleNewLead({ name, phone, email, source, message });
  res.status(201).json(result);
});

// --- Read APIs for the dashboard ----------------------------------------
app.get("/api/leads", async (_req, res) => {
  const leads = await getLeads();
  res.json(leads);
});

app.get("/api/leads/:id", async (req, res) => {
  const lead = await getLead(req.params.id);
  if (!lead) return res.status(404).json({ error: "Not found" });
  res.json(lead);
});

app.get("/api/metrics", async (_req, res) => {
  const leads = await getLeads();
  res.json({ ...computeMetrics(leads), helloDondiLive: isLive() });
});

app.get("/api/followups/due", async (_req, res) => {
  const leads = await getLeads();
  res.json(await dueFollowups(leads));
});

// --- HelloDondi call handoff ---------------------------------------------
// Configure HelloDondi to POST here when a call completes. Expected body:
//   { name, phone, email, transcript, summary?, callId?, source? }
// We email the transcript to the realtor, email the caller a confirmation,
// and hand off to the follow-up email system.
app.post("/api/hellodondi/callback", async (req, res) => {
  const { name, phone, email } = req.body || {};
  if (!email && !phone) {
    return res.status(400).json({ error: "Call payload needs at least an email or phone." });
  }
  const result = await handleHelloDondiCall(req.body || {});
  res.status(201).json(result);
});

// Manually trigger due follow-ups (useful for demos / external cron).
app.post("/api/followups/run", async (_req, res) => {
  const sent = await processDue(getLeads);
  res.json({ processed: sent });
});

app.get("/api/health", (_req, res) =>
  res.json({ ok: true, helloDondiLive: isLive(), emailLive: isEmailLive() })
);

// Background worker: send follow-up emails as they come due.
const WORKER_INTERVAL_MS = Number(process.env.WORKER_INTERVAL_MS || 15_000);
setInterval(() => {
  processDue(getLeads).catch((e) => console.error("[worker]", e.message));
}, WORKER_INTERVAL_MS);

app.listen(PORT, () => {
  console.log(`Speed-to-Lead MVP running on http://localhost:${PORT}`);
  console.log(`HelloDondi mode: ${isLive() ? "LIVE" : "SIMULATION (set HELLODONDI_API_KEY to go live)"}`);
  console.log(`Email mode: ${isEmailLive() ? "LIVE" : "SIMULATION (set SMTP_* to send for real)"}`);
  console.log(`Follow-up worker every ${WORKER_INTERVAL_MS / 1000}s`);
});
