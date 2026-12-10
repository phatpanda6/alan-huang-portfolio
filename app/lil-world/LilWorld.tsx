"use client";

import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import {
  CORE_PEOPLE,
  DAYS,
  HOURS,
  NOTE_MAX,
  SLOTS,
  cleanName,
  colourFor,
  describeDay,
  fill,
  groupMembers,
  hasAny,
  hourCounts,
  hourLabel,
  hourShort,
  nextMark,
  notFree,
  rangeLabel,
  rankDays,
  respondents,
  summariseSlots,
  uniformMark,
  type Availability,
  type DayMarks,
  type HourCount,
  type Mark,
  type Notes,
} from "./schedule";

const NAME_KEY = "lil-world-name";
const NAME_EVENT = "lil-world-name-change";
const API = "/api/lil-world";
const POLL_MS = 3000;

type Connection = "connecting" | "live" | "offline" | "unconfigured";
type ServerState = { version: number; availability: Availability; notes: Notes };
type Css = React.CSSProperties & Record<`--${string}`, string>;

function subscribeName(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(NAME_EVENT, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(NAME_EVENT, cb);
  };
}

function storeName(name: string) {
  if (name) localStorage.setItem(NAME_KEY, name);
  else localStorage.removeItem(NAME_KEY);
  window.dispatchEvent(new Event(NAME_EVENT));
}

function Chip({ name, maybe, extra, colour }: { name: string; maybe?: boolean; extra?: string; colour?: string }) {
  return (
    <span className={`lw-chip${maybe ? " lw-chip-maybe" : ""}`} style={{ "--c": colour ?? colourFor(name) } as Css}>
      <span className="lw-dot" aria-hidden />
      {name}
      {maybe ? <span className="lw-chip-q">?</span> : null}
      {extra ? <span className="lw-chip-extra">{extra}</span> : null}
    </span>
  );
}

function markWord(mark: Mark | undefined) {
  return mark === "free" ? "Free" : mark === "maybe" ? "Maybe" : mark === "no" ? "Not free" : "";
}

/** 13 hour cells shaded by how many people are free. */
function HeatStrip({ hours, total, highlight }: { hours: HourCount[]; total: number; highlight?: [number, number] }) {
  const peak = Math.max(...hours.map((h) => h.free.length));
  return (
    <div className="lw-heat" role="img" aria-label={peak ? `Up to ${peak} of ${total} free at once` : "Nobody free yet"}>
      <div className="lw-heat-cells">
        {hours.map((h) => {
          const pct = total ? Math.round((h.free.length / total) * 100) : 0;
          const inWindow = highlight && h.hour >= highlight[0] && h.hour < highlight[1];
          const tip = `${hourLabel(h.hour)}: ${h.free.length} free${h.free.length ? ` (${h.free.join(", ")})` : ""}${
            h.maybe.length ? `, ${h.maybe.length} maybe (${h.maybe.join(", ")})` : ""
          }`;
          return (
            <span
              key={h.hour}
              className={`lw-heat-cell${inWindow ? " is-window" : ""}${!h.free.length && h.maybe.length ? " is-maybe" : ""}${pct >= 50 ? " is-strong" : ""}`}
              style={{ "--p": `${pct}%` } as Css}
              title={tip}
            >
              {h.free.length ? <b>{h.free.length}</b> : null}
            </span>
          );
        })}
      </div>
      <div className="lw-heat-ticks" aria-hidden>
        <span style={{ gridColumn: "1" }}>9am</span>
        <span style={{ gridColumn: "4" }}>12pm</span>
        <span style={{ gridColumn: "9" }}>5pm</span>
        <span style={{ gridColumn: "13", justifySelf: "end" }}>10pm</span>
      </div>
    </div>
  );
}

