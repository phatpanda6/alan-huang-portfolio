export const EVENT_ID = "lil-world-dec-2026";

/**
 * Availability is stored per hour block: hour 9 means 9am–10am, hour 21 means 9pm–10pm.
 * "no" is an explicit "not free", which is different from not having answered.
 */
export type Mark = "free" | "maybe" | "no";
export type DayMarks = Partial<Record<number, Mark>>;
/** availability[person][date][hour] */
export type Availability = Record<string, Record<string, DayMarks>>;
export type Notes = Record<string, string>;

export const FIRST_HOUR = 9;
export const LAST_HOUR = 21; // last block starts 9pm, ends 10pm
export const HOURS = Array.from({ length: LAST_HOUR - FIRST_HOUR + 1 }, (_, i) => FIRST_HOUR + i);
export const HOUR_SET = new Set(HOURS);

export type SlotId = "morning" | "afternoon" | "evening";
export const SLOTS: { id: SlotId; label: string; time: string; hours: number[] }[] = [
  { id: "morning", label: "Morning", time: "9am–12pm", hours: [9, 10, 11] },
  { id: "afternoon", label: "Afternoon", time: "12–5pm", hours: [12, 13, 14, 15, 16] },
  { id: "evening", label: "Evening", time: "5–10pm", hours: [17, 18, 19, 20, 21] },
];

export const CORE_PEOPLE = ["Alan", "Fiona", "Jason", "Jared", "Melvin", "Victor"];

const CORE_COLOURS: Record<string, string> = {
  Alan: "#2563eb",
  Fiona: "#db2777",
  Jason: "#ea580c",
  Jared: "#0d9488",
  Melvin: "#7c3aed",
  Victor: "#ca8a04",
};

const EXTRA_COLOURS = ["#0891b2", "#65a30d", "#c026d3", "#4f46e5", "#b45309", "#059669", "#dc2626", "#475569"];

export function colourFor(name: string): string {
  if (CORE_COLOURS[name]) return CORE_COLOURS[name];
  let hash = 0;
  for (const ch of name.toLowerCase()) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return EXTRA_COLOURS[hash % EXTRA_COLOURS.length];
}

/** "|" separates parts of a storage key, so strip it (and control characters); keep names short. */
export function cleanName(raw: string): string {
  const cleaned = raw.replace(/[|\u0000-\u001f\u007f]/g, "").replace(/\s+/g, " ").trim().slice(0, 24);
  if (!cleaned) return "";
  const core = CORE_PEOPLE.find((p) => p.toLowerCase() === cleaned.toLowerCase());
  return core ?? cleaned;
}

export type Day = {
  key: string; // 2026-12-11
  weekday: string; // Fri
  label: string; // Fri 11 Dec
  special?: string;
  weekend: boolean;
};

const SPECIAL: Record<number, string> = {
  24: "Christmas Eve",
  25: "Christmas Day",
  26: "Boxing Day",
  31: "New Year's Eve",
};

// Calendar dates in Melbourne. Weekdays come from the calendar date itself,
// so they are right whatever time zone the viewer's phone is in.
export const DAYS: Day[] = Array.from({ length: 21 }, (_, i) => {
  const d = 11 + i;
  const date = new Date(Date.UTC(2026, 11, d));
  const weekday = date.toLocaleDateString("en-AU", { weekday: "short", timeZone: "UTC" });
  const dow = date.getUTCDay();
  return {
    key: `2026-12-${String(d).padStart(2, "0")}`,
    weekday,
    label: `${weekday} ${d} Dec`,
    special: SPECIAL[d],
    weekend: dow === 0 || dow === 6,
  };
});

export const DAY_KEYS = new Set(DAYS.map((d) => d.key));
export const NOTE_MAX = 200;
export const MARKS = new Set<string>(["free", "maybe", "no"]);

/** Tap cycle for a single hour or a time-of-day button: empty → free → maybe → empty. */
export function nextMark(current: Mark | undefined): Mark | null {
  if (current === "free") return "maybe";
  if (current === "maybe") return null;
  return "free";
}

