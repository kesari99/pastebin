"use client";

import { useState } from "react";
import { CircleAlert, CircleCheck, ExternalLink, Eye, Loader2, Timer } from "lucide-react";
import { CopyButton } from "@/components/copy-button";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

type CreatedPaste = { id: string; url: string };

type CreatePasteBody = {
  content: string;
  ttl_seconds?: number;
  max_views?: number;
};

function buildRequestBody(content: string, ttl: string, maxViews: string): CreatePasteBody {
  const body: CreatePasteBody = { content };
  if (ttl !== "") body.ttl_seconds = Number(ttl);
  if (maxViews !== "") body.max_views = Number(maxViews);
  return body;
}

async function createPaste(body: CreatePasteBody): Promise<CreatedPaste> {
  const response = await fetch("/api/pastes", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.error ?? "Could not create the paste");
  }
  return data;
}

export function CreatePasteForm() {
  const [content, setContent] = useState("");
  const [ttl, setTtl] = useState("");
  const [maxViews, setMaxViews] = useState("");
  const [created, setCreated] = useState<CreatedPaste | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setCreated(null);
    setSubmitting(true);
    try {
      setCreated(await createPaste(buildRequestBody(content, ttl, maxViews)));
      setContent("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not reach the server");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <form onSubmit={handleSubmit} className="contents">
          <CardHeader>
            <CardTitle className="text-xl">New paste</CardTitle>
            <CardDescription>
              Paste some text and get a link you can share. Limits are optional.
            </CardDescription>
          </CardHeader>

          <CardContent className="flex flex-col gap-5">
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="content">Content</Label>
                <span className="text-xs text-muted-foreground tabular-nums">
                  {content.length.toLocaleString()} characters
                </span>
              </div>
              <Textarea
                id="content"
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Paste your text here…"
                className="min-h-56 font-mono text-sm"
                required
              />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="flex flex-col gap-2">
                <Label htmlFor="ttl">
                  <Timer className="size-3.5 text-muted-foreground" />
                  Expires after (seconds)
                </Label>
                <Input
                  id="ttl"
                  type="number"
                  min={1}
                  step={1}
                  placeholder="Never"
                  value={ttl}
                  onChange={(e) => setTtl(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-2">
                <Label htmlFor="max-views">
                  <Eye className="size-3.5 text-muted-foreground" />
                  Maximum views
                </Label>
                <Input
                  id="max-views"
                  type="number"
                  min={1}
                  step={1}
                  placeholder="Unlimited"
                  value={maxViews}
                  onChange={(e) => setMaxViews(e.target.value)}
                />
              </div>
            </div>

            {error && (
              <p
                role="alert"
                className="flex items-center gap-2 rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive"
              >
                <CircleAlert className="size-4 shrink-0" />
                {error}
              </p>
            )}
          </CardContent>

          <CardFooter className="justify-end">
            <Button type="submit" disabled={submitting}>
              {submitting && <Loader2 className="animate-spin" />}
              {submitting ? "Creating…" : "Create paste"}
            </Button>
          </CardFooter>
        </form>
      </Card>

      {created && (
        <Card className="border-emerald-500/40">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <CircleCheck className="size-4 text-emerald-600 dark:text-emerald-400" />
              Your paste is ready
            </CardTitle>
            <CardDescription>Anyone with this link can view it.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <code className="flex-1 truncate rounded-lg border bg-muted px-3 py-2 font-mono text-sm">
              {created.url}
            </code>
            <div className="flex gap-2">
              <CopyButton text={created.url} label="Copy link" />
              <a
                href={created.url}
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                <ExternalLink />
                Open
              </a>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
