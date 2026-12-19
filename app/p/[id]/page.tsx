import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Eye, Plus, Timer } from "lucide-react";
import { CopyButton } from "@/components/copy-button";
import { SiteShell } from "@/components/site-shell";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardAction, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { clockForRequest } from "@/lib/clock";
import { PasteUnavailableError } from "@/lib/errors";
import type { PasteView } from "@/lib/paste";
import { pasteService } from "@/lib/services";

export const metadata: Metadata = { title: "Paste | Pastebin Lite" };

// Render on every request so an expired paste is never served from a cache.
export const dynamic = "force-dynamic";

// Opening the page counts as one view, the same as an API fetch.
async function viewPasteOr404(id: string): Promise<PasteView> {
  try {
    return await pasteService.view(id, clockForRequest(await headers()));
  } catch (err) {
    if (err instanceof PasteUnavailableError) notFound();
    throw err;
  }
}

function expiryLabel(expiresAt: string | null): string {
  if (expiresAt === null) return "No time limit";
  return `Expires ${expiresAt.replace("T", " ").replace(/\.\d{3}Z$/, " UTC")}`;
}

function viewsLabel(remainingViews: number | null): string {
  if (remainingViews === null) return "Unlimited views";
  return `${remainingViews} ${remainingViews === 1 ? "view" : "views"} left`;
}

export default async function PastePage({ params }: PageProps<"/p/[id]">) {
  const { id } = await params;
  const paste = await viewPasteOr404(id);

  return (
    <SiteShell>
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Paste</CardTitle>
          <CardAction>
            <CopyButton text={paste.content} label="Copy text" />
          </CardAction>
          <div className="flex flex-wrap gap-2">
            <Badge variant="secondary">
              <Timer />
              {expiryLabel(paste.expires_at)}
            </Badge>
            <Badge variant="secondary">
              <Eye />
              {viewsLabel(paste.remaining_views)}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          {/* React escapes text content, so pasted HTML or scripts never execute. */}
          <pre className="overflow-x-auto rounded-lg border bg-muted p-4 font-mono text-sm leading-relaxed break-words whitespace-pre-wrap">
            {paste.content}
          </pre>
        </CardContent>
      </Card>

      <div className="mt-6 flex justify-center">
        <Link href="/" prefetch={false} className={buttonVariants({ variant: "ghost" })}>
          <Plus />
          Create a new paste
        </Link>
      </div>
    </SiteShell>
  );
}
