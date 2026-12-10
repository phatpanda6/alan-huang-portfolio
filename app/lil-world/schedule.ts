export const EVENT_ID = "lil-world-dec-2026";
export const EVENT_PATH = `events/${EVENT_ID}`;

export type Slot = "morning" | "afternoon" | "evening";
export type Mark = "free" | "maybe";

/** availability[person][date][slot] = "free" | "maybe" */
export type Availability = Record<string, Record<string, Partial<Record<Slot, Mark>>>>;
export type Notes = Record<string, string>;

export const SLOTS: { id: Slot; label: string; time: string }[] = [
  { id: "morning", label: "Morning", time: "9am–12pm" },
  { id: "afternoon", label: "Afternoon", time: "12pm–5pm" },
  { id: "evening", label: "Evening", time: "5pm–10pm" },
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

const EXTRA_COLOURS = ["#dc2626", "#0891b2", "#65a30d", "#c026d3", "#4f46e5", "#b45309", "#059669", "#e11d48"];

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

// Calendar dates in Melbourne. Weekdays are computed from the calendar date itself,
// so they are correct whatever time zone the viewer's phone is in.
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
export const SLOT_IDS = new Set<string>(SLOTS.map((s) => s.id));
export const NOTE_MAX = 200;

export function nextMark(current: Mark | undefined): Mark | null {
  if (!current) return "free";
  if (current === "free") return "maybe";
  return null;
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
    if (Object.values(dates ?? {}).some((slots) => Object.keys(slots ?? {}).length > 0)) set.add(name);
  }
  for (const [name, note] of Object.entries(notes)) if (note?.trim()) set.add(name);
  return set;
}

export type SlotSummary = { slot: Slot; free: string[]; maybe: string[] };

export function summariseDay(availability: Availability, members: string[], dayKey: string): SlotSummary[] {
  return SLOTS.map(({ id }) => {
    const free: string[] = [];
    const maybe: string[] = [];
    for (const person of members) {
      const mark = availability[person]?.[dayKey]?.[id];
      if (mark === "free") free.push(person);
      else if (mark === "maybe") maybe.push(person);
    }
    return { slot: id, free, maybe };
  });
}

export type RankedDay = {
  day: Day;
  bestFree: number;
  bestMaybe: number;
  bestSlots: Slot[];
  free: string[]; // people free in the best slot(s) (the first best slot)
  maybe: string[];
  slots: SlotSummary[];
};

/**
 * Rank days by the most people free at the same time (in one slot), then by
 * how many more could make it as a maybe, then by how many slots hit that peak.
 */
export function rankDays(availability: Availability, members: string[]): RankedDay[] {
  const ranked = DAYS.map((day) => {
    const slots = summariseDay(availability, members, day.key);
    const bestFree = Math.max(...slots.map((s) => s.free.length));
    const atPeak = slots.filter((s) => s.free.length === bestFree);
    const bestMaybe = Math.max(...atPeak.map((s) => s.maybe.length));
    const best = atPeak.filter((s) => s.maybe.length === bestMaybe);
    return {
      day,
      bestFree,
      bestMaybe,
      bestSlots: best.map((s) => s.slot),
      free: best[0].free,
      maybe: best[0].maybe,
      slots,
    };
  });
  return ranked
    .filter((r) => r.bestFree + r.bestMaybe > 0)
    .sort(
      (a, b) =>
        b.bestFree - a.bestFree ||
        b.bestMaybe - a.bestMaybe ||
        b.bestSlots.length - a.bestSlots.length ||
        a.day.key.localeCompare(b.day.key),
    );
}

export function slotLabel(slot: Slot): string {
  return SLOTS.find((s) => s.id === slot)!.label;
}

export function describeSlots(slots: Slot[]): string {
  if (slots.length === 3) return "All day";
  return slots.map(slotLabel).join(" + ");
}
