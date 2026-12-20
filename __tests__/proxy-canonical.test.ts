import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { NextRequest } from "next/server";

vi.mock("next-auth/jwt", () => ({ getToken: vi.fn(async () => null) }));

import { proxy } from "../proxy";

const ORIGINAL = process.env.NEXTAUTH_URL;

describe("canonical host redirect", () => {
  beforeEach(() => {
    process.env.NEXTAUTH_URL = "https://app.wusulhub.online";
  });
  afterEach(() => {
    process.env.NEXTAUTH_URL = ORIGINAL;
  });

  it("moves pages from the Render host to the custom domain", async () => {
    const req = new NextRequest("https://openinstadm-ohnv.onrender.com/campaigns?x=1", {
      headers: { host: "openinstadm-ohnv.onrender.com" },
    });
    const res = await proxy(req);
    expect(res.status).toBe(308);
    expect(res.headers.get("location")).toBe("https://app.wusulhub.online/campaigns?x=1");
  });

  it("leaves the custom domain alone", async () => {
    const req = new NextRequest("https://app.wusulhub.online/login", {
      headers: { host: "app.wusulhub.online" },
    });
    const res = await proxy(req);
    expect(res.status).toBe(200);
  });
});
