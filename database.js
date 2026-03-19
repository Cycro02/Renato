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
    status TEXT DEFAULT 'active',
    scan_count INTEGER DEFAULT 0,
    last_scanned_at DATETIME,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS admins (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS groups (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    color TEXT DEFAULT '#00897B',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

// Migrate: add new columns for existing installs
const cols = db.pragma('table_info(users)').map(c => c.name);
if (!cols.includes('status'))           db.exec("ALTER TABLE users ADD COLUMN status TEXT DEFAULT 'active'");
if (!cols.includes('scan_count'))       db.exec("ALTER TABLE users ADD COLUMN scan_count INTEGER DEFAULT 0");
if (!cols.includes('last_scanned_at'))  db.exec("ALTER TABLE users ADD COLUMN last_scanned_at DATETIME");
if (!cols.includes('organ_donor'))      db.exec("ALTER TABLE users ADD COLUMN organ_donor INTEGER DEFAULT 0");
if (!cols.includes('emergency_action')) db.exec("ALTER TABLE users ADD COLUMN emergency_action TEXT");
if (!cols.includes('doctor_name'))      db.exec("ALTER TABLE users ADD COLUMN doctor_name TEXT");
if (!cols.includes('doctor_phone'))     db.exec("ALTER TABLE users ADD COLUMN doctor_phone TEXT");
if (!cols.includes('insurance_name'))   db.exec("ALTER TABLE users ADD COLUMN insurance_name TEXT");
if (!cols.includes('insurance_number')) db.exec("ALTER TABLE users ADD COLUMN insurance_number TEXT");
if (!cols.includes('group_id'))         db.exec("ALTER TABLE users ADD COLUMN group_id TEXT REFERENCES groups(id)");

// Seed default admin if not exists
const admin = db.prepare('SELECT * FROM admins WHERE username = ?').get('admin');
if (!admin) {
  const bcrypt = require('bcryptjs');
  const hash = bcrypt.hashSync('admin123', 10);
  db.prepare('INSERT INTO admins (username, password) VALUES (?, ?)').run('admin', hash);
}

module.exports = db;
