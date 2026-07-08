const db = require('./db/database');

db.exec(`DELETE FROM episodes`);
db.exec(`DELETE FROM shows`);

// Reset the auto-increment counters so IDs start clean again
db.exec(`DELETE FROM sqlite_sequence WHERE name = 'episodes'`);
db.exec(`DELETE FROM sqlite_sequence WHERE name = 'shows'`);

console.log('TV shows and episodes tables cleared.');