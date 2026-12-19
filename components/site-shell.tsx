import Link from "next/link";
import { ClipboardList } from "lucide-react";

// Shared page frame: brand header, centred content column, footer.
export function SiteShell({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-svh flex-col bg-muted/40">
      <header className="border-b bg-background">
        <div className="mx-auto flex h-14 w-full max-w-3xl items-center px-4">
          <Link href="/" prefetch={false} className="flex items-center gap-2 font-semibold">
            <span className="flex size-7 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <ClipboardList className="size-4" />
            </span>
            Pastebin Lite
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10">{children}</main>

      <footer className="border-t bg-background">
        <div className="mx-auto w-full max-w-3xl px-4 py-4 text-xs text-muted-foreground">
          Pastes can expire by time, by view count, or both.
        </div>
      </footer>
    </div>
  );
}
