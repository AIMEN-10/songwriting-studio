"use client";
import { useState } from "react";

export default function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  return (
    <button
      type="button"
      onClick={async () => {
        await navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }}
      className="rounded-md border border-line bg-sheet px-3 py-1 text-sm font-medium text-ink hover:border-accent hover:text-accent-deep"
    >
      {copied ? "Copied" : "Copy"}
    </button>
  );
}