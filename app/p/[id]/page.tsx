import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { clockForRequest } from "@/lib/clock";
import { PasteUnavailableError } from "@/lib/errors";
import type { PasteView } from "@/lib/paste";
import { pasteService } from "@/lib/services";
import styles from "../../page.module.css";

export const metadata: Metadata = { title: "Paste | Pastebin Lite" };

// Render on every request so an expired paste is never served from a cache.
export const dynamic = "force-dynamic";

async function loadPasteOr404(id: string): Promise<PasteView> {
  try {
    return await pasteService.preview(id, clockForRequest(await headers()));
  } catch (err) {
    if (err instanceof PasteUnavailableError) notFound();
    throw err;
  }
}

export default async function PastePage({ params }: PageProps<"/p/[id]">) {
  const { id } = await params;
  const paste = await loadPasteOr404(id);

  return (
    <main className={styles.main}>
      <h1 className={styles.title}>Paste</h1>
      <p className={styles.meta}>
        {paste.expires_at ? `Expires ${paste.expires_at}` : "No time limit"}
        {" · "}
        {paste.remaining_views === null
          ? "Unlimited views"
          : `${paste.remaining_views} API view(s) remaining`}
      </p>
      {/* React escapes text content, so pasted HTML or scripts never execute. */}
      <pre className={styles.paste}>{paste.content}</pre>
      <Link href="/" className={styles.link} prefetch={false}>
        Create a new paste
      </Link>
    </main>
  );
}
