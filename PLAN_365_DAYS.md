# 365-Day Global Kids Shorts Production Plan (730 Videos)

## 1. Publishing Cadence (2 Shorts / Day)
* **Total Volume:** 365 days × 2 Shorts/day = **730 unique 9:16 Shorts** (`1080×1920`, `30 fps`, `18s` each).
* **Slot A — Morning (`AM`):** High-energy physical slapstick (`high-reach`, `chase-catch`, `stuck-open`) paired with upbeat marimba/xylophone BGM. Best posted for Asia/Europe morning & Americas early feed.
* **Slot B — Evening (`PM`):** Warm teamwork & gentle comedy (`tower-stack`, `stuck-open`, `chase-catch`) paired with playful pizzicato or soothing music-box lullaby BGM.

## 2. Variety Matrix (Zero Repetition Fatigue)
* **4 Recurring Cute Characters:**
  1. **Mochi** (Baby Panda)
  2. **Pipo** (Baby Penguin with yellow scarf)
  3. **Boba** (Golden Puppy with wagging tail & red bell collar)
  4. **Lulu** (Pastel Bunny with bouncing long ears)
  * *10 unique cast combinations* (4 solo + 6 duo pairs).
* **6 Seasonal & Cozy Worlds:** `kitchen`, `meadow`, `snow`, `beach`, `night`, `autumn` — automatically aligned to the calendar season.
* **4 Gag Archetypes × 9 Interactive Props:** `cookie`, `cupcake`, `donut`, `star`, `giftBox`, `apple`, `butterfly`, `balloon`, `cookieJar`.
* **4 Royalty-Free Procedural BGM Loops + 9 Cartoon SFX:** 100% locally synthesized (`scripts/generate-sfx.mjs`) — zero copyright claims worldwide.

## 3. Time & Storage Budget (Measured on This Mac)
* **Render Speed:** ~11–13 seconds per Short → **~25 seconds/day** for 2 Shorts, or **~3 minutes/week** for 14 Shorts!
* **Disk Usage:** ~3.0 MB per MP4 → **~6 MB/day**, **~180 MB/month**, **~2.2 GB/year** for all 730 videos.
* **API Cost:** **\$0.00** (100% local code-driven SVG + procedural audio).

## 4. Production Workflow Commands
```bash
# 1. Generate/refresh the full 365-day manifest + CSV upload calendar
npm run plan:generate

# 2. Render a specific day (2 Shorts: AM + PM + .meta.json sidecars)
npm run render:day -- 1

# 3. Render an entire week at once (14 Shorts in ~3 minutes)
npm run render:range -- 1 7

# 4. Auto-render the next N pending Shorts (great for daily cron/automation)
npm run render:next -- 2
```

## 5. Distribution & Platform Safety Checklist
* **YouTube Shorts / YouTube Kids:** Mark uploads as `madeForKids: true` (COPPA compliant). Non-verbal design requires zero dubbing for global reach.
* **Instagram Reels:** Cross-post the exact same `1080×1920` MP4s using the generated `schedule/year-1-calendar.csv` and per-video `.meta.json` title + hashtags.
* **Weekly Batch Habit:** Run `npm run render:range -- <startDay> <endDay>` every Sunday to batch-produce the upcoming week's 14 Shorts in ~3 minutes, then bulk-schedule them in YouTube Studio / Meta Business Suite.
