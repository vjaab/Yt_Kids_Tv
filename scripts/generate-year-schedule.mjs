import fs from "node:fs";
import path from "node:path";

const SCHEDULE_DIR = path.resolve(process.cwd(), "schedule");
fs.mkdirSync(SCHEDULE_DIR, { recursive: true });

const manifestPath = path.join(SCHEDULE_DIR, "year-1-manifest.json");
const ledgerPath = path.join(SCHEDULE_DIR, "uploaded-ledger.json");

// Preserve any already-rendered or already-uploaded entries so we NEVER re-upload!
const existingManifest = fs.existsSync(manifestPath)
  ? JSON.parse(fs.readFileSync(manifestPath, "utf-8"))
  : [];
const existingById = new Map(existingManifest.map((e) => [e.id, e]));
const ledger = fs.existsSync(ledgerPath)
  ? JSON.parse(fs.readFileSync(ledgerPath, "utf-8"))
  : { byEpisodeId: {} };

const CHARACTERS = ["mochi", "pipo", "boba", "lulu"];
const CHAR_NAMES = {
  mochi: "Baby Panda",
  pipo: "Baby Penguin",
  boba: "Cute Puppy",
  lulu: "Little Bunny",
};

const DUO_PAIRS = [
  ["mochi", "pipo"],
  ["mochi", "boba"],
  ["mochi", "lulu"],
  ["pipo", "boba"],
  ["pipo", "lulu"],
  ["boba", "lulu"],
];

// All 7 diverse visual formats (4 slapstick + 3 high-retention viral kids formats!)
const ALL_ARCHETYPES = [
  "mystery-doors",
  "color-mix",
  "balloon-count",
  "high-reach",
  "tower-stack",
  "chase-catch",
  "stuck-open",
];

const ARCHETYPE_PROPS = {
  "mystery-doors": ["cookie", "cupcake", "donut", "giftBox", "star", "apple"],
  "color-mix": ["star", "balloon", "donut", "cupcake"],
  "balloon-count": ["balloon"],
  "high-reach": ["cookie", "cupcake", "donut", "star", "giftBox"],
  "tower-stack": ["apple", "donut", "giftBox", "star"],
  "chase-catch": ["butterfly", "balloon", "star"],
  "stuck-open": ["cookieJar"],
};

const PROP_WORDS = {
  cookie: "Giant Cookie 🍪",
  cupcake: "Yummy Cupcake 🧁",
  donut: "Rainbow Donut 🍩",
  star: "Magic Star ⭐",
  giftBox: "Surprise Box 🎁",
  apple: "Red Apples 🍎",
  butterfly: "Golden Butterfly 🦋",
  balloon: "Bouncy Balloons 🎈",
  cookieJar: "Cookie Jar 🍪",
};

const COLOR_MIX_TITLES = [
  "Red + Yellow = Magic Color Surprise! 🎨✨",
  "Blue + Yellow = What Color Pops Out? 🌈😮",
  "Red + Blue = Watch Them Mix! 🎨💜",
  "Red + White = Cute Color Magic! 🩷✨",
];

function buildNaturalTitle(archetype, cast, targetProp, seed, day) {
  const lead = CHAR_NAMES[cast[0]];
  const duo = cast.map((c) => CHAR_NAMES[c]).join(" & ");
  const prop = PROP_WORDS[targetProp] || "Surprise ✨";

  const variants = {
    "mystery-doors": [
      `Which Door Hides the ${prop}? 🚪`,
      `Wait for Door #3! ${lead} Surprise 🚪✨`,
      `3 Mystery Doors! Can ${lead} Find the ${prop}? 😮`,
      `Guess the Right Door! ${prop} Inside 🚪🎉`,
    ],
    "color-mix": [
      COLOR_MIX_TITLES[seed % COLOR_MIX_TITLES.length],
      `Wait for the Color Splash! 🎨🌈`,
      `Funny Color Blobs Try to Mix! 😂🎨`,
      `Can You Guess the New Color? 🌈✨`,
    ],
    "balloon-count": [
      `Pop & Count 1 to 5 with ${lead}! 🎈🎉`,
      `Can ${lead} Pop All 5 Rainbow Balloons? 🎈😮`,
      `1-2-3-4-5! Funny Balloon Pop Game 🎈✨`,
      `Watch ${lead} Jump & Pop 5 Balloons! 🎈😂`,
    ],
    "high-reach": [
      `Can ${lead} Reach the ${prop}? 😂`,
      `Wait for the 3rd Try! ${lead} Wants the ${prop}`,
      `Funny ${lead} Tries Everything for ${prop} 😂`,
      `Watch How ${lead} Gets the ${prop}! ✨`,
    ],
    "tower-stack": [
      `Don't Drop the ${prop}! ${duo} Teamwork 😂`,
      `Can ${duo} Stack the ${prop}? Wait for the End! ✨`,
      `Wobbly Tower Fail! ${duo} Try Again 😂`,
      `${duo} Build a Giant ${prop} Tower! 🎉`,
    ],
    "chase-catch": [
      `${lead} Chases a Cheeky ${prop}! 😂`,
      `Wait Until ${lead} Sits Still! ${prop} Landing ✨`,
      `Funny ${lead} vs Flying ${prop} 😂`,
      `Watch Where the ${prop} Lands! 😮✨`,
    ],
    "stuck-open": [
      `Wait for the ${prop} POP! ${duo} 😂`,
      `Who Can Open the Stuck ${prop}? ${duo} 💪`,
      `${duo} vs the Giant Stuck ${prop}! 😂✨`,
      `Teamwork Unlocks the ${prop}! 🎉`,
    ],
  };

  const pool = variants[archetype];
  const base = pool[(day + seed) % pool.length];
  return base;
}

