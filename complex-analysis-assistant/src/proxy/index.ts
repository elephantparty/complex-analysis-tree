/**
 * LSP Proxy for Constrained Autocomplete
 *
 * Sits between VS Code and the Lean 4 language server.
 * Intercepts completion responses and filters them to only
 * include results from the student's known library.
 *
 * Architecture:
 *   VS Code ←→ THIS PROXY ←→ Lean 4 Server
 *
 * The proxy speaks LSP (JSON-RPC over stdio) in both directions.
 * It passes most messages through unchanged, but intercepts
 * textDocument/completion responses to filter and annotate them.
 */

import { spawn, ChildProcess } from "child_process";
import * as path from "path";
import { LibraryDB } from "../library/db";
import { CompletionAnnotation, FilterMode, ProxyConfig } from "../library/types";

// ─── Configuration ─────────────────────────────────────────

const DEFAULT_CONFIG: ProxyConfig = {
  filter_mode: "hidden",
  // Tactics and keywords that should always be allowed through,
  // regardless of the library. These are "structural" — they
  // don't represent mathematical knowledge.
  always_allowed: [
    // Core tactics
    "intro",
    "intros",
    "apply",
    "exact",
    "rfl",
    "rw",
    "rewrite",
    "simp",
    "ring",
    "norm_num",
    "linarith",
    "omega",
    "decide",
    "trivial",
    "assumption",
    "contradiction",
    "exfalso",
    "by_contra",
    "push_neg",
    "constructor",
    "cases",
    "rcases",
    "obtain",
    "use",
    "exists",
    "ext",
    "funext",
    "congr",
    "calc",
    "have",
    "let",
    "show",
    "suffices",
    "specialize",
    "generalize",
    "induction",
    "sorry",  // Allow sorry so students can leave holes

    // Control flow
    "focus",
    "swap",
    "rotate",
    "all_goals",
    "any_goals",
    "first",
    "try",
    "repeat",

    // Type-related
    "ℂ",
    "ℝ",
    "ℕ",
    "ℤ",
    "Complex",
    "Real",
    "Nat",
    "Int",
    "Bool",
    "Prop",
    "True",
    "False",
    "And",
    "Or",
    "Not",
    "Iff",
    "Exists",

    // Common mathlib tactics that are computational, not knowledge-based
    "norm_cast",
    "push_cast",
    "field_simp",
    "ring_nf",
    "positivity",
    "gcongr",
    "bound_tac",
  ],
  ai_annotations: false,
};

// ─── LSP Message Types ─────────────────────────────────────

interface LSPMessage {
  jsonrpc: "2.0";
  id?: number | string;
  method?: string;
  params?: any;
  result?: any;
  error?: any;
}

interface CompletionItem {
  label: string;
  kind?: number;
  detail?: string;
  documentation?: string | { kind: string; value: string };
  sortText?: string;
  filterText?: string;
  insertText?: string;
  // ... other LSP CompletionItem fields
  [key: string]: any;
}

interface CompletionList {
  isIncomplete: boolean;
  items: CompletionItem[];
}

// ─── Proxy Core ────────────────────────────────────────────

export class LeanLSPProxy {
  private leanProcess: ChildProcess | null = null;
  private db: LibraryDB;
  private config: ProxyConfig;
  private knownNames: Set<string>;
  private pendingRequests: Map<number | string, string> = new Map(); // id → method

  // Buffer for parsing LSP messages from the Lean server
  private leanBuffer: Buffer = Buffer.alloc(0);
  private clientBuffer: Buffer = Buffer.alloc(0);

  constructor(db: LibraryDB, config: Partial<ProxyConfig> = {}) {
    this.db = db;
    this.config = { ...DEFAULT_CONFIG, ...config };
    this.knownNames = db.getAllLeanNames();
  }

