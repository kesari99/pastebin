import { beforeEach, describe, expect, it } from "vitest";
import { FixedClock } from "../lib/clock";
import { PasteUnavailableError } from "../lib/errors";
import { PasteService } from "../lib/paste-service";
import { InMemoryPasteRepository } from "./in-memory-paste-repository";

const START_MS = Date.UTC(2026, 0, 1);
const atStart = new FixedClock(START_MS);
const secondsLater = (seconds: number) => new FixedClock(START_MS + seconds * 1000);

describe("PasteService", () => {
  let service: PasteService;

  beforeEach(() => {
    let nextId = 0;
    service = new PasteService(new InMemoryPasteRepository(), () => `id-${++nextId}`);
  });

  it("returns the stored content for a paste with no limits", async () => {
    const id = await service.create({ content: "hello", ttlSeconds: null, maxViews: null }, atStart);

    expect(await service.view(id, atStart)).toEqual({
      content: "hello",
      remaining_views: null,
      expires_at: null,
    });
  });

  it("reports the expiry time as created time plus the TTL", async () => {
    const id = await service.create({ content: "x", ttlSeconds: 60, maxViews: null }, atStart);

    const paste = await service.view(id, atStart);

    expect(paste.expires_at).toBe("2026-01-01T00:01:00.000Z");
  });

  it("serves a paste one second before its TTL ends", async () => {
    const id = await service.create({ content: "x", ttlSeconds: 60, maxViews: null }, atStart);

    await expect(service.view(id, secondsLater(59))).resolves.toBeDefined();
  });

  it("refuses a paste at the exact moment its TTL ends", async () => {
    const id = await service.create({ content: "x", ttlSeconds: 60, maxViews: null }, atStart);

    await expect(service.view(id, secondsLater(60))).rejects.toThrow(PasteUnavailableError);
  });

  it("counts down remaining views on each view", async () => {
    const id = await service.create({ content: "x", ttlSeconds: null, maxViews: 2 }, atStart);

    const first = await service.view(id, atStart);
    const second = await service.view(id, atStart);

    expect([first.remaining_views, second.remaining_views]).toEqual([1, 0]);
  });

  it("refuses a paste once its views are used up", async () => {
    const id = await service.create({ content: "x", ttlSeconds: null, maxViews: 1 }, atStart);
    await service.view(id, atStart);

    await expect(service.view(id, atStart)).rejects.toThrow(PasteUnavailableError);
  });

  it("does not count a preview as a view", async () => {
    const id = await service.create({ content: "x", ttlSeconds: null, maxViews: 1 }, atStart);

    await service.preview(id, atStart);
    await service.preview(id, atStart);

    expect((await service.view(id, atStart)).remaining_views).toBe(0);
  });

  it("refuses a preview once views are used up", async () => {
    const id = await service.create({ content: "x", ttlSeconds: null, maxViews: 1 }, atStart);
    await service.view(id, atStart);

    await expect(service.preview(id, atStart)).rejects.toThrow(PasteUnavailableError);
  });

  it("expires by time even when views remain", async () => {
    const id = await service.create({ content: "x", ttlSeconds: 10, maxViews: 5 }, atStart);

    await expect(service.view(id, secondsLater(11))).rejects.toThrow(PasteUnavailableError);
  });

  it("refuses an unknown id", async () => {
    await expect(service.view("missing", atStart)).rejects.toThrow(PasteUnavailableError);
  });
});
