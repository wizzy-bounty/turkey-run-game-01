export function createInput(canvas, handlers) {
  const keys = new Set();
  let pointerY = null;
  let pointerDownAt = null;
  function laneFromPointer(clientY) {
    const rect = canvas.getBoundingClientRect();
    const ratio = (clientY - rect.top) / rect.height;
    if (ratio < 0.62) return 0;
    if (ratio < 0.8) return 1;
    return 2;
  }
  window.addEventListener("keydown", (event) => {
    const key = event.key.toLowerCase();
    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) event.preventDefault();
    if (event.repeat || keys.has(key)) return;
    keys.add(key);
    if (key === "arrowup" || key === "w") handlers.moveLane(-1);
    if (key === "arrowdown" || key === "s") handlers.moveLane(1);
    if (key === " " || key === "arrowright" || key === "d") handlers.jump();
    if (key === "arrowleft" || key === "a" || key === "shift") handlers.dash();
    if (key === "enter" || key === "r") handlers.confirm();
    if (key === "p") handlers.pause();
    if (key === "m") handlers.mute();
  });
  window.addEventListener("keyup", (event) => keys.delete(event.key.toLowerCase()));
  window.addEventListener("blur", () => {
    keys.clear();
    pointerDownAt = null;
  });
  canvas.addEventListener("pointermove", (event) => {
    pointerY = event.clientY;
    handlers.pointerLane(laneFromPointer(event.clientY));
  });
  canvas.addEventListener("pointerdown", (event) => {
    pointerDownAt = performance.now();
    handlers.pointerLane(laneFromPointer(event.clientY));
    handlers.confirm();
  });
  canvas.addEventListener("pointerup", (event) => {
    pointerY = event.clientY;
    if (pointerDownAt === null) return;
    const held = performance.now() - pointerDownAt;
    pointerDownAt = null;
    if (held > 220) handlers.dash();
    else handlers.jump();
  });
  return {
    isDucking() { return keys.has("arrowdown") || keys.has("s"); },
    pointerLane() { return pointerY === null ? null : laneFromPointer(pointerY); },
    clearTransientInput() {
      keys.clear();
      pointerDownAt = null;
    },
  };
}
