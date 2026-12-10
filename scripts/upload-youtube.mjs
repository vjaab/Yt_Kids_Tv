import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";

const CLIENT_ID = process.env.YOUTUBE_CLIENT_ID;
const CLIENT_SECRET = process.env.YOUTUBE_CLIENT_SECRET;
const REFRESH_TOKEN = process.env.YOUTUBE_REFRESH_TOKEN;
const PRIVACY_STATUS = process.env.YOUTUBE_PRIVACY_STATUS || "public";

const outRoot = path.resolve(process.cwd(), "out");
const batchFile = path.join(outRoot, ".rendered-batch.json");
const manifestPath = path.resolve(process.cwd(), "schedule/year-1-manifest.json");
const ledgerPath = path.resolve(process.cwd(), "schedule/uploaded-ledger.json");

if (!CLIENT_ID || !CLIENT_SECRET || !REFRESH_TOKEN) {
  console.log(
    "⚠ Skipping YouTube upload: YOUTUBE_CLIENT_ID, YOUTUBE_CLIENT_SECRET, or YOUTUBE_REFRESH_TOKEN is not set."
  );
  console.log("  Follow YOUTUBE_SETUP.md to connect vjkidstv.official@gmail.com.");
  process.exit(0);
}

function loadLedger() {
  if (!fs.existsSync(ledgerPath)) {
    return { byEpisodeId: {}, byTitle: {}, byFileSha256: {} };
  }
  const parsed = JSON.parse(fs.readFileSync(ledgerPath, "utf-8"));
  return {
    byEpisodeId: parsed.byEpisodeId || {},
    byTitle: parsed.byTitle || {},
    byFileSha256: parsed.byFileSha256 || {},
  };
}

function saveLedger(ledger) {
  fs.mkdirSync(path.dirname(ledgerPath), { recursive: true });
  fs.writeFileSync(ledgerPath, JSON.stringify(ledger, null, 2));
}

function findMp4Files(dir) {
  if (!fs.existsSync(dir)) return [];
  const results = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...findMp4Files(full));
    } else if (entry.isFile() && entry.name.endsWith(".mp4")) {
      results.push(full);
    }
  }
  return results.sort();
}

function normalizeTitle(baseTitle) {
  const withShorts = baseTitle.includes("#Shorts")
    ? baseTitle
    : `${baseTitle} #Shorts`;
  return withShorts.slice(0, 100);
}

async function getAccessToken() {
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      client_id: CLIENT_ID,
      client_secret: CLIENT_SECRET,
      refresh_token: REFRESH_TOKEN,
      grant_type: "refresh_token",
    }),
  });

  const data = await res.json();
  if (!res.ok || !data.access_token) {
    throw new Error(
      `Failed to refresh YouTube OAuth token (${res.status}): ${JSON.stringify(data)}`
    );
  }
  return data.access_token;
}

async function uploadShort(accessToken, videoBuffer, title, meta) {
  const description =
    meta.description ||
    `${title}\n\n#Shorts #KidsShorts #CuteAnimals #KidsAnimation`;

  const metadata = {
    snippet: {
      title,
      description,
      tags: [
        "Shorts",
        "KidsShorts",
        "CuteAnimals",
        "KidsAnimation",
        "CartoonShorts",
        "NonVerbalCartoon",
      ],
      categoryId: "1", // Film & Animation
    },
    status: {
      privacyStatus: PRIVACY_STATUS,
      selfDeclaredMadeForKids: true,
    },
  };

  // Step 1: Initiate resumable upload session
  const initRes = await fetch(
    "https://www.googleapis.com/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json; charset=UTF-8",
        "X-Upload-Content-Length": String(videoBuffer.length),
        "X-Upload-Content-Type": "video/mp4",
      },
      body: JSON.stringify(metadata),
    }
  );

  if (!initRes.ok) {
    const errText = await initRes.text();
    throw new Error(
      `YouTube resumable init failed (${initRes.status}): ${errText}`
    );
  }

  const uploadUrl = initRes.headers.get("location");
  if (!uploadUrl) {
    throw new Error("YouTube did not return a resumable upload Location header.");
  }

  // Step 2: Upload MP4 bytes
  const uploadRes = await fetch(uploadUrl, {
    method: "PUT",
    headers: {
      "Content-Length": String(videoBuffer.length),
      "Content-Type": "video/mp4",
    },
    body: videoBuffer,
  });

  const uploaded = await uploadRes.json();
  if (!uploadRes.ok || !uploaded.id) {
    throw new Error(
      `YouTube video upload failed (${uploadRes.status}): ${JSON.stringify(uploaded)}`
    );
  }

  return {
    videoId: uploaded.id,
    url: `https://youtube.com/shorts/${uploaded.id}`,
  };
}

