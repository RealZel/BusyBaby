const KEY = "busybaby.history.v1";
const LIMIT = 100;

export function loadHistory() {
  const values = JSON.parse(localStorage.getItem(KEY) || "[]");
  if (!Array.isArray(values)) return [];
  return values.slice(-LIMIT).filter((entry) =>
    Array.isArray(entry) && Number.isInteger(entry[0]) && entry[0] >= 0 &&
    Number.isInteger(entry[1]) && Math.abs(entry[1]) <= 14 * 60 &&
    (entry[2] === 0 || entry[2] === 1)
  ).map(([at, offset, sleeping]) => ({ at, offset, sleeping: sleeping === 1 }));
}

export function recordEvent(history, at, offset) {
  const current = history[history.length - 1];
  history.push({ at, offset, sleeping: current ? !current.sleeping : false });
  if (history.length > LIMIT) history.shift();
}

export function saveHistory(history) {
  localStorage.setItem(KEY, JSON.stringify(
    history.map(({ at, offset, sleeping }) => [at, offset, sleeping ? 1 : 0])
  ));
}

function two(value) {
  return String(value).padStart(2, "0");
}

export function duration(seconds) {
  const elapsed = Math.max(0, seconds);
  const hours = Math.floor(elapsed / 3600);
  const minutes = two(Math.floor(elapsed / 60) % 60);
  if (hours >= 100) return Math.floor(hours / 24) + "D " + two(hours % 24) + ":" + minutes;
  return two(hours) + ":" + minutes + ":" + two(elapsed % 60);
}

export function eventTime(event) {
  const iso = new Date((event.at + event.offset * 60) * 1000).toISOString();
  return { date: iso.slice(0, 10), time: iso.slice(11, 19) };
}
