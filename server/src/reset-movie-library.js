const db = require('./db/database');

db.exec(`DELETE FROM movies`);
db.exec(`DELETE FROM sqlite_sequence WHERE name = 'movies'`);

console.log('Movies table cleared.');