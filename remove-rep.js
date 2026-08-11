// Usage: node remove-rep.js <username>
// This deletes the login AND that rep's saved compensation data. There's no
// undo — consider exporting their data.json entry first if you need a record.

const store = require('./store');
const [, , username] = process.argv;

if (!username) {
  console.log('Usage: node remove-rep.js <username>');
  process.exit(1);
}

const user = store.getUser(username);
if (!user) {
  console.log(`No rep found with username "${username}".`);
  process.exit(1);
}

store.deleteUser(username);
console.log(`Removed rep "${username}" and their saved data.`);
