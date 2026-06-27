// HelloDondi connector — the STEP ONE answering system.
//
// The moment a lead is captured, we hand it to HelloDondi so the prospect is
// engaged within seconds (the #1 pain point: agents take ~15 hours to respond,
// but 78% of buyers hire whoever responds first).
//
// NOTE: HelloDondi's exact API shape isn't wired here yet (their site/docs were
// not reachable from the build environment). This connector is intentionally
// configurable: point HELLODONDI_API_URL at the endpoint they give you and set
// HELLODONDI_API_KEY. Until a key is set, it runs in SIMULATION mode so the
// whole speed-to-lead flow is demoable end-to-end.

const API_KEY = process.env.HELLODONDI_API_KEY || "";
const API_URL = process.env.HELLODONDI_API_URL || "https://api.hellodondi.com/v1/engage";
const AGENT_NUMBER = process.env.HELLODONDI_AGENT_NUMBER || "";
const CHANNEL = process.env.HELLODONDI_CHANNEL || "auto";

export const isLive = () => Boolean(API_KEY);

/**
 * Ask HelloDondi to immediately engage a lead.
 * @param {object} lead - { id, name, phone, email, source, message }
 * @returns {Promise<{engaged:boolean, mode:string, channel:string, ref:string|null, detail:string}>}
 */
export async function engageLead(lead) {
  const channel = pickChannel(lead);

  // Simulation mode: no API key configured yet.
  if (!isLive()) {
    return {
      engaged: true,
      mode: "simulation",
      channel,
      ref: `sim_${lead.id}`,
      detail: `SIMULATED: HelloDondi would ${channel === "call" ? "call" : "text"} ${
        lead.phone || lead.email || "the lead"
      } now as ${AGENT_NUMBER || "the agent"}.`,
    };
  }

  // Live mode: hand the lead to HelloDondi.
  const payload = {
    channel,
    agent_number: AGENT_NUMBER,
    lead: {
      name: lead.name,
      phone: lead.phone,
      email: lead.email,
      source: lead.source,
      message: lead.message,
    },
    // Reference back to our lead so HelloDondi callbacks can be matched.
    external_id: lead.id,
  };

  try {
    const res = await fetch(API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${API_KEY}`,
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      return {
        engaged: false,
        mode: "live",
        channel,
        ref: null,
        detail: `HelloDondi responded ${res.status}: ${text.slice(0, 200)}`,
      };
    }

    const data = await res.json().catch(() => ({}));
    return {
      engaged: true,
      mode: "live",
      channel,
      ref: data.id || data.ref || data.call_id || null,
      detail: "Handed to HelloDondi.",
    };
  } catch (err) {
    return {
      engaged: false,
      mode: "live",
      channel,
      ref: null,
      detail: `HelloDondi request failed: ${err.message}`,
    };
  }
}

function pickChannel(lead) {
  if (CHANNEL === "call" || CHANNEL === "sms") return CHANNEL;
  // auto: prefer a call if we have a phone number, else SMS/email handling.
  return lead.phone ? "call" : "sms";
}
