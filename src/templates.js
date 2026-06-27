// Email templates for the call-handoff flow and the follow-up sequence.
// Realtor identity comes from env so it's white-labeled per agent.

const REALTOR_NAME = process.env.REALTOR_NAME || "Your Agent";
const REALTOR_EMAIL = process.env.REALTOR_EMAIL || "";
const REALTOR_PHONE = process.env.REALTOR_PHONE || "";

const firstName = (name) => (name || "there").split(" ")[0];

// 1) Transcript email TO THE REALTOR after HelloDondi answers a call.
export function realtorTranscriptEmail(lead) {
  const subject = `📞 New call from ${lead.name || "a caller"} (${lead.phone || lead.email || "no contact"})`;
  const lines = [
    `HelloDondi just took a call for you.`,
    ``,
    `Name:  ${lead.name || "—"}`,
    `Phone: ${lead.phone || "—"}`,
    `Email: ${lead.email || "—"}`,
    `Source: ${lead.source || "HelloDondi call"}`,
    `Received: ${new Date(lead.createdAt).toLocaleString()}`,
    ``,
    `--- Transcript ---`,
    lead.transcript || "(no transcript provided)",
    ``,
    `The follow-up email sequence has started automatically for this lead.`,
  ];
  return { subject, text: lines.join("\n") };
}

// 2) Confirmation email TO THE CALLER letting them know the realtor got the call.
export function callerConfirmationEmail(lead) {
  const subject = `${REALTOR_NAME} got your call — talk soon!`;
  const text = [
    `Hi ${firstName(lead.name)},`,
    ``,
    `Thanks for calling! This is a quick note to let you know your message`,
    `was received and ${REALTOR_NAME} has it.`,
    ``,
    `${REALTOR_NAME} will be reaching out personally${REALTOR_PHONE ? ` (or call/text ${REALTOR_PHONE} anytime)` : ""}.`,
    ``,
    `Talk soon,`,
    `${REALTOR_NAME}`,
    REALTOR_EMAIL ? `${REALTOR_EMAIL}` : "",
  ].join("\n");
  return { subject, text };
}

// 3) The follow-up EMAIL sequence (this is the "new system" that takes over).
// Each step: { offsetMins, key, subject, body }.
export const FOLLOWUP_SEQUENCE = [
  {
    offsetMins: 5,
    key: "intro",
    subject: () => `Great connecting — here's what happens next`,
    body: (lead) =>
      [
        `Hi ${firstName(lead.name)},`,
        ``,
        `Following up on your call. I'd love to help you with your home search.`,
        `What's the best time for a quick 10-minute call this week?`,
        ``,
        `— ${REALTOR_NAME}`,
      ].join("\n"),
  },
  {
    offsetMins: 60 * 24,
    key: "day1",
    subject: () => `A few options I think you'll like`,
    body: (lead) =>
      [
        `Hi ${firstName(lead.name)},`,
        ``,
        `I pulled a few listings that match what you mentioned. Want me to send them over?`,
        `Just reply and I'll get them to you today.`,
        ``,
        `— ${REALTOR_NAME}`,
      ].join("\n"),
  },
  {
    offsetMins: 60 * 24 * 3,
    key: "day3",
    subject: () => `Still here when you're ready`,
    body: (lead) =>
      [
        `Hi ${firstName(lead.name)},`,
        ``,
        `Just checking in — no pressure at all. Whenever you're ready to look,`,
        `I'm here to make it easy.`,
        ``,
        `— ${REALTOR_NAME}`,
      ].join("\n"),
  },
  {
    offsetMins: 60 * 24 * 7,
    key: "day7",
    subject: () => `One quick question`,
    body: (lead) =>
      [
        `Hi ${firstName(lead.name)},`,
        ``,
        `Are you still thinking about making a move in the next few months?`,
        `Even a one-word reply helps me know how best to help.`,
        ``,
        `— ${REALTOR_NAME}`,
      ].join("\n"),
  },
];
