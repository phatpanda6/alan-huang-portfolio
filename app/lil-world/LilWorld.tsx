"use client";

import { onValue, ref, set, update } from "firebase/database";
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { getDb } from "./firebase";
import {
  CORE_PEOPLE,
  DAYS,
  EVENT_PATH,
  SLOTS,
  cleanName,
  colourFor,
  describeSlots,
  groupMembers,
  nextMark,
  rankDays,
  respondents,
  slotLabel,
  summariseDay,
  type Availability,
  type Mark,
  type Notes,
  type Slot,
} from "./schedule";

const NAME_KEY = "lil-world-name";
const NAME_EVENT = "lil-world-name-change";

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

type Connection = "connecting" | "live" | "offline" | "unconfigured" | "error";

function Chip({ name, maybe, small, colour }: { name: string; maybe?: boolean; small?: boolean; colour?: string }) {
  return (
    <span
      className={`lw-chip${maybe ? " lw-chip-maybe" : ""}${small ? " lw-chip-small" : ""}`}
      style={{ "--c": colour ?? colourFor(name) } as React.CSSProperties}
    >
      <span className="lw-dot" aria-hidden />
      {name}
      {maybe ? <span className="lw-chip-q">?</span> : null}
    </span>
  );
}

function markText(mark: Mark | undefined) {
  if (mark === "free") return "Free";
  if (mark === "maybe") return "Maybe";
  return "";
}

