"use client";

import { useRef, useState, type FormEvent } from "react";

import { ENQUIRY_NEEDS, type EnquiryNeed } from "@/config/constants";
import { contactCopy } from "@/content/pages";
import { isPakistaniMobile } from "@/lib/validation/quote";
import { BtnLabel, btnClass } from "../ui/site-button";
import { WhatsAppLink } from "../ui/whatsapp-link";
import { useEnquiry } from "./use-enquiry";

const copy = contactCopy.form;

export function ContactForm({
  whatsappNumber,
  turnstileSiteKey,
  service,
}: {
  whatsappNumber: string;
  turnstileSiteKey: string | null;
  /** Set on a service page: hides the "what do you need" chips and tags the enquiry with the service. */
  service?: { name: string; heading: string; lede: string };
}) {
  const { widgetRef, busy, fieldErrors, setFieldErrors, formError, sent, submit, clearError } =
    useEnquiry(turnstileSiteKey);
  const nameRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const emailRef = useRef<HTMLInputElement>(null);
  const cityRef = useRef<HTMLInputElement>(null);
  const [need, setNeed] = useState<EnquiryNeed>("product");
  const [biz, setBiz] = useState("Café");
  const [name, setName] = useState("");
  const [city, setCity] = useState("");
  const [message, setMessage] = useState("");

  const needLabel = service?.name ?? copy.needs.find(([k]) => k === need)?.[1] ?? "";
  const waMessage =
    `Hi KE, I'm ${name.trim() || "[name]"} (${biz}${city.trim() ? `, ${city.trim()}` : ""}). I need: ${needLabel}. ${message.trim()}`.trim();

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const phone = String(form.get("phone") ?? "").trim();
    const errs: Record<string, string> = {};
    if (name.trim().length < 2) errs.name = copy.nameError;
    if (!isPakistaniMobile(phone)) errs.phone = copy.phoneError;
    const email = String(form.get("email") ?? "").trim();
    if (!email) errs.email = "Your email, please.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
      errs.email = "That email doesn't look right.";
    if (city.trim().length < 2) errs.city = "Your city, please.";
    setFieldErrors(errs);
    if (errs.name) return nameRef.current?.focus();
    if (errs.phone) return phoneRef.current?.focus();
    if (errs.email) return emailRef.current?.focus();
    if (errs.city) return cityRef.current?.focus();
    await submit(
      {
        kind: service || need === "kitchen" ? "b2b" : "general",
        need: service ? "kitchen" : need,
        name: name.trim(),
        phone,
        email,
        fullContact: true,
        city: city.trim(),
        business: biz,
        message: service
          ? `Service: ${service.name}. ${message.trim() || "Quote request from the service page."}`
          : message.trim() || `${needLabel} enquiry from the Contact page.`,
        website: String(form.get("website") ?? ""),
      },
      copy.failed,
    );
  }

  if (sent) {
    return (
      <div className="pg-panel pg-done" role="status">
        <span className="site-label">{copy.sentLabel}</span>
        <h2 className="h2" style={{ fontSize: 34, margin: "16px 0" }}>
          Thank you<span className="hl">, {name.trim().split(/\s+/)[0]}</span>.
        </h2>
        <p className="pg-lede">{copy.sentBody}</p>
        <div className="pg-row">
          <WhatsAppLink number={whatsappNumber} message={waMessage} className={btnClass("ink")}>
            <BtnLabel>Message us on WhatsApp</BtnLabel>
          </WhatsAppLink>
        </div>
      </div>
    );
  }

  return (
    <form className="pg-panel" onSubmit={onSubmit} noValidate>
      <i className="mk tl" aria-hidden="true" style={{ top: -4, left: -4 }} />
      <h2 className="h2" style={{ fontSize: 34, margin: "0 0 8px" }}>
        {service?.heading ?? copy.heading}
      </h2>
      <p className="pg-muted" style={{ margin: "0 0 32px" }}>
        {service?.lede ?? copy.lede}
      </p>

      {!service && (
        <fieldset className="pg-field">
          <legend className="pg-fl" style={{ marginBottom: 7 }}>
            {copy.needLegend}
          </legend>
          <div className="pg-chips">
            {ENQUIRY_NEEDS.map((k) => (
              <label key={k} className="pg-chip">
                <input
                  type="radio"
                  name="need"
                  value={k}
                  checked={need === k}
                  onChange={() => setNeed(k)}
                />
                <span>{copy.needs.find(([key]) => key === k)?.[1]}</span>
              </label>
            ))}
          </div>
        </fieldset>
      )}
      <fieldset className="pg-field">
        <legend className="pg-fl" style={{ marginBottom: 7 }}>
          {copy.bizLegend}
        </legend>
        <div className="pg-chips">
          {copy.biz.map((b) => (
            <label key={b} className="pg-chip">
              <input
                type="radio"
                name="biz"
                value={b}
                checked={biz === b}
                onChange={() => setBiz(b)}
              />
              <span>{b}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="pg-two">
        <div className="pg-field">
          <label className="pg-fl" htmlFor="c-name">
            Name
          </label>
          <input
            ref={nameRef}
            id="c-name"
            type="text"
            autoComplete="name"
            required
            maxLength={120}
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (fieldErrors.name) clearError("name");
            }}
            aria-invalid={fieldErrors.name ? true : undefined}
            aria-describedby={fieldErrors.name ? "c-name-err" : undefined}
          />
          {fieldErrors.name && (
            <span className="pg-err" id="c-name-err">
              {fieldErrors.name}
            </span>
          )}
        </div>
        <div className="pg-field">
          <label className="pg-fl" htmlFor="c-phone">
            Phone / WhatsApp
          </label>
          <input
            ref={phoneRef}
            id="c-phone"
            name="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            placeholder="03xx xxxxxxx"
            required
            maxLength={30}
            onInput={() => fieldErrors.phone && clearError("phone")}
            aria-invalid={fieldErrors.phone ? true : undefined}
            aria-describedby={fieldErrors.phone ? "c-phone-err" : undefined}
          />
          {fieldErrors.phone && (
            <span className="pg-err" id="c-phone-err">
              {fieldErrors.phone}
            </span>
          )}
        </div>
      </div>
      <div className="pg-two">
        <div className="pg-field">
          <label className="pg-fl" htmlFor="c-email">
            Email
          </label>
          <input
            ref={emailRef}
            id="c-email"
            name="email"
            type="email"
            autoComplete="email"
            required
            maxLength={254}
            onInput={() => fieldErrors.email && clearError("email")}
            aria-invalid={fieldErrors.email ? true : undefined}
          />
          {fieldErrors.email && <span className="pg-err">{fieldErrors.email}</span>}
        </div>
        <div className="pg-field">
          <label className="pg-fl" htmlFor="c-city">
            City
          </label>
          <input
            ref={cityRef}
            id="c-city"
            type="text"
            required
            autoComplete="address-level2"
            placeholder="Karachi"
            maxLength={80}
            value={city}
            onChange={(e) => {
              setCity(e.target.value);
              if (fieldErrors.city) clearError("city");
            }}
            aria-invalid={fieldErrors.city ? true : undefined}
          />
          {fieldErrors.city && <span className="pg-err">{fieldErrors.city}</span>}
        </div>
      </div>
      <div className="pg-field">
        <label className="pg-fl" htmlFor="c-msg">
          Tell us about it
        </label>
        <textarea
          id="c-msg"
          rows={4}
          maxLength={2000}
          placeholder="Space size, what you plan to cook, when you want to open."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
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
        <button type="submit" className={btnClass("ink")} disabled={busy}>
          <BtnLabel>{busy ? "Sending…" : "Send enquiry"}</BtnLabel>
          {busy && (
            <span
              className="ke-loader ke-loader--pulse"
              style={{ fontSize: 12 }}
              aria-hidden="true"
            >
              <i />
              <i />
              <i />
            </span>
          )}
        </button>
        <WhatsAppLink number={whatsappNumber} message={waMessage} className="site-link">
          Or send it on WhatsApp
        </WhatsAppLink>
      </div>
    </form>
  );
}
