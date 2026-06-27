// Orchestrates the speed-to-lead flow:
//   1. Lead captured  ->  2. HelloDondi engages instantly (STEP ONE)
//   ->  3. Follow-up cadence scheduled.
//
// This is the heart of the MVP. The whole point is collapsing the time between
// "lead arrives" and "lead is engaged" to seconds.

import { createLead, updateLead, addEvent } from "./leads.js";
import { engageLead } from "./helloDondi.js";
import { scheduleFollowups } from "./followups.js";

const TARGET_SECONDS = Number(process.env.SPEED_TO_LEAD_TARGET_SECONDS || 60);

export async function handleNewLead(input) {
  const lead = await createLead(input);

  // STEP ONE: hand to HelloDondi immediately.
  const start = Date.now();
  const result = await engageLead(lead);
  const elapsedSec = (Date.now() - start) / 1000;

  if (result.engaged) {
    await updateLead(lead.id, {
      engagedAt: new Date().toISOString(),
      status: "engaged",
      answering: result,
    });
    await addEvent(
      lead.id,
      "engaged",
      `HelloDondi (${result.mode}/${result.channel}) engaged in ${elapsedSec.toFixed(1)}s. ${result.detail}`
    );
    // Kick off the persistent follow-up cadence.
    await scheduleFollowups(lead.id);
  } else {
    await updateLead(lead.id, { status: "failed", answering: result });
    await addEvent(lead.id, "engage_failed", result.detail);
  }

  return {
    leadId: lead.id,
    engaged: result.engaged,
    speedToLeadSeconds: Number(elapsedSec.toFixed(1)),
    withinTarget: elapsedSec <= TARGET_SECONDS,
    answering: result,
  };
}

// Aggregate metrics for the dashboard.
export function computeMetrics(leads) {
  const total = leads.length;
  const engaged = leads.filter((l) => l.engagedAt).length;
  const times = leads
    .filter((l) => l.engagedAt)
    .map((l) => (new Date(l.engagedAt) - new Date(l.createdAt)) / 1000);
  const avg = times.length ? times.reduce((a, b) => a + b, 0) / times.length : 0;
  const withinTarget = times.filter((t) => t <= TARGET_SECONDS).length;
  return {
    totalLeads: total,
    engagedLeads: engaged,
    engagementRate: total ? Math.round((engaged / total) * 100) : 0,
    avgSpeedToLeadSeconds: Number(avg.toFixed(1)),
    targetSeconds: TARGET_SECONDS,
    withinTargetRate: times.length ? Math.round((withinTarget / times.length) * 100) : 0,
  };
}
