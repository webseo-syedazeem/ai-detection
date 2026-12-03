import { MongoClient, Db } from "mongodb";
import fs from "fs";
import path from "path";
import crypto from "crypto";
import type {
  ContactSubmission,
  PublicUser,
  ReportRecord,
  SubscriberRecord,
} from "./types";

interface StoredUser extends PublicUser {
  passwordHash: string;
}

interface PasswordResetRecord {
  id: string;
  email: string;
  token: string;
  expiresAt: string;
  createdAt: string;
}

interface FallbackStore {
  users: StoredUser[];
  reports: ReportRecord[];
  contacts: ContactSubmission[];
  subscribers: SubscriberRecord[];
  resets: PasswordResetRecord[];
}

declare global {
  var _mongoClientPromise: Promise<MongoClient> | undefined;
  var _mongoIndexesReady: boolean | undefined;
  var _memoryStore: FallbackStore | undefined;
}

const DB_NAME = process.env.MONGODB_DB || "textrank";
const DATA_DIR = path.join(process.cwd(), ".data");
const DATA_FILE = path.join(DATA_DIR, "textrank-store.json");

export function hasMongoConfigured(): boolean {
  return Boolean(process.env.MONGODB_URI && process.env.MONGODB_URI.trim());
}

async function getMongoDb(): Promise<Db> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is not configured");
  }

  if (!globalThis._mongoClientPromise) {
    const client = new MongoClient(uri, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
    });
    globalThis._mongoClientPromise = client.connect();
  }

  const client = await globalThis._mongoClientPromise;
  const db = client.db(DB_NAME);

  if (!globalThis._mongoIndexesReady) {
    globalThis._mongoIndexesReady = true;
    await Promise.allSettled([
      db.collection("users").createIndex({ email: 1 }, { unique: true }),
      db.collection("users").createIndex({ id: 1 }, { unique: true }),
      db.collection("reports").createIndex({ id: 1 }, { unique: true }),
      db.collection("reports").createIndex({ userId: 1, createdAt: -1 }),
      db.collection("reports").createIndex({ sessionId: 1, createdAt: -1 }),
      db.collection("subscribers").createIndex({ email: 1 }, { unique: true }),
      db.collection("contacts").createIndex({ createdAt: -1 }),
    ]);
  }

  return db;
}

function readFallbackStore(): FallbackStore {
  if (globalThis._memoryStore) return globalThis._memoryStore;
  try {
    if (fs.existsSync(DATA_FILE)) {
      const parsed = JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
      globalThis._memoryStore = {
        users: parsed.users || [],
        reports: parsed.reports || [],
        contacts: parsed.contacts || [],
        subscribers: parsed.subscribers || [],
        resets: parsed.resets || [],
      };
      return globalThis._memoryStore;
    }
  } catch {
    // Read-only or unavailable filesystem: fall through to memory store
  }
  globalThis._memoryStore = {
    users: [],
    reports: [],
    contacts: [],
    subscribers: [],
    resets: [],
  };
  return globalThis._memoryStore;
}

function writeFallbackStore(store: FallbackStore): void {
  globalThis._memoryStore = store;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(DATA_FILE, JSON.stringify(store, null, 2), "utf8");
  } catch {
    // Ignore disk write issues on ephemeral/read-only runtimes
  }
}

export function generateId(prefix = "tr"): string {
  return `${prefix}_${crypto.randomBytes(8).toString("hex")}`;
}

export async function getDbStatus(): Promise<{
  mode: "mongodb" | "local-store";
  connected: boolean;
}> {
  if (!hasMongoConfigured()) {
    return { mode: "local-store", connected: true };
  }
  try {
    const db = await getMongoDb();
    await db.command({ ping: 1 });
    return { mode: "mongodb", connected: true };
  } catch {
    return { mode: "mongodb", connected: false };
  }
}

export function toPublicUser(user: StoredUser): PublicUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    plan: user.plan,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

export async function findUserByEmail(
  email: string
): Promise<StoredUser | null> {
  const normalized = email.trim().toLowerCase();
  if (hasMongoConfigured()) {
    const db = await getMongoDb();
    const doc = await db
      .collection<StoredUser>("users")
      .findOne({ email: normalized }, { projection: { _id: 0 } });
    return doc || null;
  }
  const store = readFallbackStore();
  return store.users.find((u) => u.email === normalized) || null;
}

