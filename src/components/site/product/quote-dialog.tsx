"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";

import { productPageCopy } from "@/content/product-page";
import { ENQUIRY_NEEDS, type EnquiryNeed } from "@/config/constants";
import { isPakistaniMobile } from "@/lib/validation/quote";
import { ArrowIcon, CloseIcon } from "../ui/icons";
import { BtnLabel } from "../ui/site-button";
import { WhatsAppLink } from "../ui/whatsapp-link";

const copy = productPageCopy.quote;
const TURNSTILE_SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

type Turnstile = {
  render: (el: HTMLElement, opts: Record<string, unknown>) => string;
  reset: (id?: string) => void;
};
declare global {
  interface Window {
    turnstile?: Turnstile;
  }
}

function loadTurnstile(): Promise<Turnstile | null> {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  return new Promise((resolve) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[src="${TURNSTILE_SRC}"]`);
    const script = existing ?? document.createElement("script");
    script.addEventListener("load", () => resolve(window.turnstile ?? null));
    script.addEventListener("error", () => resolve(null));
    if (!existing) {
      script.src = TURNSTILE_SRC;
      script.async = true;
      document.head.appendChild(script);
    }
  });
}

type Sent = { first: string; phone: string };

/**
 * The product quote popup. Any element with `data-quote` (and the header's quote link)
 * opens it, so server-rendered buttons need no client code. Posts to /api/enquiries/quote.
 */
export function QuoteDialog({
  productId,
  title,
  meta,
  priceLine,
  image,
  whatsappNumber,
  whatsappMessage,
  turnstileSiteKey,
}: {
  productId: number;
  title: string;
  meta: string;
  priceLine: string;
  image: string | null;
  whatsappNumber: string;
  whatsappMessage: string;
  turnstileSiteKey: string | null;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLElement | null>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const phoneRef = useRef<HTMLInputElement>(null);
  const tsBox = useRef<HTMLDivElement>(null);
  const tsWidget = useRef<string | null>(null);
  const tsToken = useRef<string | undefined>(undefined);
  const [visible, setVisible] = useState(false);
  const [noteOpen, setNoteOpen] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState<Sent | null>(null);

  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

  const open = useCallback(
    (from: HTMLElement | null) => {
      const el = dialog.current;
      if (!el || el.open) return;
      opener.current = from;
      el.showModal();
      document.documentElement.style.overflow = "hidden";
      requestAnimationFrame(() => requestAnimationFrame(() => setVisible(true)));
      setTimeout(() => nameRef.current?.focus({ preventScroll: true }), reduced() ? 0 : 200);
      if (turnstileSiteKey && !tsWidget.current) {
        void loadTurnstile().then((ts) => {
          if (!ts || !tsBox.current || tsWidget.current) return;
          tsWidget.current = ts.render(tsBox.current, {
            sitekey: turnstileSiteKey,
            callback: (token: string) => (tsToken.current = token),
            "expired-callback": () => (tsToken.current = undefined),
          });
        });
      }
    },
    [turnstileSiteKey],
  );

  const close = useCallback(() => {
    const el = dialog.current;
    if (!el?.open) return;
    setVisible(false);
    setTimeout(
      () => {
        el.close();
        document.documentElement.style.overflow = "";
        // After a sent enquiry the form remounts empty next time.
        if (sent) {
          setSent(null);
          setNoteOpen(false);
        }
        opener.current?.focus({ preventScroll: true });
      },
      reduced() ? 150 : 300,
    );
  }, [sent]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const target = (e.target as Element | null)?.closest<HTMLElement>(
        "[data-quote], .site-header a.quote",
      );
      if (!target) return;
      e.preventDefault();
      open(target);
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [open]);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const name = String(form.get("name") ?? "").trim();
    const phone = String(form.get("phone") ?? "").trim();
    const next: Record<string, string> = {};
    if (name.length < 2) next.name = copy.nameError;
    if (!isPakistaniMobile(phone)) next.phone = copy.phoneError;
    setErrors(next);
    setFormError(null);
    if (next.name) return nameRef.current?.focus();
    if (next.phone) return phoneRef.current?.focus();

    const params = new URLSearchParams(window.location.search);
    const need = String(form.get("need"));
    setBusy(true);
    try {
      const res = await fetch("/api/enquiries/quote", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId,
          need: (ENQUIRY_NEEDS as readonly string[]).includes(need) ? need : "product",
          name,
          phone,
          city: String(form.get("city") ?? ""),
          business: String(form.get("business") ?? ""),
          message: String(form.get("message") ?? ""),
          website: String(form.get("website") ?? ""),
          turnstileToken: tsToken.current,
          referrer: document.referrer || undefined,
          utm: {
            source: params.get("utm_source") ?? undefined,
            medium: params.get("utm_medium") ?? undefined,
            campaign: params.get("utm_campaign") ?? undefined,
          },
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        fields?: Record<string, string>;
      };
      if (res.ok && data.ok) {
        // The form (and the Turnstile widget inside it) unmounts; render a fresh one next time.
        tsWidget.current = null;
        setSent({ first: name.split(/\s+/)[0], phone });
        dialog.current?.querySelector(".qd-main")?.scrollTo({ top: 0 });
      } else {
        if (data.fields) setErrors(data.fields);
        setFormError(data.error ?? copy.failed);
      }
    } catch {
      setFormError(copy.failed);
    } finally {
      setBusy(false);
      if (tsWidget.current) {
        tsToken.current = undefined;
        window.turnstile?.reset(tsWidget.current);
      }
    }
  }

  const clearError = (key: string) =>
    setErrors((prev) => Object.fromEntries(Object.entries(prev).filter(([k]) => k !== key)));

  const field = (key: string) => ({
    "aria-invalid": errors[key] ? true : undefined,
    "aria-describedby": errors[key] ? `q-${key}-err` : undefined,
  });

  return (
    <dialog
      ref={dialog}
      className={visible ? "qd in" : "qd"}
      aria-labelledby="qd-h"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className="qd-in">
        <aside className="qd-side on-dark">
          {image && (
            <Image className="bg" src={image} alt="" fill sizes="(max-width: 860px) 1px, 420px" />
          )}
          <i className="mk tl" aria-hidden="true" />
          {image && (
            <span className="th" aria-hidden="true">
              <Image src={image} alt="" fill sizes="44px" />
            </span>
          )}
          <div>
            <span className="site-label">{meta}</span>
            <h2>{title}</h2>
            <p>{priceLine}</p>
          </div>
        </aside>
        <div className="qd-main">
          <button type="button" className="qd-x" aria-label={copy.close} onClick={close}>
            <CloseIcon />
          </button>
          {sent ? (
            <div className="done" role="status">
              <span className="ok" aria-hidden="true">
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="square"
                >
                  <path d="M5 12l5 5 9-10" />
                </svg>
              </span>
              <span className="site-label">{copy.sentLabel}</span>
              <h2 id="qd-h">{copy.sentHeading(sent.first)}</h2>
              <p>{copy.sentBody(sent.phone, title)}</p>
              <button type="button" className="btn btn-ink btn-sm" onClick={close}>
                <BtnLabel>{copy.back}</BtnLabel>
              </button>
            </div>
          ) : (
            <>
              <div>
                <span className="site-label">{copy.label}</span>
                <h2 id="qd-h">{copy.heading}</h2>
              </div>
              <form onSubmit={submit} noValidate>
                <fieldset className="fset">
                  <legend className="fl">{copy.needLegend}</legend>
                  <div className="chips">
                    {ENQUIRY_NEEDS.map((need: EnquiryNeed, n) => (
                      <label key={need}>
                        <input type="radio" name="need" value={need} defaultChecked={n === 0} />
                        <span>{copy.needs[need]}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
                <div className="row">
                  <div className="f">
                    <label className="fl" htmlFor="qName">
                      {copy.name} <em>*</em>
                    </label>
                    <input
                      ref={nameRef}
                      id="qName"
                      name="name"
                      autoComplete="name"
                      required
                      maxLength={120}
                      {...field("name")}
                      onInput={() => errors.name && clearError("name")}
                    />
                    {errors.name && (
                      <span className="err" id="q-name-err">
                        {errors.name}
                      </span>
                    )}
                  </div>
                  <div className="f">
                    <label className="fl" htmlFor="qPhone">
                      {copy.phone} <em>*</em>
                    </label>
                    <input
                      ref={phoneRef}
                      id="qPhone"
                      name="phone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      placeholder={copy.phonePlaceholder}
                      required
                      maxLength={30}
                      {...field("phone")}
                      onInput={() => errors.phone && clearError("phone")}
                    />
                    {errors.phone && (
                      <span className="err" id="q-phone-err">
                        {errors.phone}
                      </span>
                    )}
                  </div>
                </div>
                <div className="row">
                  <div className="f">
                    <label className="fl" htmlFor="qCity">
                      {copy.city}
                    </label>
                    <input
                      id="qCity"
                      name="city"
                      autoComplete="address-level2"
                      list="q-cities"
                      placeholder={productPageCopy.cities[0]}
                      maxLength={80}
                    />
                    <datalist id="q-cities">
                      {productPageCopy.cities.map((c) => (
                        <option key={c} value={c} />
                      ))}
                    </datalist>
                  </div>
                  <div className="f">
                    <label className="fl" htmlFor="qBiz">
                      {copy.business} <small>(optional)</small>
                    </label>
                    <input
                      id="qBiz"
                      name="business"
                      autoComplete="organization"
                      placeholder={copy.businessPlaceholder}
                      maxLength={120}
                    />
                  </div>
                </div>
                {noteOpen ? (
                  <div className="f">
                    <label className="fl" htmlFor="qMsg">
                      {copy.note}
                    </label>
                    <textarea
                      id="qMsg"
                      name="message"
                      placeholder={copy.notePlaceholder}
                      maxLength={2000}
                      autoFocus
                    />
                  </div>
                ) : (
                  <button
                    type="button"
                    className="note-t"
                    aria-expanded="false"
                    onClick={() => setNoteOpen(true)}
                  >
                    {copy.addNote}
                  </button>
                )}
                <div className="hp" aria-hidden="true">
                  <label htmlFor="qWebsite">Website</label>
                  <input id="qWebsite" name="website" tabIndex={-1} autoComplete="off" />
                </div>
                {turnstileSiteKey && <div ref={tsBox} />}
                {formError && (
                  <p className="err" role="alert">
                    {formError}
                  </p>
                )}
                <button type="submit" className="btn btn-primary" disabled={busy}>
                  <BtnLabel>{busy ? copy.sending : copy.submit}</BtnLabel>
                  <ArrowIcon />
                </button>
                <p className="alt">
                  {copy.whatsappAlt}{" "}
                  <WhatsAppLink
                    number={whatsappNumber}
                    message={whatsappMessage}
                    productId={productId}
                  >
                    {copy.whatsappLink}
                  </WhatsAppLink>
                </p>
              </form>
            </>
          )}
        </div>
      </div>
    </dialog>
  );
}
