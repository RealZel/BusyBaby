import manifest from "./appmeta/manifest.json";
import { loadHistory, recordEvent, saveHistory } from "./history.js";
import { displays } from "./screen.js";

const API = "http://localhost/api/";
let history = [];
let saved = true;

try {
  history = loadHistory();
} catch (error) {
  saved = false;
  console.warn("Could not read the sleep history: " + error);
}

let cursor = null;
let stopped = false;
let drawing = false;
let displayKey = "";
let lastDisplayError = "";
let recording = Promise.resolve();

async function deviceOffset() {
  const previous = history[history.length - 1];
  try {
    const response = await fetch(API + "time");
    if (!response.ok) throw new Error("clock HTTP " + response.status);
    const { timestamp } = await response.json();
    if (typeof timestamp === "string" && timestamp.endsWith("Z")) return 0;
    const match = /([+-])(\d{2}):(\d{2})$/.exec(timestamp);
    if (!match) throw new Error("clock timestamp lacks an offset");
    const minutes = Number(match[2]) * 60 + Number(match[3]);
    return match[1] === "-" ? -minutes : minutes;
  } catch (error) {
    console.warn("Could not read the clock offset: " + error);
    return previous ? previous.offset : -new Date().getTimezoneOffset();
  }
}

async function draw() {
  if (stopped || drawing) return;
  const now = Math.floor(Date.now() / 1000);
  const current = history[history.length - 1];
  const key = current ? [now, current.at, current.sleeping, history.length, cursor, saved].join("|") : "ready|" + saved;
  if (key === displayKey) return;

  drawing = true;
  try {
    const response = await fetch(API + "display/draw", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ application_name: manifest.id, priority: 50, elements: displays(history, cursor, now, saved) }),
    });
    if (!response.ok) throw new Error("display HTTP " + response.status + " " + await response.text());
    displayKey = key;
    lastDisplayError = "";
  } catch (error) {
    if (String(error) !== lastDisplayError) console.error(error);
    lastDisplayError = String(error);
  } finally {
    drawing = false;
  }
}

function logStart() {
  const at = Math.floor(Date.now() / 1000);
  recording = recording.then(async () => {
    recordEvent(history, at, await deviceOffset());
    cursor = null;
    try {
      saveHistory(history);
      saved = true;
    } catch (error) {
      saved = false;
      console.warn("Could not save the sleep history: " + error);
    }
    void draw();
  });
}

const timer = setInterval(draw, 200);
const unbind = listen("input", (event) => {
  if (event.key === "start" && event.action === "press") {
    logStart();
  } else if (event.key === "encoder" && history.length) {
    cursor = cursor === null ? 0 : Math.max(0, Math.min(history.length - 1, cursor + event.delta));
  } else if (event.key === "ok" && event.action === "short") {
    cursor = null;
  } else if (event.key === "back" && event.action === "short") {
    if (cursor === null) {
      stopped = true;
      clearInterval(timer);
      setTimeout(unbind, 0);
    } else {
      cursor = null;
      displayKey = "";
    }
  }
  void draw();
});

void draw();
