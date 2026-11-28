import { GOAL_METERS, HAZARD_LABELS, LANES, VIEW } from "./config.js";
import { stageForDistance } from "./world.js";

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, value, x, y, size, color, align = "left", weight = 800) {
  ctx.font = `${weight} ${size}px system-ui, -apple-system, Segoe UI, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = "middle";
  ctx.fillStyle = color;
  ctx.fillText(value, x, y);
}

function drawSky(ctx, world) {
  const stage = stageForDistance(world.distance);
  const gradient = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  gradient.addColorStop(0, stage.sky[0]);
  gradient.addColorStop(0.58, stage.sky[1]);
  gradient.addColorStop(1, stage.ground);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = "rgba(255,244,190,0.9)";
  ctx.beginPath(); ctx.arc(820, 82, 42, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.55)";
  for (let i = 0; i < 5; i += 1) {
    const x = ((i * 230 - world.time * 12) % 1120 + 1120) % 1120 - 80;
    ctx.beginPath(); ctx.ellipse(x, 74 + (i % 3) * 28, 58, 18, 0, 0, Math.PI * 2); ctx.fill();
  }
}

function drawBackdrop(ctx, world) {
  const stage = stageForDistance(world.distance);
  const offset = (world.distance * 7) % 180;
  if (stage.at >= 800) {
    ctx.fillStyle = "#5b3547"; ctx.fillRect(0, 150, VIEW.width, 210);
    ctx.strokeStyle = "rgba(255,220,190,0.18)"; ctx.lineWidth = 2;
    for (let x = -offset; x < VIEW.width; x += 90) { ctx.beginPath(); ctx.moveTo(x, 150); ctx.lineTo(x, 360); ctx.stroke(); }
    for (let y = 190; y < 360; y += 42) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(VIEW.width, y); ctx.stroke(); }
    ctx.fillStyle = "#2e1b28"; ctx.fillRect(620, 228, 210, 48);
    ctx.fillStyle = "#ffb35c"; ctx.fillRect(644, 240, 162, 26);
    text(ctx, "OVEN HOT", 725, 253, 17, "#3a1608", "center", 900);
    ctx.fillStyle = "#e8d7bd"; ctx.fillRect(300, 232, 170, 20); ctx.fillRect(300, 258, 170, 12);
    text(ctx, "CARVING STATION", 385, 242, 12, "#5b2b18", "center", 900);
    return;
  }
  ctx.fillStyle = "#8a3b2e"; ctx.fillRect(650, 196, 190, 128);
  ctx.fillStyle = "#5d241d"; ctx.beginPath(); ctx.moveTo(630, 198); ctx.lineTo(745, 132); ctx.lineTo(860, 198); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#f4d7a1"; ctx.fillRect(718, 252, 54, 72);
  text(ctx, "BARN", 745, 232, 18, "#ffe9bd", "center", 900);
  for (let i = 0; i < 5; i += 1) {
    const x = ((i * 210 - offset * 0.5) % 1050 + 1050) % 1050 - 60;
    ctx.fillStyle = "#5a3420"; ctx.fillRect(x + 28, 250, 14, 92);
    ctx.fillStyle = i % 2 ? "#b85c2e" : "#c97932";
    ctx.beginPath(); ctx.arc(x + 35, 238, 48, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#e33f2f"; ctx.beginPath(); ctx.arc(x + 20, 230, 6, 0, Math.PI * 2); ctx.arc(x + 52, 248, 6, 0, Math.PI * 2); ctx.fill();
  }
}

function drawGround(ctx, world) {
  const stage = stageForDistance(world.distance);
  ctx.fillStyle = stage.ground; ctx.fillRect(0, 360, VIEW.width, 180);
  ctx.fillStyle = stage.at >= 800 ? "#6b4350" : "#9a642f"; ctx.fillRect(0, 360, VIEW.width, 18);
  const offset = (world.distance * 22) % 72;
  ctx.strokeStyle = "rgba(255,235,190,0.28)"; ctx.lineWidth = 3;
  for (const lane of LANES) {
    ctx.beginPath(); ctx.moveTo(0, lane.y + 18); ctx.lineTo(VIEW.width, lane.y + 18); ctx.stroke();
  }
  ctx.fillStyle = "rgba(255,214,140,0.5)";
  for (let x = -offset; x < VIEW.width; x += 72) ctx.fillRect(x, 500, 34, 5);
  for (let i = 0; i < 9; i += 1) {
    const x = ((i * 137 - world.distance * 15) % 1080 + 1080) % 1080 - 60;
    ctx.fillStyle = i % 2 ? "#d9772e" : "#b94f24";
    ctx.beginPath(); ctx.ellipse(x, 514, 22, 13, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#6e3a16"; ctx.stroke();
  }
}

function drawTurkey(ctx, world) {
  const turkey = world.turkey;
  const scale = LANES[turkey.lane].scale;
  const bob = turkey.grounded ? Math.sin(turkey.runPhase) * 3 : -2;
  const x = turkey.x;
  const y = turkey.y + bob;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  if (turkey.invulnerable > 0 && Math.floor(world.time * 14) % 2 === 0) ctx.globalAlpha = 0.55;
  ctx.fillStyle = "rgba(0,0,0,0.28)"; ctx.beginPath(); ctx.ellipse(0, 8, 44, 10, 0, 0, Math.PI * 2); ctx.fill();
  const tailColors = ["#7a3f1d", "#a85b24", "#d08a35", "#5d2d16", "#c46a28"];
  tailColors.forEach((color, i) => {
    ctx.save(); ctx.rotate(-0.75 + i * 0.32); ctx.fillStyle = color;
    ctx.beginPath(); ctx.ellipse(-38, -34, 15, 38, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  });
  ctx.fillStyle = "#8a4b22"; ctx.beginPath(); ctx.ellipse(0, -24, 38, 28, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#b96f2e"; ctx.beginPath(); ctx.ellipse(8, -28, 25, 18, -0.2, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#5d2d16"; ctx.lineWidth = 4;
  const legSwing = Math.sin(turkey.runPhase) * 12;
  ctx.beginPath(); ctx.moveTo(-8, 0); ctx.lineTo(-8 + legSwing, 16); ctx.moveTo(12, 0); ctx.lineTo(12 - legSwing, 16); ctx.stroke();
  ctx.fillStyle = "#d9d3c8"; ctx.beginPath(); ctx.arc(34, -52, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#e33f2f"; ctx.beginPath(); ctx.ellipse(42, -38, 7, 12, 0.2, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#f2b134"; ctx.beginPath(); ctx.moveTo(49, -54); ctx.lineTo(66, -48); ctx.lineTo(49, -42); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#1d120b"; ctx.beginPath(); ctx.arc(39, -56, 3.5, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#3b1d0d"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(35, -50, 8, 0.2, 2.6); ctx.stroke();
  ctx.restore();
  if (world.mode === "play") {
    ctx.fillStyle = "rgba(255,248,220,0.94)"; roundRect(ctx, x + 34, y - 104, 112, 30, 12); ctx.fill();
    text(ctx, "Not dinner!", x + 90, y - 89, 16, "#5b2410", "center", 900);
  }
}

function drawFarmer(ctx, world) {
  const farmer = world.farmer;
  const lane = Math.round(farmer.lane);
  const scale = LANES[lane].scale;
  const x = farmer.x;
  const y = farmer.y + Math.sin(farmer.runPhase) * 2;
  ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
  ctx.fillStyle = "rgba(0,0,0,0.3)"; ctx.beginPath(); ctx.ellipse(0, 8, 36, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#26324f"; ctx.lineWidth = 9;
  const swing = Math.sin(farmer.runPhase) * 12;
  ctx.beginPath(); ctx.moveTo(-6, -28); ctx.lineTo(-10 + swing, 8); ctx.moveTo(8, -28); ctx.lineTo(10 - swing, 8); ctx.stroke();
  ctx.fillStyle = "#315f9e"; ctx.fillRect(-20, -72, 42, 48);
  ctx.fillStyle = "#d94f35"; ctx.fillRect(-22, -88, 46, 20);
  ctx.fillStyle = "#f2c49b"; ctx.beginPath(); ctx.arc(2, -98, 17, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = "#6e3a16"; ctx.fillRect(-24, -116, 52, 9); ctx.fillRect(-12, -130, 28, 16);
  ctx.strokeStyle = "#f2c49b"; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.moveTo(18, -66); ctx.lineTo(48 + (farmer.lunge > 0 ? 18 : 0), -52); ctx.stroke();
  ctx.strokeStyle = "#d7dee8"; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(50, -52); ctx.lineTo(76, -62); ctx.stroke();
  ctx.fillStyle = "#1d120b"; ctx.beginPath(); ctx.arc(8, -100, 3, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  ctx.fillStyle = "rgba(255,248,220,0.94)"; roundRect(ctx, x + 22, y - 150, 104, 30, 12); ctx.fill();
  text(ctx, farmer.speech, x + 74, y - 135, 16, "#5b2410", "center", 900);
}

function drawHazard(ctx, hazard, world) {
  const lane = LANES[hazard.lane];
  const y = lane.y;
  const x = hazard.x;
  ctx.save(); ctx.translate(x, y); ctx.scale(lane.scale, lane.scale);
  ctx.fillStyle = "rgba(0,0,0,0.25)"; ctx.beginPath(); ctx.ellipse(hazard.w / 2, 6, hazard.w / 2, 8, 0, 0, Math.PI * 2); ctx.fill();
  if (hazard.kind === "fence") {
    ctx.fillStyle = "#7a4a24"; ctx.fillRect(4, -52, 10, 52); ctx.fillRect(44, -52, 10, 52); ctx.fillRect(0, -42, 58, 9); ctx.fillRect(0, -20, 58, 9);
  } else if (hazard.kind === "hay") {
    ctx.fillStyle = "#e5b84d"; ctx.beginPath(); ctx.ellipse(38, -24, 38, 25, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#9a6a1d"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(38, -24, 18, 0, Math.PI * 2); ctx.stroke();
  } else if (hazard.kind === "oven") {
    ctx.fillStyle = "#39424f"; roundRect(ctx, 0, -84, 78, 84, 8); ctx.fill();
    ctx.fillStyle = "#141a22"; roundRect(ctx, 12, -62, 54, 38, 5); ctx.fill();
    const flame = 8 + Math.sin(world.time * 12 + x) * 3;
    ctx.fillStyle = "#ff7b2f"; ctx.beginPath(); ctx.moveTo(24, -28); ctx.lineTo(39, -28 - flame); ctx.lineTo(54, -28); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#ffd34d"; ctx.beginPath(); ctx.arc(20, -72, 5, 0, Math.PI * 2); ctx.arc(39, -72, 5, 0, Math.PI * 2); ctx.arc(58, -72, 5, 0, Math.PI * 2); ctx.fill();
  } else if (hazard.kind === "knife") {
    ctx.save(); ctx.translate(33, -24); ctx.rotate(Math.sin(hazard.spin || 0) * 0.7);
    ctx.fillStyle = "#e8eef5"; ctx.beginPath(); ctx.moveTo(-30, 0); ctx.lineTo(22, -9); ctx.lineTo(34, 0); ctx.lineTo(22, 9); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#6e3a16"; ctx.fillRect(-48, -5, 20, 10); ctx.restore();
  } else if (hazard.kind === "pot") {
    ctx.fillStyle = "#2f3742"; ctx.beginPath(); ctx.ellipse(35, -22, 36, 24, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#c96a2e"; ctx.beginPath(); ctx.ellipse(35, -38, 30, 9, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.55)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(24, -48); ctx.quadraticCurveTo(18, -62, 26, -72); ctx.moveTo(44, -48); ctx.quadraticCurveTo(50, -62, 42, -72); ctx.stroke();
  }
  ctx.restore();
  ctx.fillStyle = "rgba(20,10,8,0.72)"; roundRect(ctx, x - 4, y - hazard.h * lane.scale - 28, Math.max(74, hazard.w * lane.scale + 8), 20, 8); ctx.fill();
  text(ctx, HAZARD_LABELS[hazard.kind], x + hazard.w * lane.scale / 2, y - hazard.h * lane.scale - 18, 11, "#ffe9bd", "center", 900);
}

function drawPickup(ctx, pickup) {
  const lane = LANES[pickup.lane];
  const x = pickup.x;
  const y = lane.y - 38;
  ctx.save(); ctx.translate(x, y); ctx.scale(lane.scale, lane.scale);
  ctx.fillStyle = "#ffd34d"; ctx.beginPath(); ctx.ellipse(0, 0, 12, 24, 0.35, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = "#b97d16"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(-6, -18); ctx.lineTo(2, 18); ctx.moveTo(3, -18); ctx.lineTo(10, 14); ctx.stroke();
  ctx.fillStyle = "#4d8f3a"; ctx.beginPath(); ctx.moveTo(-4, 18); ctx.lineTo(-18, 30); ctx.lineTo(2, 24); ctx.closePath(); ctx.fill();
  ctx.restore();
}

function drawHud(ctx, world) {
  const stage = stageForDistance(world.distance);
  ctx.fillStyle = "rgba(24,12,20,0.82)"; roundRect(ctx, 18, 16, 924, 82, 18); ctx.fill();
  ctx.strokeStyle = "rgba(255,217,138,0.45)"; ctx.lineWidth = 2; ctx.stroke();
  text(ctx, "GOBBLE DASH", 38, 38, 24, "#ffe9bd", "left", 950);
  text(ctx, stage.name, 38, 70, 16, "#ffd9a0", "left", 800);
  text(ctx, `Score ${world.score}`, 300, 38, 21, "#ffffff", "left", 900);
  text(ctx, `Distance ${Math.floor(world.distance)} / ${GOAL_METERS} m`, 300, 70, 16, "#ffe9bd", "left", 800);
  text(ctx, `Corn ${world.corn}`, 560, 38, 20, "#ffd34d", "left", 900);
  text(ctx, `Lives ${"♥".repeat(Math.max(0, world.lives))}${"♡".repeat(Math.max(0, 3 - world.lives))}`, 560, 70, 18, "#ff9d9d", "left", 900);
  text(ctx, "Farmer gap", 790, 34, 14, "#ffe9bd", "left", 800);
  ctx.fillStyle = "#3a2430"; roundRect(ctx, 790, 50, 132, 16, 8); ctx.fill();
  ctx.fillStyle = world.farmerGap < 28 ? "#e33f2f" : "#7bd88a"; roundRect(ctx, 790, 50, Math.max(0, Math.min(132, world.farmerGap * 1.32)), 16, 8); ctx.fill();
  ctx.fillStyle = "rgba(24,12,20,0.78)"; roundRect(ctx, 650, 112, 292, 104, 16); ctx.fill();
  text(ctx, "EVENT FEED", 668, 132, 14, "#ffd34d", "left", 950);
  world.feed.slice(0, 3).forEach((line, i) => text(ctx, line, 668, 158 + i * 24, 14, "#fff4d6", "left", 800));
  ctx.fillStyle = "rgba(24,12,20,0.72)"; roundRect(ctx, 18, 112, 300, 92, 16); ctx.fill();
  text(ctx, "Up/Down lanes · Space jump · Shift dash", 34, 132, 14, "#ffffff", "left", 800);
  text(ctx, "P pause/resume · M mute", 34, 156, 13, "#ffd34d", "left", 800);
  text(ctx, "Mouse: move lane · click jump · hold dash", 34, 180, 13, "#ffe9bd", "left", 700);
}

function drawTitle(ctx, world) {
  ctx.fillStyle = "rgba(24,12,20,0.82)"; roundRect(ctx, 18, 16, 924, 54, 18); ctx.fill();
  text(ctx, "GOBBLE DASH: NOT DINNER", 38, 43, 24, "#ffe9bd", "left", 950);
  text(ctx, "Farmyard → Orchard → Kitchen · Goal 1200 m", 922, 43, 16, "#ffd9a0", "right", 800);
  ctx.fillStyle = "rgba(20,8,18,0.58)"; ctx.fillRect(0, 86, VIEW.width, 454);
  text(ctx, "GOBBLE DASH", 480, 176, 64, "#ffe9bd", "center", 950);
  text(ctx, "NOT DINNER", 480, 238, 52, "#ffd34d", "center", 950);
  text(ctx, "Outrun the farmer. Dodge the oven and the carving knife.", 480, 292, 24, "#ffffff", "center", 850);
  text(ctx, "Reach the woods at 1200 m before Thanksgiving catches you.", 480, 326, 20, "#ffe9bd", "center", 750);
  ctx.fillStyle = "#e33f2f"; roundRect(ctx, 360, 368, 240, 54, 18); ctx.fill();
  text(ctx, "START RUN", 480, 396, 24, "#ffffff", "center", 950);
  text(ctx, "Enter / Click · Up/Down lanes · Space jump · Shift dash · P pause · M mute", 480, 456, 16, "#fff4d6", "center", 800);
}

function drawEnd(ctx, world) {
  ctx.fillStyle = "rgba(24,12,20,0.82)"; roundRect(ctx, 18, 16, 924, 54, 18); ctx.fill();
  text(ctx, "GOBBLE DASH: NOT DINNER", 38, 43, 24, "#ffe9bd", "left", 950);
  text(ctx, `Score ${world.score} · Corn ${world.corn} · Lives ${world.lives}`, 922, 43, 16, "#ffd9a0", "right", 800);
  const escaped = world.result === "escaped";
  ctx.fillStyle = escaped ? "rgba(18,54,32,0.62)" : "rgba(64,16,20,0.64)"; ctx.fillRect(0, 86, VIEW.width, 454);
  text(ctx, escaped ? "ESCAPED!" : "CAUGHT!", 480, 190, 66, escaped ? "#b8ffc9" : "#ffb0a6", "center", 950);
  text(ctx, escaped ? "The turkey reached the woods — not dinner." : "The farmer got too close. The oven wins this time.", 480, 252, 24, "#ffffff", "center", 850);
  text(ctx, `Final score ${world.score} · Distance ${Math.floor(world.distance)} m · Corn ${world.corn}`, 480, 302, 22, "#ffe9bd", "center", 900);
  ctx.fillStyle = "#e33f2f"; roundRect(ctx, 350, 356, 260, 56, 18); ctx.fill();
  text(ctx, "RUN AGAIN", 480, 385, 25, "#ffffff", "center", 950);
  text(ctx, "Press R, Enter, or click to restart", 480, 452, 18, "#fff4d6", "center", 800);
}

function drawPauseOverlay(ctx, world) {
  ctx.fillStyle = "rgba(20,8,18,0.68)";
  ctx.fillRect(0, 98, VIEW.width, 442);
  ctx.fillStyle = "rgba(24,12,20,0.94)";
  roundRect(ctx, 300, 205, 360, 150, 22);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,217,138,0.65)";
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, "Paused", 480, 248, 48, "#ffe9bd", "center", 950);
  text(ctx, world.pauseReason === "hidden" ? "Tab hidden — run held" : "Run held", 480, 292, 18, "#ffd9a0", "center", 800);
  text(ctx, "Press P to resume", 480, 324, 22, "#ffffff", "center", 850);
}

export function drawWorld(ctx, world) {
  drawSky(ctx, world);
  drawBackdrop(ctx, world);
  drawGround(ctx, world);
  const drawables = [
    ...world.pickups.map((p) => ({ lane: p.lane, draw: () => drawPickup(ctx, p) })),
    ...world.hazards.map((h) => ({ lane: h.lane, draw: () => drawHazard(ctx, h, world) })),
    { lane: Math.round(world.farmer.lane), draw: () => drawFarmer(ctx, world) },
    { lane: world.turkey.lane, draw: () => drawTurkey(ctx, world) },
  ].sort((a, b) => a.lane - b.lane);
  drawables.forEach((item) => item.draw());
  for (const particle of world.particles) {
    ctx.globalAlpha = Math.max(0, particle.life);
    ctx.fillStyle = particle.color;
    ctx.beginPath(); ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  if (world.mode === "title") drawTitle(ctx, world);
  else if (world.mode === "end") drawEnd(ctx, world);
  else drawHud(ctx, world);
  if (world.mode === "paused") drawPauseOverlay(ctx, world);
}
