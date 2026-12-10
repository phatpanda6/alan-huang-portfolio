import { NextResponse } from "next/server";
import { DAY_KEYS, NOTE_MAX, SLOT_IDS, cleanName, type Mark, type Slot } from "../../lil-world/schedule";
import { NotConfiguredError, clearPerson, readState, writeNote, writeSlots } from "../../lil-world/store";

export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" };

function fail(err: unknown) {
  if (err instanceof NotConfiguredError) {
    return NextResponse.json({ error: "not-configured" }, { status: 503, headers: NO_STORE });
  }
  console.error(err);
  return NextResponse.json({ error: "Database unavailable" }, { status: 502, headers: NO_STORE });
}

const bad = (message: string) => NextResponse.json({ error: message }, { status: 400, headers: NO_STORE });

export async function GET(request: Request) {
  const since = new URL(request.url).searchParams.get("since");
  try {
    const state = await readState(since !== null && /^\d+$/.test(since) ? Number(since) : undefined);
    return NextResponse.json(state, { headers: NO_STORE });
  } catch (err) {
    return fail(err);
  }
}

type Body =
  | { action: "slots"; person: string; date: string; changes: Record<string, unknown> }
  | { action: "note"; person: string; text: string }
  | { action: "clear"; person: string };

export async function POST(request: Request) {
  let body: Body;
  try {
    body = (await request.json()) as Body;
  } catch {
    return bad("Invalid JSON");
  }
  const person = typeof body?.person === "string" ? cleanName(body.person) : "";
  if (!person || person !== body.person) return bad("Invalid name");

  try {
    if (body.action === "slots") {
      if (!DAY_KEYS.has(body.date)) return bad("Invalid date");
      const entries = Object.entries(body.changes ?? {});
      if (entries.length === 0) return bad("No changes");
      const changes: Partial<Record<Slot, Mark | null>> = {};
      for (const [slot, mark] of entries) {
        if (!SLOT_IDS.has(slot)) return bad("Invalid slot");
        if (mark !== "free" && mark !== "maybe" && mark !== null) return bad("Invalid value");
        changes[slot as Slot] = mark;
      }
      return NextResponse.json(await writeSlots(person, body.date, changes), { headers: NO_STORE });
    }
    if (body.action === "note") {
      if (typeof body.text !== "string" || body.text.length > NOTE_MAX) return bad("Invalid note");
      return NextResponse.json(await writeNote(person, body.text), { headers: NO_STORE });
    }
    if (body.action === "clear") {
      return NextResponse.json(await clearPerson(person), { headers: NO_STORE });
    }
    return bad("Unknown action");
  } catch (err) {
    return fail(err);
  }
}
