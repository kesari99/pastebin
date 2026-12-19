import { afterEach, describe, expect, it, vi } from "vitest";
import { clockForRequest, systemClock } from "../lib/clock";

const pinnedTo = (value: string) => new Headers({ "x-test-now-ms": value });

describe("clockForRequest", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("uses the header time when test mode is on", () => {
    vi.stubEnv("TEST_MODE", "1");

    expect(clockForRequest(pinnedTo("1700000000000")).nowMs()).toBe(1700000000000);
  });

  it("ignores the header when test mode is off", () => {
    vi.stubEnv("TEST_MODE", "0");

    expect(clockForRequest(pinnedTo("1700000000000"))).toBe(systemClock);
  });

  it("falls back to real time when the header is absent", () => {
    vi.stubEnv("TEST_MODE", "1");

    expect(clockForRequest(new Headers())).toBe(systemClock);
  });

  it("falls back to real time when the header is not a number", () => {
    vi.stubEnv("TEST_MODE", "1");

    expect(clockForRequest(pinnedTo("tomorrow"))).toBe(systemClock);
  });
});
