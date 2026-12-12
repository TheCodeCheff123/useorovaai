"use client";

import { useState, type FormEvent } from "react";
import { DISCORD_URL } from "@/lib/site";
import { Button, Icon } from "./ui";

type Field = "name" | "email" | "message";
const EMPTY: Record<Field, string> = { name: "Enter your name.", email: "Enter your email.", message: "Enter a message." };

function check(name: Field, value: string) {
  const v = value.trim();
  if (!v) return EMPTY[name];
  if (name === "email" && !/^\S+@\S+\.\S+$/.test(v)) return "Enter an email like name@example.com.";
  return "";
}

export default function ContactForm() {
  const [values, setValues] = useState<Record<Field, string>>({ name: "", email: "", message: "" });
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "failed">("idle");

  const set = (f: Field, v: string) => {
    setValues((s) => ({ ...s, [f]: v }));
    if (errors[f]) setErrors((e) => ({ ...e, [f]: check(f, v) }));
  };

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const next = Object.fromEntries((Object.keys(values) as Field[]).map((f) => [f, check(f, values[f])]));
    setErrors(next);
    const bad = (Object.keys(next) as Field[]).find((f) => next[f]);
    if (bad) return document.getElementById(`f-${bad}`)?.focus();
    setStatus("sending");
    try {
      const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(values) });
      setStatus(res.ok ? "sent" : "failed");
    } catch {
      setStatus("failed");
    }
  }

  if (status === "sent")
    return (
      <div className="sent" role="status">
        <span className="tick">
          <Icon name="check" size={26} />
        </span>
        <h3>Thanks, {values.name.trim()}</h3>
        <p>We&apos;ll reply to {values.email.trim()} to set up a call.</p>
      </div>
    );

  const field = (f: Field, label: string, props: Record<string, unknown>) => {
    const Tag = f === "message" ? "textarea" : "input";
    return (
      <div className="field">
        <label htmlFor={`f-${f}`}>{label}</label>
        <Tag
          id={`f-${f}`}
          name={f}
          value={values[f]}
          onChange={(e: { target: { value: string } }) => set(f, e.target.value)}
          aria-invalid={!!errors[f]}
          aria-describedby={errors[f] ? `f-${f}-e` : undefined}
          {...props}
        />
        {errors[f] && (
          <span className="field-error" id={`f-${f}-e`}>
            {errors[f]}
          </span>
        )}
      </div>
    );
  };

  return (
    <form className="form" onSubmit={submit} noValidate>
      {field("name", "Name", { autoComplete: "name", placeholder: "Enter your name" })}
      {field("email", "Email", { type: "email", autoComplete: "email", placeholder: "Enter your email" })}
      {field("message", "Message", { rows: 4, placeholder: "Tell us about your dApp" })}
      {status === "failed" && (
        <p className="field-error" role="alert">
          That didn&apos;t send. Try again, or reach us on <a href={DISCORD_URL}>Discord</a>.
        </p>
      )}
      <div>
        <Button type="submit" arrow disabled={status === "sending"}>
          {status === "sending" ? "Sending" : "Submit"}
        </Button>
      </div>
    </form>
  );
}
