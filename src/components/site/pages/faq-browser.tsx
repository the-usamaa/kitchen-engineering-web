"use client";

import { useMemo, useState } from "react";

import type { Faq } from "@/content/faqs";

/** Searchable, filterable FAQ accordion built on native <details>. */
export function FaqBrowser({ faqs }: { faqs: Faq[] }) {
  const [topic, setTopic] = useState("All");
  const [query, setQuery] = useState("");
  const topics = useMemo(
    () => ["All", ...new Set(faqs.map((f) => f.category ?? "General"))],
    [faqs],
  );
  const needle = query.trim().toLowerCase();
  const shown = faqs.filter(
    (f) =>
      (topic === "All" || (f.category ?? "General") === topic) &&
      (!needle || `${f.question} ${f.answer}`.toLowerCase().includes(needle)),
  );

  return (
    <>
      <div style={{ maxWidth: 560, marginBottom: 56 }}>
        <label className="pg-fl" htmlFor="faq-q" style={{ display: "block", marginBottom: 10 }}>
          Search questions
        </label>
        <input
          id="faq-q"
          type="search"
          className="pg-input"
          placeholder="Try delivery, price, warranty"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>
      <div className="pg-faq-layout">
        <aside>
          <p className="site-label" style={{ marginBottom: 16 }}>
            Topics
          </p>
          <div className="pg-tabs">
            {topics.map((t) => (
              <button key={t} type="button" aria-pressed={t === topic} onClick={() => setTopic(t)}>
                {t}
              </button>
            ))}
          </div>
        </aside>
        <div aria-live="polite">
          {shown.map((f) => (
            <details key={f.question} className="pg-details">
              <summary>
                <span className="cat">{f.category ?? "General"}</span>
                {f.question}
              </summary>
              <p>{f.answer}</p>
            </details>
          ))}
          {shown.length === 0 && (
            <p className="pg-muted">No match. Message us and we&rsquo;ll answer it.</p>
          )}
        </div>
      </div>
    </>
  );
}
