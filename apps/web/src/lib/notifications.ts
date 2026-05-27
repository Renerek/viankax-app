import "server-only";

import { randomUUID } from "crypto";
import type { MessageEvent, NotificationProvider } from "@viankax/shared";
import type { OutboundMessage, WorkflowSettings } from "./types";

export type NotificationRequest = {
  organizationId: string;
  applicantId?: string;
  referenceId?: string;
  event: MessageEvent;
  channel: "email" | "sms";
  recipient: string;
  subject: string;
  body: string;
};

export type NotificationResult = {
  status: "SENT" | "FAILED";
  provider: NotificationProvider;
  sentAt?: string;
  providerResponse?: string;
};

export interface NotificationProviderClient {
  send(request: NotificationRequest): Promise<NotificationResult>;
}

class MockNotificationProvider implements NotificationProviderClient {
  constructor(private provider: NotificationProvider) {}

  async send(request?: NotificationRequest) {
    void request;
    return {
      status: "SENT" as const,
      provider: this.provider,
      sentAt: new Date().toISOString(),
      providerResponse: "mock:test-mode-log"
    };
  }
}

class ResendEmailProvider implements NotificationProviderClient {
  async send(request: NotificationRequest): Promise<NotificationResult> {
    if (!process.env.RESEND_API_KEY) return new MockNotificationProvider("mock").send(request);
    try {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          from: process.env.RESEND_FROM_EMAIL || "ViankaX Demo <onboarding@resend.dev>",
          to: [request.recipient],
          subject: `[TEST MODE] ${request.subject}`,
          text: request.body
        })
      });
      return {
        status: response.ok ? "SENT" : "FAILED",
        provider: "resend",
        sentAt: new Date().toISOString(),
        providerResponse: `resend:${response.status}`
      };
    } catch {
      return { status: "FAILED", provider: "resend", providerResponse: "resend:request-failed" };
    }
  }
}

class TwilioSmsProvider implements NotificationProviderClient {
  async send(request: NotificationRequest): Promise<NotificationResult> {
    const sid = process.env.TWILIO_ACCOUNT_SID;
    const token = process.env.TWILIO_AUTH_TOKEN;
    const from = process.env.TWILIO_PHONE_NUMBER;
    if (!sid || !token || !from) return new MockNotificationProvider("mock").send(request);
    try {
      const body = new URLSearchParams({ To: request.recipient, From: from, Body: `[TEST MODE] ${request.body}` });
      const response = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
        method: "POST",
        headers: {
          Authorization: `Basic ${Buffer.from(`${sid}:${token}`).toString("base64")}`,
          "Content-Type": "application/x-www-form-urlencoded"
        },
        body
      });
      return {
        status: response.ok ? "SENT" : "FAILED",
        provider: "twilio",
        sentAt: new Date().toISOString(),
        providerResponse: `twilio:${response.status}`
      };
    } catch {
      return { status: "FAILED", provider: "twilio", providerResponse: "twilio:request-failed" };
    }
  }
}

export function getNotificationProvider(channel: "email" | "sms", settings: WorkflowSettings): NotificationProviderClient {
  if (channel === "email" && settings.emailProvider === "resend") return new ResendEmailProvider();
  if (channel === "sms" && settings.smsProvider === "twilio") return new TwilioSmsProvider();
  return new MockNotificationProvider("mock");
}

export function toOutboundMessage(
  request: NotificationRequest,
  result: NotificationResult
): OutboundMessage {
  const createdAt = new Date().toISOString();
  return {
    id: `message_${randomUUID()}`,
    organizationId: request.organizationId,
    applicantId: request.applicantId,
    referenceId: request.referenceId,
    event: request.event,
    channel: request.channel,
    recipient: request.recipient,
    subject: request.subject,
    body: request.body,
    status: result.status,
    provider: result.provider,
    providerResponse: result.providerResponse,
    createdAt,
    sentAt: result.sentAt
  };
}
