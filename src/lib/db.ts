import fs from "fs";
import os from "os";
import path from "path";
import { getSupabase } from "@/lib/supabase";
import type { User, Assessment, Certificate, Session, Attempt, InterviewState } from "@/lib/types";

const PRIMARY_DATA_DIR =
  process.env.TALENTPROOF_DATA_DIR || path.join(process.cwd(), "src", "data");
const TMP_DATA_DIR = path.join(os.tmpdir(), "talentproof-data");

function resolveDataDir(): string {
  if (process.env.TALENTPROOF_DATA_DIR) {
    return PRIMARY_DATA_DIR;
  }

  try {
    fs.accessSync(PRIMARY_DATA_DIR, fs.constants.W_OK);
    return PRIMARY_DATA_DIR;
  } catch {
    try {
      if (!fs.existsSync(TMP_DATA_DIR)) {
        fs.mkdirSync(TMP_DATA_DIR, { recursive: true });
      }
      fs.accessSync(TMP_DATA_DIR, fs.constants.W_OK);
      console.warn(`[db] Primary data directory not writable, using fallback: ${TMP_DATA_DIR}`);

      copyPrimaryToFallback();
      return TMP_DATA_DIR;
    } catch (tmpErr) {
      console.error(`[db] Cannot write to primary (${PRIMARY_DATA_DIR}) or tmp (${TMP_DATA_DIR}) directory:`, tmpErr);
      return PRIMARY_DATA_DIR;
    }
  }
}

const DATA_DIR = resolveDataDir();

function copyPrimaryToFallback(): void {
  const files = [
    "sessions.json",
    "users.json",
    "assessments.json",
    "attempts.json",
    "certificates.json",
    "interviews.json",
  ];
  for (const file of files) {
    const src = path.join(PRIMARY_DATA_DIR, file);
    const dest = path.join(TMP_DATA_DIR, file);
    try {
      if (!fs.existsSync(dest)) {
        const content = fs.readFileSync(src, "utf-8");
        fs.writeFileSync(dest, content, "utf-8");
        console.log(`[db] Copied ${file} to fallback directory`);
      }
    } catch (copyErr) {
      console.warn(`[db] Could not copy ${file} to fallback:`, copyErr);
    }
  }
}

function readJSON<T>(filename: string, key?: string): T {
  const filePath = path.join(DATA_DIR, filename);
  const raw = fs.readFileSync(filePath, "utf-8");
  const parsed = JSON.parse(raw);
  if (key) return parsed[key] as T;
  return parsed as T;
}

function writeJSON<T>(filename: string, data: T, key?: string): void {
  const filePath = path.join(DATA_DIR, filename);

  try {
    if (key) {
      let existing: Record<string, unknown>;
      try {
        existing = JSON.parse(fs.readFileSync(filePath, "utf-8"));
      } catch {
        existing = {};
      }
      existing[key] = data;
      fs.writeFileSync(filePath, JSON.stringify(existing, null, 2), "utf-8");
    } else {
      fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8");
    }
  } catch (writeErr) {
    const msg = writeErr instanceof Error ? writeErr.message : String(writeErr);
    console.error(`[db] Failed to write ${filename}: ${msg}`);
    throw new Error(`Database write failed for ${filename}: ${msg}`);
  }
}