export async function findUserById(id: string): Promise<StoredUser | null> {
  if (hasMongoConfigured()) {
    const db = await getMongoDb();
    const doc = await db
      .collection<StoredUser>("users")
      .findOne({ id }, { projection: { _id: 0 } });
    return doc || null;
  }
  const store = readFallbackStore();
  return store.users.find((u) => u.id === id) || null;
}

export async function createUser(input: {
  name: string;
  email: string;
  passwordHash: string;
  plan?: "free" | "pro";
}): Promise<StoredUser> {
  const now = new Date().toISOString();
  const user: StoredUser = {
    id: generateId("usr"),
    name: input.name.trim(),
    email: input.email.trim().toLowerCase(),
    passwordHash: input.passwordHash,
    plan: input.plan || "free",
    createdAt: now,
    updatedAt: now,
  };

  if (hasMongoConfigured()) {
    const db = await getMongoDb();
    await db.collection<StoredUser>("users").insertOne({ ...user });
    return user;
  }

  const store = readFallbackStore();
  if (store.users.some((u) => u.email === user.email)) {
    throw new Error("Account with this email already exists.");
  }
  store.users.push(user);
  writeFallbackStore(store);
  return user;
}

export async function updateUserById(
  id: string,
  updates: Partial<Pick<StoredUser, "name" | "email" | "plan" | "passwordHash">>
): Promise<StoredUser | null> {
  const updatedAt = new Date().toISOString();
  const cleanUpdates = { ...updates, updatedAt };
  if (cleanUpdates.email) {
    cleanUpdates.email = cleanUpdates.email.trim().toLowerCase();
  }

  if (hasMongoConfigured()) {
    const db = await getMongoDb();
    const res = await db
      .collection<StoredUser>("users")
      .findOneAndUpdate(
        { id },
        { $set: cleanUpdates },
        { returnDocument: "after", projection: { _id: 0 } }
      );
    return res || null;
  }

  const store = readFallbackStore();
  const idx = store.users.findIndex((u) => u.id === id);
  if (idx < 0) return null;
  store.users[idx] = { ...store.users[idx], ...cleanUpdates };
  writeFallbackStore(store);
  return store.users[idx];
}

export async function createReport(
  record: Omit<ReportRecord, "id" | "createdAt">
): Promise<ReportRecord> {
  const report: ReportRecord = {
    ...record,
    id: generateId("rpt"),
    createdAt: new Date().toISOString(),
  };

  if (hasMongoConfigured()) {
    const db = await getMongoDb();
    await db.collection<ReportRecord>("reports").insertOne({ ...report });
    return report;
  }

  const store = readFallbackStore();
  store.reports.unshift(report);
  if (store.reports.length > 250) {
    store.reports = store.reports.slice(0, 250);
  }
  writeFallbackStore(store);
  return report;
}

export async function listReports(filter: {
  userId?: string | null;
  sessionId?: string | null;
  limit?: number;
}): Promise<ReportRecord[]> {
  const limit = filter.limit ?? 50;
  const clauses: Record<string, string>[] = [];
  if (filter.userId) clauses.push({ userId: filter.userId });
  if (filter.sessionId) clauses.push({ sessionId: filter.sessionId });

  if (clauses.length === 0) return [];

  if (hasMongoConfigured()) {
    const db = await getMongoDb();
    return db
      .collection<ReportRecord>("reports")
      .find(
        clauses.length === 1 ? clauses[0] : { $or: clauses },
        { projection: { _id: 0 } }
      )
      .sort({ createdAt: -1 })
      .limit(limit)
      .toArray();
  }

  const store = readFallbackStore();
  return store.reports
    .filter(
      (r) =>
        (filter.userId && r.userId === filter.userId) ||
        (filter.sessionId && r.sessionId === filter.sessionId)
    )
    .slice(0, limit);
}

