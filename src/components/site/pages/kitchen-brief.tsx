"use client";

import { useRef, useState, type FormEvent } from "react";

import { setupCopy } from "@/content/pages";
import { isPakistaniMobile } from "@/lib/validation/quote";
import { BtnLabel, btnClass } from "../ui/site-button";
import { WhatsAppLink } from "../ui/whatsapp-link";
import { useEnquiry } from "./use-enquiry";

const copy = setupCopy.brief;
type Key = keyof typeof copy.options;

const QUESTIONS: { key: Key; legend: string }[] = [
  { key: "biz", legend: "1 · What are you opening?" },
  { key: "size", legend: "2 · How big is the space?" },
  { key: "when", legend: "4 · When do you want to open?" },
];

/** Four-question brief that becomes a WhatsApp message, or an enquiry in the dashboard. */
export function KitchenBrief({
  whatsappNumber,
  turnstileSiteKey,
}: {
  whatsappNumber: string;
  turnstileSiteKey: string | null;
}) {
  const { widgetRef, busy, fieldErrors, setFieldErrors, formError, sent, submit, clearError } =
    useEnquiry(turnstileSiteKey);
  const nameRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const [answers, setAnswers] = useState<Record<Key, string>>({
    biz: copy.defaults.biz,
    size: copy.defaults.size,
    when: copy.defaults.when,
  });
  const [city, setCity] = useState<string>(copy.defaults.city);
  const [name, setName] = useState("");

  const message = `Hi KE, I'm planning a ${answers.biz} kitchen in ${city.trim() || "[city]"}. Space: ${answers.size}. Opening: ${answers.when}. Can we talk?`;

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const phone = String(form.get("phone") ?? "").trim();
    const errs: Record<string, string> = {};
    if (name.trim().length < 2) errs.name = "Your name, please.";
    if (!isPakistaniMobile(phone))
      errs.phone = "Please add a Pakistani mobile number, e.g. 0300 1234567.";
    setFieldErrors(errs);
    if (errs.name) return nameRef.current?.focus();
    if (errs.phone) return phoneRef.current?.focus();
    await submit(
      {
        kind: "b2b",
        services: ["Commercial kitchen setup"],
        name: name.trim(),
        phone,
        city: city.trim(),
        business: answers.biz,
        message,
        website: String(form.get("website") ?? ""),
      },
      "Something went wrong. Please try again or message us on WhatsApp.",
    );
  }

  if (sent) {
    return (
      <div className="pg-panel pg-done" role="status">
        <span className="site-label">Received</span>
        <h2 className="h2" style={{ fontSize: 34, margin: "16px 0" }}>
          Thank you<span className="hl">, {name.trim().split(/\s+/)[0]}</span>.
        </h2>
        <p className="pg-lede">
          We&rsquo;ve got your brief and will reply within one working day to book a site visit.
        </p>
      </div>
    );
  }

  return (
    <form className="pg-panel" onSubmit={onSubmit} noValidate>
      <i className="mk tl" aria-hidden="true" style={{ top: -4, left: -4 }} />
      {QUESTIONS.slice(0, 2).map((q) => (
        <fieldset key={q.key} className="pg-field">
          <legend className="pg-fl" style={{ marginBottom: 7 }}>
            {q.legend}
          </legend>
          <div className="pg-chips">
            {copy.options[q.key].map((v) => (
              <label key={v} className="pg-chip">
                <input
                  type="radio"
                  name={q.key}
                  value={v}
                  checked={answers[q.key] === v}
                  onChange={() => setAnswers((a) => ({ ...a, [q.key]: v }))}
                />
                <span>{v}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      <div className="pg-field">
        <label className="pg-fl" htmlFor="b-city">
          3 · Where?
        </label>
        <input
          id="b-city"
          type="text"
          value={city}
          maxLength={80}
          onChange={(e) => setCity(e.target.value)}
        />
      </div>
      {QUESTIONS.slice(2).map((q) => (
        <fieldset key={q.key} className="pg-field">
          <legend className="pg-fl" style={{ marginBottom: 7 }}>
            {q.legend}
          </legend>
          <div className="pg-chips">
            {copy.options[q.key].map((v) => (
              <label key={v} className="pg-chip">
                <input
                  type="radio"
                  name={q.key}
                  value={v}
                  checked={answers[q.key] === v}
                  onChange={() => setAnswers((a) => ({ ...a, [q.key]: v }))}
                />
                <span>{v}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ))}

      <div className="pg-preview">
        <span className="pg-fl pg-muted">Your brief</span>
        <p>{message}</p>
      </div>

      <div className="pg-two">
        <div className="pg-field">
          <label className="pg-fl" htmlFor="b-name">
            Name
          </label>
          <input
            ref={nameRef}
            id="b-name"
            type="text"
            autoComplete="name"
            maxLength={120}
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (fieldErrors.name) clearError("name");
            }}
            aria-invalid={fieldErrors.name ? true : undefined}
          />
          {fieldErrors.name && <span className="pg-err">{fieldErrors.name}</span>}
        </div>
        <div className="pg-field">
          <label className="pg-fl" htmlFor="b-phone">
            Phone / WhatsApp
          </label>
          <input
            ref={phoneRef}
            id="b-phone"
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="03xx xxxxxxx"
            maxLength={30}
            onInput={() => fieldErrors.phone && clearError("phone")}
            aria-invalid={fieldErrors.phone ? true : undefined}
          />
          {fieldErrors.phone && <span className="pg-err">{fieldErrors.phone}</span>}
        </div>
      </div>
      <div className="pg-honey" aria-hidden="true">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <div ref={widgetRef} style={{ marginBottom: turnstileSiteKey ? 20 : 0 }} />
      {formError && (
        <p className="pg-err" role="alert" style={{ marginBottom: 16 }}>
          {formError}
        </p>
      )}
      <div className="pg-row" style={{ marginTop: 8, alignItems: "center" }}>
        <WhatsAppLink number={whatsappNumber} message={message} className={btnClass("primary")}>
          <BtnLabel>Send on WhatsApp</BtnLabel>
        </WhatsAppLink>
        <button type="submit" className={btnClass("ink")} disabled={busy}>
          <BtnLabel>{busy ? "Sending…" : "Send as enquiry"}</BtnLabel>
        </button>
      </div>
    </form>
  );
}
