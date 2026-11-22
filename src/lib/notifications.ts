import "server-only";
import nodemailer from "nodemailer";
import { company } from "@/config/company";
import { db } from "./db";
import { sendWithResend } from "./resend";

const mailboxFor = (kind: string) => {
  if (["support", "service"].includes(kind)) return company.support;
  if (["loan", "product"].includes(kind)) return company.business;
  return company.general;
};

export function emailProvider() {
  if (process.env.RESEND_API_KEY || process.env.RESEND_FROM) {
    return process.env.RESEND_API_KEY && process.env.RESEND_FROM ? "Resend" : null;
  }
  return process.env.SMTP_HOST && process.env.SMTP_FROM ? "SMTP" : null;
}

type Email = Parameters<typeof sendWithResend>[0];
type RequestDetails = { kind: string; reference: string; email: string | null };

async function send(email: Email, key: string): Promise<"ACCEPTED" | "FAILED" | "NOT_REQUESTED"> {
  const provider = emailProvider();
  if (!provider) return "NOT_REQUESTED";
  try {
    if (provider === "Resend") {
      await sendWithResend(email, key, { apiKey: process.env.RESEND_API_KEY!, from: process.env.RESEND_FROM! });
    } else {
      const port = Number(process.env.SMTP_PORT || 587);
      const { SMTP_HOST, SMTP_USER, SMTP_PASSWORD, SMTP_FROM } = process.env;
      const client = nodemailer.createTransport({
        host: SMTP_HOST, port, secure: port === 465, requireTLS: port !== 465,
        auth: SMTP_USER && SMTP_PASSWORD ? { user: SMTP_USER, pass: SMTP_PASSWORD } : undefined,
        connectionTimeout: 3500, greetingTimeout: 3500, socketTimeout: 5000,
      });
      const result = await client.sendMail({ ...email, from: SMTP_FROM });
      if (!result.accepted.length) throw new Error("SMTP did not accept a recipient");
    }
    return "ACCEPTED";
  } catch {
    console.error(`AYANTRA ${provider} email could not be confirmed (${key}).`);
    return "FAILED";
  }
}

function trackingLink(reference: string) {
  return new URL(`/track-request?reference=${reference}`, process.env.PUBLIC_ORIGIN || company.site).href;
}

export async function notifyStaff(request: RequestDetails, messageId?: string) {
  if (!emailProvider()) return;
  try {
    const { kind, reference } = request;
    const override = await db().setting.findUnique({ where: { key: "notificationEmail" } });
    const inbox = new URL(`/admin/enquiries?q=${reference}`, process.env.PUBLIC_ORIGIN || company.site);
    await send({
      to: override?.value || mailboxFor(kind),
      subject: messageId ? `New message for ${reference}` : `New AYANTRA ${kind} request · ${reference}`,
      text: `Reference: ${reference}\nOpen the private AYANTRA inbox to read and respond:\n${inbox.href}`,
    }, messageId ? `staff-follow-up/${messageId}` : `staff-request/${reference}`);
  } catch {
    console.error("AYANTRA could not prepare the staff email notification.");
  }
}

export async function notifyCustomer(request: RequestDetails, messageId?: string) {
  if (!request.email || !emailProvider()) return "NOT_REQUESTED";
  const { reference } = request;
  const headline = messageId ? "AYANTRA has replied to your request." : "AYANTRA has received your request.";
  return send({
    to: request.email,
    replyTo: mailboxFor(request.kind),
    subject: messageId ? `AYANTRA replied · ${reference}` : `AYANTRA request received · ${reference}`,
    text: `${headline}\n\nReference: ${reference}\nOpen your request with the mobile number you provided to view the conversation or send a message:\n${trackingLink(reference)}`,
  }, messageId ? `customer-reply/${messageId}` : `customer-receipt/${reference}`);
}
