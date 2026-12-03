"use strict";

const presets = {
  short: { minutes: 10, title: "Short break", completion: "Welcome back!" },
  coffee: { minutes: 20, title: "Coffee break", completion: "Welcome back!" },
  lunch: { minutes: 60, title: "Lunch break", completion: "Welcome back!" },
  course: { title: "Course start", completion: "Welcome to the course!" },
};

const setup = document.querySelector("#setup");
const settings = document.querySelector("#settings");
const mode = setup.elements.namedItem("timer-mode");
const duration = document.querySelector("#duration");
const targetTime = document.querySelector("#target-time");
const durationField = document.querySelector("#duration-field");
const timeField = document.querySelector("#time-field");
const message = document.querySelector("#message");
const completion = document.querySelector("#completion");
const title = document.querySelector("#timer-title");
const countdown = document.querySelector("#timer");
const status = document.querySelector("#timer-status");
const progress = document.querySelector("#progress");
const clock = document.querySelector("#local-time");
const start = document.querySelector("#start");
const reset = document.querySelector("#reset");
const presetButtons = document.querySelectorAll("[data-preset]");
const timeFormat = new Intl.DateTimeFormat(undefined, {
  hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23",
});
const endFormat = new Intl.DateTimeFormat(undefined, {
  hour: "2-digit", minute: "2-digit", hourCycle: "h23",
});

let activeTimer = null;

function formatCountdown(milliseconds) {
  const seconds = Math.max(0, Math.ceil(milliseconds / 1000));
  return [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60]
    .map(part => String(part).padStart(2, "0"))
    .join(":");
}

function targetDate(now, nextOccurrence = true) {
  const [hour, minute] = targetTime.value.split(":").map(Number);
  const target = new Date(now);
  target.setHours(hour, minute, 0, 0);
  if (nextOccurrence && target <= now) {
    target.setDate(target.getDate() + 1);
    target.setHours(hour, minute, 0, 0);
  }
  return target;
}

function endLabel(target, now) {
  const time = endFormat.format(target);
  if (target.toDateString() === now.toDateString()) return time;
  const tomorrow = new Date(now);
  tomorrow.setDate(now.getDate() + 1);
  if (target.toDateString() === tomorrow.toDateString()) return `${time} tomorrow`;
  return `${time} on ${target.toLocaleDateString(undefined, { month: "short", day: "numeric" })}`;
}

function setText(element, value) {
  if (element.textContent !== value) element.textContent = value;
}

function showControls() {
  const running = activeTimer && !activeTimer.finished;
  const paused = running && activeTimer.pausedRemaining !== null;
  settings.disabled = Boolean(running);
  reset.hidden = !activeTimer;
  start.hidden = Boolean(running && activeTimer.fixedTime);
  start.textContent = paused ? "Resume" : running ? "Pause" : "Start countdown";
  countdown.classList.toggle("finished", Boolean(activeTimer?.finished));
}

function render(now = new Date()) {
  setText(clock, timeFormat.format(now));

  if (!activeTimer) {
    const fixedTime = mode.value === "time";
    const validDuration = !fixedTime && duration.validity.valid;
    const target = fixedTime && targetTime.value ? targetDate(now) : null;
    setText(title, message.value.trim() || "Countdown");
    setText(countdown, formatCountdown(target ? target - now : validDuration ? duration.valueAsNumber * 60_000 : 0));
    setText(status, target ? `Ready to start · Ends at ${endLabel(target, now)}` : "Ready to start");
    progress.value = 0;
    return;
  }

  const remaining = activeTimer.finished ? 0 : Math.max(0, activeTimer.pausedRemaining ?? (activeTimer.target - now));
  setText(countdown, formatCountdown(remaining));
  progress.value = 1 - remaining / activeTimer.total;

  if (remaining === 0 && !activeTimer.finished) {
    activeTimer.finished = true;
    showControls();
  }
  if (activeTimer.finished) {
    setText(status, activeTimer.completion);
  } else if (activeTimer.pausedRemaining !== null) {
    setText(status, "Paused");
  } else {
    setText(status, `Ends at ${endLabel(activeTimer.target, now)}`);
  }
}

function updateMode() {
  const fixedTime = mode.value === "time";
  durationField.hidden = duration.disabled = fixedTime;
  timeField.hidden = targetTime.disabled = !fixedTime;
  if (fixedTime && !targetTime.value) {
    const suggested = new Date(Date.now() + 5 * 60_000);
    targetTime.value = `${String(suggested.getHours()).padStart(2, "0")}:${String(suggested.getMinutes()).padStart(2, "0")}`;
  }
}

