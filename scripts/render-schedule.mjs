import fs from "node:fs";
import path from "node:path";
import os from "node:os";
import { execFileSync } from "node:child_process";

const manifestPath = path.resolve(process.cwd(), "schedule/year-1-manifest.json");
const ledgerPath = path.resolve(process.cwd(), "schedule/uploaded-ledger.json");
const outRoot = path.resolve(process.cwd(), "out");

if (!fs.existsSync(manifestPath)) {
  console.error("Missing schedule/year-1-manifest.json. Run `npm run plan:generate` first.");
  process.exit(1);
}

const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf-8"));
const ledger = fs.existsSync(ledgerPath)
  ? JSON.parse(fs.readFileSync(ledgerPath, "utf-8"))
  : { byEpisodeId: {}, byTitle: {}, byFileSha256: {} };

const isAlreadyUploaded = (entry) =>
  Boolean(entry.youtubeVideoId || ledger.byEpisodeId?.[entry.id]);

const [mode = "next", arg1 = "2", arg2] = process.argv.slice(2);

let targets = [];
if (mode === "day") {
  const dayNum = Number(arg1);
  targets = manifest.filter((e) => e.day === dayNum && !isAlreadyUploaded(e));
} else if (mode === "range") {
  const startDay = Number(arg1);
  const endDay = Number(arg2 ?? arg1);
  targets = manifest.filter(
    (e) => e.day >= startDay && e.day <= endDay && !isAlreadyUploaded(e)
  );
} else if (mode === "next") {
  const count = Number(arg1);
  targets = manifest
    .filter((e) => e.status === "pending" && !isAlreadyUploaded(e))
    .slice(0, count);
} else {
  console.error("Usage: node scripts/render-schedule.mjs [day <N> | range <start> <end> | next <count>]");
  process.exit(1);
}

fs.mkdirSync(outRoot, { recursive: true });
const batchFile = path.join(outRoot, ".rendered-batch.json");

if (targets.length === 0) {
  fs.writeFileSync(batchFile, JSON.stringify([], null, 2));
  console.log("No pending un-uploaded episodes to render.");
  process.exit(0);
}

// Ensure procedural SFX + 4 BGM loops exist
execFileSync("node", ["scripts/generate-sfx.mjs"], { stdio: "inherit" });

console.log(`\nRendering ${targets.length} scheduled Short(s)...\n`);
const renderedMp4Paths = [];

for (const entry of targets) {
  const dayDir = path.resolve(
    outRoot,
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
    renderedMp4Paths.push(outFile);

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

// Record exact batch rendered in this run so upload-youtube.mjs only touches fresh outputs
fs.writeFileSync(batchFile, JSON.stringify(renderedMp4Paths, null, 2));
console.log(`Completed ${targets.length} scheduled Short(s)!`);