function seasonalThemes(monthIndex, slot) {
  if (monthIndex === 11 || monthIndex <= 1) {
    return slot === "AM" ? ["snow", "kitchen", "meadow"] : ["night", "kitchen", "snow"];
  }
  if (monthIndex >= 2 && monthIndex <= 4) {
    return slot === "AM" ? ["meadow", "kitchen", "beach"] : ["meadow", "night"];
  }
  if (monthIndex >= 5 && monthIndex <= 7) {
    return slot === "AM" ? ["beach", "meadow", "kitchen"] : ["beach", "night"];
  }
  return slot === "AM" ? ["autumn", "kitchen", "meadow"] : ["autumn", "night"];
}

const AM_BGM = ["bgm-happy", "bgm-loop", "bgm-playful"];
const PM_BGM = ["bgm-playful", "bgm-lullaby", "bgm-loop"];

const startDate = new Date("2026-12-11T00:00:00Z");
const usedTitles = new Set();
const entries = [];
let globalIndex = 0;

for (let day = 1; day <= 365; day++) {
  const dateObj = new Date(startDate);
  dateObj.setUTCDate(startDate.getUTCDate() + (day - 1));
  const isoDate = dateObj.toISOString().slice(0, 10);
  const monthIdx = dateObj.getUTCMonth();

  for (const slot of ["AM", "PM"]) {
    globalIndex++;
    const dayStr = String(day).padStart(3, "0");
    const id = `Y1D${dayStr}${slot}`;

    // Keep already rendered/uploaded entries intact!
    const prev = existingById.get(id);
    if (prev && (prev.status === "rendered" || prev.youtubeVideoId || ledger.byEpisodeId?.[id])) {
      entries.push(prev);
      usedTitles.add(prev.title.toLowerCase());
      continue;
    }

    const archetype = ALL_ARCHETYPES[(globalIndex - 1) % ALL_ARCHETYPES.length];
    const isDuo =
      archetype === "tower-stack" ||
      archetype === "stuck-open" ||
      (archetype === "high-reach" && globalIndex % 3 === 0);

    const cast = isDuo
      ? DUO_PAIRS[(day + (slot === "PM" ? 3 : 0)) % DUO_PAIRS.length]
      : [CHARACTERS[globalIndex % CHARACTERS.length]];

    const themes = seasonalThemes(monthIdx, slot);
    const theme = themes[(day + globalIndex) % themes.length];

    const props = ARCHETYPE_PROPS[archetype];
    const targetProp = props[(day * 3 + globalIndex) % props.length];

    const bgms = slot === "AM" ? AM_BGM : PM_BGM;
    const bgm = bgms[globalIndex % bgms.length];
    const seed = globalIndex * 17 + day * 31;

    // Ensure unique natural title without ugly #006AM codes
    let title = buildNaturalTitle(archetype, cast, targetProp, seed, day);
    let suffixNum = 2;
    while (usedTitles.has(title.toLowerCase())) {
      title = `${buildNaturalTitle(archetype, cast, targetProp, seed + suffixNum, day + suffixNum)} (Pt.${suffixNum})`;
      suffixNum++;
    }
    usedTitles.add(title.toLowerCase());

    const hashtags =
      archetype === "color-mix"
        ? "#Shorts #KidsLearning #ColorMixing #Toddlers #CuteAnimation"
        : archetype === "balloon-count"
          ? "#Shorts #Counting #KidsLearning #Balloons #CuteAnimals"
          : archetype === "mystery-doors"
            ? "#Shorts #KidsGame #Surprise #CuteAnimals #CartoonShorts"
            : "#Shorts #KidsShorts #CuteAnimals #FunnyCartoon #KidsAnimation";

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
      seed,
      status: "pending",
    });
  }
}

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
fs.writeFileSync(
  path.join(SCHEDULE_DIR, "year-1-calendar.csv"),
  [csvHeader, ...csvRows].join("\n")
);

const pendingCount = entries.filter((e) => e.status === "pending").length;
console.log(
  `Upgraded 365-day schedule (${entries.length} total, ${entries.length - pendingCount} preserved, ${pendingCount} upgraded with 7 viral formats & natural titles).`
);
