# Skool course production — read this first

This repo produces **"The ERP Agent Blueprint"** (10-video course on AI agents for supply chain, ERP = Odoo, agent = "Stocky" built in n8n, company = BrightLeaf Supplies, Columbus OH; people: Sarah Mitchell, Mr. Harrison, Tom). Claude has been the video editor / producer for this course over many sessions. Full history of every request, decision and fix: `ERP-Agent-Blueprint/_PROJECT_HISTORY.md` — read it before continuing any video.

## Current status (update this when it changes)
- **Finished 4K finals** (`ERP-Agent-Blueprint/Final_4K/`): V01, V02, V04, V06, V07 (+ .srt/.vtt). V03 was finished in `_video_V03` (teammate); V05 video was made and uploaded to Skool by the user.
- **Skool upload packs done** for Lessons 1–8 (slides, setup guide PDF, copy-text HTML, quiz Apps Script — `Skool_Quiz_Forms_Lessons_5-7.gs`, `Skool_Quiz_Forms_Lesson_8.gs`). Lesson 8 slides use the live 1 Dec 2026 numbers shown in the video.
- **Video 8**: 1080p temp-voice review delivered 1 Dec; Lesson 8 Skool pack done 8 Dec; **Fish Audio voice swapped in 8 Dec** (vo08, 40 paragraphs, edge backup in vo08/edge_backup, video now 22:28, captions regenerated). **Next: 4K render** when the user asks (`work/v08/pipeline_4k.sh` = copy of the V07 one with 07→08) → `Final_4K/V08_Final_4K.mp4`. No corrections received from the user.
- **Next videos**: Video_09 (recordings + script present). Video_10 made by the user; Lesson 10 Skool pack done 9 Dec. Lesson 9 Skool pack not done yet.

## Standing rules from the user (always follow)
- Ask when genuinely in doubt; but when the user says "don't ask", go straight through (e.g. corrections → Fish Audio → 4K).
- Workflow per video: build edit → **1080p review with temp VO** → user sends corrections (often a `Correction_Video_0X.docx` in the video folder) → fix → **Fish Audio** voice (`VO_DIR=vo0X python vo/build_fish.py`, then `tools_vo_swap.py`, `tools_align_vo.py`) → **4K final** into `Final_4K/`.
- 4K finals: loudness −14 LUFS, embedded toggleable captions (mov_text) + .srt/.vtt, check for black frames.
- No background music, sound effects only. Caption style B, words highlighted as spoken. Large screen-recording browser frame; the page changes immediately on click.
- Third-party voices (Mr. Harrison, Tom, Jake…) are separate voices, not the narrator.
- Pause & Think: the question is spoken, then held on screen ~5 s.
- Yellow highlight boxes must sit exactly on the element (measure rects from captures). Long prompts / system messages must be shown in full (side card), never cut off. Drag-and-drop of n8n fields must be shown.
- Realistic faces in graphics. Reduce background noise/clicks in on-camera audio.
- Use real systems (real Odoo, real n8n, real API responses); narration must match what really happened on screen. If live data differs from the script, use the live data and say so.
- Never print or commit secrets (`.env`); never type/read passwords; mask personal emails in captures.
- Don't change real Odoo data unnecessarily. **Never edit the teammate's n8n workflows** ("Stocky", "V05 Hello World", "Stocky – Create RFQ (helper)", "Stocky – Free Lesson Demo") or their credentials; make copies instead.
- "Push" = commit + push to GitHub (branch `v01-production-prompts`) **excluding videos** (.mp4 etc. are gitignored).
- Write in plain English for the user (non-native speaker, short messages like "whats the status"); give clear status with times in IST.

## Where things are
- Remotion project: `ERP-Agent-Blueprint/_video` (`src/v0X/` per video, `public/cap0X` captures, `vo0X` voice, `work/v0X` processed clips + clips.json, `bin/ffmpeg`). Python venv: `/Users/vishnuma/Documents/Cursor/Skool/.venv/bin/python`.
- Capture browser: `_video/tools_chrome.sh` (Chrome profile with n8n/Odoo logins, CDP port 9333); scripts in `_video/capture/`.
- Slides/Skool tools: `ERP-Agent-Blueprint/_tools/` (`build_slides.py`, `build_skool_guide.py` with `SKOOL_SET`, `build_quiz_gs.py`, Keynote AppleScript for PDF export).
