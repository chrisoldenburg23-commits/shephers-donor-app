// Follow-up engine. 80% of sales need 5+ touches, but most agents stop after one.
// This schedules a persistent cadence after HelloDondi's first contact so leads
// don't go cold. For the MVP these are scheduled (logged) touches; a later
// version sends them via HelloDondi / SMS / email.

import { getLead, updateLead, addEvent } from "./leads.js";

// Touch cadence after the initial HelloDondi engagement.
export const CADENCE = [
  { offsetMins: 5, channel: "sms", template: "Hi {name}, it's your agent following up — happy to answer any questions about your search." },
  { offsetMins: 60, channel: "call", template: "Quick call to {name} to talk through next steps." },
  { offsetMins: 60 * 24, channel: "email", template: "Day 1 recap email to {name} with matching listings." },
  { offsetMins: 60 * 24 * 3, channel: "sms", template: "Day 3 check-in with {name}." },
  { offsetMins: 60 * 24 * 7, channel: "call", template: "Day 7 value call to {name}." },
];

export async function scheduleFollowups(leadId) {
  const lead = await getLead(leadId);
  if (!lead) return null;
  const base = Date.now();
  const followups = CADENCE.map((step, i) => ({
    step: i + 1,
    channel: step.channel,
    dueAt: new Date(base + step.offsetMins * 60_000).toISOString(),
    body: step.template.replace("{name}", lead.name.split(" ")[0] || "there"),
    status: "scheduled", // scheduled | sent | skipped
  }));
  await updateLead(leadId, { followups, status: "nurturing" });
  await addEvent(leadId, "followups_scheduled", `${followups.length} follow-ups queued`);
  return followups;
}

// Returns follow-ups across all leads that are due now (for a worker/cron).
export async function dueFollowups(leads) {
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
