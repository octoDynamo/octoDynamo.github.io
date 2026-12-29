"use client";

import { useId, useRef, useState } from "react";
import { dictionaries } from "@/content/dictionary";
import { profile } from "@/content/profile";
import { byCode, projects } from "@/content/projects";
import { cart, useCart } from "@/lib/cart";
import type { Lang } from "@/lib/i18n";
import { downloadReceipt, receiptLines, type Line, type Visitor } from "@/lib/receipt";
import { play } from "@/lib/sound";
import { Cashier } from "./Cashier";
import { Receipt } from "./Receipt";
import { Sprite } from "./Sprite";

export function Checkout({ lang, qr }: { lang: Lang; qr: string[] }) {
  return (
    <section id="checkout" className="band checkout">
      <div className="backdrop" aria-hidden />
      <div className="inner">
        <div className="signboard"><h2>{dictionaries[lang].payTitle}</h2></div>
        <div className="counterfront"><CheckoutDesk lang={lang} qr={qr} /></div>
      </div>
    </section>
  );
}

export function CheckoutDesk({ lang, qr }: { lang: Lang; qr: string[] }) {
  const group = useId();
  const d = dictionaries[lang];
  const basket = useCart();
  const [visitor, setVisitor] = useState<Visitor>("recruiter");
  const [printed, setPrinted] = useState<{ lines: Line[]; turn: number } | null>(null);
  const till = useRef<HTMLDivElement>(null);

  const line = printed
    ? d.cashier.printed
    : basket.length === projects.length
      ? d.cashier.all
      : basket.length > 2
        ? d.cashier.many
        : basket.length > 0
          ? d.cashier.one
          : d.cashier.hello;

  function print() {
    setPrinted((p) => ({
      lines: receiptLines(basket, visitor, new Date(), lang, d),
      turn: (p?.turn ?? 0) + 1,
    }));
    play("print");
  }

  function save() {
    if (!printed || !till.current) return;
    const paper = till.current.querySelector(".receipt");
    if (paper) void downloadReceipt(printed.lines, qr, d, getComputedStyle(paper).fontFamily);
  }

  const subject = encodeURIComponent(d.visitors[visitor].subject);

  return (
    <div className="fits">
        <div className="desk">
          <div>
            <Cashier line={line} />
            <fieldset className="who">
              <legend>{d.who}</legend>
              {(Object.keys(d.visitors) as Visitor[]).map((v) => (
                <label key={v}>
                  <input
                    type="radio"
                    name={group}
                    value={v}
                    checked={visitor === v}
                    onChange={() => {
                      setVisitor(v);
                      setPrinted(null);
                    }}
                  />
                  <span>{d.visitors[v].label}</span>
                </label>
              ))}
            </fieldset>
            <h3>{d.basket}</h3>
            {basket.length ? (
              <ul className="belt">
                {basket.map((code) => {
                  const p = byCode(code);
                  return p ? (
                    <li key={code}>
                      <button
                        type="button"
                        aria-label={`${d.remove}: ${p.name[lang]}`}
                        title={`${d.remove}: ${p.name[lang]}`}
                        onClick={() => {
                          cart.remove(code);
                          setPrinted(null);
                          play("scan");
                        }}
                      >
                        <Sprite {...p.pack} />
                        <span aria-hidden>×</span>
                      </button>
                    </li>
                  ) : null;
                })}
              </ul>
            ) : (
              <p>{d.basketEmpty}</p>
            )}
            <p className="actions">
              <button type="button" className="btn red" onClick={print}>{printed ? d.reprint : d.print}</button>
              {basket.length > 0 && (
                <button
                  type="button"
                  className="btn"
                  onClick={() => {
                    cart.clear();
                    setPrinted(null);
                  }}
                >
                  {d.emptyBasket}
                </button>
              )}
            </p>
            <h3>{d.contact}</h3>
            <p className="actions">
              <a className="btn green" href={`mailto:${profile.email}?subject=${subject}`}>{d.emailMe}</a>
              {profile.links.map((l) => (
                <a key={l.label} className="btn" href={l.url} target="_blank" rel="noreferrer">{l.label}</a>
              ))}
            </p>
          </div>
          <div className="till" ref={till}>
            <div className="printer" aria-hidden><i /></div>
            <p className="sr-only" role="status">{printed ? d.receiptReady : ""}</p>
            {printed && (
              <>
                <Receipt key={printed.turn} lines={printed.lines} qr={qr} d={d} />
                <button type="button" className="btn red" onClick={save}>{d.download}</button>
              </>
            )}
          </div>
        </div>
    </div>
  );
}
