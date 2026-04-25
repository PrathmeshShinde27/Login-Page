import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import { DATABASE_PATH } from "./config.js";

const directory = path.dirname(DATABASE_PATH);
fs.mkdirSync(directory, { recursive: true });

export const db = new Database(DATABASE_PATH);

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    full_name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    phone TEXT NOT NULL,
    city TEXT NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
  )
`);

// Normalize older SQLite timestamps into ISO UTC strings once so they render
// consistently for users across sessions and future logins.
db.exec(`
  UPDATE users
  SET created_at = replace(created_at, ' ', 'T') || 'Z'
  WHERE created_at NOT LIKE '%T%Z'
`);
