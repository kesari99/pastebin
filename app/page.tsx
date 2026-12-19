import { CreatePasteForm } from "@/components/create-paste-form";
import { SiteShell } from "@/components/site-shell";

export default function HomePage() {
  return (
    <SiteShell>
      <CreatePasteForm />
    </SiteShell>
  );
}
