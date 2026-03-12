const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, 'medical.db'));

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    birth_date TEXT,
    blood_type TEXT,
    allergies TEXT,
    conditions TEXT,
    medications TEXT,
    notes TEXT,
    photo_url TEXT,
    audio_url TEXT,
    contact1_name TEXT,
    contact1_phone TEXT,
    contact2_name TEXT,
    contact2_phone TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS admins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL
  );
`);

// Seed default admin if not exists
const admin = db.prepare('SELECT * FROM admins WHERE username = ?').get('admin');
if (!admin) {
  const bcrypt = require('bcryptjs');
  const hash = bcrypt.hashSync('admin123', 10);
  db.prepare('INSERT INTO admins (username, password) VALUES (?, ?)').run('admin', hash);
}

module.exports = db;
