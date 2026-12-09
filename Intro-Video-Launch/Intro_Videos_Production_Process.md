# How the Intro Videos Were Made (Long, Short, Portrait)

This note records how the three intro videos went from raw camera takes to finished files, step by step, so they can be re-made or changed later.

**These setups are for the intro / free lesson videos only.** The course lessons (Video 1, 2, 3 …) keep their own original setup. See [the last section](#course-lessons-keep-their-original-setup).

## Finished files

All in `Intro-Video-Launch/exports/`:

| Video | File | Length / format |
|---|---|---|
| Long intro (free lesson) | `Free_Lesson_FINAL_4K.mp4` + `.srt` / `.vtt` | 9:11, 3840×2160 |
| Short intro, landscape | `Short_Intro_FINAL_landscape_4K.mp4` + `.srt` / `.vtt` | 1:06, 3840×2160 |
| Short intro, portrait (Shorts / Reels) | `Short_Intro_REVIEW_v3_portrait_1080x1920.mp4` + `.srt` / `.vtt` | 1:06, 1080×1920 |
| YouTube upload text | `Free_Lesson_YouTube_Metadata.md`, `Short_Intro_YouTube_Metadata.md` | titles, descriptions, tags, settings |

All audio is mastered to −14 LUFS. Every video has a switch-on caption track inside the file.

---

## Where everything lives

Project folder: `ERP-Agent-Blueprint/_video_FL/`. It is a copy of `_video_V05` with the About-video style added. Nothing is edited by hand in an editing app: the whole edit is code (Python + ffmpeg for the footage, Remotion for the edit).

| What | Where |
|---|---|
| Raw camera takes (local only) | `Intro-Video-Launch/recording/Long_Intro/lo_*.mp4`, `recording/Short_Intro/so_*.mp4` |
| Eye-corrected takes | `_video_FL/work/ec/final/` |
| Keyed clips used in the edit | `_video_FL/public/fl/<take>.webm` + `.wav` |
| Long intro edit | `src/fl/` (composition `FreeLesson`) |
| Short intro edit, landscape + portrait | `src/si/` (compositions `ShortIntro`, `ShortIntroPortrait`) |
| Screen captures | `public/cap/*.png` + `.json` (highlight boxes) |
| Voice-over | `vo/` (long intro), `vo_short/` (short intro) |
| Script files | `Intro-Video-Launch/script/Intro_Long_Script.md`, `Intro_Short_Script.md` |
| API keys (Fish Audio etc.) | `_video_FL/.env` (git-ignored, never committed) |

---

## The steps

### 1. Record

On-camera takes were recorded against the green wall: `lo_1 … lo_42` for the long intro and `so_1 … so_7` for the short.

### 2. Fix eye contact (NVIDIA Broadcast)

Every take was run through the **NVIDIA Broadcast File Processor** (Eye Contact) so you look into the lens while reading.

```
npx tsx tools_ec_all.ts Long_Intro
npx tsx tools_ec_all.ts Short_Intro
```

- The script converts each take from HEVC to H.264 first, because Broadcast can't read HEVC.
- It then submits the takes through Broadcast's own MCP bridge (`tools_nvb.ts`), at most one per second.
- The corrected video is joined back to the original audio in `work/ec/final/`.
- The NVIDIA Maxine SDK route was rejected: it needs paid AI Enterprise.

### 3. Key, grade and clean the audio

```
W=1 python -E -P tools_fl_prep.py work/ec/final <takes>
```

- The green wall is keyed out, despilled and graded, and the clip goes from 60 fps to 30 fps.
- The output is VP9 with alpha. The audio is levelled to −16 LUFS.
- Clips are then re-encoded all-intra (`-g 1 -keyint_min 1 -crf 20`) so Remotion can jump to any frame.

### 4. Word timings and jump cuts

- **Word timings:** whisper.cpp gives every word's start and end time (`tools_words_fl.py`, `tools_words_si.py`). The word timings drive the captions and pin each graphic to the exact word it illustrates.
- **Jump cuts:** `tools_fl_keeps.py` and `tools_si_keeps.py` cut the pauses and false starts. They write `keeps.json` per video.

### 5. Screen captures for the demo

The demo is real, not mocked:
- Stocky was built in n8n with Claude, connected to Odoo, Gmail and Google Sheets.
- It was run live, then each screen was captured with Playwright (`capture/fl_*.ts`).

The captures follow these rules:
- **Masking:** the real name and email are replaced with Sarah Mitchell / sarah.mitchell@brightleafsupplies.com. No other inbox emails, real keys or company names appear on screen.
- **Zoomed re-captures (v3):** 1280×720 viewport at 3× scale (`capture/fl_recap_v3.ts`). That gives the same 3840 px image with everything 1.5× larger.
- **Skool About page:** captured logged out with the price hidden (`capture/si_skool.ts`).

### 6. Voice-over

1. **Temporary voice:** edge-tts (`vo/build_vo_fl.py`) is used while the edit is reviewed.
2. **Fish Audio:** after the 1080p review was approved, the voice was swapped for your Fish Audio clone (model drama-3) with `vo/build_fish.py`.
3. **Re-timing:** `tools_vo_swap.py` re-times every word with whisper and maps the script's words onto those times, so captions keep the script spelling.
4. **Re-recording a line:** for a weak line, generate 2–3 takes and pick one. On the short intro, S_03 is take 1.

### 7. The edit (Remotion)

**Shared style:**
- Light branded background behind you, dark navy behind screens.
- Word-pinned cards and blue-pill captions.
- Pops, whooshes and quiet music.
- Punch-ins and whip zooms on the camera shots. These are allowed in free lessons only.

**Long intro:**
- Highlight boxes on the captures instead of zoom-ins.
- n8n-style flow animation, phone mock-up, and a table for the 12 hours.

**Short intro landscape:**
- The full ~60 s script (all 7 on-camera takes).
- "Thirty seconds" was changed to "Under a minute".
- The demo is slowed by about 8 s so it reads.
- "skool" is shown in the brand's letter colours.

**Short intro portrait:**
- You sit in the lower part of the frame, with cards above you and captions on your chest.
- The demo is rebuilt for a phone screen instead of cropped captures:
  - chat simulation
  - top-to-bottom flowchart
  - approval email on a phone
  - "order drafted + decision logged" on one screen
  - "Under 1 min" clock
- Demo screens change with hard cuts, not crossfades, so nothing overlaps.
- No "Free Lesson" watermark.
- End line: "Join the Agentic SCM community on skool".

**Check stills before every render:**
```
npx tsx tools_fl_stills.ts  work/st  <seconds…>   # long
npx tsx tools_si_stills.ts  work/st  <seconds…>   # short landscape
npx tsx tools_sip_stills.ts work/st  <seconds…>   # short portrait
```

### 8. Render

The renderer works in chunks. Arguments are `<scale> <crf> <output> [concurrency]`:

```
# 1080p review
bash tools_fl_render.sh 1 18 work/fl_raw.mp4 4
# 4K final (long intro)
PROPS='{"html5":true}' CH=1500 bash tools_fl_render.sh 2 16 work/fl_4k_raw.mp4 2
# short intro landscape / portrait
PROPS='{"html5":true}' bash tools_si_render.sh  2 16 work/si_4k_raw.mp4 2
PROPS='{"html5":true}' bash tools_sip_render.sh 1 18 work/sip_raw.mp4 2
```

**Always pass `PROPS='{"html5":true}'`.** Remotion's video decoder fails with "No frame found" on some transparent clip starts. That setting switches the camera clips to Chrome's own video player, which gives identical frames.

### 9. Finalize

```
bash tools_fl_finalize.sh work/fl_4k_raw.mp4 ../../Intro-Video-Launch/exports/Free_Lesson_FINAL_4K.mp4
bash tools_si_finalize.sh work/si_4k_raw.mp4 ../../Intro-Video-Launch/exports/Short_Intro_FINAL_landscape_4K.mp4
```

These do:
- Two-pass loudness to −14 LUFS / −1 dBTP.
- Captions regenerated as `.srt` / `.vtt`.
- An English subtitle track added inside the MP4 (off by default).

### 10. Review loop

Each round went the same way:
1. Render a 1080p review.
2. You wrote notes in a .docx with screenshots.
3. Fix the notes, re-render the review.
4. When it looks good, swap in Fish Audio (if not done yet), then render 4K.

| Video | Review rounds | Notes files |
|---|---|---|
| Long intro | v1 → v2 → v3 | `intro video long issues.docx`, `review v2 changes long intro.docx` |
| Short intro | landscape review → v2 → 4K | `short intro changes.docx` |
| Portrait | v1 → v2 → v3 | `portrait short intro changes.docx` (v3 removed the crossfade overlap) |

---

## Still to clean up (when you're ready)

These demo objects were created for real and are still live:
- **n8n:** "Stocky – Free Lesson Demo" workflow, the helper workflow, and the "Gmail – BrightLeaf" / "Google Sheets – BrightLeaf" credentials.
- **Google:** the "Stocky Decision Log" sheet. Revoke the n8n OAuth access at myaccount.google.com > Third-party connections.
- **Odoo:** draft RFQ **P00007**. P00001–3 belong to Vishnu's workflow; leave them.
- **NVIDIA:** delete the NGC key "eye-contact" at org.ngc.nvidia.com.

---

## Course lessons keep their original setup

None of the intro setup carries over to the course videos. Each lesson keeps the setup it already had (Video 1–5 style). Specifically, course videos do **not** use:

- the About / intro look (light branded background, blue-pill captions, punch-ins, whip zooms, extra SFX)
- NVIDIA Broadcast eye-contact correction
- the `_video_FL` project, its `src/fl` / `src/si` compositions, or its tools
- the portrait (9:16) version

Course videos stay in their own project folders (`_video_V03`, `_video_V05`, …) with the original style:
- teal studio plate, yellow-highlight captions
- the Mac look for captures
- no zoom-ins unless asked
