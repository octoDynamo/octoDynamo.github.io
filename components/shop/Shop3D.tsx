"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { dictionaries } from "@/content/dictionary";
import { groups, snacks, type Group } from "@/content/personal";
import { captions } from "@/content/pictures";
import { byCode, projects, type Code, type Project } from "@/content/projects";
import { cart, useCart } from "@/lib/cart";
import type { Lang } from "@/lib/i18n";
import { isCalm, useCalm } from "@/lib/motion";
import type { Shop, Station, Target } from "@/lib/shop3d/engine";
import { play, setAmbience } from "@/lib/sound";
import { happened } from "@/lib/stats";
import { askTilt, canTilt } from "@/lib/tilt";
import { Popup } from "./Popup";
import { ProjectSheet } from "./ProjectSheet";
import { SnackSheet } from "./SnackSheet";
import { MotionButton, SoundAsk, SoundButton } from "./Sound";
import { Sprite } from "./Sprite";
import { Till } from "./Till";

const stations = ["machine", "label", "shelf", "checkout", "photos"] as const;

/** The walk-in shop. When a device cannot draw it, a picture and plain buttons open the same windows. */
export function Shop3D({ lang, qr, photos, label, children }: { lang: Lang; qr: string[]; photos: string[]; label: ReactNode; children: ReactNode }) {
  const d = dictionaries[lang];
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const shop = useRef<Shop | null>(null);
  const [ready, setReady] = useState(false);
  /** Why there is no 3D shop on this device. */
  const [flat, setFlat] = useState<string | null>(null);
  /** Somebody pressed Enter before the shop had loaded. */
  const [waiting, setWaiting] = useState(false);
  const [printer, setPrinter] = useState<Shop | null>(null);
  const [tilt, setTilt] = useState<"none" | "off" | "on" | "blocked">("none");
  const [snack, setSnack] = useState<{ group: Group; code?: string } | null>(null);
  /** The picture you stand in front of. */
  const [photo, setPhoto] = useState<number | null>(null);
  /** What the cashier says about the light. */
  const [grumble, setGrumble] = useState<number | null>(null);
  const [station, setStation] = useState<Station>("street");
  const [arrived, setArrived] = useState(true);
  const [pick, setPick] = useState<Project | null>(null);
  /** The big window over the shop. */
  const [shown, setShown] = useState(false);
  const drop = useRef(0);
  /** The visitor allowed the motion sensor, maybe before the shop had loaded. */
  const wanted = useRef(false);
  const basket = useCart();
  const calm = useCalm();
  const inside = station !== "street";

  const go = useCallback((to: Station) => {
    setStation(to);
    setArrived(false);
    setPick(null);
    setSnack(null);
    setPhoto(null);
    setShown(false);
    clearTimeout(drop.current);
    if (to !== "street") happened(to === "inside" ? "enter-shop" : `shop-${to}`);
    play(to === "inside" || to === "street" ? "door" : "key");
    void (shop.current?.go(to) ?? Promise.resolve()).then(() => {
      // Somebody may already be on the way to the next place
      setStation((now) => {
        if (now === to) {
          setArrived(true);
          // At the machine you first choose a snack, and at the counter everything happens in the scene
          setShown(to === "shelf" || to === "label" || (to === "photos" && !shop.current));
        }
        return now;
      });
    });
  }, []);

  const take = useCallback((code: Code) => {
    const project = byCode(code);
    if (!project) return;
    setPick(project);
    cart.add(code);
    happened(`project-${project.slug}`);
    play("scan");
    setShown(true);
  }, []);

  const open = useCallback((group: Group, code?: string) => {
    setSnack({ group, code });
    happened(`snacks-${group}`);
    clearTimeout(drop.current);
    if (!code) return setShown(true);
    shop.current?.vend(code);
    play("drop");
    // Let it fall before you read about it
    drop.current = window.setTimeout(() => setShown(true), isCalm() ? 0 : 1100);
  }, []);

  const look = useCallback((which: number | null) => {
    setPhoto(which);
    shop.current?.show(which);
    play("key");
  }, []);

  const steer = useCallback(async (on: boolean) => {
    wanted.current = on && (await askTilt());
    const yes = (await shop.current?.tilt(wanted.current)) ?? false;
    setTilt(yes ? "on" : on && shop.current ? "blocked" : "off");
  }, []);

  const enter = () => {
    // The phone may only ask for its motion sensor during a tap
    if (canTilt() && !isCalm()) void steer(true);
    if (ready || flat) go("inside");
    else setWaiting(true);
  };

  /** At the card there is nothing else to do, so closing also steps back. */
  const closeSheet = () => {
    if (station === "label" || station === "photos") go("inside");
    else setShown(false);
  };

  // The canvas calls this from outside React, so it needs the latest version
  const onPick = useRef<(t: Target) => void>(() => {});
  useEffect(() => {
    onPick.current = (t) => {
      if (t === "door") go(inside ? "street" : "inside");
      else if (t.startsWith("product:")) take(t.slice(8) as Code);
      else if (t.startsWith("snack:")) {
        const found = snacks.find((s) => s.code === t.slice(6));
        if (found) open(found.group, found.code);
      } else if (t.startsWith("photo:")) {
        const which = Number(t.slice(6));
        look(which === photo ? null : which);
      } else if (t !== station) go(t as Station);
      else if (t === "shelf" || t === "label") {
        setPick(null);
        setShown(true);
      }
    };
  }, [go, take, open, look, inside, station, photo]);

  // Load the 3D part after the page itself
  useEffect(() => {
    let gone = false;
    const giveUp = (reason: unknown) => {
      if (gone) return;
      shop.current?.dispose();
      shop.current = null;
      setPrinter(null);
      setReady(false);
      setArrived(true);
      setFlat(reason instanceof Error ? reason.message : String(reason));
    };
    void (async () => {
      const el = canvas.current;
      if (!el) return;
      try {
        const { createShop } = await import("@/lib/shop3d/engine");
        const font = getComputedStyle(document.documentElement).getPropertyValue("--f-pixel");
        // A slow font must not keep the shop closed
        await Promise.race([document.fonts.load(`30px ${font}`), new Promise((done) => setTimeout(done, 3000))]);
        if (gone) return;
        const t = dictionaries[lang];
        const made = createShop(el, {
          signs: { shop: t.signShop, open: t.signOpen, ...t.signs, model: t.modelName, label: t.about, soon: t.photoSoon },
          photos,
          font,
          calm: isCalm(),
          light: window.matchMedia("(pointer: coarse)").matches,
          onPick: (target) => onPick.current(target),
          onNoise: play,
          onLost: () => giveUp("the graphics chip stopped"),
          onLight: (what) => {
            if (what === "off") happened("light-switch");
            setGrumble(typeof what === "number" ? what : null);
          },
        });
        shop.current = made;
        await Promise.race([made.warm(), new Promise((done) => setTimeout(done, 8000))]);
        if (gone || shop.current !== made) return;
        section.current?.querySelectorAll<HTMLElement>("[data-tag]").forEach((tag) => made.track(tag.dataset.tag!, tag));
        setPrinter(made);
        setReady(true);
        if (wanted.current) void made.tilt(true).then((yes) => setTilt(yes ? "on" : "blocked"));
      } catch (reason) {
        giveUp(reason);
      }
    })();
    return () => {
      gone = true;
      shop.current?.dispose();
      shop.current = null;
    };
  }, [lang, photos]);

  // Enter now if somebody already asked to, or if a link leads to one place in the shop
  useEffect(() => {
    if (!ready && !flat) return;
    const at = stations.find((s) => `#${s}` === window.location.hash);
    if (at) window.history.replaceState(null, "", window.location.pathname);
    if (!at && !waiting) return;
    const soon = window.setTimeout(() => {
      setWaiting(false);
      go(at ?? "inside");
    });
    return () => clearTimeout(soon);
  }, [ready, flat, waiting, go]);

  // The cashier's words hang above the counter
  useEffect(() => {
    const words = section.current?.querySelector<HTMLElement>("[data-tag=cashier]");
    if (!words) return;
    shop.current?.track("cashier", words);
    return () => shop.current?.track("cashier", null);
  }, [station, arrived, ready]);

  // Draw only while the street is on screen or you are inside
  useEffect(() => {
    if (!ready || !section.current) return;
    if (inside) {
      shop.current?.run(true);
      setAmbience("inside");
      return () => setAmbience(null);
    }
    const seen = new IntersectionObserver(([e]) => {
      shop.current?.run(e.isIntersecting);
      setAmbience(e.isIntersecting ? "street" : null);
    });
    seen.observe(section.current);
    return () => {
      seen.disconnect();
      setAmbience(null);
    };
  }, [ready, inside]);

  useEffect(() => shop.current?.setCalm(calm), [calm, ready]);
  useEffect(() => shop.current?.setBasket(basket), [basket, ready]);

  // Inside, the shop is the whole screen and the page behind it is out of reach
  useEffect(() => {
    if (!inside) return;
    const rest = document.querySelectorAll<HTMLElement>(".top, #main > :not(.front), .skip");
    rest.forEach((el) => (el.inert = true));
    document.documentElement.classList.add("indoors");
    const key = (e: KeyboardEvent) => {
      // Esc closes the window first, then walks back
      if (e.key === "Escape" && !document.querySelector("dialog[open]")) {
        if (photo !== null) look(null);
        else go(station === "inside" ? "street" : "inside");
      }
    };
    window.addEventListener("keydown", key);
    return () => {
      rest.forEach((el) => (el.inert = false));
      document.documentElement.classList.remove("indoors");
      window.removeEventListener("keydown", key);
    };
  }, [inside, station, photo, look, go]);

  return (
    <section
      ref={section}
      className={`front${inside ? " inside" : ""}${ready ? " ready" : ""}${flat ? " flat" : ""}`}
      onClickCapture={(e) => {
        if ((e.target as HTMLElement).closest("[data-enter]")) enter();
      }}
    >
      <div className="stage">
        <canvas ref={canvas} aria-hidden />
        <div className={arrived ? "tags" : "tags away"}>
          <button type="button" data-tag="door" className="tag3d" hidden={inside} onClick={enter}>
            {d.comeIn}
          </button>
          {stations.map((s) => (
            <button key={s} type="button" data-tag={s} className="tag3d" hidden={station !== "inside"} onClick={() => go(s)}>
              {d.stations[s]}
            </button>
          ))}
          <button type="button" data-tag="switch" className="tag3d" hidden={station !== "inside"} onClick={() => shop.current?.flip()}>{d.lightSwitch}</button>
        </div>
        <p className="speech" data-tag="grumble" aria-live="polite" hidden={grumble === null || station !== "inside"}>{grumble === null ? "" : d.lightLines[grumble]}</p>
        {!ready && !flat && <p className="opening" role="status">{waiting ? d.openingSoon : d.opening}</p>}
        {ready && !inside && !waiting && <SoundAsk lang={lang} />}
        {inside && (
          <nav className="hud" aria-label={d.market}>
            <button type="button" className="btn red" onClick={() => go("street")}>{d.leave}</button>
            {station !== "inside" && <button type="button" className="btn" onClick={() => (photo === null ? go("inside") : look(null))}>{d.stepBack}</button>}
            <SoundButton lang={lang} className="btn" />
            <MotionButton lang={lang} className="btn" />
            {station === "shelf" && arrived && <button type="button" className="btn" onClick={() => setShown(true)}>{d.openAgain}</button>}
            {ready && inside && canTilt() && (
              <button type="button" className="btn" aria-pressed={tilt === "on"} onClick={() => void steer(tilt !== "on")}>{tilt === "on" ? d.tiltOn : d.tiltOff}</button>
            )}
            {station === "inside" && arrived && <p>{flat ? `${d.flat} (${flat})` : tilt === "on" ? d.lookTilt : tilt === "blocked" ? d.tiltBlocked : d.lookAround}</p>}
            {station === "machine" && arrived && <p>{d.machineHint}</p>}
            {station === "photos" && arrived && !flat && photo === null && <p>{photos.length ? d.photosHint : d.photosEmpty}</p>}
            {photo !== null && captions[photo]?.[lang] && <p aria-live="polite">{captions[photo][lang]}</p>}
          </nav>
        )}
        {inside && (
          <nav className="places" hidden={station !== "inside"} aria-label={d.stationsLabel}>
            {stations.map((s) => <button key={s} type="button" className="btn" onClick={() => go(s)}>{d.stations[s]}</button>)}
          </nav>
        )}
        {station === "machine" && arrived && (
          <nav className="shelfbar" aria-label={d.stations.machine}>
            {groups.map((g) => <button key={g} type="button" className="btn" onClick={() => open(g)}>{d.snackGroups[g]}</button>)}
          </nav>
        )}
        {station === "photos" && arrived && !flat && photos.length > 0 && (
          <nav className="shelfbar few" aria-label={d.stations.photos}>
            {photos.map((src, i) => (
              <button key={src} type="button" className="btn" aria-pressed={photo === i} onClick={() => look(photo === i ? null : i)}>{`${d.photo} ${i + 1}`}</button>
            ))}
          </nav>
        )}
        {station === "checkout" && arrived && <Till lang={lang} qr={qr} printer={printer} />}
        {shown && inside && (
          <Popup key={station + (pick?.code ?? "")} label={pick ? pick.name[lang] : snack ? d.snackGroups[snack.group] : d.stations[station as (typeof stations)[number]]} close={d.close} onClose={closeSheet}>
            {pick ? (
              <ProjectSheet project={pick} lang={lang}>
                <button type="button" className="btn" onClick={() => setPick(null)}>{d.putBack}</button>
                <button type="button" className="btn" onClick={() => go("checkout")}>{d.toCheckout}</button>
              </ProjectSheet>
            ) : snack ? (
              <SnackSheet {...snack} lang={lang} />
            ) : station === "shelf" ? (
              <div className="room">
                <h2>{d.shelfTitle}</h2>
                <ul className="stock">
                  {projects.map((p) => (
                    <li key={p.code}>
                      <button type="button" onClick={() => take(p.code)}>
                        <Sprite {...p.pack} />
                        <span><b>{p.name[lang]}</b>{p.pitch[lang]}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ) : station === "photos" ? (
              <div className="room">
                <h2>{d.stations.photos}</h2>
                {photos.length ? (
                  <div className="shots many">
                    {photos.map((src, i) => {
                      const caption = captions[i]?.[lang];
                      return (
                        <figure key={src}>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={src} alt={caption || `${d.photo} ${i + 1}`} loading="lazy" />
                          {caption && <figcaption>{caption}</figcaption>}
                        </figure>
                      );
                    })}
                  </div>
                ) : <p>{d.photosEmpty}</p>}
              </div>
            ) : (
              <div className="room">
                <h2>{d.cardTitle}</h2>
                {label}
                <p className="actions"><Link className="btn green" href={`/${lang}/resume`}>{d.resume}</Link></p>
              </div>
            )}
          </Popup>
        )}
      </div>
      {children}
    </section>
  );
}