export default function LilWorld() {
  const name = useSyncExternalStore(subscribeName, () => localStorage.getItem(NAME_KEY) ?? "", () => "");
  const [availability, setAvailability] = useState<Availability>({});
  const [notes, setNotes] = useState<Notes>({});
  const [connection, setConnection] = useState<Connection>("connecting");
  const [pending, setPending] = useState(0);
  const [saveError, setSaveError] = useState("");
  const [lastSaved, setLastSaved] = useState(false);
  const [customName, setCustomName] = useState("");
  const [noteDraft, setNoteDraft] = useState<string | null>(null);
  const [showAllBest, setShowAllBest] = useState(false);
  const [copied, setCopied] = useState(false);
  const [exactOpen, setExactOpen] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useState("me");
  const noteTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Sync model: every write goes to /api/lil-world one at a time (so taps land in
  // order) and returns the full saved state. Open pages poll every few seconds;
  // a poll costs one database read when nothing has changed.
  const version = useRef(-1);
  const epoch = useRef(0); // bumped on every local change
  const queue = useRef<Promise<void>>(Promise.resolve());
  const queued = useRef(0);

  const apply = useCallback((state: ServerState) => {
    version.current = state.version;
    setAvailability(state.availability);
    setNotes(state.notes);
  }, []);

  const poll = useCallback(async () => {
    const started = epoch.current;
    try {
      const res = await fetch(`${API}?since=${version.current}`, { cache: "no-store" });
      if (res.status === 503) return setConnection("unconfigured");
      if (!res.ok) throw new Error(String(res.status));
      const data = (await res.json()) as ServerState | { unchanged: true };
      setConnection("live");
      // Skip results that a newer local change has already overtaken.
      if ("unchanged" in data || queued.current > 0 || epoch.current !== started) return;
      apply(data);
    } catch {
      setConnection("offline");
    }
  }, [apply]);

  useEffect(() => {
    let timer: ReturnType<typeof setInterval> | undefined;
    const start = () => {
      clearInterval(timer);
      if (document.visibilityState !== "visible") return;
      void poll();
      timer = setInterval(() => void poll(), POLL_MS);
    };
    start();
    document.addEventListener("visibilitychange", start);
    window.addEventListener("online", start);
    return () => {
      clearInterval(timer);
      document.removeEventListener("visibilitychange", start);
      window.removeEventListener("online", start);
    };
  }, [poll]);

  // Highlight the bottom tab for the section in view (mobile).
  useEffect(() => {
    const ids = ["me", "best", "days"];
    const seen = new Map<string, boolean>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) seen.set(e.target.id, e.isIntersecting);
        const first = ids.find((id) => seen.get(id));
        if (first) setActiveTab(first);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    for (const id of ids) {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    }
    return () => io.disconnect();
  }, []);

  const send = useCallback(
    (body: Record<string, unknown>) => {
      epoch.current += 1;
      queued.current += 1;
      setPending((n) => n + 1);
      setLastSaved(false);
      queue.current = queue.current.then(async () => {
        try {
          const res = await fetch(API, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(body),
          });
          if (res.status === 503) {
            setConnection("unconfigured");
            return;
          }
          if (!res.ok) throw new Error(((await res.json().catch(() => ({}))) as { error?: string }).error ?? String(res.status));
          const state = (await res.json()) as ServerState;
          setSaveError("");
          setLastSaved(true);
          setConnection("live");
          if (queued.current === 1) apply(state);
        } catch (err) {
          setSaveError(`Couldn't save, try again: ${(err as Error).message}`);
          version.current = -1; // resync with what is really saved
        } finally {
          queued.current -= 1;
          setPending((n) => n - 1);
        }
      });
    },
    [apply],
  );

  const writeHours = useCallback(
    (person: string, dayKey: string, changes: Record<number, Mark | null>) => {
      // Update the screen straight away; the server's reply confirms it.
      setAvailability((prev) => {
        const day: DayMarks = { ...(prev[person]?.[dayKey] ?? {}) };
        for (const [hour, mark] of Object.entries(changes)) {
          if (mark) day[Number(hour)] = mark;
          else delete day[Number(hour)];
        }
        return { ...prev, [person]: { ...(prev[person] ?? {}), [dayKey]: day } };
      });
      send({ action: "hours", person, date: dayKey, changes });
    },
    [send],
  );

  const saveNote = useCallback(
    (person: string, text: string) => {
      const value = text.slice(0, NOTE_MAX);
      setNotes((prev) => {
        const next = { ...prev };
        if (value.trim()) next[person] = value;
        else delete next[person];
        return next;
      });
      send({ action: "note", person, text: value });
    },
    [send],
  );

  const members = useMemo(() => {
    const list = groupMembers(availability, notes);
    if (name && !list.includes(name)) list.push(name);
    return list;
  }, [availability, notes, name]);
  const responded = useMemo(() => respondents(availability, notes), [availability, notes]);
  const ranked = useMemo(() => rankDays(availability, members), [availability, members]);
  const total = members.length;
  const mine = availability[name] ?? {};

  /** Morning / Afternoon / Evening, or one hour: empty → free → maybe → empty. */
  function tapHours(dayKey: string, hours: number[]) {
    const current = uniformMark(mine[dayKey], hours);
    const next = current && current !== "no" ? nextMark(current) : "free";
    writeHours(name, dayKey, fill(hours, next));
  }

  /** "All day free" and "Not free" each toggle the whole day. */
  function tapWholeDay(dayKey: string, mark: "free" | "no") {
    const isSet = uniformMark(mine[dayKey], HOURS) === mark;
    writeHours(name, dayKey, fill(HOURS, isSet ? null : mark));
  }

  function choose(person: string) {
    const clean = cleanName(person);
    if (!clean) return;
    if (noteTimer.current) clearTimeout(noteTimer.current);
    setNoteDraft(null);
    storeName(clean);
    setCustomName("");
    requestAnimationFrame(() => document.getElementById("pick")?.scrollIntoView({ behavior: "smooth", block: "start" }));
  }

  function onNoteChange(text: string) {
    setNoteDraft(text);
    if (noteTimer.current) clearTimeout(noteTimer.current);
    const person = name;
    noteTimer.current = setTimeout(() => saveNote(person, text), 700);
  }

  function onNoteBlur() {
    if (noteDraft === null) return;
    if (noteTimer.current) clearTimeout(noteTimer.current);
    if (noteDraft !== (notes[name] ?? "")) saveNote(name, noteDraft);
    setNoteDraft(null);
  }

  function clearMine() {
    if (!window.confirm(`Clear all of ${name}'s availability?`)) return;
    setAvailability((prev) => {
      const next = { ...prev };
      delete next[name];
      return next;
    });
    send({ action: "clear", person: name });
  }

  async function shareLink() {
    const url = window.location.origin + window.location.pathname;
    try {
      if (navigator.share && matchMedia("(pointer: coarse)").matches) {
        await navigator.share({ title: "Lil World · When are you free?", url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* share sheet dismissed */
    }
  }

  const status = (() => {
    if (connection === "unconfigured") return { tone: "warn", text: "Database not set up yet: taps are not saved" };
    if (saveError) return { tone: "warn", text: saveError };
    if (connection === "connecting") return { tone: "muted", text: "Connecting…" };
    if (connection === "offline") return { tone: "warn", text: "Can't reach the shared list, retrying…" };
    if (pending > 0) return { tone: "muted", text: "Saving…" };
    if (lastSaved) return { tone: "ok", text: "Saved · live for everyone" };
    return { tone: "ok", text: "Live · updates for everyone" };
  })();

  const bestList = showAllBest ? ranked : ranked.slice(0, 5);
  const noteValue = noteDraft ?? notes[name] ?? "";
  const otherNames = members.filter((p) => !CORE_PEOPLE.includes(p));

  const personButton = (p: string) => (
    <button
      key={p}
      type="button"
      className={`lw-person${name === p ? " is-on" : ""}`}
      style={{ "--c": colourFor(p) } as Css}
      aria-pressed={name === p}
      onClick={() => choose(p)}
    >
      <span className="lw-dot" aria-hidden />
      {p}
      {responded.has(p) ? (
        <span className="lw-tick" aria-label="has replied">
          ✓
        </span>
      ) : null}
    </button>
  );

  return (
    <div className="lw">
      <header className="lw-top">
        <div className="lw-top-inner">
          <a href="#top" className="lw-brand">
            <span className="lw-logo" aria-hidden />
            Lil World
          </a>
          <span className={`lw-status lw-status-${status.tone}`} role="status" aria-live="polite" data-testid="status">
            <span className="lw-status-dot" aria-hidden />
            <span className="lw-status-text">{status.text}</span>
          </span>
          {name ? (
            <a href="#who" className="lw-me" style={{ "--c": colourFor(name) } as Css} aria-label={`You are ${name}. Change`}>
              <span className="lw-dot" aria-hidden />
              {name}
            </a>
          ) : null}
        </div>
      </header>

      <main className="lw-layout" id="top">
        <div className="lw-col lw-col-me" id="me">
          <section className="lw-intro">
            <p className="lw-kicker">December 2026 · Melbourne time (AEDT)</p>
            <h1>When are you free?</h1>
            <p className="lw-sub">
              Fri 11 to Thu 31 Dec. Mark whole days, a time of day, or exact hours. Tap once for{" "}
              <b className="lw-free-text">Free</b>, again for <b className="lw-maybe-text">Maybe</b>, again to clear. Every tap
              saves for everyone.
            </p>
            <button type="button" className="lw-link-btn" onClick={shareLink}>
              {copied ? "Link copied ✓" : "Share link"}
            </button>
          </section>

          <section className="lw-card" aria-labelledby="who-h" id="who">
            <h2 id="who-h">Who are you?</h2>
            <div className="lw-people">
              {CORE_PEOPLE.map(personButton)}
              {otherNames.map(personButton)}
            </div>
            <form
              className="lw-other"
              onSubmit={(e) => {
                e.preventDefault();
                choose(customName);
              }}
            >
              <input
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder="Someone else? Type your name"
                aria-label="Your name"
                maxLength={24}
                autoComplete="given-name"
              />
              <button type="submit" disabled={!cleanName(customName)}>
                Go
              </button>
            </form>
          </section>

          {name ? (
            <section className="lw-card lw-picker" aria-labelledby="pick" style={{ "--c": colourFor(name) } as Css}>
              <div className="lw-picker-head">
                <h2 id="pick">
                  <span className="lw-dot lw-dot-big" aria-hidden />
                  {name}&rsquo;s days
                </h2>
                <button type="button" className="lw-link-btn" onClick={clearMine}>
                  Clear mine
                </button>
              </div>
              <p className="lw-hint">Coloured dots show who else is free (filled) or maybe (ring).</p>
              <ol className="lw-days">
                {DAYS.map((day) => {
                  const marks = mine[day.key];
                  const allFree = uniformMark(marks, HOURS) === "free";
                  const allNo = uniformMark(marks, HOURS) === "no";
                  const partial = SLOTS.some((s) => hasAny(marks, s.hours) && !uniformMark(marks, s.hours));
                  const open = exactOpen[day.key] ?? partial;
                  const counts = hourCounts(availability, members, day.key);
                  const desc = describeDay(marks);
                  return (
                    <li key={day.key} className={`lw-day${day.weekend ? " is-weekend" : ""}`} data-day={day.key}>
                      <div className="lw-day-top">
                        <div className="lw-day-label">
                          <span className="lw-day-name">{day.label}</span>
                          {day.special ? <span className="lw-tag">{day.special}</span> : null}
                        </div>
                        <span className={`lw-day-desc${desc ? "" : " is-empty"}${allNo ? " is-no" : ""}`} data-testid="day-desc">
                          {desc || "Not answered"}
                        </span>
                      </div>

                      <div className="lw-quick">
                        <button
                          type="button"
                          className={`lw-q lw-q-free${allFree ? " is-on" : ""}`}
                          aria-pressed={allFree}
                          onClick={() => tapWholeDay(day.key, "free")}
                          data-action="allday"
                        >
                          <span aria-hidden>✓</span> All day free
                        </button>
                        <button
                          type="button"
                          className={`lw-q lw-q-no${allNo ? " is-on" : ""}`}
                          aria-pressed={allNo}
                          onClick={() => tapWholeDay(day.key, "no")}
                          data-action="notfree"
                        >
                          <span aria-hidden>✕</span> Not free
                        </button>
                      </div>

                      <div className="lw-slots">
                        {SLOTS.map((s) => {
                          const m = uniformMark(marks, s.hours);
                          const part = !m && hasAny(marks, s.hours);
                          const others = new Map<string, "free" | "maybe">();
                          for (const c of counts.filter((c) => s.hours.includes(c.hour))) {
                            for (const p of c.free) if (p !== name) others.set(p, "free");
                            for (const p of c.maybe) if (p !== name && !others.has(p)) others.set(p, "maybe");
                          }
                          return (
                            <button
                              key={s.id}
                              type="button"
                              className={`lw-slot${m ? ` is-${m}` : ""}${part ? " is-part" : ""}`}
                              onClick={() => tapHours(day.key, s.hours)}
                              aria-label={`${day.label} ${s.label} ${s.time}${m ? `: ${markWord(m)}` : part ? ": some hours" : ""}`}
                              data-slot={s.id}
                              data-mark={m ?? (part ? "part" : "")}
                            >
                              <span className="lw-slot-name">{s.label}</span>
                              <span className="lw-slot-time">{m ? markWord(m) : part ? "Some hours" : s.time}</span>
                              <span className="lw-slot-dots" aria-hidden>
                                {[...others].map(([p, kind]) => (
                                  <i
                                    key={p}
                                    className={kind === "maybe" ? "ring" : ""}
                                    style={kind === "maybe" ? { borderColor: colourFor(p) } : { background: colourFor(p) }}
                                  />
                                ))}
                              </span>
                            </button>
                          );
                        })}
                      </div>

                      <button
                        type="button"
                        className="lw-exact-toggle"
                        aria-expanded={open}
                        onClick={() => setExactOpen((prev) => ({ ...prev, [day.key]: !open }))}
                      >
                        {open ? "Hide exact times" : "Pick exact times"}
                        <span className={`lw-chev${open ? " is-open" : ""}`} aria-hidden>
                          ▾
                        </span>
                      </button>

                      {open ? (
                        <div className="lw-hours" role="group" aria-label={`${day.label} hour by hour`}>
                          {counts.map((c) => {
                            const m = marks?.[c.hour];
                            const othersFree = c.free.filter((p) => p !== name).length;
                            return (
                              <button
                                key={c.hour}
                                type="button"
                                className={`lw-hour${m ? ` is-${m}` : ""}`}
                                onClick={() => tapHours(day.key, [c.hour])}
                                aria-label={`${day.label} ${rangeLabel(c.hour, c.hour + 1)}${m ? `: ${markWord(m)}` : ""}`}
                                data-hour={c.hour}
                                data-mark={m ?? ""}
                                title={`${rangeLabel(c.hour, c.hour + 1)}${othersFree ? ` · ${othersFree} others free` : ""}`}
                              >
                                {hourShort(c.hour)}
                                {othersFree ? <span className="lw-hour-n">{othersFree}</span> : null}
                              </button>
                            );
                          })}
                        </div>
                      ) : null}
                    </li>
                  );
                })}
              </ol>
              <label className="lw-note">
                <span>Note (optional)</span>
                <textarea
                  value={noteValue}
                  onChange={(e) => onNoteChange(e.target.value)}
                  onBlur={onNoteBlur}
                  maxLength={NOTE_MAX}
                  rows={2}
                  placeholder="e.g. Away 20–23 Dec, can do late dinners"
                />
              </label>
            </section>
          ) : (
            <p className="lw-pickfirst">Pick your name above to start marking days.</p>
          )}
        </div>

        <div className="lw-col lw-col-group">
          <section className="lw-card" aria-labelledby="best-h" id="best">
            <div className="lw-section-head">
              <h2 id="best-h">Best days</h2>
              <span className="lw-meta" data-testid="responded">
                {responded.size} of {total} replied
              </span>
            </div>
            {ranked.length === 0 ? (
              <p className="lw-empty">No one has marked any days yet.</p>
            ) : (
              <>
                <ol className="lw-best" data-testid="best-days">
                  {bestList.map((r, i) => (
                    <li key={r.day.key} className="lw-best-item" data-day={r.day.key}>
                      <span className="lw-rank">{i + 1}</span>
                      <div className="lw-best-body">
                        <div className="lw-best-title">
                          <b>{r.day.label}</b>
                          {r.day.special ? <span className="lw-tag">{r.day.special}</span> : null}
                        </div>
                        <div className="lw-best-line">
                          <span className={`lw-count${r.bestFree ? "" : " is-zero"}`}>
                            {r.bestFree} of {total} free
                            {r.bestMaybe ? ` + ${r.bestMaybe} maybe` : ""}
                          </span>
                          <span className="lw-when">{r.end - r.start === HOURS.length ? "All day" : rangeLabel(r.start, r.end)}</span>
                        </div>
                        <div className="lw-chips">
                          {r.free.map((p) => (
                            <Chip key={p} name={p} />
                          ))}
                          {r.maybe.map((p) => (
                            <Chip key={p} name={p} maybe />
                          ))}
                        </div>
                        <HeatStrip hours={r.hours} total={total} highlight={[r.start, r.end]} />
                      </div>
                    </li>
                  ))}
                </ol>
                {ranked.length > 5 ? (
                  <button type="button" className="lw-more" onClick={() => setShowAllBest((v) => !v)}>
                    {showAllBest ? "Show top 5" : `Show all ${ranked.length} days`}
                  </button>
                ) : null}
              </>
            )}
          </section>

          <section className="lw-card" aria-labelledby="days-h" id="days">
            <div className="lw-section-head">
              <h2 id="days-h">Day by day</h2>
              <span className="lw-legend">
                <Chip name="Free" colour="#57534e" />
                <Chip name="Maybe" maybe colour="#57534e" />
              </span>
            </div>
            <ol className="lw-dbd">
              {DAYS.map((day) => {
                const slots = summariseSlots(availability, members, day.key);
                const busy = notFree(availability, members, day.key);
                const counts = hourCounts(availability, members, day.key);
                return (
                  <li key={day.key} className="lw-dbd-day" data-day={day.key}>
                    <div className="lw-day-label">
                      <span className="lw-day-name">{day.label}</span>
                      {day.special ? <span className="lw-tag">{day.special}</span> : null}
                    </div>
                    <HeatStrip hours={counts} total={total} />
                    {slots.map((s) => {
                      const meta = SLOTS.find((x) => x.id === s.slot)!;
                      return (
                        <div key={s.slot} className="lw-dbd-slot" data-slot={s.slot}>
                          <div className="lw-dbd-slot-head">
                            <span>
                              {meta.label} <span className="lw-dim">{meta.time}</span>
                            </span>
                            <span className={`lw-count${s.free.length === 0 ? " is-zero" : ""}`}>
                              {s.free.length} of {total} free{s.maybe.length ? ` · ${s.maybe.length} maybe` : ""}
                            </span>
                          </div>
                          {s.free.length + s.maybe.length + s.partly.length > 0 ? (
                            <div className="lw-chips">
                              {s.free.map((p) => (
                                <Chip key={p} name={p} />
                              ))}
                              {s.maybe.map((p) => (
                                <Chip key={p} name={p} maybe />
                              ))}
                              {s.partly.map((p) => (
                                <Chip key={p.name} name={p.name} extra={p.label} maybe={p.label.startsWith("maybe")} />
                              ))}
                            </div>
                          ) : null}
                        </div>
                      );
                    })}
                    {busy.length ? (
                      <div className="lw-busy">
                        <span>Not free</span>
                        {busy.map((p) => (
                          <span key={p} className="lw-busy-name" style={{ "--c": colourFor(p) } as Css}>
                            {p}
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ol>
          </section>

          {Object.keys(notes).length > 0 ? (
            <section className="lw-card" aria-labelledby="notes-h">
              <h2 id="notes-h">Notes</h2>
              <ul className="lw-notes">
                {members
                  .filter((p) => notes[p]?.trim())
                  .map((p) => (
                    <li key={p}>
                      <Chip name={p} />
                      <span>{notes[p]}</span>
                    </li>
                  ))}
              </ul>
            </section>
          ) : null}

          <footer className="lw-foot">All times Melbourne (AEDT, UTC+11). Anyone with this link can view and edit.</footer>
        </div>
      </main>

      <nav className="lw-tabbar" aria-label="Sections">
        {[
          { id: "me", href: name ? "#pick" : "#who", label: name ? "My days" : "Start", icon: "✎" },
          { id: "best", href: "#best", label: "Best days", icon: "★" },
          { id: "days", href: "#days", label: "Day by day", icon: "▦" },
        ].map((t) => (
          <a key={t.id} href={t.href} className={activeTab === t.id ? "is-on" : ""} aria-current={activeTab === t.id ? "true" : undefined}>
            <span className="lw-tab-icon" aria-hidden>
              {t.icon}
            </span>
            {t.label}
          </a>
        ))}
      </nav>
    </div>
  );
}