function selectPreset(key) {
  for (const button of presetButtons) {
    button.setAttribute("aria-pressed", String(button.dataset.preset === key));
  }
}

function clearTimer() {
  activeTimer = null;
  showControls();
  render();
}

function beginTimer(now, useNextOccurrence = true) {
  const fixedTime = mode.value === "time";
  const target = fixedTime ? targetDate(now, useNextOccurrence) : new Date(+now + duration.valueAsNumber * 60_000);
  activeTimer = {
    target,
    fixedTime,
    total: Math.max(1, target - now),
    pausedRemaining: null,
    completion: completion.value.trim() || "Time’s up!",
    finished: false,
  };
  setText(title, message.value.trim() || "Countdown");
  showControls();
  render(now);
  if (fixedTime && !activeTimer.finished && document.activeElement === start) reset.focus();
}

for (const button of presetButtons) {
  button.addEventListener("click", () => {
    const key = button.dataset.preset;
    const preset = presets[key];
    selectPreset(key);
    mode.value = preset.minutes ? "duration" : "time";
    if (preset.minutes) duration.value = preset.minutes;
    message.value = preset.title;
    completion.value = preset.completion;
    updateMode();
    clearTimer();
  });
}

setup.addEventListener("input", event => {
  const changedMode = event.target.name === "timer-mode";
  if (changedMode) updateMode();
  if (changedMode || event.target === duration) selectPreset(null);
  if (event.target.matches("input")) clearTimer();
});

setup.addEventListener("submit", event => {
  event.preventDefault();
  const now = new Date();
  render(now);
  if (!activeTimer || activeTimer.finished) {
    beginTimer(now);
  } else if (!activeTimer.fixedTime) {
    if (activeTimer.pausedRemaining === null) {
      activeTimer.pausedRemaining = activeTimer.target - now;
    } else {
      activeTimer.target = new Date(+now + activeTimer.pausedRemaining);
      activeTimer.pausedRemaining = null;
    }
    showControls();
    render(now);
  }
});

reset.addEventListener("click", () => {
  clearTimer();
  start.focus();
});

const fullscreen = document.querySelector("#fullscreen");
if (document.fullscreenEnabled) {
  fullscreen.hidden = false;
  fullscreen.addEventListener("click", async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else {
        await document.documentElement.requestFullscreen();
      }
    } catch {
      setText(fullscreen, "Retry fullscreen");
    }
  });
  document.addEventListener("fullscreenchange", () => {
    setText(fullscreen, document.fullscreenElement ? "Exit fullscreen" : "Fullscreen");
  });
}

const backdrops = [...document.querySelectorAll(".scenery img")];
const rotation = document.querySelector("#rotation");
const motionPreference = window.matchMedia("(prefers-reduced-motion: reduce)");
let backgroundIndex = 0;
let rotationInterval = null;

function nextBackground() {
  backgroundIndex = (backgroundIndex + 1) % backdrops.length;
  backdrops.forEach((image, index) => image.classList.toggle("visible", index === backgroundIndex));
}

function setRotation(enabled) {
  window.clearInterval(rotationInterval);
  rotationInterval = enabled ? window.setInterval(nextBackground, 45_000) : null;
  setText(rotation, enabled ? "Pause rotation" : "Resume rotation");
}

rotation.addEventListener("click", () => setRotation(rotationInterval === null));
document.querySelector("#next-background").addEventListener("click", () => {
  nextBackground();
  setRotation(rotationInterval !== null);
});
motionPreference.addEventListener("change", event => setRotation(!event.matches));
setRotation(!motionPreference.matches);

const params = new URLSearchParams(window.location.search);
const linkedTime = params.get("time") ?? "";
if (/^(?:[01][0-9]|2[0-3]):[0-5][0-9]$/.test(linkedTime)) {
  selectPreset(null);
  mode.value = "time";
  targetTime.value = linkedTime;
  message.value = (params.get("message") || "Break time").slice(0, 64);
  completion.value = (params.get("finished") || "Welcome back!").slice(0, 80);
  updateMode();
  beginTimer(new Date(), false);
} else {
  updateMode();
  render();
}

window.setInterval(render, 250);
document.addEventListener("visibilitychange", () => render());
