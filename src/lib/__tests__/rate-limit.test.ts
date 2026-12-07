import { describe, expect, it } from "vitest";
import { checkRateLimit } from "../rate-limit";

describe("Rate Limiter", () => {
  it("allows requests up to maxRequests and blocks subsequent requests in the window", () => {
    const store = new Map();
    const config = { windowMs: 60_000, maxRequests: 3 };
    const t0 = 1_000_000;

    expect(checkRateLimit("login:1.2.3.4", config, t0, store)).toEqual({
      allowed: true,
      remaining: 2,
      retryAfterSeconds: 0,
    });
    expect(checkRateLimit("login:1.2.3.4", config, t0 + 100, store).allowed).toBe(
      true
    );
    expect(checkRateLimit("login:1.2.3.4", config, t0 + 200, store)).toEqual({
      allowed: true,
      remaining: 0,
      retryAfterSeconds: 0,
    });

    const blocked = checkRateLimit("login:1.2.3.4", config, t0 + 300, store);
    expect(blocked.allowed).toBe(false);
    expect(blocked.remaining).toBe(0);
    expect(blocked.retryAfterSeconds).toBeGreaterThan(0);
  });

  it("resets once the sliding window passes", () => {
    const store = new Map();
    const config = { windowMs: 10_000, maxRequests: 1 };
    const t0 = 1_000_000;

    expect(checkRateLimit("signup:5.6.7.8", config, t0, store).allowed).toBe(
      true
    );
    expect(
      checkRateLimit("signup:5.6.7.8", config, t0 + 5000, store).allowed
    ).toBe(false);
    expect(
      checkRateLimit("signup:5.6.7.8", config, t0 + 10_001, store).allowed
    ).toBe(true);
  });
});