/** The shared mark of a set of hours, or undefined if they differ or are empty. */
export function uniformMark(day: DayMarks | undefined, hours: number[]): Mark | undefined {
  const first = day?.[hours[0]];
  return first && hours.every((h) => day?.[h] === first) ? first : undefined;
}

export function hasAny(day: DayMarks | undefined, hours: number[] = HOURS): boolean {
  return hours.some((h) => day?.[h]);
}

export function fill(hours: number[], mark: Mark | null): Record<number, Mark | null> {
  return Object.fromEntries(hours.map((h) => [h, mark]));
}

/** 9 → "9am", 12 → "12pm", 22 → "10pm" */
export function hourLabel(h: number): string {
  const suffix = h >= 12 && h < 24 ? "pm" : "am";
  const n = h % 12 === 0 ? 12 : h % 12;
  return `${n}${suffix}`;
}

/** Short tick for hour chips: 9a, 12p */
export function hourShort(h: number): string {
  return hourLabel(h).replace("am", "a").replace("pm", "p");
}

/** [start, end) as "2–6pm" or "11am–2pm" */
export function rangeLabel(start: number, end: number): string {
  const a = hourLabel(start);
  const b = hourLabel(end);
  const sameHalf = a.slice(-2) === b.slice(-2);
  return `${sameHalf ? a.slice(0, -2) : a}–${b}`;
}

/** Contiguous runs of the given hours, as [start, end) pairs. */
export function runs(hours: number[]): [number, number][] {
  const sorted = [...hours].sort((a, b) => a - b);
  const out: [number, number][] = [];
  for (const h of sorted) {
    const last = out[out.length - 1];
    if (last && last[1] === h) last[1] = h + 1;
    else out.push([h, h + 1]);
  }
  return out;
}

export function rangesLabel(hours: number[]): string {
  if (hours.length === HOURS.length) return "all day";
  return runs(hours)
    .map(([a, b]) => rangeLabel(a, b))
    .join(", ");
}

/** "Free all day", "Not free", "Free 2–6pm · Maybe 6–10pm" */
export function describeDay(day: DayMarks | undefined): string {
  if (!hasAny(day)) return "";
  const by = (m: Mark) => HOURS.filter((h) => day?.[h] === m);
  const free = by("free");
  const maybe = by("maybe");
  const no = by("no");
  if (no.length === HOURS.length) return "Not free";
  const parts: string[] = [];
  if (free.length) parts.push(`Free ${rangesLabel(free)}`);
  if (maybe.length) parts.push(`Maybe ${rangesLabel(maybe)}`);
  if (!parts.length) return "Not free";
  return parts.join(" · ");
}

/** Everyone in the group: the core six plus anyone else who has saved something. */
export function groupMembers(availability: Availability, notes: Notes): string[] {
  const extras = new Set<string>();
  for (const name of [...Object.keys(availability), ...Object.keys(notes)]) {
    if (!CORE_PEOPLE.includes(name)) extras.add(name);
  }
  return [...CORE_PEOPLE, ...[...extras].sort((a, b) => a.localeCompare(b))];
}

export function respondents(availability: Availability, notes: Notes): Set<string> {
  const set = new Set<string>();
  for (const [name, dates] of Object.entries(availability)) {
    if (Object.values(dates ?? {}).some((d) => hasAny(d))) set.add(name);
  }
  for (const [name, note] of Object.entries(notes)) if (note?.trim()) set.add(name);
  return set;
}

export type HourCount = { hour: number; free: string[]; maybe: string[] };

export function hourCounts(availability: Availability, members: string[], dayKey: string): HourCount[] {
  return HOURS.map((hour) => {
    const free: string[] = [];
    const maybe: string[] = [];
    for (const p of members) {
      const m = availability[p]?.[dayKey]?.[hour];
      if (m === "free") free.push(p);
      else if (m === "maybe") maybe.push(p);
    }
    return { hour, free, maybe };
  });
}

export type SlotSummary = {
  slot: SlotId;
  free: string[]; // free for the whole slot
  maybe: string[]; // free-or-maybe for the whole slot, at least one maybe
  partly: { name: string; label: string }[]; // free or maybe for part of it
};