  /**
   * Refresh the known names set (call when library changes).
   */
  refreshLibrary(): void {
    this.knownNames = this.db.getAllLeanNames();
    console.error(
      `[proxy] Library refreshed: ${this.knownNames.size} known names`
    );
  }

  /**
   * Start the proxy. Spawns the Lean server and pipes
   * stdin/stdout through our filter.
   */
  start(leanPath: string = "lean", leanArgs: string[] = ["--server"]): void {
    console.error("[proxy] Starting Lean LSP proxy...");
    console.error(`[proxy] Lean command: ${leanPath} ${leanArgs.join(" ")}`);
    console.error(
      `[proxy] Library contains ${this.knownNames.size} known names`
    );
    console.error(`[proxy] Filter mode: ${this.config.filter_mode}`);
    console.error(
      `[proxy] Always-allowed: ${this.config.always_allowed.length} entries`
    );

    // Spawn the real Lean server
    this.leanProcess = spawn(leanPath, leanArgs, {
      stdio: ["pipe", "pipe", "pipe"],
    });

    // Pipe Lean's stderr to our stderr (for debugging)
    this.leanProcess.stderr?.on("data", (data: Buffer) => {
      process.stderr.write(`[lean] ${data}`);
    });

    // Handle messages FROM the client (VS Code) → TO Lean
    process.stdin.on("data", (data: Buffer) => {
      this.handleClientData(data);
    });

    // Handle messages FROM Lean → TO the client (VS Code)
    this.leanProcess.stdout?.on("data", (data: Buffer) => {
      this.handleLeanData(data);
    });

    this.leanProcess.on("exit", (code) => {
      console.error(`[proxy] Lean server exited with code ${code}`);
      process.exit(code || 0);
    });

    process.stdin.on("end", () => {
      console.error("[proxy] Client disconnected, shutting down");
      this.leanProcess?.kill();
    });
  }

  // ─── Message Routing ───────────────────────────────────

  /**
   * Data from VS Code → parse LSP messages → track requests → forward to Lean
   */
  private handleClientData(data: Buffer): void {
    this.clientBuffer = Buffer.concat([this.clientBuffer, data]);

    while (true) {
      const message = this.extractMessage(this.clientBuffer);
      if (!message) break;

      const { parsed, remaining } = message;
      this.clientBuffer = remaining;

      // Track which method each request ID corresponds to,
      // so we know which responses to intercept
      if (parsed.id !== undefined && parsed.method) {
        this.pendingRequests.set(parsed.id, parsed.method);
      }

      // Forward to Lean unchanged
      this.sendToLean(parsed);
    }
  }

  /**
   * Data from Lean → parse LSP messages → filter completions → forward to VS Code
   */
  private handleLeanData(data: Buffer): void {
    this.leanBuffer = Buffer.concat([this.leanBuffer, data]);

    while (true) {
      const message = this.extractMessage(this.leanBuffer);
      if (!message) break;

      const { parsed, remaining } = message;
      this.leanBuffer = remaining;

      // Check if this is a response to a completion request
      if (parsed.id !== undefined && parsed.result !== undefined) {
        const method = this.pendingRequests.get(parsed.id);
        this.pendingRequests.delete(parsed.id);

        if (method === "textDocument/completion") {
          parsed.result = this.filterCompletions(parsed.result);
        }
      }

      // Forward to VS Code
      this.sendToClient(parsed);
    }
  }

  // ─── Completion Filtering ──────────────────────────────

  /**
   * The core filtering logic. Takes a completion result from Lean
   * and removes/annotates items based on the student's library.
   */
  private filterCompletions(
    result: CompletionItem[] | CompletionList | null
  ): CompletionItem[] | CompletionList | null {
    if (!result) return result;

    const items: CompletionItem[] = Array.isArray(result)
      ? result
      : result.items;
    const isIncomplete = Array.isArray(result) ? false : result.isIncomplete;

    const filtered = items
      .map((item) => this.processCompletionItem(item))
      .filter((item): item is CompletionItem => item !== null);

    console.error(
      `[proxy] Completions: ${items.length} total → ${filtered.length} after filtering`
    );

    if (Array.isArray(result)) {
      return filtered;
    } else {
      return { isIncomplete, items: filtered };
    }
  }

