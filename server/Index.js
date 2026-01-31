// const express = require("express");
// const sqlite3 = require("sqlite3").verbose();
// const cors = require("cors");

// const app = express();
// app.use(cors());
// app.use(express.json());

// const db = new sqlite3.Database("./database.db");

// db.run(`
//   CREATE TABLE IF NOT EXISTS expenses (
//     id INTEGER PRIMARY KEY AUTOINCREMENT,
//     title TEXT,
//     amount REAL
//   )
// `);

// app.get("/expenses", (req, res) => {
//   db.all("SELECT * FROM expenses", [], (err, rows) => {
//     res.json(rows);
//   });
// });

// app.post("/expenses", (req, res) => {
//   const { title, amount } = req.body;
//   db.run(
//     "INSERT INTO expenses (title, amount) VALUES (?, ?)",
//     [title, amount],
//     () => res.sendStatus(201)
//   );
// });

// app.listen(5000, () => {
//   console.log("Server running on http://localhost:5000");
// });
const express = require("express");
const sqlite3 = require("sqlite3").verbose();
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// path is relative to where you run `node index.js`
const db = new sqlite3.Database("./database.db", (err) => {
  if (err) console.error("DB open error:", err.message);
  else console.log("Connected to SQLite database");
});

//  create table
db.run(
  `
  CREATE TABLE IF NOT EXISTS expenses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    amount REAL NOT NULL,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  )
`,
  (err) => {
    if (err) console.error("Table create error:", err.message);
  }
);

// GET all
app.get("/expenses", (req, res) => {
  db.all("SELECT * FROM expenses ORDER BY id DESC", [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows);
  });
});

// POST new (returns inserted row id)
app.post("/expenses", (req, res) => {
  const { title, amount } = req.body;

  if (!title || amount === undefined) {
    return res.status(400).json({ error: "title and amount are required" });
  }

  db.run(
    "INSERT INTO expenses (title, amount) VALUES (?, ?)",
    [title, Number(amount)],
    function (err) {
      if (err) return res.status(500).json({ error: err.message });

      // Return the new row details
      res.status(201).json({
        id: this.lastID,
        title,
        amount: Number(amount),
      });
    }
  );
});

app.listen(5001, () => {
  console.log(" Server running on http://localhost:5001");
});