async function main() {
  // Prefer exact batch rendered in this run to avoid uploading stale files in out/
  const mp4Files = fs.existsSync(batchFile)
    ? JSON.parse(fs.readFileSync(batchFile, "utf-8")).filter((p) =>
        fs.existsSync(p)
      )
    : findMp4Files(outRoot);

  if (mp4Files.length === 0) {
    console.log("No new rendered MP4 files to upload.");
    return;
  }

  const manifest = fs.existsSync(manifestPath)
    ? JSON.parse(fs.readFileSync(manifestPath, "utf-8"))
    : null;
  const ledger = loadLedger();

  let accessToken = null;

  for (const mp4Path of mp4Files) {
    const metaPath = mp4Path.replace(/\.mp4$/, ".meta.json");
    const meta = fs.existsSync(metaPath)
      ? JSON.parse(fs.readFileSync(metaPath, "utf-8"))
      : { id: path.basename(mp4Path, ".mp4") };

    const episodeId = meta.id || path.basename(mp4Path, ".mp4");
    const title = normalizeTitle(meta.title || episodeId);
    const titleKey = title.trim().toLowerCase();
    const videoBuffer = fs.readFileSync(mp4Path);
    const fileSha256 = crypto
      .createHash("sha256")
      .update(videoBuffer)
      .digest("hex");

    // 4-Layer Duplicate Guard
    const manifestEntry = manifest?.find((e) => e.id === episodeId);
    if (manifestEntry?.youtubeVideoId) {
      console.log(
        `⏭ [DEDUP:manifest] Skipping ${episodeId} (already uploaded: ${manifestEntry.youtubeUrl})`
      );
      continue;
    }
    if (ledger.byEpisodeId[episodeId]) {
      console.log(
        `⏭ [DEDUP:ledger-id] Skipping ${episodeId} (already uploaded: ${ledger.byEpisodeId[episodeId].url})`
      );
      continue;
    }
    if (ledger.byTitle[titleKey]) {
      console.log(
        `⏭ [DEDUP:ledger-title] Skipping ${episodeId} (duplicate title of ${ledger.byTitle[titleKey]})`
      );
      continue;
    }
    if (ledger.byFileSha256[fileSha256]) {
      console.log(
        `⏭ [DEDUP:file-sha256] Skipping ${episodeId} (identical MP4 bytes to ${ledger.byFileSha256[fileSha256]})`
      );
      continue;
    }

    if (!accessToken) {
      accessToken = await getAccessToken();
    }

    console.log(
      `⬆ Uploading ${episodeId} (${path.relative(process.cwd(), mp4Path)}) to YouTube (${PRIVACY_STATUS})...`
    );
    const result = await uploadShort(accessToken, videoBuffer, title, meta);
    const uploadedAt = new Date().toISOString();
    console.log(`✔ Uploaded ${episodeId} -> ${result.url}`);

    // Immediately record in BOTH manifest and append-only dedup ledger
    if (manifestEntry) {
      manifestEntry.youtubeVideoId = result.videoId;
      manifestEntry.youtubeUrl = result.url;
      manifestEntry.fileSha256 = fileSha256;
      manifestEntry.uploadedAt = uploadedAt;
      fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
    }

    ledger.byEpisodeId[episodeId] = {
      videoId: result.videoId,
      url: result.url,
      title,
      fileSha256,
      uploadedAt,
    };
    ledger.byTitle[titleKey] = episodeId;
    ledger.byFileSha256[fileSha256] = episodeId;
    saveLedger(ledger);
  }
}

main().catch((err) => {
  console.error("YouTube upload error:", err);
  process.exit(1);
});
