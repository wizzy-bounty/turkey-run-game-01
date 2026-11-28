import { FEED_LINES, GOAL_METERS, LANES, STAGES, VIEW } from "./config.js";

export function seededRandom(seed) {
  let value = seed >>> 0 || 1;
  return function nextRandom() {
    value = (value * 1664525 + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

export function stageForDistance(distance) {
  let stage = STAGES[0];
  for (const candidate of STAGES) if (distance >= candidate.at) stage = candidate;
  return stage;
}

export function createWorld(seed = 7) {
  const random = seededRandom(seed);
  return {
    mode: "title",
    pauseReason: null,
    time: 0,
    distance: 0,
    score: 0,
    corn: 0,
    lives: 3,
    farmerGap: 72,
    speed: 250,
    spawnTimer: 0.4,
    lungeTimer: 5,
    message: "Press Enter or click to run",
    feed: ["THANKSGIVING MORNING — THE OVEN IS WARMING UP"],
    particles: [],
    hazards: [],
    pickups: [],
    turkey: { x: 238, lane: 1, y: LANES[1].y, vy: 0, grounded: true, duck: 0, dash: 0, invulnerable: 0, runPhase: 0 },
    farmer: { x: 86, lane: 1, y: LANES[1].y, lunge: 0, runPhase: 0, speech: "Dinner!" },
    random,
    kitchenAnnounced: false,
    result: null,
  };
}

export function startRun(world) {
  const seed = Math.floor(world.random() * 100000) + 11;
  const fresh = createWorld(seed);
  fresh.mode = "play";
  fresh.feed = [FEED_LINES.spotted, "OUTRUN THE FARMER — REACH THE WOODS"];
  fresh.message = "Run! Jump fences, duck knives, dodge ovens";
  Object.assign(world, fresh);
  seedOpeningHazards(world);
}

export function seedOpeningHazards(world) {
  world.hazards = [
    { kind: "fence", x: 650, lane: 1, w: 58, h: 54, passed: false },
    { kind: "hay", x: 820, lane: 2, w: 72, h: 48, passed: false },
    { kind: "oven", x: 1010, lane: 0, w: 76, h: 82, passed: false },
    { kind: "knife", x: 1180, lane: 1, w: 64, h: 34, passed: false, spin: 0 },
  ];
  world.pickups = [
    { kind: "corn", x: 560, lane: 1, taken: false },
    { kind: "corn", x: 930, lane: 2, taken: false },
    { kind: "corn", x: 1260, lane: 0, taken: false },
  ];
}

function pushFeed(world, line) {
  world.feed.unshift(line);
  world.feed = world.feed.slice(0, 4);
}

function addParticles(world, x, y, color, count = 10) {
  for (let i = 0; i < count; i += 1) {
    world.particles.push({
      x, y,
      vx: (world.random() - 0.5) * 190,
      vy: -40 - world.random() * 150,
      life: 0.45 + world.random() * 0.35,
      color,
      size: 3 + world.random() * 5,
    });
  }
}

function spawnPattern(world) {
  const stage = stageForDistance(world.distance);
  const lane = Math.floor(world.random() * 3);
  const roll = world.random();
  let kind = "fence";
  if (stage.at >= 800) kind = roll < 0.34 ? "knife" : roll < 0.62 ? "oven" : roll < 0.8 ? "pot" : "fence";
  else if (stage.at >= 420) kind = roll < 0.3 ? "hay" : roll < 0.55 ? "fence" : roll < 0.78 ? "oven" : "knife";
  else kind = roll < 0.42 ? "fence" : roll < 0.72 ? "hay" : "oven";
  const sizes = { fence: [58, 54], hay: [76, 50], oven: [78, 84], knife: [66, 34], pot: [70, 58] };
  world.hazards.push({ kind, x: VIEW.width + 90, lane, w: sizes[kind][0], h: sizes[kind][1], passed: false, spin: world.random() * 6 });
  if (world.random() < 0.52) {
    world.pickups.push({ kind: "corn", x: VIEW.width + 210 + world.random() * 120, lane: Math.floor(world.random() * 3), taken: false });
  }
}

function hazardHitsTurkey(world, hazard) {
  const turkey = world.turkey;
  if (hazard.lane !== turkey.lane) return false;
  const turkeyBox = { x: turkey.x - 34, y: turkey.y - (turkey.duck > 0 ? 34 : 58), w: 72, h: turkey.duck > 0 ? 38 : 62 };
  const hazardY = LANES[hazard.lane].y - hazard.h;
  const hazardBox = { x: hazard.x, y: hazardY, w: hazard.w, h: hazard.h };
  const overlap = turkeyBox.x < hazardBox.x + hazardBox.w && turkeyBox.x + turkeyBox.w > hazardBox.x && turkeyBox.y < hazardBox.y + hazardBox.h && turkeyBox.y + turkeyBox.h > hazardBox.y;
  if (!overlap) return false;
  if ((hazard.kind === "fence" || hazard.kind === "hay" || hazard.kind === "pot") && !turkey.grounded) return false;
  if (hazard.kind === "knife" && turkey.duck > 0) return false;
  if (hazard.kind === "oven" && turkey.dash > 0 && !turkey.grounded) return false;
  return true;
}

export function updateWorld(world, dt, input, sound) {
  if (world.mode === "paused") return;
  world.time += dt;
  world.turkey.runPhase += dt * (world.mode === "play" ? 11 : 4);
  world.farmer.runPhase += dt * 9;
  world.particles = world.particles.filter((p) => {
    p.life -= dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 520 * dt;
    return p.life > 0;
  });
  if (world.mode !== "play") return;
  const turkey = world.turkey;
  world.speed = 250 + Math.min(190, world.distance * 0.16) + (turkey.dash > 0 ? 150 : 0);
  world.distance += (world.speed * dt) / 18;
  world.score += Math.floor(world.speed * dt * 0.06);
  turkey.duck = input.isDucking() ? 0.12 : Math.max(0, turkey.duck - dt);
  turkey.dash = Math.max(0, turkey.dash - dt);
  turkey.invulnerable = Math.max(0, turkey.invulnerable - dt);
  if (!turkey.grounded) {
    turkey.vy += 1450 * dt;
    turkey.y += turkey.vy * dt;
    if (turkey.y >= LANES[turkey.lane].y) {
      turkey.y = LANES[turkey.lane].y;
      turkey.vy = 0;
      turkey.grounded = true;
      addParticles(world, turkey.x, turkey.y + 4, "#d9a05b", 6);
    }
  } else {
    turkey.y += (LANES[turkey.lane].y - turkey.y) * Math.min(1, dt * 14);
  }
  world.farmer.lane += (turkey.lane - world.farmer.lane) * Math.min(1, dt * 1.8);
  world.farmer.y = LANES[Math.round(world.farmer.lane)].y;
  world.farmerGap += (turkey.dash > 0 ? 5.5 : -1.15) * dt;
  world.lungeTimer -= dt;
  if (world.lungeTimer <= 0) {
    world.farmer.lunge = 0.55;
    world.farmer.speech = world.random() < 0.5 ? "Gotcha!" : "Dinner!";
    world.farmerGap -= 4;
    pushFeed(world, FEED_LINES.spotted);
    world.lungeTimer = 4.5 + world.random() * 2.5;
    sound.gobble();
  }
  world.farmer.lunge = Math.max(0, world.farmer.lunge - dt);
  world.farmer.x = 70 + (100 - world.farmerGap) * 1.15 + (world.farmer.lunge > 0 ? 34 : 0);
  if (!world.kitchenAnnounced && world.distance >= 800) {
    world.kitchenAnnounced = true;
    pushFeed(world, FEED_LINES.kitchen);
  }
  world.spawnTimer -= dt;
  if (world.spawnTimer <= 0) {
    spawnPattern(world);
    world.spawnTimer = Math.max(0.62, 1.25 - world.distance / 1800);
  }
  for (const hazard of world.hazards) {
    hazard.x -= world.speed * dt;
    hazard.spin = (hazard.spin || 0) + dt * 7;
    if (!hazard.passed && hazard.x + hazard.w < turkey.x - 30) {
      hazard.passed = true;
      world.score += 40;
      world.farmerGap = Math.min(100, world.farmerGap + 1.6);
      pushFeed(world, hazard.kind === "knife" ? FEED_LINES.nearKnife : hazard.kind === "oven" ? FEED_LINES.nearOven : FEED_LINES.clean);
      sound.near();
    }
    if (turkey.invulnerable <= 0 && hazardHitsTurkey(world, hazard)) {
      world.lives -= 1;
      turkey.invulnerable = 1.1;
      world.farmerGap -= 13;
      pushFeed(world, FEED_LINES.hit);
      addParticles(world, turkey.x, turkey.y - 30, "#f4e3c1", 16);
      sound.hit();
    }
  }
  world.hazards = world.hazards.filter((h) => h.x > -140);
  for (const pickup of world.pickups) {
    pickup.x -= world.speed * dt;
    if (!pickup.taken && pickup.lane === turkey.lane && Math.abs(pickup.x - turkey.x) < 46 && turkey.y > LANES[turkey.lane].y - 90) {
      pickup.taken = true;
      world.corn += 1;
      world.score += 25;
      world.farmerGap = Math.min(100, world.farmerGap + 3);
      pushFeed(world, FEED_LINES.corn);
      addParticles(world, pickup.x, LANES[pickup.lane].y - 36, "#ffd34d", 10);
      sound.corn();
    }
  }
  world.pickups = world.pickups.filter((p) => !p.taken && p.x > -80);
  if (world.distance >= GOAL_METERS) endRun(world, true, sound);
  else if (world.lives <= 0 || world.farmerGap <= 0) endRun(world, false, sound);
}

export function moveLane(world, delta) {
  if (world.mode !== "play") return;
  world.turkey.lane = Math.max(0, Math.min(2, world.turkey.lane + delta));
}

export function setLane(world, lane) {
  if (world.mode === "play") world.turkey.lane = lane;
}

export function jump(world, sound) {
  if (world.mode !== "play" || !world.turkey.grounded) return;
  world.turkey.grounded = false;
  world.turkey.vy = -610;
  sound.jump();
}

export function dash(world, sound) {
  if (world.mode !== "play") return;
  world.turkey.dash = 0.42;
  sound.dash();
}

export function endRun(world, escaped, sound) {
  world.mode = "end";
  world.result = escaped ? "escaped" : "caught";
  world.message = escaped ? "You reached the woods. Not dinner!" : "The farmer caught you. Run again?";
  pushFeed(world, escaped ? FEED_LINES.escaped : FEED_LINES.caught);
  if (escaped) sound.win(); else sound.lose();
}

export function seedShotState(world, shot) {
  if (shot === "title") {
    world.mode = "title";
    seedOpeningHazards(world);
    world.distance = 0;
    world.score = 0;
    return;
  }
  startRun(world);
  if (shot === "play") {
    world.distance = 512;
    world.score = 1840;
    world.corn = 7;
    world.lives = 3;
    world.farmerGap = 58;
    world.turkey.lane = 1;
    world.turkey.y = LANES[1].y - 54;
    world.turkey.grounded = false;
    world.turkey.vy = -120;
    world.hazards = [
      { kind: "fence", x: 330, lane: 1, w: 58, h: 54, passed: false },
      { kind: "knife", x: 620, lane: 1, w: 66, h: 34, passed: false, spin: 2 },
      { kind: "oven", x: 790, lane: 2, w: 78, h: 84, passed: false },
      { kind: "hay", x: 880, lane: 0, w: 76, h: 50, passed: false },
    ];
    world.pickups = [{ kind: "corn", x: 500, lane: 1, taken: false }, { kind: "corn", x: 720, lane: 0, taken: false }];
    world.feed = [FEED_LINES.nearKnife, FEED_LINES.spotted, FEED_LINES.corn];
    world.farmer.lunge = 0.4;
  }
  if (shot === "kitchen") {
    world.distance = 934;
    world.score = 3260;
    world.corn = 13;
    world.lives = 2;
    world.farmerGap = 44;
    world.turkey.lane = 2;
    world.turkey.y = LANES[2].y;
    world.turkey.duck = 0.2;
    world.hazards = [
      { kind: "oven", x: 430, lane: 1, w: 78, h: 84, passed: false },
      { kind: "knife", x: 610, lane: 2, w: 66, h: 34, passed: false, spin: 4 },
      { kind: "pot", x: 760, lane: 0, w: 70, h: 58, passed: false },
      { kind: "knife", x: 880, lane: 1, w: 66, h: 34, passed: false, spin: 1 },
    ];
    world.pickups = [{ kind: "corn", x: 540, lane: 2, taken: false }];
    world.feed = [FEED_LINES.kitchen, FEED_LINES.nearOven, FEED_LINES.hit];
    world.kitchenAnnounced = true;
  }
  if (shot === "end") {
    world.distance = GOAL_METERS;
    world.score = 4920;
    world.corn = 18;
    world.lives = 2;
    world.farmerGap = 61;
    world.mode = "end";
    world.result = "escaped";
    world.message = "You reached the woods. Not dinner!";
    world.feed = [FEED_LINES.escaped, FEED_LINES.clean, FEED_LINES.corn];
  }
}
