import { ValidationError } from "./errors";

export const MAX_CONTENT_LENGTH = 1_000_000;
export const MAX_TTL_SECONDS = 100 * 365 * 24 * 60 * 60;
export const MAX_VIEWS = 2_147_483_647; // Postgres INTEGER upper bound

export type CreatePasteRequest = {
  content: string;
  ttlSeconds: number | null;
  maxViews: number | null;
};

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function parseContent(value: unknown): string {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new ValidationError("content is required and must be a non-empty string");
  }
  if (value.length > MAX_CONTENT_LENGTH) {
    throw new ValidationError(`content must be at most ${MAX_CONTENT_LENGTH} characters`);
  }
  return value;
}

function parseOptionalPositiveInt(value: unknown, name: string, max: number): number | null {
  if (value === undefined || value === null) return null;
  if (typeof value !== "number" || !Number.isInteger(value) || value < 1) {
    throw new ValidationError(`${name} must be an integer >= 1`);
  }
  if (value > max) {
    throw new ValidationError(`${name} must be <= ${max}`);
  }
  return value;
}

// Turns an untrusted JSON body into a typed request, or throws ValidationError.
export function parseCreatePasteRequest(body: unknown): CreatePasteRequest {
  if (!isPlainObject(body)) {
    throw new ValidationError("Request body must be a JSON object");
  }
  return {
    content: parseContent(body.content),
    ttlSeconds: parseOptionalPositiveInt(body.ttl_seconds, "ttl_seconds", MAX_TTL_SECONDS),
    maxViews: parseOptionalPositiveInt(body.max_views, "max_views", MAX_VIEWS),
  };
}
