// Minimal file-backed data store. No database engine required — this keeps
// deployment simple (works on any basic Node host with zero native
// dependencies). Fine for a small team; not built for high concurrency.

const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'data', 'db.json');

function ensureDb() {
  if (!fs.existsSync(DB_PATH)) {
    fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
    fs.writeFileSync(DB_PATH, JSON.stringify({ users: {} }, null, 2));
  }
}

function readDb() {
  ensureDb();
  const raw = fs.readFileSync(DB_PATH, 'utf8');
  try {
    return JSON.parse(raw);
  } catch (e) {
    throw new Error('Data file is corrupted: ' + e.message);
  }
}

function writeDb(db) {
  ensureDb();
  // write to a temp file then rename, to avoid corrupting the file if the
  // process is killed mid-write
  const tmpPath = DB_PATH + '.tmp';
  fs.writeFileSync(tmpPath, JSON.stringify(db, null, 2));
  fs.renameSync(tmpPath, DB_PATH);
}

function getUser(username) {
  const db = readDb();
  return db.users[username] || null;
}

function upsertUser(username, record) {
  const db = readDb();
  db.users[username] = { ...(db.users[username] || {}), ...record };
  writeDb(db);
}

function deleteUser(username) {
  const db = readDb();
  delete db.users[username];
  writeDb(db);
}

function listUsernames() {
  const db = readDb();
  return Object.keys(db.users);
}

function getConfig(username) {
  const user = getUser(username);
  return user && user.config ? user.config : null;
}

function setConfig(username, config) {
  const db = readDb();
  if (!db.users[username]) throw new Error('Unknown user: ' + username);
  db.users[username].config = config;
  writeDb(db);
}

function getMonths(username) {
  const user = getUser(username);
  return user && user.months ? user.months : {};
}

function setMonth(username, monthKey, monthData) {
  const db = readDb();
  if (!db.users[username]) throw new Error('Unknown user: ' + username);
  if (!db.users[username].months) db.users[username].months = {};
  db.users[username].months[monthKey] = monthData;
  writeDb(db);
}

module.exports = {
  getUser, upsertUser, deleteUser, listUsernames,
  getConfig, setConfig, getMonths, setMonth
};