export const db = {
  users: {
    findAll: () => readJSON<User[]>("users.json", "users"),
    findById: (id: string) => {
      const users = readJSON<User[]>("users.json", "users");
      return users.find((u) => u.id === id) || null;
    },
    findByEmail: (email: string) => {
      const users = readJSON<User[]>("users.json", "users");
      return users.find((u) => u.email === email) || null;
    },
    create: (user: User) => {
      const users = readJSON<User[]>("users.json", "users");
      users.push(user);
      writeJSON("users.json", users, "users");
      return user;
    },
    update: (id: string, updates: Partial<User>) => {
      const users = readJSON<User[]>("users.json", "users");
      const index = users.findIndex((u) => u.id === id);
      if (index === -1) return null;
      users[index] = { ...users[index], ...updates };
      writeJSON("users.json", users, "users");
      return users[index];
    },
  },
  assessments: {
    findAll: () => readJSON<Assessment[]>("assessments.json"),
    findById: (id: string) => {
      const assessments = readJSON<Assessment[]>("assessments.json");
      return assessments.find((a) => a.id === id) || null;
    },
  },
  certificates: {
    findAll: () => readJSON<Certificate[]>("certificates.json"),
    findByUserId: (userId: string) => {
      const certs = readJSON<Certificate[]>("certificates.json");
      return certs.filter((c) => c.userId === userId);
    },
    findById: (id: string) => {
      const certs = readJSON<Certificate[]>("certificates.json");
      return certs.find((c) => c.id === id) || null;
    },
    findByCertificateId: (certificateId: string) => {
      const certs = readJSON<Certificate[]>("certificates.json");
      return certs.find((c) => c.certificateId === certificateId) || null;
    },
    create: (cert: Certificate) => {
      const certs = readJSON<Certificate[]>("certificates.json");
      certs.push(cert);
      writeJSON("certificates.json", certs);
      return cert;
    },
  },
  attempts: {
    findAll: () => readJSON<Attempt[]>("attempts.json"),
    findBySessionAndUser: (sessionId: string, userId: string) => {
      const all = readJSON<Attempt[]>("attempts.json");
      return all.find((a) => a.sessionId === sessionId && a.candidateUserId === userId) || null;
    },
    findById: (id: string) => {
      const all = readJSON<Attempt[]>("attempts.json");
      return all.find((a) => a.id === id) || null;
    },
    create: (attempt: Attempt) => {
      const all = readJSON<Attempt[]>("attempts.json");
      all.push(attempt);
      writeJSON("attempts.json", all);
      return attempt;
    },
    update: (id: string, updates: Partial<Attempt>) => {
      const all = readJSON<Attempt[]>("attempts.json");
      const idx = all.findIndex((a) => a.id === id);
      if (idx === -1) return null;
      all[idx] = { ...all[idx], ...updates };
      writeJSON("attempts.json", all);
      return all[idx];
    },
  },
  interviews: {
    findAll: () => readJSON<InterviewState[]>("interviews.json"),
    findById: (id: string) => {
      const all = readJSON<InterviewState[]>("interviews.json");
      return all.find((i) => i.attemptId === id) || null;
    },
    create: (state: InterviewState) => {
      const all = readJSON<InterviewState[]>("interviews.json");
      all.push(state);
      writeJSON("interviews.json", all);
      return state;
    },
    update: (id: string, updates: Partial<InterviewState>) => {
      const all = readJSON<InterviewState[]>("interviews.json");
      const idx = all.findIndex((i) => i.attemptId === id);
      if (idx === -1) return null;
      all[idx] = { ...all[idx], ...updates };
      writeJSON("interviews.json", all);
      return all[idx];
    },
  },
  sessions: {
    findAll: async () => {
      const { data, error } = await getSupabase()
        .from("sessions")
        .select("*")
        .order("createdAt", { ascending: false });
      if (error) throw error;
      return (data ?? []) as Session[];
    },
    findByCreatedBy: async (userId: string) => {
      const { data, error } = await getSupabase()
        .from("sessions")
        .select("*")
        .eq("createdBy", userId)
        .order("createdAt", { ascending: false });
      if (error) throw error;
      return (data ?? []) as Session[];
    },
    findByCode: async (code: string) => {
      const { data, error } = await getSupabase()
        .from("sessions")
        .select("*")
        .eq("code", code)
        .maybeSingle();
      if (error) throw error;
      return data as Session | null;
    },
    findById: async (id: string) => {
      const { data, error } = await getSupabase()
        .from("sessions")
        .select("*")
        .eq("id", id)
        .maybeSingle();
      if (error) throw error;
      return data as Session | null;
    },
    create: async (session: Session) => {
      const { error } = await getSupabase()
        .from("sessions")
        .insert(session as never);
      if (error) throw error;
      return session;
    },
    update: async (id: string, updates: Partial<Session>) => {
      const { data, error } = await getSupabase()
        .from("sessions")
        .update(updates as never)
        .eq("id", id)
        .select()
        .maybeSingle();
      if (error) throw error;
      return data as Session | null;
    },
  },
};
