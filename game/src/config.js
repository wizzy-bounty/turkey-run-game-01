export const VIEW = { width: 960, height: 540 };
export const GOAL_METERS = 1200;
export const LANES = [
  { name: "Back lane", y: 398, scale: 0.82 },
  { name: "Middle lane", y: 438, scale: 0.94 },
  { name: "Front lane", y: 480, scale: 1.06 },
];
export const STAGES = [
  { at: 0, name: "Stage 1 · Farmyard Breakout", sky: ["#ffd98a", "#ff9d5c"], ground: "#7a4a24" },
  { at: 420, name: "Stage 2 · Orchard Fence Run", sky: ["#ffb36b", "#e96f4e"], ground: "#6e3f22" },
  { at: 800, name: "Stage 3 · Kitchen Gauntlet", sky: ["#7b4a63", "#3d2438"], ground: "#4b2b31" },
];
export const HAZARD_LABELS = {
  fence: "FENCE",
  hay: "HAY BALE",
  oven: "OVEN",
  knife: "CARVING KNIFE",
  pot: "STEW POT",
};
export const FEED_LINES = {
  spotted: "FARMER SPOTTED YOU",
  nearKnife: "NEAR MISS — KNIFE",
  nearOven: "OVEN HEAT",
  corn: "CORN BOOST +25",
  clean: "CLEAN DODGE +40",
  hit: "FEATHER LOST",
  kitchen: "KITCHEN GAUNTLET",
  escaped: "ESCAPED — NOT DINNER",
  caught: "CAUGHT — DINNER TIME?",
};
