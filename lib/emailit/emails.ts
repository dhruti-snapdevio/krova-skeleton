import { emailitRequest } from "@/lib/emailit/client";
import { env } from "@/lib/env";

export interface EmailitSendInput {
  html: string;
  idempotencyKey?: string;
  meta?: Record<string, string>;
  subject: string;
  text?: string;
  to: string | string[];
}

export interface EmailitSendResult {
  id: string;
  message_id?: string;
  object?: "email";
  status?: string;
}

export async function sendEmailViaApi(
  input: EmailitSendInput
): Promise<EmailitSendResult> {
  if (!env.EMAILIT_API_KEY || !env.EMAILIT_FROM) {
    console.log("[email:dev]", {
      subject: input.subject,
      text: input.text,
      to: input.to,
    });
    return {
      id: `dev_${input.idempotencyKey ?? Date.now()}`,
      status: "logged",
    };
  }

  return emailitRequest<EmailitSendResult>("/emails", {
    body: {
      from: env.EMAILIT_FROM,
      html: input.html,
      meta: input.meta,
      subject: input.subject,
      text: input.text,
      to: input.to,
    },
    extraHeaders: input.idempotencyKey
      ? { "Idempotency-Key": input.idempotencyKey }
      : undefined,
    method: "POST",
  });
}