export async function getReportById(id: string): Promise<ReportRecord | null> {
  if (hasMongoConfigured()) {
    const db = await getMongoDb();
    const doc = await db
      .collection<ReportRecord>("reports")
      .findOne({ id }, { projection: { _id: 0 } });
    return doc || null;
  }

  const store = readFallbackStore();
  return store.reports.find((r) => r.id === id) || null;
}

export async function claimSessionReportsForUser(
  sessionId: string,
  userId: string
): Promise<void> {
  if (!sessionId || !userId) return;
  if (hasMongoConfigured()) {
    const db = await getMongoDb();
    await db
      .collection<ReportRecord>("reports")
      .updateMany({ sessionId, userId: null }, { $set: { userId } });
    return;
  }
  const store = readFallbackStore();
  let changed = false;
  store.reports = store.reports.map((r) => {
    if (r.sessionId === sessionId && !r.userId) {
      changed = true;
      return { ...r, userId };
    }
    return r;
  });
  if (changed) writeFallbackStore(store);
}

export async function deleteReportsForOwner(filter: {
  userId?: string | null;
  sessionId?: string | null;
}): Promise<number> {
  const clauses: Record<string, string>[] = [];
  if (filter.userId) clauses.push({ userId: filter.userId });
  if (filter.sessionId) clauses.push({ sessionId: filter.sessionId });
  if (clauses.length === 0) return 0;

  if (hasMongoConfigured()) {
    const db = await getMongoDb();
    const res = await db
      .collection<ReportRecord>("reports")
      .deleteMany(clauses.length === 1 ? clauses[0] : { $or: clauses });
    return res.deletedCount || 0;
  }

  const store = readFallbackStore();
  const before = store.reports.length;
  store.reports = store.reports.filter(
    (r) =>
      !(
        (filter.userId && r.userId === filter.userId) ||
        (filter.sessionId && r.sessionId === filter.sessionId)
      )
  );
  writeFallbackStore(store);
  return before - store.reports.length;
}

export async function createContactSubmission(input: {
  name: string;
  email: string;
  subject: string;
  message: string;
}): Promise<ContactSubmission> {
  const item: ContactSubmission = {
    id: generateId("msg"),
    name: input.name.trim(),
    email: input.email.trim().toLowerCase(),
    subject: input.subject.trim(),
    message: input.message.trim(),
    createdAt: new Date().toISOString(),
  };

  if (hasMongoConfigured()) {
    const db = await getMongoDb();
    await db.collection<ContactSubmission>("contacts").insertOne({ ...item });
    return item;
  }

  const store = readFallbackStore();
  store.contacts.unshift(item);
  writeFallbackStore(store);
  return item;
}

export async function upsertSubscriber(input: {
  email: string;
  planInterest: string;
}): Promise<SubscriberRecord> {
  const email = input.email.trim().toLowerCase();
  const item: SubscriberRecord = {
    id: generateId("sub"),
    email,
    planInterest: input.planInterest,
    createdAt: new Date().toISOString(),
  };

  if (hasMongoConfigured()) {
    const db = await getMongoDb();
    await db
      .collection<SubscriberRecord>("subscribers")
      .updateOne(
        { email },
        { $set: { planInterest: input.planInterest }, $setOnInsert: item },
        { upsert: true }
      );
    return item;
  }

  const store = readFallbackStore();
  const existing = store.subscribers.find((s) => s.email === email);
  if (existing) {
    existing.planInterest = input.planInterest;
    writeFallbackStore(store);
    return existing;
  }
  store.subscribers.push(item);
  writeFallbackStore(store);
  return item;
}

export async function createPasswordReset(
  email: string
): Promise<PasswordResetRecord> {
  const item: PasswordResetRecord = {
    id: generateId("rst"),
    email: email.trim().toLowerCase(),
    token: crypto.randomBytes(24).toString("hex"),
    expiresAt: new Date(Date.now() + 60 * 60 * 1000).toISOString(),
    createdAt: new Date().toISOString(),
  };

  if (hasMongoConfigured()) {
    const db = await getMongoDb();
    await db.collection<PasswordResetRecord>("password_resets").insertOne({
      ...item,
    });
    return item;
  }

  const store = readFallbackStore();
  store.resets.push(item);
  writeFallbackStore(store);
  return item;
}
