"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { dictionaries } from "@/content/dictionary";
import { byCode, projects, type Code, type Project } from "@/content/projects";
import { cart, useCart } from "@/lib/cart";
import type { Lang } from "@/lib/i18n";
import type { Shop, Station, Target } from "@/lib/shop3d/engine";
import { play } from "@/lib/sound";
import { CheckoutDesk } from "./Checkout";
import { Popup } from "./Popup";
import { ProjectSheet } from "./ProjectSheet";
import { Sprite } from "./Sprite";

const stations = ["machine", "label", "shelf", "checkout"] as const;

/** The walk-in shop. Without WebGL the picture of the street stays, and the page below still works. */
export function Shop3D({ lang, qr, label, children }: { lang: Lang; qr: string[]; label: ReactNode; children: ReactNode }) {
  const d = dictionaries[lang];
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const shop = useRef<Shop | null>(null);
  const [ready, setReady] = useState(false);
  const [station, setStation] = useState<Station>("street");
  const [arrived, setArrived] = useState(true);
  const [pick, setPick] = useState<Project | null>(null);
  /** The big window over the shop. */
  const [shown, setShown] = useState(false);
  const drop = useRef(0);
  const basket = useCart();
  const inside = station !== "street";

  const go = useCallback((to: Station) => {
    if (!shop.current) return;
    setStation(to);
    setArrived(false);
    setPick(null);
    setShown(false);
    clearTimeout(drop.current);
    play(to === "inside" || to === "street" ? "door" : "key");
    void shop.current.go(to).then(() => {
      // Somebody may already be on the way to the next place
      setStation((now) => {
        if (now === to) {
          setArrived(true);
          // At the machine you first choose a snack
          setShown(to === "shelf" || to === "label" || to === "checkout");
        }
        return now;
      });
    });
  }, []);

  const take = useCallback((code: Code, fromMachine: boolean) => {
    const project = byCode(code);
    if (!project) return;
    setPick(project);
    cart.add(code);
    play(fromMachine ? "drop" : "scan");
    clearTimeout(drop.current);
    if (!fromMachine) return setShown(true);
    shop.current?.vend(code);
    // Let it fall before you read the pack
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    drop.current = window.setTimeout(() => setShown(true), calm ? 0 : 1100);
  }, []);

  /** At the card and the till there is nothing else to do, so closing also steps back. */
  const closeSheet = () => {
    if (!pick && station !== "shelf") go("inside");
    else setShown(false);
  };

  // The canvas calls this from outside React, so it needs the latest version
  const onPick = useRef<(t: Target) => void>(() => {});
  useEffect(() => {
    onPick.current = (t) => {
      if (t === "door") go(inside ? "street" : "inside");
      else if (t.startsWith("product:")) take(t.slice(8) as Code, station === "machine");
      else if (t !== station) go(t as Station);
      else if (t !== "machine") {
        setPick(null);
        setShown(true);
      }
    };
  }, [go, take, inside, station]);

  // Load the 3D part after the page itself
  useEffect(() => {
    let gone = false;
    void (async () => {
      const el = canvas.current;
      if (!el) return;
      try {
        const [{ createShop }] = await Promise.all([import("@/lib/shop3d/engine")]);
        const font = getComputedStyle(document.documentElement).getPropertyValue("--f-pixel");
        await document.fonts.load(`30px ${font}`);
        if (gone) return;
        const t = dictionaries[lang];
        shop.current = createShop(el, {
          signs: { shop: t.signShop, open: t.signOpen, ...t.signs, model: t.modelName, label: t.about },
          font,
          calm: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
          onPick: (target) => onPick.current(target),
        });
        section.current?.querySelectorAll<HTMLElement>("[data-tag]").forEach((tag) => shop.current?.track(tag.dataset.tag!, tag));
        setReady(true);
      } catch {
        // No WebGL: keep the picture
      }
    })();
    return () => {
      gone = true;
      shop.current?.dispose();
      shop.current = null;
    };
  }, [lang]);

  // Draw only while the street is on screen or you are inside
  useEffect(() => {
    if (!ready || !section.current) return;
    if (inside) {
      shop.current?.run(true);
      return;
    }
    const seen = new IntersectionObserver(([e]) => shop.current?.run(e.isIntersecting));
    seen.observe(section.current);
    return () => seen.disconnect();
  }, [ready, inside]);

  useEffect(() => shop.current?.setBasket(basket), [basket, ready]);

  // Inside, the shop is the whole screen and the page behind it is out of reach
  useEffect(() => {
    if (!inside) return;
    const rest = document.querySelectorAll<HTMLElement>(".top, #main > :not(.front), .skip");
    rest.forEach((el) => (el.inert = true));
    document.documentElement.classList.add("indoors");
    const key = (e: KeyboardEvent) => {
      // Esc closes the window first, then walks back
      if (e.key === "Escape" && !document.querySelector("dialog[open]")) go(station === "inside" ? "street" : "inside");
    };
    window.addEventListener("keydown", key);
    return () => {
      rest.forEach((el) => (el.inert = false));
      document.documentElement.classList.remove("indoors");
      window.removeEventListener("keydown", key);
    };
  }, [inside, station, go]);

  return (
    <section
      ref={section}
      className={`front${inside ? " inside" : ""}${ready ? " ready" : ""}`}
      onClickCapture={(e) => {
        // The big "Enter" button works as a plain link until the 3D shop is ready
        if (ready && (e.target as HTMLElement).closest("[data-enter]")) {
          e.preventDefault();
          go("inside");
        }
      }}
    >
      <div className="stage">
        <canvas ref={canvas} aria-hidden />
        <div className={arrived ? "tags" : "tags away"}>
          <button type="button" data-tag="door" className="tag3d" hidden={inside} onClick={() => go("inside")}>
            {d.comeIn}
          </button>
          {stations.map((s) => (
            <button key={s} type="button" data-tag={s} className="tag3d" hidden={station !== "inside"} onClick={() => go(s)}>
              {d.stations[s]}
            </button>
          ))}
        </div>
        {inside && (
          <nav className="hud" aria-label={d.shop}>
            <button type="button" className="btn red" onClick={() => go("street")}>{d.leave}</button>
            {station !== "inside" && <button type="button" className="btn" onClick={() => go("inside")}>{d.stepBack}</button>}
            {station === "shelf" && arrived && <button type="button" className="btn" onClick={() => setShown(true)}>{d.openAgain}</button>}
            {station === "inside" && arrived && <p>{d.lookAround}</p>}
            {station === "machine" && arrived && <p>{d.machineHint}</p>}
          </nav>
        )}
        {inside && (
          <nav className="places" hidden={station !== "inside"} aria-label={d.stationsLabel}>
            {stations.map((s) => <button key={s} type="button" className="btn" onClick={() => go(s)}>{d.stations[s]}</button>)}
          </nav>
        )}
        {station === "machine" && arrived && (
          <nav className="codes" aria-label={d.machineTitle}>
            {projects.map((p) => (
              <button key={p.code} type="button" title={p.name[lang]} aria-label={`${p.code}: ${p.name[lang]}`} aria-pressed={pick?.code === p.code} onClick={() => take(p.code, true)}>
                {p.code}
              </button>
            ))}
          </nav>
        )}
        {shown && inside && (
          <Popup key={station + (pick?.code ?? "")} label={pick ? pick.name[lang] : d.stations[station as (typeof stations)[number]]} close={d.close} onClose={closeSheet}>
            {pick ? (
              <ProjectSheet project={pick} lang={lang}>
                {station === "shelf" && <button type="button" className="btn" onClick={() => setPick(null)}>{d.putBack}</button>}
                <button type="button" className="btn" onClick={() => go("checkout")}>{d.toCheckout}</button>
              </ProjectSheet>
            ) : station === "shelf" ? (
              <div className="room">
                <h2>{d.shelfTitle}</h2>
                <ul className="stock">
                  {projects.map((p) => (
                    <li key={p.code}>
                      <button type="button" onClick={() => take(p.code, false)}>
                        <Sprite {...p.pack} />
                        <span><b>{p.name[lang]}</b>{p.pitch[lang]}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ) : station === "label" ? (
              <div className="room">
                <h2>{d.cardTitle}</h2>
                {label}
                <p className="actions"><Link className="btn green" href={`/${lang}/resume`}>{d.resume}</Link></p>
              </div>
            ) : (
              <div className="room">
                <h2>{d.payTitle}</h2>
                <CheckoutDesk lang={lang} qr={qr} />
              </div>
            )}
          </Popup>
        )}
      </div>
      {children}
    </section>
  );
}
