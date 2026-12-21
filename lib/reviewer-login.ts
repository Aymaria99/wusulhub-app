import { createHash, timingSafeEqual } from "crypto";

// A single sign-in for Meta's App Review team, who cannot receive our
// magic-link emails. It is off unless both env vars are set, accepts exactly
// one email address, and the password lives only in the server environment.
const MIN_PASSWORD_LENGTH = 12;

export interface ReviewerConfig {
  email: string;
  password: string;
}

export function getReviewerConfig(
  env: Record<string, string | undefined> = process.env
): ReviewerConfig | null {
  const email = env.REVIEWER_EMAIL?.trim().toLowerCase();
  const password = env.REVIEWER_PASSWORD;
  if (!email || !email.includes("@")) return null;
  if (!password || password.length < MIN_PASSWORD_LENGTH) return null;
  return { email, password };
}

function digest(value: string): Buffer {
  return createHash("sha256").update(value, "utf8").digest();
}

export function checkReviewerCredentials(
  email: unknown,
  password: unknown,
  config: ReviewerConfig | null = getReviewerConfig()
): boolean {
  if (!config) return false;
  if (typeof email !== "string" || typeof password !== "string") return false;
  const emailOk = email.trim().toLowerCase() === config.email;
  const passwordOk = timingSafeEqual(digest(password), digest(config.password));
  return emailOk && passwordOk;
}
