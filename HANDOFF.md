# Handoff: moving this project to a new PC (10 Dec 2026)

This repo was worked on from a borrowed PC until 10 Dec 2026. This file says what's done, what's in progress, where the big files went, and how to start again on another computer. Claude Code reads `CLAUDE.md` automatically; this file holds the detail.

## 1. Status of each project

| Project | Folder | Status |
|---|---|---|
| ERP Agent Blueprint course, Video 3 | `ERP-Agent-Blueprint/_video_V03`, `Video_03/` | Final 4K done |
| Video 5 | `_video_V05`, `Video_05/` | Final 4K done |
| Video 10 | `_video_V10`, `Video_10/` | Final 4K done (`Video_10/Edit/V10_Final_4K.mp4` + .srt/.vtt) |
| Intro videos (About, free lesson, short intro landscape + portrait) | `_video_FL`, `Intro-Video-Launch/` | All complete (29 Nov). Process: `Intro-Video-Launch/Intro_Videos_Production_Process.md` |
| Website | `website/` | Merged to main |
| **YouTube series "Claude Code for Supply Chain"** (26 free + 26 premium + S1–S5) | `YouTube-Claude-Code-SCM/` | **Scripts done, production not started**. See section 3 |
| Eye-corrected clips for the course (claude_course_vishnu) | not in git | Done; files on Google Drive |

Final videos are **not in git** (too big): they're on Google Drive (section 4).

## 2. Rules that apply to all video work

- Don't commit unless the user asks. Keys live only in git-ignored `.env` files; never show real keys or personal emails on screen.
- **This repo is public on GitHub.** Never commit emails, keys, passwords or account details.
- One heavy job at a time (4K renders / encodes run out of memory when two run together).
- Course lessons (`_video_V0N`): Video 1–5 look (teal plate, yellow-highlight captions, Mac look), **no zoom-ins** unless asked. Intro style + eye correction is for intro videos only.
- Remotion 4K renders: use `PROPS='{"html5":true}'`; never `REMOTION_V_TAG=video` (causes shivering). `tools_render.sh` checks frame counts of every piece.
- **Input automation safety:** never drive the real mouse/keyboard into apps the user already has open (a Notepad tab was wiped once). Test only in windows the script creates itself, or isolated browser profiles. Ask the user to save and close their windows before recording.
- Eye correction: NVIDIA Broadcast File Processor via its MCP bridge (`_video_FL/tools_nvb.ts`); input must be H.264 (convert HEVC first); submit max 1 file per second; mux the original audio back. **Needs an NVIDIA RTX GPU.**

## 3. YouTube series: where it stands

Plan: `YouTube-Claude-Code-SCM/01_FREE_YouTube_Use_Cases.md` (free) and `02_PREMIUM_Skool_Companions.md` (premium). Scripts: `scripts/free/F01–F26.md`, `scripts/premium/P01–P26.md`, `S1–S5.md`. Word versions are built with `tools/build_script_docs.py` and `tools/build_oncamera_doc.py` (run with `py -3.13` from `YouTube-Claude-Code-SCM`).

