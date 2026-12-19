import type { Clock } from "./clock";
import { PasteUnavailableError } from "./errors";
import { toPasteView, type PasteView, type StoredPaste } from "./paste";
import type { PasteRepository } from "./paste-repository";
import type { CreatePasteRequest } from "./paste-validation";

export type IdGenerator = () => string;

// The application's use cases. Storage and ID generation are injected, and
// each call receives the clock for its request, so every rule here can be
// unit-tested without a database or real time.
export class PasteService {
  constructor(
    private readonly repository: PasteRepository,
    private readonly generateId: IdGenerator
  ) {}

  async create(request: CreatePasteRequest, clock: Clock): Promise<string> {
    const nowMs = clock.nowMs();
    const id = this.generateId();
    await this.repository.insert({
      id,
      content: request.content,
      createdAt: new Date(nowMs),
      expiresAt:
        request.ttlSeconds === null ? null : new Date(nowMs + request.ttlSeconds * 1000),
      maxViews: request.maxViews,
    });
    return id;
  }

  // Returns the paste and counts one view.
  async view(id: string, clock: Clock): Promise<PasteView> {
    const paste = await this.repository.consumeView(id, new Date(clock.nowMs()));
    return toPasteView(requireAvailable(paste));
  }

  // Returns the paste without counting a view.
  async preview(id: string, clock: Clock): Promise<PasteView> {
    const paste = await this.repository.findAvailable(id, new Date(clock.nowMs()));
    return toPasteView(requireAvailable(paste));
  }
}

function requireAvailable(paste: StoredPaste | null): StoredPaste {
  if (paste === null) throw new PasteUnavailableError();
  return paste;
}