  /**
   * Process a single completion item.
   * Returns the item (possibly annotated) or null if it should be hidden.
   */
  private processCompletionItem(
    item: CompletionItem
  ): CompletionItem | null {
    const label = item.label;

    // Always allow structural tactics and keywords
    if (this.isAlwaysAllowed(label)) {
      return item;
    }

    // Check if this item is in the student's library
    const isKnown = this.isInLibrary(label);

    if (isKnown) {
      // Annotate with library information
      return this.annotateItem(item);
    }

    if (this.config.filter_mode === "dimmed") {
      // Show but mark as unavailable
      return this.dimItem(item);
    }

    // Hidden mode: remove entirely
    return null;
  }

  /**
   * Check if a completion label matches something in the library.
   * Handles namespaced names: "Complex.abs_add" should match
   * even if the completion shows just "abs_add" or the full path.
   */
  private isInLibrary(label: string): boolean {
    // Direct match
    if (this.knownNames.has(label)) return true;

    // Check if any known name ends with this label
    for (const name of this.knownNames) {
      if (name.endsWith(`.${label}`)) return true;
      if (label.endsWith(`.${name}`)) return true;
      // Also match the last component
      const lastComponent = name.split(".").pop();
      if (lastComponent === label) return true;
    }

    return false;
  }

  /**
   * Check if a label is in the always-allowed list (tactics, types, etc.)
   */
  private isAlwaysAllowed(label: string): boolean {
    // Direct match
    if (this.config.always_allowed.includes(label)) return true;

    // Also allow anything that looks like a local variable or keyword
    // (single lowercase word, starts with h for hypothesis, etc.)
    if (/^[a-z_][a-z0-9_]*$/.test(label) && label.length < 10) return true;

    return false;
  }

  /**
   * Annotate a known library item with extra information.
   */
  private annotateItem(item: CompletionItem): CompletionItem {
    const theorem = this.findTheoremForLabel(item.label);
    if (!theorem) return item;

    const annotation = this.buildAnnotation(theorem);

    return {
      ...item,
      detail: `✓ ${theorem.display_name}`,
      documentation: {
        kind: "markdown",
        value: [
          `**${theorem.display_name}**`,
          "",
          `*${theorem.statement_nl}*`,
          "",
          annotation.description,
          "",
          `📍 ${annotation.provenance}`,
          "",
          `🔗 ${annotation.connections}`,
        ].join("\n"),
      },
      // Sort known items higher
      sortText: `0_${item.sortText || item.label}`,
    };
  }

  /**
   * Mark an item as "not yet available" (for dimmed mode).
   */
  private dimItem(item: CompletionItem): CompletionItem {
    const theorem = this.db.getTheoremByName(item.label);

    return {
      ...item,
      detail: `🔒 Not yet in your library`,
      documentation: {
        kind: "markdown",
        value: theorem
          ? `This theorem exists but you haven't proved it yet.\n\nTo use **${theorem.display_name}**, you first need to prove its dependencies.`
          : `This result is available in mathlib but not in your current library.\n\nAsk your instructor about when this will be covered.`,
      },
      // Sort dimmed items lower
      sortText: `9_${item.sortText || item.label}`,
      // Visual indicator (deprecated/dimmed styling in VS Code)
      tags: [1], // CompletionItemTag.Deprecated — shows as strikethrough
    };
  }

  /**
   * Find the library theorem that matches a completion label.
   */
  private findTheoremForLabel(label: string): ReturnType<LibraryDB["getTheoremByName"]> {
    // Try direct match first
    let theorem = this.db.getTheoremByName(label);
    if (theorem) return theorem;

    // Try with common prefixes
    for (const name of this.knownNames) {
      if (name.endsWith(`.${label}`) || label.endsWith(`.${name}`)) {
        theorem = this.db.getTheoremByName(name);
        if (theorem) return theorem;
      }
    }

    return null;
  }

