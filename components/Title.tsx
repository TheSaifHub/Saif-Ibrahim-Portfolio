import { ViewTransition, type ReactNode } from "react";

/** A project name that travels between the homepage and its case study, where the browser supports View Transitions. */
export default function Title({ name, children }: { name: string; children: ReactNode }) {
  return <ViewTransition name={`title-${name}`} share="title" default="none">{children}</ViewTransition>;
}
