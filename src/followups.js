// Follow-up EMAIL engine — the "new system" that takes over after HelloDondi
// hands off the call. 80% of sales need 5+ touches, but most agents stop after
// one. This schedules a persistent email cadence and sends each touch when due.

import { getLead, updateLead, addEvent, addEmail } from "./leads.js";
import { sendEmail } from "./email.js";
import { FOLLOWUP_SEQUENCE } from "./templates.js";

// Compress time for demos: FOLLOWUP_SPEED=1 -> real cadence (minutes are minutes).
// Set e.g. FOLLOWUP_SPEED=600 to make a "1 minute" offset fire in ~0.1s.
const SPEED = Math.max(1, Number(process.env.FOLLOWUP_SPEED || 1));

export async function scheduleFollowups(leadId) {
  const lead = await getLead(leadId);
  if (!lead) return null;
  const base = Date.now();
  const followups = FOLLOWUP_SEQUENCE.map((step, i) => ({
    step: i + 1,
    key: step.key,
    channel: "email",
    dueAt: new Date(base + (step.offsetMins * 60_000) / SPEED).toISOString(),
    subject: step.subject(lead),
    body: step.body(lead),
    status: "scheduled", // scheduled | sent | skipped | failed
  }));
  await updateLead(leadId, { followups, status: "nurturing" });
  await addEvent(leadId, "followups_scheduled", `${followups.length} follow-up emails queued`);
  return followups;
}

// Returns due follow-ups across all leads (for the worker).
export function dueFollowups(leads) {
  const now = Date.now();
  const due = [];
  for (const lead of leads) {
    for (const f of lead.followups || []) {
      if (f.status === "scheduled" && new Date(f.dueAt).getTime() <= now) {
        due.push({ leadId: lead.id, ...f });
      }
    }
  }
  return due;
}

// Send one due follow-up and mark it.
export async function sendFollowup(leadId, step) {
  const lead = await getLead(leadId);
  if (!lead) return null;
  const f = (lead.followups || []).find((x) => x.step === step);
  if (!f || f.status !== "scheduled") return null;

  const result = await sendEmail({ to: lead.email, subject: f.subject, text: f.body });
  f.status = result.sent ? "sent" : "failed";
  f.sentAt = new Date().toISOString();
  await updateLead(leadId, { followups: lead.followups });
  await addEmail(leadId, { kind: `followup:${f.key}`, to: lead.email, subject: f.subject, ...result });
  await addEvent(leadId, "followup_sent", `${f.key} email → ${lead.email} (${result.mode})`);
  return result;
}

// Process all due follow-ups (called by the worker on an interval).
export async function processDue(getLeads) {
  const leads = await getLeads();
  const due = dueFollowups(leads);
  for (const d of due) {
    await sendFollowup(d.leadId, d.step);
  }
  return due.length;
}
