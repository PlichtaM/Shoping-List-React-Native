const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, 'database.db'));

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS items (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    amount TEXT DEFAULT '1',
    unit TEXT DEFAULT 'szt',
    isBought INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS archives (
    id TEXT PRIMARY KEY,
    date TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS archive_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    archive_id TEXT NOT NULL,
    name TEXT NOT NULL,
    amount TEXT,
    unit TEXT,
    FOREIGN KEY (archive_id) REFERENCES archives(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS templates (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS template_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    template_id TEXT NOT NULL,
    name TEXT NOT NULL,
    amount TEXT,
    unit TEXT,
    FOREIGN KEY (template_id) REFERENCES templates(id) ON DELETE CASCADE
  );
`);

// Seeding — tylko gdy bazy są puste
const itemCount = db.prepare('SELECT COUNT(*) as cnt FROM items').get().cnt;
if (itemCount === 0) {
  db.prepare("INSERT INTO items (id, name, amount, unit, isBought) VALUES (?, ?, ?, ?, ?)").run('1', 'Mleko', '2', 'l', 0);
  db.prepare("INSERT INTO items (id, name, amount, unit, isBought) VALUES (?, ?, ?, ?, ?)").run('2', 'Chleb', '1', 'szt', 1);
}

const archiveCount = db.prepare('SELECT COUNT(*) as cnt FROM archives').get().cnt;
if (archiveCount === 0) {
  db.prepare("INSERT INTO archives (id, date) VALUES (?, ?)").run('a1', '10.04.2026, 10:30:00');
  db.prepare("INSERT INTO archive_items (archive_id, name, amount, unit) VALUES (?, ?, ?, ?)").run('a1', 'Jajka', '12', 'szt');
  db.prepare("INSERT INTO archive_items (archive_id, name, amount, unit) VALUES (?, ?, ?, ?)").run('a1', 'Masło', '1', 'szt');
  db.prepare("INSERT INTO archive_items (archive_id, name, amount, unit) VALUES (?, ?, ?, ?)").run('a1', 'Pomidory', '1', 'kg');

  db.prepare("INSERT INTO archives (id, date) VALUES (?, ?)").run('a2', '05.04.2026, 15:00:00');
  db.prepare("INSERT INTO archive_items (archive_id, name, amount, unit) VALUES (?, ?, ?, ?)").run('a2', 'Kawa', '1', 'szt');
  db.prepare("INSERT INTO archive_items (archive_id, name, amount, unit) VALUES (?, ?, ?, ?)").run('a2', 'Cukier', '1', 'kg');
}

const templateCount = db.prepare('SELECT COUNT(*) as cnt FROM templates').get().cnt;
if (templateCount === 0) {
  db.prepare("INSERT INTO templates (id, name) VALUES (?, ?)").run('t1', 'Podstawowe');
  db.prepare("INSERT INTO template_items (template_id, name, amount, unit) VALUES (?, ?, ?, ?)").run('t1', 'Chleb', '1', 'szt');
  db.prepare("INSERT INTO template_items (template_id, name, amount, unit) VALUES (?, ?, ?, ?)").run('t1', 'Mleko', '2', 'l');

  db.prepare("INSERT INTO templates (id, name) VALUES (?, ?)").run('t2', 'Siłownia');
  db.prepare("INSERT INTO template_items (template_id, name, amount, unit) VALUES (?, ?, ?, ?)").run('t2', 'Woda', '2', 'l');
  db.prepare("INSERT INTO template_items (template_id, name, amount, unit) VALUES (?, ?, ?, ?)").run('t2', 'Banan', '3', 'szt');
}

module.exports = db;
