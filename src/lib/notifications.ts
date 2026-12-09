import nodemailer from "nodemailer";
import { prisma } from "./prisma";

export type DeliveryChannel = "RESEND" | "EMAIL" | "CONSOLE" | "IN_APP";

export interface EmailDispatchPayload {
  to: string;
  subject: string;
  text: string;
  html: string;
}

/**
 * Dispatches an email via Resend (when RESEND_API_KEY is set),
 * falls back to Nodemailer SMTP (when SMTP_HOST is set),
 * or logs a formatted preview to the server console in local dev.
 */
export async function dispatchEmail(
  payload: EmailDispatchPayload
): Promise<"RESEND" | "EMAIL" | "CONSOLE"> {
  const resendKey = process.env.RESEND_API_KEY?.trim();
  const fromAddress =
    process.env.SMTP_FROM?.trim() || "MeritPulse <no-reply@meritpulse.local>";

  if (resendKey) {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${resendKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: fromAddress,
        to: [payload.to],
        subject: payload.subject,
        html: payload.html,
        text: payload.text,
      }),
    });
    if (!res.ok) {
      const errBody = await res.text().catch(() => "");
      throw new Error(`Resend API error (${res.status}): ${errBody}`);
    }
    return "RESEND";
  }

  const smtpHost = process.env.SMTP_HOST?.trim();
  if (smtpHost) {
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: Number(process.env.SMTP_PORT || "587"),
      secure: Number(process.env.SMTP_PORT || "587") === 465,
      auth: process.env.SMTP_USER
        ? {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS || "",
          }
        : undefined,
    });

    await transporter.sendMail({
      from: fromAddress,
      to: payload.to,
      subject: payload.subject,
      text: payload.text,
      html: payload.html,
    });

    return "EMAIL";
  }

  console.info(
    `[MeritPulse Notification][CONSOLE EMAIL]\nTo: ${payload.to}\nSubject: ${payload.subject}\n${payload.text}\n---`
  );
  return "CONSOLE";
}

export async function createInAppNotification(params: {
  userId: string;
  organizationId: string;
  type: "REMINDER" | "VERIFICATION" | "BILLING" | "SYSTEM";
  title: string;
  message: string;
  link?: string;
  channel?: string;
}) {
  return prisma.notification.create({
    data: {
      userId: params.userId,
      organizationId: params.organizationId,
      type: params.type,
      title: params.title,
      message: params.message,
      link: params.link ?? null,
      channel: params.channel ?? "IN_APP",
    },
  });
}
