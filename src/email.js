// Email layer. Sends real email via SMTP when configured (nodemailer), and
// falls back to SIMULATION mode (logged + recorded) so the whole flow is
// demoable without credentials.
//
// On Replit: set SMTP_* (or a provider like Resend/SendGrid SMTP) in Secrets.

import nodemailer from "nodemailer";

const SMTP_HOST = process.env.SMTP_HOST || "";
const SMTP_PORT = Number(process.env.SMTP_PORT || 587);
const SMTP_USER = process.env.SMTP_USER || "";
const SMTP_PASS = process.env.SMTP_PASS || "";
const FROM_EMAIL = process.env.FROM_EMAIL || "no-reply@speedtolead.app";
const FROM_NAME = process.env.FROM_NAME || "Speed-to-Lead";

export const isEmailLive = () => Boolean(SMTP_HOST && SMTP_USER);

let transporter = null;
function getTransporter() {
  if (!isEmailLive()) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port: SMTP_PORT,
      secure: SMTP_PORT === 465,
      auth: { user: SMTP_USER, pass: SMTP_PASS },
    });
  }
  return transporter;
}

/**
 * Send an email.
 * @returns {Promise<{sent:boolean, mode:string, to:string, subject:string, detail:string}>}
 */
export async function sendEmail({ to, subject, text, html }) {
  if (!to) {
    return { sent: false, mode: "skipped", to: "", subject, detail: "No recipient address." };
  }

  if (!isEmailLive()) {
    console.log(`[email:sim] To: ${to} | Subject: ${subject}`);
    return {
      sent: true,
      mode: "simulation",
      to,
      subject,
      detail: "SIMULATED send (set SMTP_* to send for real).",
    };
  }

  try {
    const info = await getTransporter().sendMail({
      from: `"${FROM_NAME}" <${FROM_EMAIL}>`,
      to,
      subject,
      text,
      html: html || undefined,
    });
    return { sent: true, mode: "live", to, subject, detail: `Sent (${info.messageId}).` };
  } catch (err) {
    return { sent: false, mode: "live", to, subject, detail: `Send failed: ${err.message}` };
  }
}
