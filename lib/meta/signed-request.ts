import { createHmac, timingSafeEqual } from "crypto";

export interface SignedRequestPayload {
  user_id?: string;
  algorithm?: string;
  issued_at?: number;
  [key: string]: unknown;
}

function base64UrlDecode(input: string): Buffer {
  const normalized = input.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized + "=".repeat((4 - (normalized.length % 4)) % 4);
  return Buffer.from(padded, "base64");
}

function appSecrets(): string[] {
  return [process.env.INSTAGRAM_APP_SECRET, process.env.FACEBOOK_APP_SECRET].filter(
    (s): s is string => Boolean(s)
  );
}

// Meta sends deauthorize and data deletion callbacks as a form field
// `signed_request`: "<base64url HMAC-SHA256 signature>.<base64url JSON>".
// The signature is made with the app secret, so a valid one proves the
// request came from Meta for this app.
export function parseSignedRequest(
  signedRequest: string | null | undefined,
  secrets: string[] = appSecrets()
): SignedRequestPayload | null {
  if (!signedRequest || secrets.length === 0) return null;
  const parts = signedRequest.split(".");
  if (parts.length !== 2) return null;
  const [encodedSig, encodedPayload] = parts;

  let payload: SignedRequestPayload;
  try {
    payload = JSON.parse(base64UrlDecode(encodedPayload).toString("utf8"));
  } catch {
    return null;
  }
  if (
    payload.algorithm &&
    String(payload.algorithm).toUpperCase() !== "HMAC-SHA256"
  ) {
    return null;
  }

  const signature = base64UrlDecode(encodedSig);
  const valid = secrets.some((secret) => {
    const expected = createHmac("sha256", secret).update(encodedPayload).digest();
    return (
      expected.length === signature.length && timingSafeEqual(expected, signature)
    );
  });
  return valid ? payload : null;
}

export async function readSignedRequest(request: Request): Promise<string | null> {
  const contentType = request.headers.get("content-type") ?? "";
  try {
    if (contentType.includes("application/json")) {
      const body = (await request.json()) as { signed_request?: unknown };
      return typeof body.signed_request === "string" ? body.signed_request : null;
    }
    const form = await request.formData();
    const value = form.get("signed_request");
    return typeof value === "string" ? value : null;
  } catch {
    return null;
  }
}
