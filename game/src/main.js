import { createSoundBank } from "./audio.js";
import { createInput } from "./input.js";
import { drawWorld } from "./render.js";
import { createWorld, dash, jump, moveLane, seedShotState, setLane, startRun, updateWorld } from "./world.js";

const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");
const statusLine = document.getElementById("statusLine");
const params = new URLSearchParams(window.location.search);
const seed = Number(params.get("seed") || 7);
const world = createWorld(seed);
const sound = createSoundBank();
let lastTime = performance.now();
let input;

function announce(message) {
  statusLine.textContent = message;
}

function pauseRun(reason) {
  if (world.mode !== "play") return;
  world.mode = "paused";
  world.pauseReason = reason;
  if (input) input.clearTransientInput();
  lastTime = performance.now();
  announce(reason === "hidden"
    ? "Paused because the tab is hidden. Press P to resume."
    : "Paused. Press P to resume.");
}

function resumeRun() {
  if (world.mode !== "paused") return;
  world.mode = "play";
  world.pauseReason = null;
  if (input) input.clearTransientInput();
  lastTime = performance.now();
  announce("Resumed.");
}

function togglePause() {
  if (world.mode === "paused") resumeRun();
  else pauseRun("manual");
}

function confirmAction() {
  sound.unlock();
  if (world.mode === "title" || world.mode === "end") {
    startRun(world);
    lastTime = performance.now();
    announce("Run started. Outrun the farmer and reach the woods.");
    sound.gobble();
  }
}

input = createInput(canvas, {
  moveLane(delta) { moveLane(world, delta); },
  pointerLane(lane) { setLane(world, lane); },
  jump() { sound.unlock(); jump(world, sound); },
  dash() { sound.unlock(); dash(world, sound); },
  confirm: confirmAction,
  pause: togglePause,
  mute() { announce(sound.toggleMute() ? "Sound muted" : "Sound on"); },
});

document.addEventListener("visibilitychange", () => {
  if (document.hidden || document.visibilityState === "hidden") {
    pauseRun("hidden");
  } else if (world.mode === "paused") {
    lastTime = performance.now();
    announce("Paused. Press P to resume.");
  }
});

const shot = params.get("shot");
if (shot) seedShotState(world, shot);
else seedShotState(world, "title");

function frame(now) {
  const dt = Math.min(0.033, Math.max(0, now - lastTime) / 1000);
  lastTime = now;
  if (world.mode !== "paused") updateWorld(world, dt, input, sound);
  drawWorld(ctx, world);
  if (world.mode === "play") announce(`Distance ${Math.floor(world.distance)} meters. Score ${world.score}. Lives ${world.lives}.`);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
