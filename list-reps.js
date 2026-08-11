// Usage: node list-reps.js
const store = require('./store');

const usernames = store.listUsernames();
if (usernames.length === 0) {
  console.log('No reps set up yet. Add one with: node add-rep.js <username> <password> "<Display Name>"');
} else {
  console.log('Reps currently set up:');
  usernames.forEach(u => {
    const user = store.getUser(u);
    console.log(`  - ${u}  (${user.displayName || u})`);
  });
}
