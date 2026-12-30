"use client";

import { useEffect, useId, useRef, useState } from "react";
import { dictionaries } from "@/content/dictionary";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";
import { cart, useCart } from "@/lib/cart";
import type { Lang } from "@/lib/i18n";
import { drawReceipt, receiptLines, saveReceipt, type Line, type Visitor } from "@/lib/receipt";
import { play } from "@/lib/sound";
import { happened } from "@/lib/stats";
import { Receipt } from "./Receipt";

type Props = {
  lang: Lang;
  qr: string[];
  /** The printer on the counter. Without the 3D shop the receipt shows on the page instead. */
  printer: { print: (picture: HTMLCanvasElement, free: () => [number, number]) => void; unprint: () => void } | null;
};

/** What you can do at the counter. The cashier and the receipt themselves are in the 3D scene. */
export function Till({ lang, qr, printer }: Props) {
  const group = useId();
  const d = dictionaries[lang];
  const basket = useCart();
  const [visitor, setVisitor] = useState<Visitor>("recruiter");
  const [printed, setPrinted] = useState<{ lines: Line[]; picture: HTMLCanvasElement } | null>(null);
  const counter = useRef<HTMLDivElement>(null);
  useEffect(() => () => printer?.unprint(), [printer]);

  const line = printed
    ? d.cashier.printed
    : d.cashier[basket.length === projects.length ? "all" : basket.length > 2 ? "many" : basket.length ? "one" : "hello"];

  // The cashier says it out loud
  useEffect(() => play("talk"), [line]);

  async function print() {
    const lines = receiptLines(basket, visitor, new Date(), lang, d);
    const till = getComputedStyle(document.documentElement).getPropertyValue("--f-till");
    const picture = await drawReceipt(lines, qr, d, `${till}, monospace`);
    if (!picture) return;
    // The receipt floats above the counter, or beside it on a phone held sideways
    printer?.print(picture, () => {
      const { innerWidth: w, innerHeight: h } = window;
      if (w > h && h <= 500) return [10, 10];
      return [w > h ? 20 : 66, h - (counter.current?.getBoundingClientRect().top ?? h) + 16];
    });
    setPrinted({ lines, picture });
    play("print");
    happened(`receipt-${visitor}`);
  }
  function away() {
    printer?.unprint();
    setPrinted(null);
  }

  return (
    <>
      <p className="speech" data-tag="cashier" aria-live="polite" hidden={!!printed && !!printer}>{line}</p>
      {printed && <div className={printer ? "sr-only" : "flatprint"}><Receipt lines={printed.lines} qr={qr} d={d} /></div>}
      <div className="counter" ref={counter}>
        {printed ? (
          <p>
            <button type="button" className="btn red" onClick={() => void saveReceipt(printed.picture)}>{d.download}</button>
            <a className="btn green" href={`mailto:${profile.email}?subject=${encodeURIComponent(d.visitors[visitor].subject)}`}>{d.emailMe}</a>
            {profile.links.map((l) => <a key={l.label} className="btn" href={l.url} target="_blank" rel="noreferrer">{l.label}</a>)}
            <button type="button" className="btn" onClick={away}>{d.putAway}</button>
          </p>
        ) : (
          <>
            <fieldset className="who">
              <legend>{d.who}</legend>
              {(Object.keys(d.visitors) as Visitor[]).map((v) => (
                <label key={v}>
                  <input type="radio" name={group} value={v} checked={visitor === v} onChange={() => setVisitor(v)} />
                  <span>{d.visitors[v].label}</span>
                </label>
              ))}
            </fieldset>
            <p>
              <button type="button" className="btn red" onClick={() => void print()}>{d.print}</button>
              {basket.length > 0 && <button type="button" className="btn" onClick={() => cart.clear()}>{d.emptyBasket}</button>}
            </p>
          </>
        )}
      </div>
    </>
  );
}
