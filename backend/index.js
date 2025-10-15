// ...existing code...
const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");
const { body, query, validationResult } = require("express-validator");
const path = require("path");
const fs = require("fs");
const { v4: uuidv4 } = require("uuid");
const sqlite3 = require("sqlite3").verbose();

let db;
if (process.env.NODE_ENV === "test") {
  db = new sqlite3.Database(":memory:");
  db.serialize(() => {
    db.run(
      `CREATE TABLE tasks (id TEXT PRIMARY KEY, title TEXT, description TEXT, status TEXT, priority TEXT, category TEXT, dueDate TEXT, position INTEGER, createdAt TEXT, updatedAt TEXT)`
    );
  });
} else {
  const DB_FILE = path.join(__dirname, "tasks.db");
  const exists = fs.existsSync(DB_FILE);
  db = new sqlite3.Database(DB_FILE);
  db.serialize(() => {
    if (!exists) {
      db.run(
        `CREATE TABLE tasks (id TEXT PRIMARY KEY, title TEXT, description TEXT, status TEXT, priority TEXT, category TEXT, dueDate TEXT, position INTEGER, createdAt TEXT, updatedAt TEXT)`
      );
    }
  });
}
const app = express();

// Security middleware
app.use(helmet());
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "*",
    credentials: true,
  })
);

// Logging middleware
app.use(morgan("combined"));

// Body parser
app.use(bodyParser.json({ limit: "10mb" }));
app.use(bodyParser.urlencoded({ extended: true, limit: "10mb" }));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: "Too many requests from this IP, please try again later.",
  standardHeaders: true,
  legacyHeaders: false,
});
app.use("/tasks", limiter);

// Request ID middleware
app.use((req, res, next) => {
  req.id = uuidv4();
  res.setHeader("X-Request-ID", req.id);
  next();
});

function runAsync(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) return reject(err instanceof Error ? err : new Error(err));
      resolve(this);
    });
  });
}
function allAsync(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) return reject(err instanceof Error ? err : new Error(err));
      resolve(rows);
    });
  });
}

// Validation middleware
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      error: "Validation failed",
      details: errors.array(),
    });
  }
  next();
};

// Health check endpoint
app.get("/health", (req, res) => {
  res.json({
    status: "healthy",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || "development",
  });
});

