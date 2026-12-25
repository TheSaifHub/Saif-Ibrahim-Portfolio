"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ComponentProps, MouseEvent } from "react";
import { goToSection, scrollToY } from "@/lib/motion";

/** Link to another page of this site, or a smooth scroll when the target is on the current page. */
export default function Go({ onClick, ...props }: ComponentProps<typeof Link>) {
  const path = usePathname();
  const click = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    const href = String(props.href), plain = !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0;
    if (e.defaultPrevented || !plain || path !== "/") return;
    if (href === "/") { e.preventDefault(); scrollToY(0); history.pushState(null, "", "/"); }
    else if (href.startsWith("/#") && goToSection(href.slice(2))) { e.preventDefault(); history.pushState(null, "", href); }
  };
  return <Link {...props} onClick={click} />;
}
