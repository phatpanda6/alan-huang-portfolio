import { getApp, getApps, initializeApp } from "firebase/app";
import { connectDatabaseEmulator, getDatabase, type Database } from "firebase/database";

/**
 * Paste your Realtime Database URL here, or set NEXT_PUBLIC_LIL_WORLD_DATABASE_URL
 * in Vercel. It looks like https://<project>-default-rtdb.<region>.firebasedatabase.app
 * The URL is not a secret: anyone who opens the page can see it, and the database
 * rules decide what can be read and written.
 */
const DATABASE_URL = "";

export function databaseUrl(): string {
  return process.env.NEXT_PUBLIC_LIL_WORLD_DATABASE_URL || DATABASE_URL;
}

let db: Database | null = null;

/** Returns null when no database is configured, so the page can say so. */
export function getDb(): Database | null {
  if (db) return db;

  // Local testing against the Firebase emulator: /lil-world?emulator=127.0.0.1:9000
  const params = new URLSearchParams(window.location.search);
  const emulator = params.get("emulator");
  const isLocal = ["localhost", "127.0.0.1"].includes(window.location.hostname);

  if (emulator && isLocal) {
    const [host, port] = emulator.split(":");
    const app = initializeApp({ databaseURL: "https://demo-lil-world-default-rtdb.firebaseio.com", projectId: "demo-lil-world" }, "lil-world-emulator");
    db = getDatabase(app);
    connectDatabaseEmulator(db, host, Number(port));
    return db;
  }

  const url = databaseUrl();
  if (!url) return null;
  const app = getApps().find((a) => a.name === "lil-world") ?? initializeApp({ databaseURL: url }, "lil-world");
  db = getDatabase(app ?? getApp("lil-world"));
  return db;
}
