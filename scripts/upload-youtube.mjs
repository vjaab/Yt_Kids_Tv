import fs from "node:fs";
import path from "node:path";

const CLIENT_ID = process.env.YOUTUBE_CLIENT_ID;
const CLIENT_SECRET = process.env.YOUTUBE_CLIENT_SECRET;
const REFRESH_TOKEN = process.env.YOUTUBE_REFRESH_TOKEN;
const PRIVACY_STATUS = process.env.YOUTUBE_PRIVACY_STATUS || "public";

const outRoot = path.resolve(process.cwd(), "out");
const manifestPath = path.resolve(process.cwd(), "schedule/year-1-manifest.json");

if (!CLIENT_ID || !CLIENT_SECRET || !REFRESH_TOKEN) {
  console.log(
    "⚠ Skipping YouTube upload: YOUTUBE_CLIENT_ID, YOUTUBE_CLIENT_SECRET, or YOUTUBE_REFRESH_TOKEN is not set."
  );
  console.log("  Follow YOUTUBE_SETUP.md to connect vjkidstv.official@gmail.com.");
  process.exit(0);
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

async function uploadShort(accessToken, mp4Path, meta) {
  const videoBuffer = fs.readFileSync(mp4Path);
  const baseTitle = meta.title || path.basename(mp4Path, ".mp4");
  const titleWithShorts = baseTitle.includes("#Shorts")
    ? baseTitle
    : `${baseTitle} #Shorts`;
  const title = titleWithShorts.slice(0, 100);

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
  const mp4Files = findMp4Files(outRoot);
  if (mp4Files.length === 0) {
    console.log("No rendered MP4 files found in out/. Nothing to upload.");
    return;
  }

  const manifest = fs.existsSync(manifestPath)
    ? JSON.parse(fs.readFileSync(manifestPath, "utf-8"))
    : null;

  const accessToken = await getAccessToken();

  for (const mp4Path of mp4Files) {
    const metaPath = mp4Path.replace(/\.mp4$/, ".meta.json");
    const meta = fs.existsSync(metaPath)
      ? JSON.parse(fs.readFileSync(metaPath, "utf-8"))
      : { id: path.basename(mp4Path, ".mp4") };

    // Skip if already uploaded in manifest
    const manifestEntry = manifest?.find((e) => e.id === meta.id);
    if (manifestEntry?.youtubeVideoId) {
      console.log(
        `⏭ Already uploaded ${meta.id}: ${manifestEntry.youtubeUrl}`
      );
      continue;
    }

    console.log(
      `⬆ Uploading ${meta.id} (${path.relative(process.cwd(), mp4Path)}) to YouTube (${PRIVACY_STATUS})...`
    );
    const result = await uploadShort(accessToken, mp4Path, meta);
    console.log(`✔ Uploaded ${meta.id} -> ${result.url}`);

    if (manifestEntry) {
      manifestEntry.youtubeVideoId = result.videoId;
      manifestEntry.youtubeUrl = result.url;
      manifestEntry.uploadedAt = new Date().toISOString();
      fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));
    }
  }
}

main().catch((err) => {
  console.error("YouTube upload error:", err);
  process.exit(1);
});
