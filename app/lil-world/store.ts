import { EVENT_ID, type Availability, type Mark, type Notes } from "./schedule";

/**
 * Storage in Upstash Redis over its REST API. Vercel's Upstash integration sets
 * KV_REST_API_URL and KV_REST_API_TOKEN; Upstash's own dashboard calls them
 * UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN. Either works.
 *
 * Keys:
 *   lil-world-dec-2026:availability  hash  "{person}|{date}|{hour}" -> "free" | "maybe" | "no"
 *                                    (hour 9 = 9am–10am … 21 = 9pm–10pm)
 *   lil-world-dec-2026:notes         hash  "{person}" -> note
 *   lil-world-dec-2026:version       int   bumped on every change, so polls stay cheap
 */
const AVAIL = `${EVENT_ID}:availability`;
const NOTES = `${EVENT_ID}:notes`;
const VERSION = `${EVENT_ID}:version`;

export class NotConfiguredError extends Error {}

function credentials() {
  const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) throw new NotConfiguredError("Database not configured");
  return { url: url.replace(/\/$/, ""), token };
}

type Command = (string | number)[];

async function pipeline(commands: Command[]): Promise<unknown[]> {
  const { url, token } = credentials();
  const res = await fetch(`${url}/pipeline`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(commands),
    cache: "no-store",
  });
  if (!res.ok) throw new Error(`Database error ${res.status}`);
  const out = (await res.json()) as { result?: unknown; error?: string }[];
  const failed = out.find((r) => r.error);
  if (failed) throw new Error(`Database error: ${failed.error}`);
  return out.map((r) => r.result);
}

export type State = { version: number; availability: Availability; notes: Notes };

function pairs(flat: unknown): [string, string][] {
  const list = Array.isArray(flat) ? (flat as string[]) : [];
  const out: [string, string][] = [];
  for (let i = 0; i + 1 < list.length; i += 2) out.push([list[i], list[i + 1]]);
  return out;
}

function toState(version: unknown, avail: unknown, notes: unknown): State {
  const availability: Availability = {};
  for (const [field, value] of pairs(avail)) {
    const [person, date, hour] = field.split("|");
    if (!person || !date || !hour) continue;
    ((availability[person] ??= {})[date] ??= {})[Number(hour)] = value as Mark;
  }
  return { version: Number(version) || 0, availability, notes: Object.fromEntries(pairs(notes)) };
}

const READ_ALL: Command[] = [
  ["GET", VERSION],
  ["HGETALL", AVAIL],
  ["HGETALL", NOTES],
];

/** One command when nothing changed since `since`, three when it did. */
export async function readState(since?: number): Promise<State | { version: number; unchanged: true }> {
  if (since !== undefined) {
    const [version] = await pipeline([["GET", VERSION]]);
    if ((Number(version) || 0) === since) return { version: since, unchanged: true };
  }
  const [version, avail, notes] = await pipeline(READ_ALL);
  return toState(version, avail, notes);
}

export async function writeHours(person: string, date: string, changes: Record<number, Mark | null>) {
  const set: string[] = [];
  const del: string[] = [];
  for (const [hour, mark] of Object.entries(changes)) {
    const field = `${person}|${date}|${hour}`;
    if (mark) set.push(field, mark);
    else del.push(field);
  }
  const commands: Command[] = [];
  if (set.length) commands.push(["HSET", AVAIL, ...set]);
  if (del.length) commands.push(["HDEL", AVAIL, ...del]);
  return commit(commands);
}

export async function writeNote(person: string, text: string) {
  return commit([text.trim() ? ["HSET", NOTES, person, text] : ["HDEL", NOTES, person]]);
}

export async function clearPerson(person: string) {
  const [avail] = await pipeline([["HGETALL", AVAIL]]);
  const fields = pairs(avail)
    .map(([f]) => f)
    .filter((f) => f.startsWith(`${person}|`));
  return commit(fields.length ? [["HDEL", AVAIL, ...fields]] : []);
}

async function commit(commands: Command[]): Promise<State> {
  const out = await pipeline([...commands, ["INCR", VERSION], ...READ_ALL]);
  const [version, avail, notes] = out.slice(-3);
  return toState(version, avail, notes);
}
