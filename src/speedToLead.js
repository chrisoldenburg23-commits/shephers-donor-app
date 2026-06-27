// Orchestrates the speed-to-lead flow:
//   1. Lead captured  ->  2. HelloDondi engages instantly (STEP ONE)
//   ->  3. Follow-up cadence scheduled.
//
// This is the heart of the MVP. The whole point is collapsing the time between
// "lead arrives" and "lead is engaged" to seconds.

import { createLead, updateLead, addEvent, addEmail } from "./leads.js";
import { engageLead } from "./helloDondi.js";
import { scheduleFollowups } from "./followups.js";
import { sendEmail } from "./email.js";
import { realtorTranscriptEmail, callerConfirmationEmail } from "./templates.js";

const TARGET_SECONDS = Number(process.env.SPEED_TO_LEAD_TARGET_SECONDS || 60);
const REALTOR_EMAIL = process.env.REALTOR_EMAIL || "";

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

// Handles a completed HelloDondi call. This is the handoff point: HelloDondi
// already answered and collected name/phone/email + transcript. We then:
//   1. log the lead (already engaged — the call was the engagement)
//   2. email the transcript to the realtor
//   3. email the caller a confirmation that the realtor got the call
//   4. hand off to the follow-up email system
export async function handleHelloDondiCall(payload) {
  const lead = await createLead({
    name: payload.name,
    phone: payload.phone,
    email: payload.email,
    source: payload.source || "HelloDondi call",
    message: payload.summary || "",
    transcript: payload.transcript || "",
  });

  // The call itself is the first engagement.
  await updateLead(lead.id, {
    engagedAt: new Date().toISOString(),
    status: "engaged",
    answering: { engaged: true, mode: "hellodondi_call", channel: "call", ref: payload.callId || null },
  });
  await addEvent(lead.id, "call_answered", `HelloDondi answered & collected contact for ${lead.name}`);

  // 2) Transcript email to the realtor.
  const realtorMsg = realtorTranscriptEmail({ ...lead, ...payload });
  const realtorRes = await sendEmail({ to: REALTOR_EMAIL, subject: realtorMsg.subject, text: realtorMsg.text });
  await addEmail(lead.id, { kind: "realtor_transcript", to: REALTOR_EMAIL, subject: realtorMsg.subject, ...realtorRes });
  await addEvent(lead.id, "transcript_emailed", `Transcript → realtor (${realtorRes.mode})`);

  // 3) Confirmation email to the caller.
  const callerMsg = callerConfirmationEmail(lead);
  const callerRes = await sendEmail({ to: lead.email, subject: callerMsg.subject, text: callerMsg.text });
  await addEmail(lead.id, { kind: "caller_confirmation", to: lead.email, subject: callerMsg.subject, ...callerRes });
  await addEvent(lead.id, "caller_confirmed", `Confirmation → caller ${lead.email} (${callerRes.mode})`);

  // 4) Hand off to the follow-up email system.
  await scheduleFollowups(lead.id);

  return {
    leadId: lead.id,
    realtorEmailed: realtorRes.sent,
    callerEmailed: callerRes.sent,
    followupsScheduled: true,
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
