import { query } from "./db";
import type { NewPaste, StoredPaste } from "./paste";

// Repository pattern: the service depends on this interface, not on Postgres
// (dependency inversion). Tests supply an in-memory implementation.
//
// A paste is "available" at a given time when it has not expired and still
// has views left. Both lookups return null for anything else.
export interface PasteRepository {
  insert(paste: NewPaste): Promise<void>;
  findAvailable(id: string, at: Date): Promise<StoredPaste | null>;
  // Must check availability and count the view as one atomic step.
  consumeView(id: string, at: Date): Promise<StoredPaste | null>;
}

type PasteRow = {
  content: string;
  expires_at: Date | null;
  max_views: number | null;
  view_count: number;
};

function toStoredPaste(row: PasteRow): StoredPaste {
  return {
    content: row.content,
    expiresAt: row.expires_at,
    maxViews: row.max_views,
    viewCount: row.view_count,
  };
}

const IS_AVAILABLE = `
  id = $1
  AND (expires_at IS NULL OR expires_at > $2)
  AND (max_views IS NULL OR view_count < max_views)`;

const RETURNED_COLUMNS = "content, expires_at, max_views, view_count";

export class PostgresPasteRepository implements PasteRepository {
  async insert(paste: NewPaste): Promise<void> {
    await query(
      `INSERT INTO pastes (id, content, created_at, expires_at, max_views)
       VALUES ($1, $2, $3, $4, $5)`,
      [paste.id, paste.content, paste.createdAt, paste.expiresAt, paste.maxViews]
    );
  }

  async findAvailable(id: string, at: Date): Promise<StoredPaste | null> {
    const rows = await query<PasteRow>(
      `SELECT ${RETURNED_COLUMNS} FROM pastes WHERE ${IS_AVAILABLE}`,
      [id, at]
    );
    return rows.length === 0 ? null : toStoredPaste(rows[0]);
  }

  // The availability check and the increment are one UPDATE statement, so two
  // concurrent requests can never both take the last remaining view.
  async consumeView(id: string, at: Date): Promise<StoredPaste | null> {
    const rows = await query<PasteRow>(
      `UPDATE pastes SET view_count = view_count + 1
       WHERE ${IS_AVAILABLE}
       RETURNING ${RETURNED_COLUMNS}`,
      [id, at]
    );
    return rows.length === 0 ? null : toStoredPaste(rows[0]);
  }
}
