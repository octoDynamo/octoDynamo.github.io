"use client";

import { useRef, useState } from "react";
import { dictionaries } from "@/content/dictionary";
import { byCode, projects, type Project } from "@/content/projects";
import { cart } from "@/lib/cart";
import type { Lang } from "@/lib/i18n";
import { play } from "@/lib/sound";
import { Popup } from "./Popup";
import { ProjectSheet } from "./ProjectSheet";
import { Sprite } from "./Sprite";

const KEYS = ["A", "B", "C", "D", "1", "2", "3"];

export function VendingMachine({ lang }: { lang: Lang }) {
  const d = dictionaries[lang];
  const [typed, setTyped] = useState("");
  const [out, setOut] = useState<{ project: Project; turn: number } | null>(null);
  const [shown, setShown] = useState(false);
  const drop = useRef(0);

  function vend(project: Project) {
    setTyped(project.code);
    setOut((o) => ({ project, turn: (o?.turn ?? 0) + 1 }));
    cart.add(project.code);
    play("drop");
    // Let it fall before the window opens
    clearTimeout(drop.current);
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    drop.current = window.setTimeout(() => setShown(true), calm ? 0 : 900);
  }

  function press(key: string) {
    const isLetter = /[A-D]/.test(key);
    if (isLetter) {
      setTyped(key);
      play("key");
      return;
    }
    const project = byCode(typed.slice(0, 1) + key);
    if (project) vend(project);
    else play("wrong");
  }

  return (
    <section id="shop" className="band shop">
      <div className="backdrop" aria-hidden />
      <div className="inner">
        <div className="signboard">
          <h2>{d.machineTitle}</h2>
          <p>{d.machineIntro}</p>
        </div>
          <div
            className="machine"
            onKeyDown={(e) => {
              const key = e.key.toUpperCase();
              if (!e.ctrlKey && !e.metaKey && !e.altKey && KEYS.includes(key)) press(key);
            }}
          >
            <p className="header" aria-hidden>{d.signs.snacks}</p>
            <div className="glass">
              {projects.map((p) => (
                <button
                  key={p.code}
                  type="button"
                  className={p.story ? "slot" : "slot soon"}
                  onClick={() => vend(p)}
                >
                  <Sprite
                    {...p.pack}
                    key={out?.project.code === p.code ? out.turn : 0}
                    className={out?.project.code === p.code ? "vending" : undefined}
                  />
                  <span className="code">{p.code}</span>
                  <span className="name">{p.name[lang]}</span>
                </button>
              ))}
              <a className="slot yours" href="#checkout">
                <span className="plus" aria-hidden>+</span>
                <span className="code">D3</span>
                <span className="name">{d.yourProject}</span>
              </a>
            </div>
            <div className="panel">
              <output className="screen">{typed || d.screenIdle}</output>
              <div className="keys">
                {KEYS.map((k) => (
                  <button key={k} type="button" onClick={() => press(k)}>{k}</button>
                ))}
                <button type="button" className="clear" onClick={() => setTyped("")}>{d.clear}</button>
              </div>
            </div>
            <div className="tray">
              {out ? (
                <Sprite key={out.turn} {...out.project.pack} className="fallen" />
              ) : (
                <span>{d.trayEmpty}</span>
              )}
              <b aria-hidden>{d.pushHere}</b>
            </div>
          </div>
      </div>
      {shown && out && (
        <Popup key={out.turn} label={out.project.name[lang]} close={d.close} onClose={() => setShown(false)}>
          <ProjectSheet project={out.project} lang={lang}>
            <a className="btn" href="#checkout" onClick={() => setShown(false)}>{d.toCheckout}</a>
          </ProjectSheet>
        </Popup>
      )}
    </section>
  );
}