Decisions (made 9–10 Dec):
- Webcam intro + outro by the user; everything else is a **real-time screen recording** that must feel human (typed character by character, real loading, natural mouse, small mistakes kept). Normal speed; long waits cut to a few seconds with a "sped up" label. Calm pace. Cuts, captions, zooms, highlight boxes and graphics are fine in this series.
- Narration: the user's Fish Audio voice clone (`_production/fish_tts.py`, key in `_production/.env`). Sample approved.
- All 26 published at once; playlist F01→F26.
- Lives at 9 PM IST: **Tuesday** = free community live, open to everyone; **Saturday** = live build, members only. Write "IST".
- Demo company **Ridgeline Industrial Supply**; messy supplier "Ironvale Steel Ltd". Sample data: `sample_data/` (`generate_ridgeline.py` is deterministic, `check_ridgeline.py` verifies, `DATASET_FACTS.md` lists 25 script-vs-data mismatches to fix during each video's pre-test).
- On-camera script: **v3** `Agentic_SCM_OnCamera_Intros_Outros_v3.docx` (conversational rewrite; odd videos mention Tuesday, even mention Saturday, F26 both). The same text is in each `scripts/free/Fxx.md`.
- Short clips: screen content only, no face. Square 1:1 (LinkedIn) + vertical 9:16 (Shorts/Reels), captions burned in.
- F12: user creates a demo Outlook.com mailbox. F21/F22: user creates an api.sap.com account. F25: Business Central trial with a work email. F26: ERPNext locally in Docker (no paid hosting).
- During recording: blur the Claude account UI (chat sidebar, name/email/avatar, plan, login page). The project folder must sit at a short path like `D:\ridgeline-supply-chain` so the Windows user name never shows.

Production tools (in `_production/`): `human/human.py` (human-like mouse and typing with a focus guard), `human/rec.py` (ffmpeg ddagrab screen recorder, libx264), `human/test_safe.py` (safe test in its own window), `video/` (Remotion editing project, only `tsconfig.json` so far).

Next steps:
1. Decide the recording PC (see section 6), Claude account (Pro or above) and editing PC.
2. Build the Remotion editing project (palette below, speed-up labels, zoom/highlight/blur boxes, captions, lower thirds, end screens, square + vertical clips).
3. F01 pilot: create `D:\ridgeline-supply-chain`, recording settings (125% scaling, hidden desktop icons, Do Not Disturb, light terminal theme, restore after), install Claude Code on camera, edit with Fish VO, send for review.
4. User: record the 26 intros/outros in 5 sessions (outfits A/B/C), send 2–3 thumbnail photos, create the Outlook/SAP/Business Central accounts.

Palette: cream #FDFBF8, orange #E8622C, bright #EE5F24, soft #FDE7DC, peach #F7B08C, ink #141414, muted #6E6863, border #F0D9CC; CTA gradient #EE7440→#D9521E; success #2E9E5B on #E7F5EC; alert #C23B12 on #FDE3DA. Fonts: Playfair Display 800, Inter.

## 4. Big files on Google Drive

Uploaded to Google Drive in one folder `Agentic SCM - big files (from old PC, 10 Dec 2026)`, keeping the same folder paths as in this repo. Copy them back into the same paths after cloning. Contents are listed in `DRIVE_CONTENTS.txt` inside that Drive folder.

Not uploaded (can be rebuilt): `node_modules/`, `bin/` (ffmpeg copies), `whisper.cpp/`, `work/` render pieces, `__pycache__/`. Zips whose names end in `-1-001.zip` were downloaded from Google Drive in the first place, so they're already there.

## 5. Setting up a new PC

1. Install: Git, Node.js LTS, Python 3.12 and 3.13, ffmpeg (`winget install Gyan.FFmpeg`), Claude Code (official install command from claude.com/claude-code).
2. `git clone https://github.com/Vishnuma7/Skool.git` into a short path (e.g. `D:\Skool`).
3. Python packages (both versions): `pandas openpyxl xlsxwriter pdfplumber pypdf reportlab matplotlib python-dotenv requests python-docx`.
4. Recreate the `.env` files (key names below; values from the user's private copy, never from git):
   - `ERP-Agent-Blueprint/_video*/.env`: ODOO_URL, ODOO_DB, ODOO_USER, ODOO_API_KEY, OPENROUTER_API_KEY, FISH_API_KEY, FISH_REFERENCE_ID (+ STOCKY_BOT_* in `_video_V10`)
   - `YouTube-Claude-Code-SCM/_production/.env`: FISH_API_KEY, FISH_REFERENCE_ID
5. Only for editing the course or intro videos again: run `npm install` in `ERP-Agent-Blueprint/_video_V03`, copy `ffmpeg.exe` and `ffprobe.exe` into `_video_V03/bin/`, then run `setup_links.ps1` (repo root) to recreate the folder links the other video projects share with `_video_V03`. Captions/timings use whisper.cpp in `_video_V03/whisper.cpp` (clone and build it with CMake + Visual Studio Build Tools, or use a prebuilt Windows release).
6. Copy the Claude memory notes from Drive (`claude_context/memory/`) into `%USERPROFILE%\.claude\projects\<project-folder-name>\memory\` if you want Claude to have the full history. `CLAUDE.md` + this file are enough to continue without them.

## 6. Which machine for what

- **Screen recording** (the YouTube series): any laptop that runs Claude Code, Excel and a browser smoothly. 1080p screen recommended. An old laptop is fine for this.
- **Eye correction**: needs an NVIDIA RTX GPU with NVIDIA Broadcast.
- **4K Remotion renders**: heavy; 16 GB RAM recommended. Possible on a weaker PC, just slow (render 1080p for review, 4K once at the end).

## 7. Account clean-up still open (user's accounts, not code)

- Google account used for the free lesson's n8n demo: revoke the n8n OAuth access (Google Account → Security → Third-party connections) if no longer needed.
- NVIDIA NGC key "eye-contact": delete it at org.ngc.nvidia.com (it's no longer used).
- n8n / Odoo demo objects from the course videos (Stocky workflows, Stocky Bot user and keys): delete when the course videos are final.
