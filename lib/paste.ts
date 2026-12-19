// Domain types for a paste, plus the one pure rule that derives what a
// reader is shown from what is stored.

export type NewPaste = {
  id: string;
  content: string;
  createdAt: Date;
  expiresAt: Date | null; // null = never expires by time
  maxViews: number | null; // null = unlimited views
};

export type StoredPaste = {
  content: string;
  expiresAt: Date | null;
  maxViews: number | null;
  viewCount: number;
};

// The JSON shape returned by the API.
export type PasteView = {
  content: string;
  remaining_views: number | null;
  expires_at: string | null;
};

export function toPasteView(paste: StoredPaste): PasteView {
  return {
    content: paste.content,
    remaining_views:
      paste.maxViews === null ? null : Math.max(0, paste.maxViews - paste.viewCount),
    expires_at: paste.expiresAt === null ? null : paste.expiresAt.toISOString(),
  };
}
