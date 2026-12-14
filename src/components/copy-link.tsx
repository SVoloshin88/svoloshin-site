"use client";

import { useState } from "react";

export function CopyLink({ label = "Скопировать ссылку" }: { label?: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex items-center gap-2 border border-line bg-white/[0.035] px-4 py-2 text-xs uppercase tracking-[0.14em] text-ink-2 transition-colors hover:border-clay hover:text-clay"
    >
      <svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true">
        <rect x="5.5" y="5.5" width="9" height="9" stroke="currentColor" />
        <path d="M10.5 3.5h-8v8" stroke="currentColor" />
      </svg>
      {copied ? "Ссылка скопирована" : label}
    </button>
  );
}
