"use client";

import Link from "next/link";
import { useLayoutEffect, useEffect, useRef, useState } from "react";
import { Mark, Monogram } from "../components/Marks";
import { links } from "../work";
import { soundscape } from "./audio";
import { stops, Still, Story } from "./stops";

type Mode = "cover" | "playing" | "paused" | "stop";
type Engine = typeof import("./scene");
type Scene = ReturnType<Engine["createScene"]> & Pick<Engine, "duration" | "boarding" | "cues" | "kickOff">;
function Transit() {
  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <path d="M10 2h12l-6 4" />
      <rect x="6" y="6" width="20" height="18" rx="4" />
      <path d="M6 16h20M16 7v9M11 24l-5 6m15-6 5 6M9 28h14" />
      <path d="M11 20h1m8 0h1" strokeWidth="3" />
    </svg>
  );
}

export function Journey() {
  const [mode, setMode] = useState<Mode>("cover");
  const [index, setIndex] = useState(0);
  const [graphics, setGraphics] = useState<"pending" | "live" | "static">("pending");
  const [reduced, setReduced] = useState(false);
  const formerHeight = useRef(0);
  const panel = useRef<HTMLDivElement>(null);
  const [held, setHeld] = useState(false);
  const gameTime = useRef(0),
    life = useRef(0),
    startTime = useRef(0);
  const [audio, setAudio] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null),
    heading = useRef<HTMLHeadingElement>(null),
    pause = useRef<HTMLButtonElement>(null);
  const meter = useRef<HTMLDivElement>(null);
  const scene = useRef<Scene | null>(null),
    sound = useRef<ReturnType<typeof soundscape> | null>(null);
  const elapsed = useRef(0),
    look = useRef(0),
    drag = useRef<number | null>(null);
  const stop = stops[index],
    cover = mode === "cover",
    playing = mode === "playing",
    riding = playing || mode === "paused";
  const live = graphics === "live",
    animate = live && !reduced;
  const last = index === stops.length - 1;
  function go(i: number, ride = false) {
    const next = i < 0 ? "cover" : ride && animate ? "playing" : "stop";
    const hash = i < 0 ? "" : "#" + stops[i].key;
    if (location.hash !== hash) history.pushState(null, "", location.pathname + location.search + hash);
    const connect = next === "playing" && mode === "stop" && i === index + 1 && scene.current;
    startTime.current = connect ? -connect.boarding(i) : 0;
    elapsed.current = startTime.current;
    if (!connect) look.current = 0;
    setHeld(false);
    if (next === "playing" && window.scrollY > 0) window.scrollTo({ top: 0, behavior: "instant" });
    setIndex(Math.max(0, i));
    setMode(next);
  }
  function toggleSound() {
    if (sound.current) {
      void sound.current.dispose();
      sound.current = null;
      setAudio(false);
      return;
    }
    try {
      sound.current = soundscape();
      void sound.current.resume();
      sound.current.ding();
      setAudio(true);
    } catch {
      setAudio(false);
    }
  }
  useEffect(() => {
    const el = canvas.current!;
    let active = true;
    function restore() {
      const i = stops.findIndex((s) => "#" + s.key === location.hash);
      look.current = 0;
      elapsed.current = 0;
      startTime.current = 0;
      setIndex(Math.max(0, i));
      setMode(i < 0 ? "cover" : "stop");
    }
    const mq = matchMedia("(prefers-reduced-motion: reduce)");
    function motion() {
      setReduced(mq.matches);
      if (mq.matches) setMode((m) => (m === "playing" || m === "paused" ? "stop" : m));
    }
    function lost() {
      if (!active) return;
      active = false;
      setGraphics("static");
      setMode((m) => (m === "cover" ? m : "stop"));
      if (el.parentElement) el.parentElement.style.filter = "";
      scene.current?.dispose();
      scene.current = null;
      void sound.current?.dispose();
      sound.current = null;
      setAudio(false);
    }
    function visibility() {
      if (document.hidden) setMode((m) => (m === "playing" ? "paused" : m));
    }
    restore();
    motion();
    window.addEventListener("hashchange", restore);
    document.addEventListener("visibilitychange", visibility);
    mq.addEventListener("change", motion);
    el.addEventListener("webglcontextlost", lost);
    if (
      !mq.matches &&
      el.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "low-power" })
    ) {
      import("./scene")
        .then(async ({ createScene, loadCast, duration, boarding, cues, kickOff }) => {
          const cast = await loadCast();
          if (!active) return cast.dispose();
          scene.current = { ...createScene(el, cast), duration, boarding, cues, kickOff };
          setGraphics("live");
        })
        .catch(lost);
    } else lost();
    return () => {
      active = false;
      window.removeEventListener("hashchange", restore);
      document.removeEventListener("visibilitychange", visibility);
      mq.removeEventListener("change", motion);
      el.removeEventListener("webglcontextlost", lost);
      if (el.parentElement) el.parentElement.style.filter = "";
      scene.current?.dispose();
      scene.current = null;
      void sound.current?.dispose();
      sound.current = null;
    };
  }, []);
  // On phones the ticket sits below the scene. Move the boundary gradually
  // rather than snapping the camera between two aspect ratios.
  useLayoutEffect(() => {
    const vista = canvas.current?.parentElement;
    const card = panel.current;
    if (!vista || !card) return;
    const before = formerHeight.current;
    const after = vista.clientHeight;
    formerHeight.current = after;
    if (!animate || !before || Math.abs(before - after) < 10 || getComputedStyle(card).gridRowStart !== "2")
      return;
    const timing = { duration: 560, easing: "cubic-bezier(.22,.65,.33,1)" };
    const expand = vista.animate([{ height: before + "px" }, { height: after + "px" }], timing);
    const slide = card.animate(
      [{ transform: "translateY(" + (before - after) + "px)" }, { transform: "translateY(0)" }],
      timing,
    );
    return () => {
      expand.cancel();
      slide.cancel();
    };
  }, [animate, riding, index, cover]);
  useEffect(() => {
    if (mode === "stop") {
      heading.current?.focus({ preventScroll: true });
      if (window.scrollY > 0) window.scrollTo({ top: 0, behavior: "instant" });
    }
    if (mode === "playing") pause.current?.focus({ preventScroll: true });
  }, [mode, index]);
  useEffect(() => {
    const engine = scene.current;
    if (!live || !engine) return;
    let frame = 0,
      previous = performance.now(),
      cost = 0,
      drawn = false;
    const { draw, cues } = engine;
    const passed = (moment: number, t: number) => t < moment && elapsed.current >= moment;
    const duration = engine.duration(index);
    const start = startTime.current;
    // The roar grows as he nears the seats and fades as he runs back out.
    function cheering() {
      if (index === 3) return !riding ? 1 : Math.max(0, Math.min(1, (elapsed.current - engine!.kickOff) / 7));
      return index === 4 && riding ? Math.max(0, Math.min(1, (elapsed.current - start) / -9 + 1)) : 0;
    }
    function render() {
      draw(index, stop.name, riding ? elapsed.current : duration, look.current, gameTime.current, life.current);
      if (meter.current)
        meter.current.style.transform = "scaleX(" + (elapsed.current - start) / (duration - start) + ")";
    }
    function tick(now: number) {
      // The scene is gone once the browser drops its graphics context.
      if (scene.current !== engine) return;
      const t = elapsed.current;
      const dt = Math.max(0, Math.min(0.5, (now - previous) / 1000));
      if (!riding) {
        // The first frame after a drawing arrives once that drawing is done.
        // Rest for twice as long, so a slow machine stays responsive.
        if (drawn) cost = now - previous;
        drawn = false;
        if (now - previous >= Math.max(1000 / 30, cost < 50 ? 0 : cost * 3)) {
          previous = now;
          drawn = true;
          life.current += dt;
          if (index === 3) gameTime.current += dt;
          render();
        }
        frame = requestAnimationFrame(tick);
        return;
      }
      elapsed.current += dt;
      life.current += dt;
      // The match plays on while he runs in, and again while he runs out.
      if ((index === 3 && elapsed.current > engine!.kickOff) || (index === 4 && elapsed.current < 0))
        gameTime.current += dt;
      if (index && passed(cues.chime[index - 1], t)) sound.current?.ding();
      if (passed(cues.depart, t)) sound.current?.moving(true);
      if (passed(0, t)) look.current = 0;
      sound.current?.crowd(cheering());
      previous = now;
      if (passed(cues.arrive - 0.4, t)) sound.current?.moving(false);
      if (passed(cues.doors, t)) sound.current?.ding();
      if (elapsed.current >= duration) {
        setMode("stop");
        return;
      }
      render();
      frame = requestAnimationFrame(tick);
    }
    const observer = new ResizeObserver(() => {
      if (scene.current !== engine) return;
      engine.resize();
      render();
    });
    try {
      render();
      observer.observe(canvas.current!);
    } catch {
      canvas.current?.dispatchEvent(new Event("webglcontextlost"));
      return;
    }
    if (playing || (!cover && !riding && !held && !reduced)) {
      sound.current?.moving(playing && elapsed.current >= cues.depart && elapsed.current < cues.arrive - 0.4);
      sound.current?.crowd(cheering());
      previous = performance.now();
      frame = requestAnimationFrame(tick);
    }
    // Have the next stop built before anyone asks to ride there.
    const early = riding ? 0 : window.setTimeout(() => engine.ready(cover ? 0 : index + 1), 700);
    function keys(e: KeyboardEvent) {
      if (riding && e.key === "Escape") setMode("stop");
    }
    window.addEventListener("keydown", keys);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(early);
      observer.disconnect();
      sound.current?.moving(false);
      sound.current?.crowd(0);
      window.removeEventListener("keydown", keys);
    };
  }, [index, stop, live, riding, playing, cover, audio, held, reduced]);
  function pan(delta: number) {
    look.current = Math.max(-1, Math.min(1, look.current + delta));
    if (scene.current)
      scene.current.draw(index, stop.name, scene.current.duration(index), look.current, gameTime.current, life.current);
  }
  return (
    <div className="railApp" data-mode={mode} data-render={graphics}>
      <div className={"vista " + stop.key}>
        {!live && <Still stop={stop} />}
        <canvas
          ref={canvas}
          role="img"
          aria-label={
            stop.view + (animate && !riding ? " Drag or use left and right arrows to look around." : "")
          }
          tabIndex={animate && !riding ? 0 : -1}
          onKeyDown={(e) => {
            if (animate && !riding && ["ArrowLeft", "ArrowRight"].includes(e.key)) {
              e.preventDefault();
              pan(e.key === "ArrowLeft" ? -0.25 : 0.25);
            }
          }}
          onPointerDown={(e) => {
            if (animate && !riding) {
              drag.current = e.clientX;
              e.currentTarget.setPointerCapture(e.pointerId);
            }
          }}
          onPointerMove={(e) => {
            if (drag.current !== null && animate && !riding) {
              pan((drag.current - e.clientX) / 180);
              drag.current = e.clientX;
            }
          }}
          onLostPointerCapture={() => {
            drag.current = null;
          }}
        />
      </div>
      <div className="railTop">
        <Link prefetch={false} href="/" className="toPortfolio">
          <Monogram /> Portfolio <Mark name="outbound" />
        </Link>
        <div>
          {links.resume && <a href={links.resume}>Résumé</a>}
          {(["github", "linkedin", "email"] as const).map((x) => (
            <a
              key={x}
              href={links[x]}
              aria-label={{ github: "GitHub", linkedin: "LinkedIn", email: "Email Alan" }[x]}
            >
              <Mark name={x} />
            </a>
          ))}
          {animate && (
            <button
              className="bell"
              onClick={toggleSound}
              aria-pressed={audio}
              aria-label="Ride sound"
              title={audio ? "Mute" : "Enable sound"}
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                strokeLinejoin="round"
                strokeLinecap="round"
                aria-hidden="true"
              >
                <path d="M3 9h4l5-4v14l-5-4H3Z" />
                <path d={audio ? "M16 9q3 3 0 6m3-9q6 6 0 12" : "M16 10l5 5m0-5-5 5"} />
              </svg>
            </button>
          )}
        </div>
      </div>
      <div ref={panel} className="railPanel">
        {riding ? (
          <div className="onboard">
            <button
              ref={pause}
              onClick={() => setMode(playing ? "paused" : "playing")}
              aria-label={playing ? "Pause ride" : "Resume ride"}
            >
              {playing ? "Ⅱ" : "▶"}
            </button>
            <span aria-live="polite">
              {playing ? "Next stop" : "Paused"}
              <strong>{stop.name}</strong>
            </span>
            <button onClick={() => go(index)}>
              Skip ride <Mark name="right" />
            </button>
            <div ref={meter} aria-hidden="true" />
          </div>
        ) : (
          <article className="ticket" key={cover ? "cover" : stop.key}>
            <div className="ticketStub">
              <Transit />
              {cover ? "All day pass" : stop.name}
              <span>{cover ? "05 stops" : stop.time}</span>
            </div>
            <div className="ticketBody">
              <h1 tabIndex={-1} ref={heading}>
                {cover ? (
                  <>
                    Melbourne <br />
                    by rail<span>.</span>
                  </>
                ) : (
                  stop.title
                )}
              </h1>
              {cover ? (
                <p>Explore Alan Huang’s portfolio by tram, from morning to night.</p>
              ) : (
                <div className="stopStory">
                  <Story index={index} />
                  {animate && (
                    <button className="matchToggle" onClick={() => setHeld((v) => !v)}>
                      {(held ? "▶ Resume " : "Ⅱ Pause ") + (index === 3 ? "match" : "street")}
                    </button>
                  )}
                </div>
              )}
            </div>
            <div className="ticketFoot">
              <button className="depart" onClick={() => go(cover ? 0 : last ? -1 : index + 1, true)}>
                {cover
                  ? !animate
                    ? "Explore stops"
                    : "Start journey"
                  : last
                    ? "Start over"
                    : (animate ? "Ride to " : "Next · ") + stops[index + 1].short}
                <Mark name="right" />
              </button>
              {!cover && animate && (
                <button
                  className="replay"
                  title="Replay arrival"
                  aria-label="Replay arrival"
                  onClick={() => go(index, true)}
                >
                  <svg
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                    stroke="currentColor"
                    fill="none"
                    strokeWidth="2"
                  >
                    <path d="M4 3v6h6M4 9a9 9 0 1 1-.4 5" />
                  </svg>
                </button>
              )}
            </div>
          </article>
        )}
      </div>
      <nav className="railMap" aria-label="Jump to a stop">
        {stops.map((s, i) => (
          <button
            key={s.key}
            aria-current={!cover && i === index ? "step" : undefined}
            aria-label={s.name + ", " + s.title}
            onClick={() => go(i)}
          >
            <span>{s.short}</span>
            <small>{s.title}</small>
          </button>
        ))}
      </nav>
    </div>
  );
}
