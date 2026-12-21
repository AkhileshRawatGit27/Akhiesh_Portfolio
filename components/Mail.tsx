import { useState } from "react";
import { Copy, Send, Mail as Envelope } from "lucide-react";
import { profile as p } from "@/lib/profile";
import { copy, desk } from "@/lib/desktop";
export default function Mail() {
  const [loading, set] = useState(false),
    [status, message] = useState(""),
    [link, fallback] = useState("");
  return (
    <form
      className="compose"
      onSubmit={async (e) => {
        e.preventDefault();
        if (loading) return;
        const form = e.currentTarget;
        const values = Object.fromEntries(new FormData(form)) as Record<
          string,
          string
        >;
        if (
          Object.entries(values).some(([k, v]) => k !== "website" && !v.trim())
        ) {
          message("Please fill in every field.");
          return;
        }
        const href =
          "mailto:" +
          p.email +
          "?subject=" +
          encodeURIComponent(values.subject) +
          "&body=" +
          encodeURIComponent(
            values.message + "\n\n" + values.name + " <" + values.email + ">",
          );
        set(true);
        message("");
        fallback("");
        try {
          const res = await fetch("/api/contact", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(values),
          });
          const data = await res.json();
          if (data.fallback) {
            fallback(href);
            message(
              "Finish sending in your email app. No email was sent by this site.",
            );
            window.location.href = href;
          } else if (res.ok && data.accepted) {
            form.reset();
            message("Message accepted by the mail service.");
            desk.notify("Message accepted for delivery");
          } else {
            fallback(href);
            message(data.error || "Unable to send. Try your email app.");
          }
        } catch {
          fallback(href);
          message("Could not confirm delivery. Please try your email app.");
        } finally {
          set(false);
        }
      }}
    >
      <div className="recipient">
        <b>{p.name}</b>
        <div>
          <a href={"mailto:" + p.email}>{p.email}</a>
          <button
            type="button"
            title="Copy email"
            aria-label="Copy email"
            onClick={() => copy(p.email)}
          >
            <Copy size={16} />
          </button>
        </div>
        <small>
          <a href={"tel:" + p.phone.replaceAll(" ", "")}>{p.phone}</a> ·{" "}
          {p.location}
        </small>
      </div>
      <label>
        Name
        <input name="name" required maxLength={80} autoComplete="name" />
      </label>
      <label>
        Email
        <input
          name="email"
          required
          type="email"
          maxLength={254}
          autoComplete="email"
        />
      </label>
      <label>
        Subject
        <input name="subject" required maxLength={140} />
      </label>
      <input
        name="website"
        aria-hidden="true"
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
      />
      <textarea
        aria-label="Message"
        name="message"
        placeholder="Write your message…"
        required
        maxLength={4000}
      />
      <div className="send">
        <button className="btn primary" disabled={loading}>
          <Send />
          {loading ? "Sending…" : "Send"}
        </button>
        <p role="status">{status}</p>
        {link && (
          <a className="btn" href={link}>
            <Envelope />
            Open email app
          </a>
        )}
      </div>
    </form>
  );
}
