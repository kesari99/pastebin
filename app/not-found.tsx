import Link from "next/link";
import { FileX } from "lucide-react";
import { SiteShell } from "@/components/site-shell";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

export default function NotFound() {
  return (
    <SiteShell>
      <Card>
        <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
          <span className="flex size-12 items-center justify-center rounded-full bg-muted">
            <FileX className="size-6 text-muted-foreground" />
          </span>
          <h1 className="text-xl font-semibold">Paste not found</h1>
          <p className="max-w-sm text-sm text-muted-foreground">
            This paste does not exist, has expired, or has reached its view limit.
          </p>
          <Link href="/" prefetch={false} className={buttonVariants({ className: "mt-2" })}>
            Create a new paste
          </Link>
        </CardContent>
      </Card>
    </SiteShell>
  );
}
