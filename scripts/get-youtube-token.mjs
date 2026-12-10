import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import { URL } from "node:url";

let CLIENT_ID = process.env.YOUTUBE_CLIENT_ID;
let CLIENT_SECRET = process.env.YOUTUBE_CLIENT_SECRET;
const PORT = 53682;
const REDIRECT_URI = `http://localhost:${PORT}/oauth2callback`;

// Auto-load from local credentials JSON if env vars are not provided
const defaultCredFile = path.resolve(
  process.cwd(),
  "vj_kids_tv_yt_client_credentials.json"
);
if ((!CLIENT_ID || !CLIENT_SECRET) && fs.existsSync(defaultCredFile)) {
  const raw = JSON.parse(fs.readFileSync(defaultCredFile, "utf-8"));
  const block = raw.web || raw.installed || raw;
  CLIENT_ID = CLIENT_ID || block.client_id;
  CLIENT_SECRET = CLIENT_SECRET || block.client_secret;
}

if (!CLIENT_ID || !CLIENT_SECRET) {
  console.error(
    "Missing credentials. Place vj_kids_tv_yt_client_credentials.json in the project root, or run:\n" +
      "  YOUTUBE_CLIENT_ID=... YOUTUBE_CLIENT_SECRET=... npm run yt:auth"
  );
  process.exit(1);
}

const authUrl = new URL("https://accounts.google.com/o/oauth2/v2/auth");
authUrl.searchParams.set("client_id", CLIENT_ID);
authUrl.searchParams.set("redirect_uri", REDIRECT_URI);
authUrl.searchParams.set("response_type", "code");
authUrl.searchParams.set(
  "scope",
  "https://www.googleapis.com/auth/youtube.upload"
);
authUrl.searchParams.set("access_type", "offline");
authUrl.searchParams.set("prompt", "consent");

console.log(
  "\n1. Open this URL in your browser and sign in as vjkidstv.official@gmail.com:\n"
);
console.log(authUrl.toString());
console.log(`\n2. Waiting for Google OAuth callback on ${REDIRECT_URI}...\n`);

const server = http.createServer(async (req, res) => {
  const reqUrl = new URL(req.url || "/", `http://localhost:${PORT}`);
  if (reqUrl.pathname !== "/oauth2callback") {
    res.writeHead(404);
    res.end("Not found");
    return;
  }

  const code = reqUrl.searchParams.get("code");
  if (!code) {
    res.writeHead(400);
    res.end("Missing ?code parameter.");
    return;
  }

  try {
    const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id: CLIENT_ID,
        client_secret: CLIENT_SECRET,
        redirect_uri: REDIRECT_URI,
        grant_type: "authorization_code",
      }),
    });

    const data = await tokenRes.json();
    if (!tokenRes.ok || !data.refresh_token) {
      throw new Error(JSON.stringify(data));
    }

    res.writeHead(200, { "Content-Type": "text/html" });
    res.end(
      "<h2>Success!</h2><p>You can close this tab and copy your YOUTUBE_REFRESH_TOKEN from the terminal.</p>"
    );

    console.log(
      "✔ Success! Add these 3 secrets to GitHub (Settings -> Secrets and variables -> Actions):\n"
    );
    console.log(`YOUTUBE_CLIENT_ID=${CLIENT_ID}`);
    console.log(`YOUTUBE_CLIENT_SECRET=${CLIENT_SECRET}`);
    console.log(`YOUTUBE_REFRESH_TOKEN=${data.refresh_token}\n`);
  } catch (err) {
    res.writeHead(500);
    res.end("Failed to exchange OAuth code. Check terminal.");
    console.error("Token exchange failed:", err);
  } finally {
    server.close();
  }
});

server.listen(PORT);
