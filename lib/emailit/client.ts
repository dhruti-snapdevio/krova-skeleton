import { env } from "@/lib/env";

const EMAILIT_API_BASE = "https://api.emailit.com/v2";

export class EmailitError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly body: unknown
  ) {
    super(message);
    this.name = "EmailitError";
  }
}

export async function emailitRequest<T>(
  path: string,
  init: {
    body?: unknown;
    extraHeaders?: Record<string, string>;
    method: "GET" | "POST" | "DELETE";
  }
): Promise<T> {
  if (!env.EMAILIT_API_KEY) {
    throw new EmailitError("EMAILIT_API_KEY is not configured", 503, null);
  }

  const hasBody = init.body !== undefined;
  const headers: Record<string, string> = {
    Accept: "application/json",
    Authorization: `Bearer ${env.EMAILIT_API_KEY}`,
    ...(init.extraHeaders ?? {}),
  };

  if (hasBody) {
    headers["Content-Type"] = "application/json";
  }

  const res = await fetch(`${EMAILIT_API_BASE}${path}`, {
    body: hasBody ? JSON.stringify(init.body) : undefined,
    headers,
    method: init.method,
  });

  const raw = await res.text();
  let parsed: unknown = null;
  if (raw) {
    try {
      parsed = JSON.parse(raw);
    } catch {
      parsed = raw;
    }
  }

  if (!res.ok) {
    throw new EmailitError(
      `EmailIt API ${init.method} ${path} failed with ${res.status}`,
      res.status,
      parsed
    );
  }

  return parsed as T;
}
