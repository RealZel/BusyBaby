import { duration, eventTime } from "./history.js";

const WHITE = "#FFFFFFFF";
const GRAY = "#AAAAAAFF";
const PANEL = "#252525FF";
const DARK = "#000000FF";
const MODES = {
  idle: {
    label: "READY",
    ink: "#CDDDEAFF",
    icon: [
      "...........", "...+++++...", "..+.....+..", ".+...#...+.", ".+...#...+.",
      ".+...###.+.", ".+.......+.", "..+.....+..", "...+++++...", "...........", "...........",
    ],
    colors: ["#455570", "#d1e4ff"],
  },
  awake: {
    label: "AWAKE",
    ink: "#FFE39DFF",
    icon: [
      ".....+.....", ".+...+...+.", "..+.....+..", "...#####...", "...#####...",
      "++#######++", "...#####...", "...#####...", "..+.....+..", ".+...+...+.", ".....+.....",
    ],
    colors: ["#ef9b57", "#ffe4a3"],
  },
  asleep: {
    label: "ASLEEP",
    ink: "#AFE4F6FF",
    icon: [
      "....##..+..", "...##......", "..##.....+.", ".###.......", ".###...+...",
      ".####......", ".#####...#.", "..########.", "...######..", "....####...", "...........",
    ],
    colors: ["#6eabe4", "#c3efff"],
  },
};

function text(id, display, value, x, y, font, ink = WHITE, align = "top_left") {
  return { id, display, type: "text", text: value, x, y, font, color: ink, align, z_index: 2 };
}

function rect(id, display, x, y, width, height, ink) {
  return { id, display, type: "rectangle", x, y, width, height, align: "top_left",
    fill: "solid", fill_colors: [ink], border_width: 0, z_index: 1 };
}

function modeIcon(mode) {
  return {
    id: "mode-icon", display: "front", type: "xpmbitmap", x: 4, y: 2, align: "top_left",
    z_index: 1,
    data: "! XPM2\n11 11 3 1\n. c none\n+ c " + mode.colors[0] + "\n# c " + mode.colors[1] + "\n" +
      mode.icon.join("\n"),
  };
}

function front(current, now) {
  const mode = current ? MODES[current.sleeping ? "asleep" : "awake"] : MODES.idle;
  const reading = current ? duration(now - current.at) : "PRESS START";
  return [
    rect("front-bg", "front", 0, 0, 72, 16, DARK),
    rect("front-rule", "front", 19, 2, 1, 12, mode.ink),
    modeIcon(mode),
    text("front-state", "front", mode.label, 23, 0, "tiny", mode.ink),
    text("front-time", "front", reading, 23, current ? 6 : 8, current ? "normal" : "tiny"),
  ];
}

function timerView(current, now) {
  if (!current) {
    return { badge: "READY", label: "SLEEP & AWAKE", reading: "PRESS START",
      detail: "FIRST EVENT IS AWAKE", help: "START  BEGIN" };
  }
  const time = eventTime(current);
  return {
    badge: "LIVE",
    label: current.sleeping ? "ASLEEP" : "AWAKE",
    reading: duration(now - current.at),
    detail: "SINCE " + time.date + " " + time.time.slice(0, 5),
    help: "START  SWITCH    WHEEL  HISTORY",
  };
}

function historyView(history, cursor) {
  const index = history.length - 1 - cursor;
  const entry = history[index];
  const previous = history[index - 1];
  const time = eventTime(entry);
  return {
    badge: "LOG " + (cursor + 1) + "/" + history.length,
    label: entry.sleeping ? "FELL ASLEEP" : previous ? "WOKE UP" : "AWAKE",
    reading: time.time,
    detail: time.date,
    previous: previous ? duration(entry.at - previous.at) + (previous.sleeping ? " ASLEEP" : " AWAKE") : " ",
    help: "WHEEL  BROWSE    OK  TIMER",
  };
}

function back(view, saved) {
  return [
    rect("back-top", "back", 0, 0, 148, 14, PANEL),
    rect("back-footer", "back", 0, 64, 148, 16, PANEL),
    text("back-title", "back", "BUSYBABY", 5, 3, "small"),
    text("back-badge", "back", view.badge, 142, 4, "tiny", WHITE, "top_right"),
    text("back-label", "back", view.label, 5, 18, "small", GRAY),
    text("back-previous", "back", view.previous || " ", 142, 19, "tiny", GRAY, "top_right"),
    text("back-time", "back", view.reading, 5, 30, view.badge === "READY" ? "bold" : "large"),
    text("back-date", "back", saved ? view.detail : "HISTORY NOT SAVED", 5, 53, "tiny", GRAY),
    text("back-help", "back", view.help, 5, 69, "tiny"),
  ];
}

export function displays(history, cursor, now, saved) {
  const current = history[history.length - 1];
  const view = cursor === null ? timerView(current, now) : historyView(history, cursor);
  return [...front(current, now), ...back(view, saved)];
}
