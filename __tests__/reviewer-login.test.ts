import { describe, it, expect } from "vitest";
import { checkReviewerCredentials, getReviewerConfig } from "../lib/reviewer-login";

const config = { email: "reviewer@example.com", password: "long-enough-pass" };

describe("reviewer login", () => {
  it("is off unless both values are set and the password is long", () => {
    expect(getReviewerConfig({})).toBeNull();
    expect(getReviewerConfig({ REVIEWER_EMAIL: "a@b.c", REVIEWER_PASSWORD: "short" })).toBeNull();
    expect(
      getReviewerConfig({ REVIEWER_EMAIL: " Reviewer@Example.com ", REVIEWER_PASSWORD: "long-enough-pass" })
    ).toEqual(config);
  });
  it("accepts only the exact email and password", () => {
    expect(checkReviewerCredentials("REVIEWER@example.com", "long-enough-pass", config)).toBe(true);
    expect(checkReviewerCredentials("other@example.com", "long-enough-pass", config)).toBe(false);
    expect(checkReviewerCredentials("reviewer@example.com", "wrong-password!!", config)).toBe(false);
    expect(checkReviewerCredentials(undefined, undefined, config)).toBe(false);
    expect(checkReviewerCredentials("reviewer@example.com", "long-enough-pass", null)).toBe(false);
  });
});
