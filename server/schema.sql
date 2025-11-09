PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users (
  id INTEGER PRIMARY KEY,
  name TEXT,
  email TEXT UNIQUE,
  password TEXT,
  role TEXT
);

CREATE TABLE IF NOT EXISTS equipment (
  id INTEGER PRIMARY KEY,
  name TEXT,
  category TEXT,
  condition TEXT,
  quantity INTEGER DEFAULT 1,
  description TEXT
);

CREATE TABLE IF NOT EXISTS requests (
  id INTEGER PRIMARY KEY,
  borrower_id INTEGER,
  equipment_id INTEGER,
  quantity INTEGER,
  start_date TEXT,
  end_date TEXT,
  status TEXT,
  created_at TEXT,
  updated_at TEXT,
  issued_by INTEGER,
  issued_at TEXT,
  returned_at TEXT,
  due_date TEXT,
  notification_sent INTEGER DEFAULT 0,
  FOREIGN KEY(borrower_id) REFERENCES users(id),
  FOREIGN KEY(equipment_id) REFERENCES equipment(id)
);
