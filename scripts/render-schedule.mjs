import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { execFileSync } from "node:child_process";

const manifestPath = path.resolve(process.cwd(), "schedule/year-1-manifest.json");
if (!fs.existsSync(manifestPath)) {
  console.error("Missing schedule/year-1-manifest.json. Run `npm run plan:generate` first.");
  process.exit(1);
}

const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf-8"));
const [mode = "next", arg1 = "2", arg2] = process.argv.slice(2);

let targets = [];
if (mode === "day") {
  const dayNum = Number(arg1);
  targets = manifest.filter((e) => e.day === dayNum);
} else if (mode === "range") {
  const startDay = Number(arg1);
  const endDay = Number(arg2 ?? arg1);
  targets = manifest.filter((e) => e.day >= startDay && e.day <= endDay);
} else if (mode === "next") {
  const count = Number(arg1);
  targets = manifest.filter((e) => e.status === "pending").slice(0, count);
} else {
  console.error("Usage: node scripts/render-schedule.mjs [day <N> | range <start> <end> | next <count>]");
  process.exit(1);
}

if (targets.length === 0) {
  console.log("No matching episodes to render.");
  process.exit(0);
}

// Ensure procedural SFX + 4 BGM loops exist
execFileSync("node", ["scripts/generate-sfx.mjs"], { stdio: "inherit" });

console.log(`\nRendering ${targets.length} scheduled Short(s)...\n`);

for (const entry of targets) {
  const dayDir = path.resolve(
    process.cwd(),
    "out",
    `day-${String(entry.day).padStart(3, "0")}`
  );
  fs.mkdirSync(dayDir, { recursive: true });

  const outFile = path.join(dayDir, `${entry.id}.mp4`);
  const metaFile = path.join(dayDir, `${entry.id}.meta.json`);
  const propsFile = path.join(os.tmpdir(), `remotion-props-${entry.id}.json`);
  fs.writeFileSync(propsFile, JSON.stringify({ entry }));

  console.log(
    `▶ [Day ${entry.day} ${entry.slot} | ${entry.date}] ${entry.id}: ${entry.title}`
  );

  try {
    execFileSync(
      "npx",
      [
        "remotion",
        "render",
        "ScheduledEpisode",
        outFile,
        `--props=${propsFile}`,
      ],
      { stdio: "inherit" }
    );

    entry.status = "rendered";
    entry.outputPath = path.relative(process.cwd(), outFile);

    // Write upload-ready metadata sidecar next to MP4
    fs.writeFileSync(
      metaFile,
      JSON.stringify(
        {
          id: entry.id,
          date: entry.date,
          slot: entry.slot,
          title: entry.title,
          description: `${entry.title}\n\n${entry.hashtags}`,
          hashtags: entry.hashtags,
          madeForKids: true,
        },
        null,
        2
      )
    );

    // Persist progress after every video so interrupted batches resume cleanly
    fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
    console.log(`✔ Saved ${entry.outputPath} + metadata sidecar\n`);
  } finally {
    if (fs.existsSync(propsFile)) fs.unlinkSync(propsFile);
  }
}

console.log(`Completed ${targets.length} scheduled Short(s)!`);
