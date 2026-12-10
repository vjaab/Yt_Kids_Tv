import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const catalogDir = path.resolve(process.cwd(), "src/episodes/catalog");
const outDir = path.resolve(process.cwd(), "out");
fs.mkdirSync(outDir, { recursive: true });

const filterIds = process.argv.slice(2);

// Always ensure procedural SFX WAVs are fresh
execFileSync("node", ["scripts/generate-sfx.mjs"], { stdio: "inherit" });

// Discover all JSON episodes in catalog/
const jsonFiles = fs
  .readdirSync(catalogDir)
  .filter((f) => f.endsWith(".json"))
  .sort();

const episodes = jsonFiles.map((file) => {
  const data = JSON.parse(
    fs.readFileSync(path.join(catalogDir, file), "utf-8")
  );
  return {
    id: data.id,
    title: data.title,
    outFile: path.join(outDir, `${path.basename(file, ".json")}.mp4`),
  };
});

const targets =
  filterIds.length > 0
    ? episodes.filter((ep) => filterIds.includes(ep.id))
    : episodes;

if (targets.length === 0) {
  console.error(
    `No matching episodes found. Available IDs: ${episodes
      .map((e) => e.id)
      .join(", ")}`
  );
  process.exit(1);
}

console.log(`Batch rendering ${targets.length} episode(s)...\n`);

for (const ep of targets) {
  console.log(`▶ Rendering ${ep.id} ("${ep.title}") -> ${ep.outFile}`);
  execFileSync("npx", ["remotion", "render", ep.id, ep.outFile], {
    stdio: "inherit",
  });
  console.log(`✔ Done: ${ep.outFile}\n`);
}

console.log("All requested Shorts rendered successfully!");
