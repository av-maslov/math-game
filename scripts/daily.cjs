// Generate today and tomorrow in UTC so the next round is ready at midnight.
const fs = require('node:fs');
const { generateRound, makeQuestion } = require('../practice.js');

function randomForDate(date) {
  let state = Number(date.replaceAll('-', ''));
  return () => {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
    return state / 2 ** 32;
  };
}

const path = process.argv[2];
const start = new Date(process.argv[3] ?? new Date().toISOString().slice(0, 10));
const published = fs.existsSync(path) ? JSON.parse(fs.readFileSync(path, 'utf8')) : {};
const editions = {};
const yesterday = new Date(start);
yesterday.setUTCDate(yesterday.getUTCDate() - 1);
let previous = published[yesterday.toISOString().slice(0, 10)] ?? [];

for (let offset = 0; offset <= 1; offset++) {
  const day = new Date(start);
  day.setUTCDate(day.getUTCDate() + offset);
  const date = day.toISOString().slice(0, 10);
  const occupied = previous.map(parameters => makeQuestion(...parameters).task);
  const generated = generateRound(occupied, randomForDate(date));
  editions[date] = published[date]?.length === generated.length ? published[date] : generated;
  previous = editions[date];
}
fs.writeFileSync(path, JSON.stringify(editions) + '\n');
