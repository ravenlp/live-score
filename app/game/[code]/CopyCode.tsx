"use client";

import { useState } from "react";

export function CopyCode({ code, className }: { code: string; className?: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    const url = `${window.location.origin}/?code=${code}`;
    await navigator.clipboard.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <button
      onClick={handleCopy}
      title="Click to copy invite link"
      className={`relative cursor-pointer select-none transition-opacity active:opacity-70 ${className ?? ""}`}
    >
      {copied ? (
        <span className="text-score-text text-sm tracking-widest animate-pulse">
          COPIED!
        </span>
      ) : (
        <span className="wood-screen px-3 py-1 text-score-text tracking-[0.2em] inline-block">
          {code}
        </span>
      )}
    </button>
  );
}