export function summariseSlots(availability: Availability, members: string[], dayKey: string): SlotSummary[] {
  return SLOTS.map(({ id, hours }) => {
    const out: SlotSummary = { slot: id, free: [], maybe: [], partly: [] };
    for (const p of members) {
      const day = availability[p]?.[dayKey];
      const marks = hours.map((h) => day?.[h]);
      const ok = marks.filter((m) => m === "free" || m === "maybe").length;
      if (marks.every((m) => m === "free")) out.free.push(p);
      else if (ok === hours.length) out.maybe.push(p);
      else if (ok > 0) {
        const f = hours.filter((h) => day?.[h] === "free");
        const mb = hours.filter((h) => day?.[h] === "maybe");
        const label = [f.length ? rangesLabel(f) : "", mb.length ? `maybe ${rangesLabel(mb)}` : ""].filter(Boolean).join(", ");
        out.partly.push({ name: p, label });
      }
    }
    return out;
  });
}

export function notFree(availability: Availability, members: string[], dayKey: string): string[] {
  return members.filter((p) => {
    const day = availability[p]?.[dayKey];
    return hasAny(day) && HOURS.every((h) => day?.[h] === "no" || !day?.[h]) && HOURS.some((h) => day?.[h] === "no");
  });
}

export type RankedDay = {
  day: Day;
  bestFree: number;
  bestMaybe: number;
  start: number;
  end: number; // exclusive
  free: string[];
  maybe: string[];
  freeHours: number; // person-hours free that day, a tie-breaker
  hours: HourCount[];
};

/**
 * Rank days by the most people free at the same time. For each day, the best
 * window is the longest run of hours in which that same group is free; then
 * more maybes, a longer window and more total free time break ties.
 */
export function rankDays(availability: Availability, members: string[]): RankedDay[] {
  const ranked: RankedDay[] = [];
  for (const day of DAYS) {
    const hours = hourCounts(availability, members, day.key);
    const freeHours = hours.reduce((n, h) => n + h.free.length, 0);
    const peak = Math.max(...hours.map((h) => h.free.length));
    const maybeHours = hours.reduce((n, h) => n + h.maybe.length, 0);
    if (peak === 0 && maybeHours === 0) continue;

    let best: { start: number; end: number; maybe: string[] } | null = null;
    // When nobody is free, rank by maybes instead.
    const key = (h: HourCount) => (peak > 0 ? h.free : h.maybe);
    const target = peak > 0 ? peak : Math.max(...hours.map((h) => h.maybe.length));
    for (let i = 0; i < hours.length; i++) {
      if (key(hours[i]).length !== target) continue;
      const group = key(hours[i]).join("|");
      let j = i;
      while (j + 1 < hours.length && key(hours[j + 1]).join("|") === group) j++;
      const window = hours.slice(i, j + 1);
      const maybe = peak > 0 ? hours[i].maybe.filter((p) => window.every((h) => h.maybe.includes(p) || h.free.includes(p))) : [];
      const cand = { start: hours[i].hour, end: hours[j].hour + 1, maybe };
      if (
        !best ||
        cand.maybe.length > best.maybe.length ||
        (cand.maybe.length === best.maybe.length && cand.end - cand.start > best.end - best.start)
      ) {
        best = cand;
      }
      i = j;
    }
    const at = hours.find((h) => h.hour === best!.start)!;
    ranked.push({
      day,
      bestFree: peak,
      bestMaybe: peak > 0 ? best!.maybe.length : at.maybe.length,
      start: best!.start,
      end: best!.end,
      free: peak > 0 ? at.free : [],
      maybe: peak > 0 ? best!.maybe : at.maybe,
      freeHours,
      hours,
    });
  }
  return ranked.sort(
    (a, b) =>
      b.bestFree - a.bestFree ||
      b.bestMaybe - a.bestMaybe ||
      b.end - b.start - (a.end - a.start) ||
      b.freeHours - a.freeHours ||
      a.day.key.localeCompare(b.day.key),
  );
}
