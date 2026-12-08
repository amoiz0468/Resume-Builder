import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import type {
  ApplicationRecord,
  ApplicationStatus,
  ApplicationSummaryCounts,
} from "@/types/application";

let dbInstance: DatabaseSync | null = null;

export function getDataDir(): string {
  const dir = path.join(process.cwd(), "data");
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  return dir;
}

export function getSavedCvsDir(): string {
  const dir = path.join(getDataDir(), "saved-cvs");
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  return dir;
}

export function getDb(): DatabaseSync {
  if (dbInstance) return dbInstance;

  const dbPath =
    process.env.APPLICATIONS_DB_PATH ||
    path.join(getDataDir(), "applications.db");

  const parentDir = path.dirname(dbPath);
  if (!fs.existsSync(parentDir)) {
    fs.mkdirSync(parentDir, { recursive: true });
  }

  const db = new DatabaseSync(dbPath);
  db.exec("PRAGMA journal_mode = WAL;");
  db.exec("PRAGMA foreign_keys = ON;");

  db.exec(`
    CREATE TABLE IF NOT EXISTS applications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      job_title TEXT NOT NULL,
      company_name TEXT NOT NULL,
      job_url TEXT NOT NULL DEFAULT '',
      job_description TEXT NOT NULL,
      tailored_cv_json TEXT NOT NULL,
      pdf_path TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'Applied',
      applied_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_applications_applied_at ON applications (applied_at DESC);
    CREATE INDEX IF NOT EXISTS idx_applications_status ON applications (status);
  `);

  dbInstance = db;
  return db;
}

function normalizeRow(row: Record<string, unknown>): ApplicationRecord {
  return {
    id: Number(row.id),
    job_title: String(row.job_title ?? ""),
    company_name: String(row.company_name ?? ""),
    job_url: String(row.job_url ?? ""),
    job_description: String(row.job_description ?? ""),
    tailored_cv_json: String(row.tailored_cv_json ?? "{}"),
    pdf_path: String(row.pdf_path ?? ""),
    status: (row.status as ApplicationStatus) || "Applied",
    applied_at: String(row.applied_at ?? ""),
  };
}

export function listApplications(options?: {
  q?: string;
  status?: string;
}): ApplicationRecord[] {
  const db = getDb();
  const clauses: string[] = [];
  const params: Array<string> = [];

  if (options?.status && options.status !== "All") {
    clauses.push("status = ?");
    params.push(options.status);
  }

  if (options?.q && options.q.trim().length > 0) {
    const pattern = `%${options.q.trim().toLowerCase()}%`;
    clauses.push(
      "(LOWER(company_name) LIKE ? OR LOWER(job_title) LIKE ? OR LOWER(job_description) LIKE ?)"
    );
    params.push(pattern, pattern, pattern);
  }

  const whereSql = clauses.length > 0 ? `WHERE ${clauses.join(" AND ")}` : "";
  const stmt = db.prepare(
    `SELECT id, job_title, company_name, job_url, job_description, tailored_cv_json, pdf_path, status, applied_at
     FROM applications
     ${whereSql}
     ORDER BY applied_at DESC, id DESC`
  );

  const rows = stmt.all(...params) as Record<string, unknown>[];
  return rows.map(normalizeRow);
}

export function getApplicationCounts(): ApplicationSummaryCounts {
  const db = getDb();
  const rows = db
    .prepare("SELECT status, COUNT(*) as count FROM applications GROUP BY status")
    .all() as Array<{ status: string; count: number }>;

  const counts: ApplicationSummaryCounts = {
    total: 0,
    Applied: 0,
    Interview: 0,
    Offer: 0,
    Rejected: 0,
  };

  for (const r of rows) {
    const n = Number(r.count) || 0;
    counts.total += n;
    if (
      r.status === "Applied" ||
      r.status === "Interview" ||
      r.status === "Offer" ||
      r.status === "Rejected"
    ) {
      counts[r.status] = n;
    }
  }
  return counts;
}

export function getApplicationById(id: number): ApplicationRecord | null {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT id, job_title, company_name, job_url, job_description, tailored_cv_json, pdf_path, status, applied_at
       FROM applications
       WHERE id = ?`
    )
    .get(id) as Record<string, unknown> | undefined;

  return row ? normalizeRow(row) : null;
}

export function insertApplicationRecord(data: {
  job_title: string;
  company_name: string;
  job_url: string;
  job_description: string;
  tailored_cv_json: string;
  pdf_path: string;
  status: ApplicationStatus;
  applied_at: string;
}): ApplicationRecord {
  const db = getDb();
  const stmt = db.prepare(
    `INSERT INTO applications
      (job_title, company_name, job_url, job_description, tailored_cv_json, pdf_path, status, applied_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  );
  const res = stmt.run(
    data.job_title,
    data.company_name,
    data.job_url,
    data.job_description,
    data.tailored_cv_json,
    data.pdf_path,
    data.status,
    data.applied_at
  );

  const insertedId = Number(res.lastInsertRowid);
  return {
    id: insertedId,
    ...data,
  };
}

export function updateApplicationRecord(
  id: number,
  patch: {
    status?: ApplicationStatus;
    job_title?: string;
    company_name?: string;
    job_url?: string;
  }
): ApplicationRecord | null {
  const existing = getApplicationById(id);
  if (!existing) return null;

  const db = getDb();
  const nextStatus = patch.status ?? existing.status;
  const nextTitle = patch.job_title ?? existing.job_title;
  const nextCompany = patch.company_name ?? existing.company_name;
  const nextUrl = patch.job_url ?? existing.job_url;

  db.prepare(
    `UPDATE applications
     SET status = ?, job_title = ?, company_name = ?, job_url = ?
     WHERE id = ?`
  ).run(nextStatus, nextTitle, nextCompany, nextUrl, id);

  return {
    ...existing,
    status: nextStatus,
    job_title: nextTitle,
    company_name: nextCompany,
    job_url: nextUrl,
  };
}

export function deleteApplicationRecord(id: number): boolean {
  const existing = getApplicationById(id);
  if (!existing) return false;

  const db = getDb();
  const res = db.prepare("DELETE FROM applications WHERE id = ?").run(id);

  // Clean up saved PDF file on disk if present inside data/saved-cvs
  if (existing.pdf_path) {
    const absPath = path.isAbsolute(existing.pdf_path)
      ? existing.pdf_path
      : path.join(process.cwd(), existing.pdf_path);
    const savedDir = getSavedCvsDir();
    if (absPath.startsWith(savedDir) && fs.existsSync(absPath)) {
      try {
        fs.unlinkSync(absPath);
      } catch {
        // Ignore cleanup errors
      }
    }
  }

  return Number(res.changes) > 0;
}

export function slugifyFilenamePart(input: string, maxLen = 36): string {
  const clean = input
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
  return (clean || "cv").slice(0, maxLen);
}
