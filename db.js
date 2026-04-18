const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const bcrypt = require('bcrypt');

const dbFile = path.join(__dirname, 'data.sqlite');
const db = new sqlite3.Database(dbFile);

function initDb() {

  // USERS
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    email TEXT UNIQUE,
    password_hash TEXT,
    balance REAL DEFAULT 0,
    is_admin INTEGER DEFAULT 0,
    is_controller INTEGER DEFAULT 0,
    created_at TEXT DEFAULT CURRENT_TIMESTAMP
  )`);

  // BETS
  db.run(`CREATE TABLE IF NOT EXISTS bets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER,
    numbers TEXT,
    amount REAL,
    choice TEXT,
    game TEXT DEFAULT 'sabong',
    status TEXT DEFAULT 'pending',
    created_at TEXT
  )`);

  // TRANSACTIONS
  db.run(`CREATE TABLE IF NOT EXISTS transactions (
    id TEXT PRIMARY KEY,
    user_id INTEGER,
    type TEXT,
    amount REAL,
    status TEXT,
    reference TEXT,
    created_at TEXT
  )`);

  // RESULTS
  db.run(`CREATE TABLE IF NOT EXISTS results (
    id TEXT PRIMARY KEY,
    numbers TEXT,
    created_at TEXT
  )`);

  // AUTO CREATE ADMIN
  db.get('SELECT id FROM users WHERE email=?', ['admin@lotto.com'], async (err, row) => {
    if (!row) {
      const hash = await bcrypt.hash('admin123', 10);
      db.run(
        'INSERT INTO users (name,email,password_hash,is_admin) VALUES (?,?,?,1)',
        ['Super Admin', 'admin@lotto.com', hash]
      );
      console.log('✅ Admin created');
    }
  });

  // AUTO CREATE CONTROLLER
  db.get('SELECT id FROM users WHERE email=?', ['controller@lotto.com'], async (err, row) => {
    if (!row) {
      const hash = await bcrypt.hash('123456', 10);
      db.run(
        'INSERT INTO users (name,email,password_hash,is_controller) VALUES (?,?,?,1)',
        ['Controller', 'controller@lotto.com', hash]
      );
      console.log('✅ Controller created');
    }
  });

}

module.exports = { initDb, db };