"use client";
import { useState, type FormEvent } from "react";
import { site } from "@/lib/site";

/** Sends to Netlify Forms. The form is registered by public/__forms.html. */
export default function ContactForm() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "failed">("idle");
  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    setStatus("sending");
    try {
      const body = new URLSearchParams(new FormData(form) as unknown as Record<string, string>).toString();
      const res = await fetch("/__forms.html", { method: "POST", headers: { "Content-Type": "application/x-www-form-urlencoded" }, body });
      if (!res.ok) throw new Error();
      form.reset();
      setStatus("sent");
    } catch {
      setStatus("failed");
    }
  }
  return (
    <form name="contact" method="POST" action="/__forms.html" onSubmit={send}>
      <input type="hidden" name="form-name" value="contact" />
      <p className="trap" aria-hidden="true"><label>Leave this empty <input name="company-site" tabIndex={-1} autoComplete="off" /></label></p>
      <label htmlFor="f-name">Your name</label><input id="f-name" name="name" autoComplete="name" required />
      <label htmlFor="f-email">Your email</label><input id="f-email" name="email" type="email" autoComplete="email" required />
      <label htmlFor="f-msg">Message</label><textarea id="f-msg" name="message" rows={5} required />
      <button className="btn" type="submit" disabled={status === "sending"}>{status === "sending" ? "Sending…" : "Send message"}</button>
      <p role="status">
        {status === "sent" && "Message sent. I’ll reply by email."}
        {status === "failed" && `The message didn’t send. Please email ${site.email} instead.`}
      </p>
    </form>
  );
}
