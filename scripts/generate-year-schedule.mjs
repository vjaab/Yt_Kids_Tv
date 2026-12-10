import fs from "node:fs";
import path from "node:path";

const SCHEDULE_DIR = path.resolve(process.cwd(), "schedule");
fs.mkdirSync(SCHEDULE_DIR, { recursive: true });

const CHARACTERS = ["mochi", "pipo", "boba", "lulu"];
const CHAR_NAMES = {
  mochi: "Mochi Panda",
  pipo: "Pipo Penguin",
  boba: "Boba Puppy",
  lulu: "Lulu Bunny",
};

const DUO_PAIRS = [
  ["mochi", "pipo"],
  ["mochi", "boba"],
  ["mochi", "lulu"],
  ["pipo", "boba"],
  ["pipo", "lulu"],
  ["boba", "lulu"],
];

const ARCHETYPE_PROPS = {
  "high-reach": ["cookie", "cupcake", "donut", "star", "giftBox"],
  "tower-stack": ["apple", "donut", "giftBox", "star"],
  "chase-catch": ["butterfly", "balloon", "star"],
  "stuck-open": ["cookieJar"],
};

const PROP_LABELS = {
  cookie: "Giant Cookie",
  cupcake: "Yummy Cupcake",
  donut: "Rainbow Donut",
  star: "Magic Star",
  giftBox: "Surprise Gift",
  apple: "Apple Tower",
  butterfly: "Cheeky Butterfly",
  balloon: "Floating Balloon",
  cookieJar: "Stuck Cookie Jar",
};

function seasonalThemes(monthIndex, slot) {
  // 0 = Jan ... 11 = Dec
  if (monthIndex === 11 || monthIndex <= 1) {
    return slot === "AM" ? ["snow", "kitchen"] : ["night", "kitchen", "snow"];
  }
  if (monthIndex >= 2 && monthIndex <= 4) {
    return slot === "AM" ? ["meadow", "kitchen"] : ["meadow", "night"];
  }
  if (monthIndex >= 5 && monthIndex <= 7) {
    return slot === "AM" ? ["beach", "meadow"] : ["beach", "night", "kitchen"];
  }
  return slot === "AM" ? ["autumn", "kitchen"] : ["autumn", "night"];
}

const AM_ARCHETYPES = ["high-reach", "chase-catch", "stuck-open", "tower-stack"];
const PM_ARCHETYPES = ["tower-stack", "stuck-open", "high-reach", "chase-catch"];
const AM_BGM = ["bgm-loop", "bgm-happy", "bgm-playful"];
const PM_BGM = ["bgm-playful", "bgm-lullaby", "bgm-loop"];

const startDate = new Date();
startDate.setDate(startDate.getDate() + 1); // Start tomorrow

const entries = [];
let globalIndex = 0;

for (let day = 1; day <= 365; day++) {
  const dateObj = new Date(startDate);
  dateObj.setDate(startDate.getDate() + (day - 1));
  const isoDate = dateObj.toISOString().slice(0, 10);
  const monthIdx = dateObj.getMonth();

  for (const slot of ["AM", "PM"]) {
    globalIndex++;
    const dayStr = String(day).padStart(3, "0");
    const id = `Y1D${dayStr}${slot}`;

    const archetypes = slot === "AM" ? AM_ARCHETYPES : PM_ARCHETYPES;
    const archetype = archetypes[(day + (slot === "PM" ? 2 : 0)) % archetypes.length];

    const isDuo =
      archetype === "tower-stack" ||
      archetype === "stuck-open" ||
      globalIndex % 3 === 0;

    const cast = isDuo
      ? DUO_PAIRS[(day + (slot === "PM" ? 3 : 0)) % DUO_PAIRS.length]
      : [CHARACTERS[globalIndex % CHARACTERS.length]];

    const themes = seasonalThemes(monthIdx, slot);
    const theme = themes[(day + globalIndex) % themes.length];

    const props = ARCHETYPE_PROPS[archetype];
    const targetProp = props[(day * 3 + globalIndex) % props.length];

    const bgms = slot === "AM" ? AM_BGM : PM_BGM;
    const bgm = bgms[globalIndex % bgms.length];

    const castLabel = cast.map((c) => CHAR_NAMES[c]).join(" & ");
    const propLabel = PROP_LABELS[targetProp];
    const title = `${castLabel} vs ${propLabel}! 🐾✨ #${dayStr}${slot}`;
    const hashtags = `#KidsShorts #CuteAnimals #CartoonShorts #${cast[0]} #NonVerbalCartoon #KidsAnimation`;

    entries.push({
      id,
      day,
      slot,
      date: isoDate,
      title,
      hashtags,
      archetype,
      theme,
      cast,
      bgm,
      targetProp,
      seed: globalIndex * 17 + day * 31,
      status: "pending",
    });
  }
}

const manifestPath = path.join(SCHEDULE_DIR, "year-1-manifest.json");
fs.writeFileSync(manifestPath, JSON.stringify(entries, null, 2));

const csvHeader = "Date,Day,Slot,EpisodeID,Title,Hashtags,Theme,Cast,Archetype,TargetProp,BGM,Status";
const csvRows = entries.map((e) =>
  [
    e.date,
    e.day,
    e.slot,
    e.id,
    `"${e.title.replace(/"/g, '""')}"`,
    `"${e.hashtags}"`,
    e.theme,
    `"${e.cast.join("+")}"`,
    e.archetype,
    e.targetProp,
    e.bgm,
    e.status,
  ].join(",")
);
const csvPath = path.join(SCHEDULE_DIR, "year-1-calendar.csv");
fs.writeFileSync(csvPath, [csvHeader, ...csvRows].join("\n"));

console.log(`Generated 365-day schedule (${entries.length} episodes = 2/day):`);
console.log(`  - Manifest: ${manifestPath}`);
console.log(`  - Calendar: ${csvPath}`);
