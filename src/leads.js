// Simple JSON-file lead store. Good enough for an MVP; swap for a real DB later.
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const DATA_DIR = join(__dirname, "..", "data");
const DATA_FILE = join(DATA_DIR, "leads.json");

let cache = null;

async function load() {
  if (cache) return cache;
  if (!existsSync(DATA_FILE)) {
    cache = [];
    return cache;
  }
  try {
    cache = JSON.parse(await readFile(DATA_FILE, "utf8"));
  } catch {
    cache = [];
  }
  return cache;
}

async function persist() {
  if (!existsSync(DATA_DIR)) await mkdir(DATA_DIR, { recursive: true });
  await writeFile(DATA_FILE, JSON.stringify(cache, null, 2));
}

export async function createLead({ name, phone, email, source, message, transcript }) {
  const leads = await load();
  const lead = {
    id: randomUUID().slice(0, 8),
    name: name || "Unknown",
    phone: phone || "",
    email: email || "",
    source: source || "web",
    message: message || "",
    transcript: transcript || "", // call transcript from HelloDondi
    createdAt: new Date().toISOString(),
    engagedAt: null, // set when HelloDondi engages — drives speed-to-lead metric
    status: "new", // new | engaged | failed | nurturing | won | lost
    answering: null, // result object from HelloDondi
    emails: [], // log of emails sent (transcript, confirmation, follow-ups)
    followups: [], // scheduled / sent follow-up touches
    events: [{ at: new Date().toISOString(), type: "created", detail: `Lead in via ${source || "web"}` }],
  };
  leads.unshift(lead);
  await persist();
  return lead;
}

export async function getLeads() {
  return load();
}

export async function getLead(id) {
  const leads = await load();
  return leads.find((l) => l.id === id) || null;
}

export async function updateLead(id, patch) {
  const leads = await load();
  const lead = leads.find((l) => l.id === id);
  if (!lead) return null;
  Object.assign(lead, patch);
  await persist();
  return lead;
}

export async function addEmail(id, record) {
  const lead = await getLead(id);
  if (!lead) return null;
  lead.emails.push({ at: new Date().toISOString(), ...record });
  await persist();
  return lead;
}

export async function addEvent(id, type, detail) {
  const lead = await getLead(id);
  if (!lead) return null;
  lead.events.push({ at: new Date().toISOString(), type, detail });
  await persist();
  return lead;
}