  /**
   * Build the annotation for a library theorem.
   */
  private buildAnnotation(theorem: NonNullable<ReturnType<LibraryDB["getTheoremByName"]>>): CompletionAnnotation {
    // Build provenance string
    let provenance: string;
    switch (theorem.source) {
      case "axiom":
        provenance = `Given as axiom (Week ${theorem.week})`;
        break;
      case "instructor":
        provenance = `Proved in lecture (Week ${theorem.week})`;
        break;
      case "homework":
        provenance = `Proved in homework (Week ${theorem.week})`;
        break;
      case "classwork":
        provenance = `Proved in class (Week ${theorem.week})`;
        break;
      case "mathlib_import":
        provenance = `Imported from mathlib (Week ${theorem.week})`;
        break;
    }

    // Build connections string
    const deps = theorem.dependencies
      .map((id) => this.db.getTheorem(id))
      .filter((t): t is NonNullable<typeof t> => t !== null)
      .map((t) => t.display_name);

    const connections =
      deps.length > 0
        ? `Depends on: ${deps.join(", ")}`
        : "No dependencies (foundational)";

    return {
      description: theorem.annotation,
      why_useful: null, // AI-powered in future
      provenance,
      connections,
    };
  }

  // ─── LSP Message Parsing ───────────────────────────────

  /**
   * Extract a single LSP message from a buffer.
   * LSP uses Content-Length headers like HTTP.
   */
  private extractMessage(
    buffer: Buffer
  ): { parsed: LSPMessage; remaining: Buffer } | null {
    const headerEnd = buffer.indexOf("\r\n\r\n");
    if (headerEnd === -1) return null;

    const header = buffer.slice(0, headerEnd).toString("ascii");
    const contentLengthMatch = header.match(/Content-Length: (\d+)/i);
    if (!contentLengthMatch) return null;

    const contentLength = parseInt(contentLengthMatch[1], 10);
    const bodyStart = headerEnd + 4;

    if (buffer.length < bodyStart + contentLength) return null;

    const body = buffer.slice(bodyStart, bodyStart + contentLength).toString("utf-8");
    const remaining = buffer.slice(bodyStart + contentLength);

    try {
      const parsed = JSON.parse(body) as LSPMessage;
      return { parsed, remaining };
    } catch (e) {
      console.error(`[proxy] Failed to parse LSP message: ${e}`);
      return null;
    }
  }

  /**
   * Encode and send an LSP message.
   */
  private encodeMessage(msg: LSPMessage): Buffer {
    const body = JSON.stringify(msg);
    const header = `Content-Length: ${Buffer.byteLength(body, "utf-8")}\r\n\r\n`;
    return Buffer.concat([Buffer.from(header, "ascii"), Buffer.from(body, "utf-8")]);
  }

  private sendToLean(msg: LSPMessage): void {
    this.leanProcess?.stdin?.write(this.encodeMessage(msg));
  }

  private sendToClient(msg: LSPMessage): void {
    process.stdout.write(this.encodeMessage(msg));
  }
}

// ─── Main ──────────────────────────────────────────────────

if (require.main === module) {
  const dbPath = process.env.LIBRARY_DB_PATH || "./library.db";
  const leanPath = process.env.LEAN_PATH || "lean";
  const filterMode = (process.env.FILTER_MODE || "hidden") as FilterMode;

  console.error(`[proxy] Database: ${dbPath}`);
  console.error(`[proxy] Filter mode: ${filterMode}`);

  const db = new LibraryDB(dbPath);
  const proxy = new LeanLSPProxy(db, { filter_mode: filterMode });
  proxy.start(leanPath);
}
