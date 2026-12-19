// Strategy pattern: expiry logic asks a Clock for the time and never reads
// Date.now() itself, so the source of "now" can be swapped per request.

export interface Clock {
  nowMs(): number;
}

export const systemClock: Clock = {
  nowMs: () => Date.now(),
};

export class FixedClock implements Clock {
  constructor(private readonly ms: number) {}

  nowMs(): number {
    return this.ms;
  }
}

const TEST_NOW_HEADER = "x-test-now-ms";

function isTestMode(): boolean {
  return process.env.TEST_MODE === "1";
}

function parseEpochMs(raw: string | null): number | null {
  if (raw === null || !/^\d+$/.test(raw.trim())) return null;
  const ms = Number(raw.trim());
  return Number.isSafeInteger(ms) ? ms : null;
}

// Chooses the clock for one request. In test mode a request may pin the
// current time with the x-test-now-ms header, which lets automated tests
// check expiry without waiting. Everything else gets the real clock.
export function clockForRequest(headers: Headers): Clock {
  if (!isTestMode()) return systemClock;
  const pinnedMs = parseEpochMs(headers.get(TEST_NOW_HEADER));
  return pinnedMs === null ? systemClock : new FixedClock(pinnedMs);
}
