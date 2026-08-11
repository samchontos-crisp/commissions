// Usage: node add-rep.js <username> <password> "<Display Name>"
// Run this on the server (or locally before deploying, then commit/upload
// data/db.json) to create or update a rep's login. Passwords are hashed —
// never stored in plaintext.

const bcrypt = require('bcryptjs');
const store = require('./store');

const [, , username, password, displayName] = process.argv;

if (!username || !password) {
  console.log('Usage: node add-rep.js <username> <password> "<Display Name>"');
  process.exit(1);
}

const passwordHash = bcrypt.hashSync(password, 10);
store.upsertUser(username, {
  passwordHash,
  displayName: displayName || username
});

console.log(`Rep "${username}" (${displayName || username}) saved. They can now log in with that username and password.`);
