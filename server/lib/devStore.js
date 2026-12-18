import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import {
  DEFAULT_ANNOUNCEMENTS,
  DEFAULT_EVENTS,
  DEFAULT_HOME_CONFIG,
  DEFAULT_PROJECTS,
} from "./defaultData.js";

const DB_FILE = path.resolve("server", ".local-dev-db.json");

function createInitialStore() {
  return {
    homeConfig: { ...DEFAULT_HOME_CONFIG, updatedAt: null },
    applications: [],
    whitelist: [],
    users: [],
    sessions: [],
    auditLogs: [],
    announcements: DEFAULT_ANNOUNCEMENTS,
    events: DEFAULT_EVENTS.map((ev, i) => ({
      ...ev,
      id: `local-event-${i + 1}`,
      registeredCount: 0,
      createdAt: new Date().toISOString(),
    })),
    registrations: [],
    projects: DEFAULT_PROJECTS.map((pr, i) => ({
      ...pr,
      id: `local-project-${i + 1}`,
      createdAt: new Date().toISOString(),
    })),
    hackathons: [],
  };
}

function normalizeStore(raw) {
  const store = raw && typeof raw === "object" ? raw : createInitialStore();
  store.applications ||= [];
  store.whitelist ||= [];
  store.users ||= [];
  store.sessions ||= [];
  store.auditLogs ||= [];
  store.registrations ||= [];
  store.hackathons ||= [];
  store.announcements ||= DEFAULT_ANNOUNCEMENTS;
  return store;
}

export function readDevStore() {
  try {
    if (!fs.existsSync(DB_FILE)) {
      const initial = createInitialStore();
      fs.writeFileSync(DB_FILE, JSON.stringify(initial, null, 2), "utf8");
      return initial;
    }
    return normalizeStore(JSON.parse(fs.readFileSync(DB_FILE, "utf8")));
  } catch {
    return createInitialStore();
  }
}

export function writeDevStore(store) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(store, null, 2), "utf8");
  } catch {
    // Non-fatal in read-only filesystems
  }
}

export function createLocalId(prefix = "id") {
  return `${prefix}-${crypto.randomBytes(6).toString("hex")}`;
}
