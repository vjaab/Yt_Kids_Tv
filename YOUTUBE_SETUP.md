# Connect `vjkidstv.official@gmail.com` YouTube Auto-Upload

GitHub Actions automatically uploads every rendered Short (`out/day-XXX/*.mp4`) to your YouTube channel using the official **YouTube Data API v3** with `selfDeclaredMadeForKids: true`.

## One-Time Setup (5 Minutes)

### Step 1: Create Google Cloud OAuth Credentials
1. Sign in to [Google Cloud Console](https://console.cloud.google.com/) with **`vjkidstv.official@gmail.com`**.
2. Create a new project (e.g. `yt-kids-tv`).
3. Go to **APIs & Services → Library**, search for **YouTube Data API v3**, and click **Enable**.
4. Go to **APIs & Services → OAuth consent screen**:
   * Choose **External** → Fill App name (`YT Kids TV Uploader`) and support email (`vjkidstv.official@gmail.com`).
   * Add **`vjkidstv.official@gmail.com`** under **Test users** (or publish the app to production so the refresh token never expires after 7 days!).
5. Go to **APIs & Services → Credentials → Create Credentials → OAuth client ID**:
   * Application type: **Desktop app** (or Web application with redirect URI `http://localhost:53682/oauth2callback`).
   * Copy the **Client ID** and **Client Secret**.

### Step 2: Generate Your Refresh Token Locally
Run this command in your terminal, open the printed URL, and sign in with **`vjkidstv.official@gmail.com`** (selecting the YouTube channel):

```bash
YOUTUBE_CLIENT_ID="YOUR_CLIENT_ID" \
YOUTUBE_CLIENT_SECRET="YOUR_CLIENT_SECRET" \
npm run yt:auth
```

Copy the printed `YOUTUBE_REFRESH_TOKEN`.

### Step 3: Add 3 GitHub Actions Secrets
Go to **https://github.com/vjaab/Yt_Kids_Tv/settings/secrets/actions** → **New repository secret** and add:

| Secret Name | Value |
| :--- | :--- |
| `YOUTUBE_CLIENT_ID` | Your Google Cloud OAuth Client ID |
| `YOUTUBE_CLIENT_SECRET` | Your Google Cloud OAuth Client Secret |
| `YOUTUBE_REFRESH_TOKEN` | Refresh token from `npm run yt:auth` |

*(Optional)* Add a Repository Variable `YOUTUBE_PRIVACY_STATUS` set to `private` or `unlisted` if you want to review uploads first (defaults to `public`).

### Step 4: Test It!
Go to **Actions → Daily Kids Shorts Generator (2x/Day) → Run workflow**.
The pipeline will render the next Short, upload it to `vjkidstv.official@gmail.com`, and save the live `https://youtube.com/shorts/<id>` link into `schedule/year-1-manifest.json`!