export default function LilWorld() {
  const name = useSyncExternalStore(
    subscribeName,
    () => localStorage.getItem(NAME_KEY) ?? "",
    () => "",
  );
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
  const noteTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const db = getDb();
    if (!db) {
      queueMicrotask(() => setConnection("unconfigured"));
      return;
    }
    const offData = onValue(
      ref(db, EVENT_PATH),
      (snap) => {
        const val = snap.val() ?? {};
        setAvailability(val.availability ?? {});
        setNotes(val.notes ?? {});
      },
      (err) => {
        setConnection("error");
        setSaveError(err.message);
      },
    );
    const offConn = onValue(ref(db, ".info/connected"), (snap) => {
      setConnection((prev) => (prev === "error" ? prev : snap.val() ? "live" : "offline"));
    });
    return () => {
      offData();
      offConn();
    };
  }, []);

  const track = useCallback((p: Promise<void>) => {
    setPending((n) => n + 1);
    setLastSaved(false);
    p.then(
      () => {
        setSaveError("");
        setLastSaved(true);
      },
      (err: Error) => setSaveError(`Couldn't save: ${err.message}`),
    ).finally(() => setPending((n) => n - 1));
  }, []);

  const writeSlots = useCallback(
    (person: string, dayKey: string, changes: Partial<Record<Slot, Mark | null>>) => {
      // Update the screen straight away; Firebase confirms (or the listener corrects) after.
      setAvailability((prev) => {
        const day = { ...(prev[person]?.[dayKey] ?? {}) };
        for (const [slot, mark] of Object.entries(changes) as [Slot, Mark | null][]) {
          if (mark) day[slot] = mark;
          else delete day[slot];
        }
        return { ...prev, [person]: { ...(prev[person] ?? {}), [dayKey]: day } };
      });
      const db = getDb();
      if (!db) return;
      track(update(ref(db, `${EVENT_PATH}/availability/${person}/${dayKey}`), changes));
    },
    [track],
  );

  const saveNote = useCallback(
    (person: string, text: string) => {
      const value = text.slice(0, 200);
      setNotes((prev) => {
        const next = { ...prev };
        if (value.trim()) next[person] = value;
        else delete next[person];
        return next;
      });
      const db = getDb();
      if (!db) return;
      track(set(ref(db, `${EVENT_PATH}/notes/${person}`), value.trim() ? value : null));
    },
    [track],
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

  function tapSlot(dayKey: string, slot: Slot) {
    writeSlots(name, dayKey, { [slot]: nextMark(mine[dayKey]?.[slot]) });
  }

  function tapAllDay(dayKey: string) {
    const day = mine[dayKey] ?? {};
    const marks = SLOTS.map((s) => day[s.id]);
    const same = marks.every((m) => m === marks[0]);
    const next = same ? nextMark(marks[0]) : "free";
    writeSlots(name, dayKey, { morning: next, afternoon: next, evening: next });
  }

  function choose(person: string) {
    const clean = cleanName(person);
    if (!clean) return;
    if (noteTimer.current) clearTimeout(noteTimer.current);
    setNoteDraft(null);
    storeName(clean);
    setCustomName("");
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
    const db = getDb();
    if (db) track(set(ref(db, `${EVENT_PATH}/availability/${name}`), null));
  }

  async function copyLink() {
    const url = window.location.origin + window.location.pathname;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.prompt("Copy this link", url);
    }
  }

  const status = (() => {
    if (connection === "unconfigured") return { tone: "warn", text: "Not connected: changes stay on this phone" };
    if (connection === "error") return { tone: "warn", text: "Can't reach the shared list" };
    if (saveError) return { tone: "warn", text: saveError };
    if (connection === "connecting") return { tone: "muted", text: "Connecting…" };
    if (connection === "offline") return { tone: "warn", text: "Offline: will sync when back online" };
    if (pending > 0) return { tone: "muted", text: "Saving…" };
    if (lastSaved) return { tone: "ok", text: "Saved · live for everyone" };
    return { tone: "ok", text: "Live · updates for everyone" };
  })();

  const bestList = showAllBest ? ranked : ranked.slice(0, 5);
  const noteValue = noteDraft ?? notes[name] ?? "";

  return (
    <main className="lw">
      <div className="lw-wrap">
        <header className="lw-head">
          <p className="lw-kicker">Lil World · December 2026</p>
          <h1>When are you free?</h1>
          <p className="lw-sub">
            Fri 11 Dec to Thu 31 Dec · Melbourne time (AEDT). Tap a time once for <b className="lw-free-text">Free</b>,
            again for <b className="lw-maybe-text">Maybe</b>, again to clear. It saves as you tap.
          </p>
          <div className="lw-statusbar">
            <span className={`lw-status lw-status-${status.tone}`} role="status" aria-live="polite" data-testid="status">
              <span className="lw-status-dot" aria-hidden />
              {status.text}
            </span>
            <button type="button" className="lw-link-btn" onClick={copyLink}>
              {copied ? "Link copied" : "Copy link"}
            </button>
          </div>
        </header>

        <section className="lw-card" aria-labelledby="who">
          <h2 id="who">Who are you?</h2>
          <div className="lw-people">
            {CORE_PEOPLE.map((p) => (
              <button
                key={p}
                type="button"
                className={`lw-person${name === p ? " is-on" : ""}`}
                style={{ "--c": colourFor(p) } as React.CSSProperties}
                aria-pressed={name === p}
                onClick={() => choose(p)}
              >
                <span className="lw-dot" aria-hidden />
                {p}
                {responded.has(p) ? <span className="lw-tick" aria-label="has responded">✓</span> : null}
              </button>
            ))}
            {members
              .filter((p) => !CORE_PEOPLE.includes(p))
              .map((p) => (
                <button
                  key={p}
                  type="button"
                  className={`lw-person${name === p ? " is-on" : ""}`}
                  style={{ "--c": colourFor(p) } as React.CSSProperties}
                  aria-pressed={name === p}
                  onClick={() => choose(p)}
                >
                  <span className="lw-dot" aria-hidden />
                  {p}
                  {responded.has(p) ? <span className="lw-tick" aria-label="has responded">✓</span> : null}
                </button>
              ))}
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
            />
            <button type="submit" disabled={!cleanName(customName)}>
              Go
            </button>
          </form>
        </section>

        {name ? (
          <section className="lw-card lw-picker" aria-labelledby="pick">
            <div className="lw-picker-head" style={{ "--c": colourFor(name) } as React.CSSProperties}>
              <h2 id="pick">
                <span className="lw-dot lw-dot-big" aria-hidden />
                {name}&rsquo;s availability
              </h2>
              <button type="button" className="lw-link-btn" onClick={clearMine}>
                Clear mine
              </button>
            </div>
            <p className="lw-hint">Little dots show who else is free (filled) or maybe (ring).</p>
            <ol className="lw-days">
              {DAYS.map((day) => {
                const mineDay = mine[day.key] ?? {};
                const marks = SLOTS.map((s) => mineDay[s.id]);
                const allSame = marks.every((m) => m === marks[0]) ? marks[0] : undefined;
                const summary = summariseDay(availability, members, day.key);
                return (
                  <li key={day.key} className={`lw-day${day.weekend ? " is-weekend" : ""}`} data-day={day.key}>
                    <div className="lw-day-label">
                      <span className="lw-day-name">{day.label}</span>
                      {day.special ? <span className="lw-tag">{day.special}</span> : null}
                    </div>
                    <div className="lw-slots">
                      <button
                        type="button"
                        className={`lw-slot lw-allday${allSame ? ` is-${allSame}` : ""}`}
                        onClick={() => tapAllDay(day.key)}
                        aria-label={`${day.label} all day${allSame ? `: ${markText(allSame)}` : ""}`}
                        data-slot="allday"
                      >
                        <span className="lw-slot-name">All day</span>
                        <span className="lw-slot-time">{allSame ? markText(allSame) : "9am–10pm"}</span>
                      </button>
                      {SLOTS.map((s, i) => {
                        const mark = marks[i];
                        const others = summary[i];
                        return (
                          <button
                            key={s.id}
                            type="button"
                            className={`lw-slot${mark ? ` is-${mark}` : ""}`}
                            onClick={() => tapSlot(day.key, s.id)}
                            aria-label={`${day.label} ${s.label} ${s.time}${mark ? `: ${markText(mark)}` : ""}`}
                            data-slot={s.id}
                            data-mark={mark ?? ""}
                          >
                            <span className="lw-slot-name">{s.label}</span>
                            <span className="lw-slot-time">{mark ? markText(mark) : s.time}</span>
                            <span className="lw-slot-dots" aria-hidden>
                              {others.free
                                .filter((p) => p !== name)
                                .map((p) => (
                                  <i key={p} style={{ background: colourFor(p) }} title={`${p}: free`} />
                                ))}
                              {others.maybe
                                .filter((p) => p !== name)
                                .map((p) => (
                                  <i key={p} className="ring" style={{ borderColor: colourFor(p) }} title={`${p}: maybe`} />
                                ))}
                            </span>
                          </button>
                        );
                      })}
                    </div>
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
                maxLength={200}
                rows={2}
                placeholder="e.g. Away 20–23 Dec, can do late dinners"
              />
            </label>
          </section>
        ) : (
          <p className="lw-pickfirst">Pick your name above to start tapping days.</p>
        )}

        <section className="lw-card" aria-labelledby="best">
          <div className="lw-section-head">
            <h2 id="best">Best days</h2>
            <span className="lw-meta" data-testid="responded">
              {responded.size} of {total} have replied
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
                        <span className="lw-count">
                          {r.bestFree} of {total} free
                          {r.bestMaybe ? ` + ${r.bestMaybe} maybe` : ""}
                        </span>
                        {r.bestFree + r.bestMaybe > 0 ? <span className="lw-when">{describeSlots(r.bestSlots)}</span> : null}
                      </div>
                      <div className="lw-chips">
                        {r.free.map((p) => (
                          <Chip key={p} name={p} small />
                        ))}
                        {r.maybe.map((p) => (
                          <Chip key={p} name={p} maybe small />
                        ))}
                      </div>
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

        <section className="lw-card" aria-labelledby="daybyday">
          <div className="lw-section-head">
            <h2 id="daybyday">Day by day</h2>
            <span className="lw-legend">
              <Chip name="Free" small colour="#57534e" />
              <Chip name="Maybe" maybe small colour="#57534e" />
            </span>
          </div>
          <ol className="lw-dbd">
            {DAYS.map((day) => {
              const summary = summariseDay(availability, members, day.key);
              return (
                <li key={day.key} className="lw-dbd-day" data-day={day.key}>
                  <div className="lw-day-label">
                    <span className="lw-day-name">{day.label}</span>
                    {day.special ? <span className="lw-tag">{day.special}</span> : null}
                  </div>
                  {summary.map((s) => (
                    <div key={s.slot} className="lw-dbd-slot" data-slot={s.slot}>
                      <div className="lw-dbd-slot-head">
                        <span>{slotLabel(s.slot)}</span>
                        <span className={`lw-count${s.free.length === 0 ? " is-zero" : ""}`}>
                          {s.free.length} of {total} free{s.maybe.length ? ` · ${s.maybe.length} maybe` : ""}
                        </span>
                      </div>
                      {s.free.length + s.maybe.length > 0 ? (
                        <div className="lw-chips">
                          {s.free.map((p) => (
                            <Chip key={p} name={p} small />
                          ))}
                          {s.maybe.map((p) => (
                            <Chip key={p} name={p} maybe small />
                          ))}
                        </div>
                      ) : null}
                    </div>
                  ))}
                </li>
              );
            })}
          </ol>
        </section>

        {Object.keys(notes).length > 0 ? (
          <section className="lw-card" aria-labelledby="notes">
            <h2 id="notes">Notes</h2>
            <ul className="lw-notes">
              {members
                .filter((p) => notes[p]?.trim())
                .map((p) => (
                  <li key={p}>
                    <Chip name={p} small />
                    <span>{notes[p]}</span>
                  </li>
                ))}
            </ul>
          </section>
        ) : null}

        <footer className="lw-foot">All times Melbourne (AEDT, UTC+11). Anyone with this link can view and edit.</footer>
      </div>
    </main>
  );
}
