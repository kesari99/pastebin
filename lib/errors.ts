// Errors the domain layer raises. The API layer decides which HTTP status
// each one maps to (see lib/api.ts).

export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ValidationError";
  }
}

// Raised when a paste is missing, expired, or out of views. Callers are
// deliberately not told which, so a paste's existence is never leaked.
export class PasteUnavailableError extends Error {
  constructor() {
    super("Paste not found");
    this.name = "PasteUnavailableError";
  }
}
