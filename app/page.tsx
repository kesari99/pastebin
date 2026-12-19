"use client";

import { useState } from "react";
import styles from "./page.module.css";

type Result = { id: string; url: string };

export default function Home() {
  const [content, setContent] = useState("");
  const [ttl, setTtl] = useState("");
  const [maxViews, setMaxViews] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setError(null);
    setResult(null);
    setSubmitting(true);

    const body: Record<string, unknown> = { content };
    if (ttl !== "") body.ttl_seconds = Number(ttl);
    if (maxViews !== "") body.max_views = Number(maxViews);

    try {
      const res = await fetch("/api/pastes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Could not create the paste");
      } else {
        setResult(data);
        setContent("");
      }
    } catch {
      setError("Could not reach the server");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className={styles.main}>
      <h1 className={styles.title}>Pastebin Lite</h1>
      <p className={styles.meta}>Paste some text and get a link you can share.</p>

      <form onSubmit={handleSubmit} className={styles.form}>
        <label className={styles.label}>
          Content
          <textarea
            className={styles.textarea}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={12}
            required
          />
        </label>

        <div className={styles.row}>
          <label className={styles.label}>
            Expires after (seconds)
            <input
              className={styles.input}
              type="number"
              min={1}
              step={1}
              placeholder="Never"
              value={ttl}
              onChange={(e) => setTtl(e.target.value)}
            />
          </label>
          <label className={styles.label}>
            Maximum views
            <input
              className={styles.input}
              type="number"
              min={1}
              step={1}
              placeholder="Unlimited"
              value={maxViews}
              onChange={(e) => setMaxViews(e.target.value)}
            />
          </label>
        </div>

        <button className={styles.button} type="submit" disabled={submitting}>
          {submitting ? "Creating…" : "Create paste"}
        </button>
      </form>

      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}

      {result && (
        <div className={styles.result}>
          <span>Your paste is ready:</span>
          <a href={result.url} className={styles.link}>
            {result.url}
          </a>
        </div>
      )}
    </main>
  );
}
