import { describe, it, expect } from "vitest";
import { createHmac } from "crypto";
import { parseSignedRequest } from "../lib/meta/signed-request";

function b64url(buf: Buffer) {
  return buf.toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function sign(payload: object, secret: string) {
  const p = b64url(Buffer.from(JSON.stringify(payload)));
  const sig = b64url(createHmac("sha256", secret).update(p).digest());
  return `${sig}.${p}`;
}

describe("parseSignedRequest", () => {
  it("accepts a request signed with the app secret", () => {
    const req = sign({ user_id: "123", algorithm: "HMAC-SHA256" }, "s3cret");
    expect(parseSignedRequest(req, ["s3cret"])?.user_id).toBe("123");
  });
  it("rejects a wrong signature", () => {
    const req = sign({ user_id: "123", algorithm: "HMAC-SHA256" }, "other");
    expect(parseSignedRequest(req, ["s3cret"])).toBeNull();
  });
  it("rejects garbage", () => {
    expect(parseSignedRequest("abc", ["s3cret"])).toBeNull();
    expect(parseSignedRequest(null, ["s3cret"])).toBeNull();
  });
});
