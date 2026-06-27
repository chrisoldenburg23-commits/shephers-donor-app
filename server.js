// Speed-to-Lead MVP server.
// Step one of the build: HelloDondi answers every inbound lead within seconds.

import "./src/loadEnv.js";
import express from "express";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { handleNewLead, computeMetrics } from "./src/speedToLead.js";
import { getLeads, getLead } from "./src/leads.js";
import { dueFollowups } from "./src/followups.js";
import { isLive } from "./src/helloDondi.js";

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

// --- HelloDondi callback (status updates from the answering system) -------
// Configure HelloDondi to POST call/text outcomes here so we can update the
// lead timeline (answered, voicemail, booked, etc).
app.post("/api/hellodondi/callback", async (req, res) => {
  // Stubbed for the MVP — logs the payload. Wire to updateLead once we know
  // HelloDondi's callback schema.
  console.log("[hellodondi callback]", JSON.stringify(req.body));
  res.json({ received: true });
});

app.get("/api/health", (_req, res) => res.json({ ok: true, helloDondiLive: isLive() }));

app.listen(PORT, () => {
  console.log(`Speed-to-Lead MVP running on http://localhost:${PORT}`);
  console.log(`HelloDondi mode: ${isLive() ? "LIVE" : "SIMULATION (set HELLODONDI_API_KEY to go live)"}`);
});
