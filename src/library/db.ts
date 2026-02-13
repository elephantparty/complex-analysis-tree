/**
 * SQLite-backed storage for the Known Results Library.
 *
 * Each student gets their own database file. The shared class
 * library is a separate DB that gets merged into each student's
 * view at query time.
 */

import Database from "better-sqlite3";
import { v4 as uuidv4 } from "uuid";
import {
  TheoremEntry,
  TheoremSource,
  GraphData,
  GraphNode,
  GraphEdge,
} from "./types";

export class LibraryDB {
  private db: Database.Database;

  constructor(dbPath: string) {
    this.db = new Database(dbPath);
    this.db.pragma("journal_mode = WAL");
    this.initSchema();
  }

  private initSchema(): void {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS theorems (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL UNIQUE,
        display_name TEXT NOT NULL,
        statement_nl TEXT NOT NULL,
        statement_lean TEXT NOT NULL,
        category TEXT NOT NULL DEFAULT '[]',
        tags TEXT NOT NULL DEFAULT '[]',
        dependencies TEXT NOT NULL DEFAULT '[]',
        source TEXT NOT NULL,
        added_by TEXT NOT NULL DEFAULT 'system',
        added_date TEXT NOT NULL,
        proof_lean TEXT,
        annotation TEXT NOT NULL DEFAULT '',
        week INTEGER NOT NULL DEFAULT 1,
        difficulty INTEGER NOT NULL DEFAULT 1,
        position_x REAL,
        position_y REAL,
        color TEXT
      );

      CREATE INDEX IF NOT EXISTS idx_theorems_name ON theorems(name);
      CREATE INDEX IF NOT EXISTS idx_theorems_source ON theorems(source);
    `);
  }

  // ─── CRUD ────────────────────────────────────────────────

  addTheorem(entry: Omit<TheoremEntry, "id">): TheoremEntry {
    const id = uuidv4();
    const stmt = this.db.prepare(`
      INSERT INTO theorems (
        id, name, display_name, statement_nl, statement_lean,
        category, tags, dependencies, source, added_by,
        added_date, proof_lean, annotation, week, difficulty,
        position_x, position_y, color
      ) VALUES (
        ?, ?, ?, ?, ?,
        ?, ?, ?, ?, ?,
        ?, ?, ?, ?, ?,
        ?, ?, ?
      )
    `);

    stmt.run(
      id,
      entry.name,
      entry.display_name,
      entry.statement_nl,
      entry.statement_lean,
      JSON.stringify(entry.category),
      JSON.stringify(entry.tags),
      JSON.stringify(entry.dependencies),
      entry.source,
      entry.added_by,
      entry.added_date,
      entry.proof_lean,
      entry.annotation,
      entry.week,
      entry.difficulty,
      entry.position_x,
      entry.position_y,
      entry.color
    );

    return { id, ...entry };
  }

  getTheorem(id: string): TheoremEntry | null {
    const row = this.db
      .prepare("SELECT * FROM theorems WHERE id = ?")
      .get(id) as any;
    return row ? this.rowToEntry(row) : null;
  }

  getTheoremByName(name: string): TheoremEntry | null {
    const row = this.db
      .prepare("SELECT * FROM theorems WHERE name = ?")
      .get(name) as any;
    return row ? this.rowToEntry(row) : null;
  }

  getAllTheorems(): TheoremEntry[] {
    const rows = this.db
      .prepare("SELECT * FROM theorems ORDER BY week, display_name")
      .all() as any[];
    return rows.map((r) => this.rowToEntry(r));
  }

  /**
   * Get all Lean names in the library.
   * This is the hot path — called for every autocomplete filtering.
   */
  getAllLeanNames(): Set<string> {
    const rows = this.db
      .prepare("SELECT name FROM theorems")
      .all() as { name: string }[];
    return new Set(rows.map((r) => r.name));
  }

  updateTheorem(id: string, updates: Partial<TheoremEntry>): boolean {
    const current = this.getTheorem(id);
    if (!current) return false;

    const merged = { ...current, ...updates };
    const stmt = this.db.prepare(`
      UPDATE theorems SET
        name = ?, display_name = ?, statement_nl = ?, statement_lean = ?,
        category = ?, tags = ?, dependencies = ?, source = ?,
        added_by = ?, added_date = ?, proof_lean = ?, annotation = ?,
        week = ?, difficulty = ?, position_x = ?, position_y = ?, color = ?
      WHERE id = ?
    `);

    stmt.run(
      merged.name,
      merged.display_name,
      merged.statement_nl,
      merged.statement_lean,
      JSON.stringify(merged.category),
      JSON.stringify(merged.tags),
      JSON.stringify(merged.dependencies),
      merged.source,
      merged.added_by,
      merged.added_date,
      merged.proof_lean,
      merged.annotation,
      merged.week,
      merged.difficulty,
      merged.position_x,
      merged.position_y,
      merged.color,
      id
    );

    return true;
  }

  deleteTheorem(id: string): boolean {
    const result = this.db
      .prepare("DELETE FROM theorems WHERE id = ?")
      .run(id);
    return result.changes > 0;
  }

  // ─── Search ──────────────────────────────────────────────

  search(query: string): TheoremEntry[] {
    const pattern = `%${query}%`;
    const rows = this.db
      .prepare(
        `SELECT * FROM theorems
         WHERE display_name LIKE ? OR statement_nl LIKE ?
            OR name LIKE ? OR tags LIKE ? OR category LIKE ?
         ORDER BY week, display_name`
      )
      .all(pattern, pattern, pattern, pattern, pattern) as any[];
    return rows.map((r) => this.rowToEntry(r));
  }

  getByCategory(category: string): TheoremEntry[] {
    const pattern = `%"${category}"%`;
    const rows = this.db
      .prepare("SELECT * FROM theorems WHERE category LIKE ?")
      .all(pattern) as any[];
    return rows.map((r) => this.rowToEntry(r));
  }

  getByWeek(week: number): TheoremEntry[] {
    const rows = this.db
      .prepare("SELECT * FROM theorems WHERE week = ?")
      .all(week) as any[];
    return rows.map((r) => this.rowToEntry(r));
  }

  // ─── Graph Data ──────────────────────────────────────────

  getGraphData(): GraphData {
    const theorems = this.getAllTheorems();
    const theoremMap = new Map(theorems.map((t) => [t.id, t]));

    // Count dependents for each theorem
    const dependentCounts = new Map<string, number>();
    for (const t of theorems) {
      for (const depId of t.dependencies) {
        dependentCounts.set(depId, (dependentCounts.get(depId) || 0) + 1);
      }
    }

    const nodes: GraphNode[] = theorems.map((t) => ({
      id: t.id,
      label: t.display_name,
      category: t.category,
      source: t.source,
      statement_nl: t.statement_nl,
      week: t.week,
      difficulty: t.difficulty,
      dependent_count: dependentCounts.get(t.id) || 0,
      position:
        t.position_x !== null && t.position_y !== null
          ? { x: t.position_x, y: t.position_y }
          : undefined,
      color: t.color || undefined,
    }));

    const edges: GraphEdge[] = [];
    for (const t of theorems) {
      for (const depId of t.dependencies) {
        if (theoremMap.has(depId)) {
          edges.push({ source: depId, target: t.id });
        }
      }
    }

    return { nodes, edges };
  }

  // ─── Helpers ─────────────────────────────────────────────

  private rowToEntry(row: any): TheoremEntry {
    return {
      id: row.id,
      name: row.name,
      display_name: row.display_name,
      statement_nl: row.statement_nl,
      statement_lean: row.statement_lean,
      category: JSON.parse(row.category),
      tags: JSON.parse(row.tags),
      dependencies: JSON.parse(row.dependencies),
      source: row.source as TheoremSource,
      added_by: row.added_by,
      added_date: row.added_date,
      proof_lean: row.proof_lean,
      annotation: row.annotation,
      week: row.week,
      difficulty: row.difficulty,
      position_x: row.position_x,
      position_y: row.position_y,
      color: row.color,
    };
  }

  close(): void {
    this.db.close();
  }
}
