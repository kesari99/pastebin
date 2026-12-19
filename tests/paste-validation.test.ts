import { describe, expect, it } from "vitest";
import { ValidationError } from "../lib/errors";
import { MAX_CONTENT_LENGTH, parseCreatePasteRequest } from "../lib/paste-validation";

describe("parseCreatePasteRequest", () => {
  it("accepts content alone and defaults the limits to none", () => {
    expect(parseCreatePasteRequest({ content: "hello" })).toEqual({
      content: "hello",
      ttlSeconds: null,
      maxViews: null,
    });
  });

  it("accepts both optional limits", () => {
    expect(parseCreatePasteRequest({ content: "a", ttl_seconds: 60, max_views: 5 })).toEqual({
      content: "a",
      ttlSeconds: 60,
      maxViews: 5,
    });
  });

  it("keeps content exactly as given, including surrounding whitespace", () => {
    expect(parseCreatePasteRequest({ content: "  a\n" }).content).toBe("  a\n");
  });

  it.each([
    ["a non-object body", "text"],
    ["an array body", []],
    ["null", null],
    ["missing content", {}],
    ["empty content", { content: "" }],
    ["whitespace-only content", { content: "   " }],
    ["non-string content", { content: 123 }],
    ["oversized content", { content: "a".repeat(MAX_CONTENT_LENGTH + 1) }],
    ["zero ttl_seconds", { content: "a", ttl_seconds: 0 }],
    ["fractional ttl_seconds", { content: "a", ttl_seconds: 1.5 }],
    ["string ttl_seconds", { content: "a", ttl_seconds: "60" }],
    ["negative max_views", { content: "a", max_views: -1 }],
    ["string max_views", { content: "a", max_views: "3" }],
    ["max_views beyond the database limit", { content: "a", max_views: 2 ** 31 }],
  ])("rejects %s", (_label, body) => {
    expect(() => parseCreatePasteRequest(body)).toThrow(ValidationError);
  });
});
