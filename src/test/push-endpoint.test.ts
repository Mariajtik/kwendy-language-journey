import { describe, expect, it } from "vitest";
import { isAllowedPushEndpoint } from "../../supabase/functions/_shared/push-endpoint";

describe("push delivery destinations", () => {
  it("allows HTTPS endpoints from supported push providers", () => {
    expect(isAllowedPushEndpoint("https://fcm.googleapis.com/fcm/send/token")).toBe(true);
    expect(isAllowedPushEndpoint("https://updates.push.services.mozilla.com/wpush/token")).toBe(true);
    expect(isAllowedPushEndpoint("https://web.push.apple.com/token")).toBe(true);
  });

  it("rejects insecure, private, and unapproved destinations", () => {
    expect(isAllowedPushEndpoint("http://fcm.googleapis.com/fcm/send/token")).toBe(false);
    expect(isAllowedPushEndpoint("https://127.0.0.1/internal")).toBe(false);
    expect(isAllowedPushEndpoint("https://example.com/push")).toBe(false);
    expect(isAllowedPushEndpoint("not-a-url")).toBe(false);
  });
});