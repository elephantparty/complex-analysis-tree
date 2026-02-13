/**
 * REST API server for the Known Results Library.
 *
 * Provides CRUD for theorems and serves graph data
 * to the knowledge graph panel.
 */

import express from "express";
import cors from "cors";
import { LibraryDB } from "./db";
import { seedDatabase } from "./seed";
import { TheoremEntry } from "./types";

const app = express();
app.use(cors());
app.use(express.json());

const dbPath = process.env.LIBRARY_DB_PATH || "./library.db";
const db = new LibraryDB(dbPath);

// Seed if empty
const existing = db.getAllTheorems();
if (existing.length === 0) {
  console.log("Empty database — seeding with initial library...");
  seedDatabase(db);
}

// ─── Theorem CRUD ──────────────────────────────────────────

// List all theorems
app.get("/api/theorems", (req, res) => {
  const { search, category, week } = req.query;

  if (search) {
    res.json(db.search(search as string));
  } else if (category) {
    res.json(db.getByCategory(category as string));
  } else if (week) {
    res.json(db.getByWeek(parseInt(week as string, 10)));
  } else {
    res.json(db.getAllTheorems());
  }
});

// Get single theorem
app.get("/api/theorems/:id", (req, res) => {
  const theorem = db.getTheorem(req.params.id);
  if (!theorem) {
    res.status(404).json({ error: "Theorem not found" });
    return;
  }
  res.json(theorem);
});

// Add new theorem
app.post("/api/theorems", (req, res) => {
  try {
    const entry = db.addTheorem(req.body);
    res.status(201).json(entry);
  } catch (e: any) {
    res.status(400).json({ error: e.message });
  }
});

// Update theorem
app.patch("/api/theorems/:id", (req, res) => {
  const success = db.updateTheorem(req.params.id, req.body);
  if (!success) {
    res.status(404).json({ error: "Theorem not found" });
    return;
  }
  res.json(db.getTheorem(req.params.id));
});

// Delete theorem
app.delete("/api/theorems/:id", (req, res) => {
  const success = db.deleteTheorem(req.params.id);
  if (!success) {
    res.status(404).json({ error: "Theorem not found" });
    return;
  }
  res.status(204).send();
});

// ─── Graph Data ────────────────────────────────────────────

app.get("/api/graph", (req, res) => {
  res.json(db.getGraphData());
});

// Save node position (from graph drag)
app.post("/api/graph/position/:id", (req, res) => {
  const { x, y } = req.body;
  const success = db.updateTheorem(req.params.id, {
    position_x: x,
    position_y: y,
  });
  if (!success) {
    res.status(404).json({ error: "Theorem not found" });
    return;
  }
  res.json({ ok: true });
});

// ─── Library Stats ─────────────────────────────────────────

app.get("/api/stats", (req, res) => {
  const theorems = db.getAllTheorems();
  const bySource: Record<string, number> = {};
  const byCategory: Record<string, number> = {};
  const byWeek: Record<number, number> = {};

  for (const t of theorems) {
    bySource[t.source] = (bySource[t.source] || 0) + 1;
    for (const c of t.category) {
      byCategory[c] = (byCategory[c] || 0) + 1;
    }
    byWeek[t.week] = (byWeek[t.week] || 0) + 1;
  }

  res.json({
    total: theorems.length,
    by_source: bySource,
    by_category: byCategory,
    by_week: byWeek,
  });
});

// ─── Lean Names (for proxy) ───────────────────────────────

app.get("/api/lean-names", (req, res) => {
  const names = Array.from(db.getAllLeanNames());
  res.json(names);
});

// ─── Start ─────────────────────────────────────────────────

const PORT = parseInt(process.env.PORT || "3001", 10);
app.listen(PORT, () => {
  console.log(`Library server running on http://localhost:${PORT}`);
  console.log(`  ${db.getAllTheorems().length} theorems in library`);
});
