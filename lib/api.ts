import { PasteUnavailableError, ValidationError } from "./errors";

export function jsonError(status: number, message: string): Response {
  return Response.json({ error: message }, { status });
}

function toErrorResponse(err: unknown): Response {
  if (err instanceof ValidationError) return jsonError(400, err.message);
  if (err instanceof PasteUnavailableError) return jsonError(404, err.message);
  console.error("Unhandled API error", err);
  return jsonError(500, "Internal server error");
}

// Decorator: wraps a route handler so domain errors become JSON responses in
// one place, and handlers contain only the success path.
export function withErrorHandling<Args extends unknown[]>(
  handler: (...args: Args) => Promise<Response>
): (...args: Args) => Promise<Response> {
  return async (...args) => {
    try {
      return await handler(...args);
    } catch (err) {
      return toErrorResponse(err);
    }
  };
}

export async function readJsonBody(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    throw new ValidationError("Request body must be valid JSON");
  }
}

// The public origin of the incoming request, so generated links are correct
// on localhost, on Vercel, and behind any proxy.
export function requestOrigin(request: Request): string {
  const url = new URL(request.url);
  const host =
    request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? url.host;
  const protocol =
    request.headers.get("x-forwarded-proto")?.split(",")[0].trim() ??
    url.protocol.replace(":", "");
  return `${protocol}://${host}`;
}