// Get tasks with filtering, searching, sorting
app.get("/tasks", async (req, res) => {
  try {
    const { priority, category, q, sort } = req.query;
    let sql = "SELECT * FROM tasks";
    const params = [];
    const conditions = [];

    if (priority) {
      conditions.push("priority = ?");
      params.push(priority);
    }
    if (category) {
      conditions.push("category = ?");
      params.push(category);
    }
    if (q) {
      conditions.push("(title LIKE ? OR description LIKE ?)");
      params.push(`%${q}%`, `%${q}%`);
    }

    if (conditions.length > 0) {
      sql += " WHERE " + conditions.join(" AND ");
    }

    if (sort) {
      if (sort === "title") {
        sql += " ORDER BY title ASC";
      } else if (sort === "priority") {
        // Assuming high > medium > low
        sql +=
          " ORDER BY CASE priority WHEN 'high' THEN 1 WHEN 'medium' THEN 2 WHEN 'low' THEN 3 END ASC";
      }
    } else {
      sql += " ORDER BY position ASC";
    }

    const tasks = await allAsync(sql, params);
    res.json(tasks);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.post(
  "/tasks",
  [
    body("title")
      .trim()
      .notEmpty()
      .withMessage("Title is required")
      .isLength({ max: 200 })
      .withMessage("Title must be less than 200 characters"),
    body("description")
      .optional()
      .trim()
      .isLength({ max: 1000 })
      .withMessage("Description must be less than 1000 characters"),
    body("priority").optional(),
    body("category")
      .optional()
      .trim()
      .isLength({ max: 50 })
      .withMessage("Category must be less than 50 characters"),
    body("dueDate")
      .optional()
      .isISO8601()
      .withMessage("Due date must be a valid ISO date"),
  ],
  handleValidationErrors,
  async (req, res) => {
    try {
      const { title, description, priority, category, dueDate } = req.body;
      if (!title) return res.status(400).json({ error: "title required" });
      const validPriorities = ["low", "medium", "high"];
      const taskPriority = validPriorities.includes(priority)
        ? priority
        : "medium";
      const maxPosRow = await allAsync("SELECT MAX(position) as m FROM tasks");
      const pos = maxPosRow[0]?.m != null ? maxPosRow[0].m + 1 : 0;
      const task = {
        id: uuidv4(),
        title,
        description: description || "",
        status: "todo",
        priority: taskPriority,
        category: category || "",
        dueDate: dueDate || null,
        position: pos,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      await runAsync(
        `INSERT INTO tasks (id,title,description,status,priority,category,dueDate,position,createdAt,updatedAt) VALUES (?,?,?,?,?,?,?,?,?,?)`,
        [
          task.id,
          task.title,
          task.description,
          task.status,
          task.priority,
          task.category,
          task.dueDate,
          task.position,
          task.createdAt,
          task.updatedAt,
        ]
      );
      res.status(201).json(task);
    } catch (e) {
      res.status(500).json({ error: e.message });
    }
  }
);

app.put(
  "/tasks/:id",
  [
    body("title")
      .optional()
      .trim()
      .notEmpty()
      .withMessage("Title cannot be empty")
      .isLength({ max: 200 })
      .withMessage("Title must be less than 200 characters"),
    body("description")
      .optional()
      .trim()
      .isLength({ max: 1000 })
      .withMessage("Description must be less than 1000 characters"),
    body("status")
      .optional()
      .isIn(["todo", "done"])
      .withMessage("Status must be todo or done"),
    body("priority")
      .optional()
      .isIn(["low", "medium", "high"])
      .withMessage("Priority must be low, medium, or high"),
    body("category")
      .optional()
      .trim()
      .isLength({ max: 50 })
      .withMessage("Category must be less than 50 characters"),
    body("dueDate")
      .optional()
      .custom((value) => {
        if (value === null) return true;
        if (!value) return true;
        return !isNaN(Date.parse(value));
      })
      .withMessage("Due date must be a valid ISO date"),
  ],
  handleValidationErrors,
  async (req, res) => {
    try {
      const { id } = req.params;
      const { title, description, status, priority, category, dueDate } =
        req.body;
      const now = new Date().toISOString();
      const existing = await allAsync("SELECT * FROM tasks WHERE id = ?", [id]);
      if (!existing || existing.length === 0)
        return res.status(404).json({ error: "not found" });
      const updated = {
        ...existing[0],
        title: title ?? existing[0].title,
        description: description ?? existing[0].description,
        status: status ?? existing[0].status,
        priority: priority ?? existing[0].priority,
        category: category ?? existing[0].category,
        dueDate: dueDate !== undefined ? dueDate : existing[0].dueDate,
        updatedAt: now,
      };
      await runAsync(
        `UPDATE tasks SET title = ?, description = ?, status = ?, priority = ?, category = ?, dueDate = ?, updatedAt = ? WHERE id = ?`,
        [
          updated.title,
          updated.description,
          updated.status,
          updated.priority,
          updated.category,
          updated.dueDate,
          updated.updatedAt,
          id,
        ]
      );
      res.json(updated);
    } catch (e) {
      res.status(500).json({ error: e.message });
    }
  }
);

app.delete("/tasks/:id", async (req, res) => {
  try {
    const { id } = req.params;
    const info = await runAsync(`DELETE FROM tasks WHERE id = ?`, [id]);
    if (info.changes === 0) return res.status(404).json({ error: "not found" });
    res.status(204).end();
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Get unique categories
app.get("/categories", async (req, res) => {
  try {
    const rows = await allAsync(
      "SELECT DISTINCT category FROM tasks WHERE category != '' ORDER BY category"
    );
    const categories = rows.map((r) => r.category);
    res.json(categories);
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Reorder: accept array of ids in new order and update positions
app.post("/tasks/reorder", async (req, res) => {
  try {
    const { ids } = req.body; // expect [id1,id2,...]
    if (!Array.isArray(ids) || ids.length === 0)
      return res.status(400).json({ error: "ids array required" });

    // Verify all IDs exist
    const placeholders = ids.map(() => "?").join(",");
    const existing = await allAsync(
      `SELECT id FROM tasks WHERE id IN (${placeholders})`,
      ids
    );

    if (existing.length !== ids.length) {
      return res.status(400).json({ error: "some task IDs not found" });
    }

    const updates = ids.map((id, idx) =>
      runAsync(`UPDATE tasks SET position = ?, updatedAt = ? WHERE id = ?`, [
        idx,
        new Date().toISOString(),
        id,
      ])
    );
    await Promise.all(updates);
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

// Global error handler
app.use((err, req, res, next) => {
  console.error(`[${req.id}] Error:`, err);
  res.status(err.status || 500).json({
    error: err.message || "Internal server error",
    requestId: req.id,
    ...(process.env.NODE_ENV === "development" && { stack: err.stack }),
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: "Endpoint not found" });
});

// Export app for testing
if (require.main === module) {
  const PORT = process.env.PORT || 4000;
  const server = app.listen(PORT, () =>
    console.log(`🚀 To-Do backend listening on http://localhost:${PORT}`)
  );

  // Graceful shutdown
  process.on("SIGTERM", () => {
    console.log("SIGTERM signal received: closing HTTP server");
    server.close(() => {
      console.log("HTTP server closed");
      db.close((err) => {
        if (err) console.error("Error closing database:", err);
        else console.log("Database connection closed");
        process.exit(0);
      });
    });
  });

  process.on("SIGINT", () => {
    console.log("SIGINT signal received: closing HTTP server");
    server.close(() => {
      console.log("HTTP server closed");
      db.close((err) => {
        if (err) console.error("Error closing database:", err);
        else console.log("Database connection closed");
        process.exit(0);
      });
    });
  });
} else {
  module.exports = { app, db };
}
