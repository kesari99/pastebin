import type { NewPaste, StoredPaste } from "../lib/paste";
import type { PasteRepository } from "../lib/paste-repository";

// Test double that follows the same availability rules as the SQL version.
export class InMemoryPasteRepository implements PasteRepository {
  private readonly pastes = new Map<string, StoredPaste>();

  async insert(paste: NewPaste): Promise<void> {
    this.pastes.set(paste.id, {
      content: paste.content,
      expiresAt: paste.expiresAt,
      maxViews: paste.maxViews,
      viewCount: 0,
    });
  }

  async findAvailable(id: string, at: Date): Promise<StoredPaste | null> {
    const paste = this.pastes.get(id);
    if (!paste || !isAvailable(paste, at)) return null;
    return { ...paste };
  }

  async consumeView(id: string, at: Date): Promise<StoredPaste | null> {
    const paste = this.pastes.get(id);
    if (!paste || !isAvailable(paste, at)) return null;
    paste.viewCount += 1;
    return { ...paste };
  }
}

function isAvailable(paste: StoredPaste, at: Date): boolean {
  const notExpired = paste.expiresAt === null || paste.expiresAt > at;
  const hasViewsLeft = paste.maxViews === null || paste.viewCount < paste.maxViews;
  return notExpired && hasViewsLeft;
}
