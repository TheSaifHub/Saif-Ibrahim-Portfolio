"use client";

/** Runs before the first paint. On later client renders it becomes inert text, so React doesn't warn. */
export default function InlineScript({ html }: { html: string }) {
  return <script type={typeof window === "undefined" ? "text/javascript" : "text/plain"} suppressHydrationWarning dangerouslySetInnerHTML={{ __html: html }} />;
}
