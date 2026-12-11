# Project history: The ERP Agent Blueprint (what was asked, decided and done)

Kept so a new Claude session (or another account) can continue without losing context. Newest at the bottom. Times are IST.

## How each video is produced (the agreed pipeline)
1. **Inputs** per `Video_0X/`: `Recording/` (on-camera clips `v8_1.mp4`…), script PDF/docx, `V0X_Screen_Recording_Prompts.pdf` (source `.md` in `source/`), activity files, quiz.
2. **On-camera**: whisper.cpp transcripts (`work/v0X/tx`, medium.en, `-dtw`; a vocabulary `--prompt` gives much better names) → `tools_words0X.py` → `src/data/words0X.json` + `work/v0X/clips.json`; `tools_process_v0X.py` = green-screen key onto the studio plate + face grade + audio chain (adeclick, arnndn, afftdn, gate, EQ, de-ess, compression, loudnorm); `tools_keeps_any.py 0X` = jump cuts.
3. **Screen sections**: real systems captured as 2× PNG stills with element rects (`capture/v0X_*.ts` via Playwright over CDP to the capture Chrome), composed in Remotion `SectionView` (views switch at VO cue words; yellow boxes from measured rects; animated cursor + click SFX; side cards with zoomed crops; full-screen focus crops). Workflows are built through n8n's internal REST API from the logged-in browser session.
4. **Temp VO**: edge-tts `en-GB-RyanNeural` (`vo/build_v0X.py`, text matched to the real on-screen results) → `vo0X/timings.json` drives the timeline. `Video_0X/Edit/VO_for_FishAudio.txt` lists every paragraph.
5. **Captions**: `tools_captions0X.ts` (whisper-mishearing FIXES list per clip) → burned word-highlight captions (style B) + .srt/.vtt.
6. **Review**: `tools_render0X.sh 1 20 out/… 6` + `tools_finalize0X.sh` → `Video_0X/Edit/V0X_REVIEW_1080p_TEMP-VO.mp4`.
7. **User corrections** → fixes → **Fish Audio** (user's cloned voice; `FISH_API_KEY`/`FISH_REFERENCE_ID` in `_video/.env`) → **4K** (`work/v0X/pipeline_4k.sh`: captions → chunked render scale 2, crf 16 → finalize −14 LUFS) → `Final_4K/V0X_Final_4K.mp4`.
8. **Skool pack**: slides (`_tools/build_slides.py <assets> 0X`, ADAPTADA theme, real capture crops; PDF via Keynote AppleScript inside `with timeout of 600 seconds`), setup guide PDF + copy-text HTML (`SKOOL_SET=… _tools/build_skool_guide.py`, PDF via `node ../_tools/skool_guide_pdf.cjs` from `_video`), quiz Apps Script (`_tools/build_quiz_gs.py OUT.gs 5 6 7`).

## Video-by-video
- **V01** "Why Your ERP Needs an AI Agent" – final 4K done (plan: `~/.claude/plans/check-the-files-in-clever-seal.md`). Corrections made: China holiday claim made true, "what if" data card, n8n tools as sub-nodes, OpenRouter naming.
- **V02** ERP Demystified – final 4K done; Odoo setup workbook + product import.
- **V03** APIs Explained – produced in `_video_V03` (teammate, merged PR #1).
- **V04** Databases Without Fear – final 4K done.
- **V05** No-Code Toolkit – video made/uploaded by the user; Claude made slides + Skool pack (example values brightleaf-demo, ~$0.003/email, ~$13/month).
- **V06** Your First Agent (Stocky v1 reads the ERP) – final 4K with Fish voice + 10 corrections (`Correction_Video06.docx`).
- **V07** Agents That Take Action (draft RFQs + human approval) – final 4K (24:41) with Fish voice + 6 corrections from `Correction_Video_07.docx`: yellow-box alignment audited on all 24 side cards; drag-and-drop shown for filter/sheets/IF (DragSpec in `src/v07/engine.tsx`); full prompt + system message in side cards (`src/v07/texts7.ts`); full Gmail subject; on-camera noise reduction (adeclick/afftdn/loudnorm; click SFX volume 0.4 → 0.16 in `src/screen/kit.tsx`). Skool pack Lesson 7 done (slides 18, guide, copy text).
- **Quizzes**: `Skool_Quiz_Forms_Lessons_5-7.gs` builds Lesson 5, 6, 7 Google Forms (delete the 5-6 entries if those forms already exist). The old `Skool_Quiz_Forms_Lessons_5-6.gs` went missing locally (not deleted by Claude); still in git.
- **V08** Seeing Beyond the ERP (weather/currency/holiday APIs, Supplier Risk Score) – **review delivered 1 Dec 2026, waiting for corrections**.
  - n8n workflow **"Stocky – Risk Radar"** (id `bStu6Z6BNy8Uy6mt`) = copy of V06 "Stocky v1 – Reads the ERP" (`CnZDME5og3w9lC4Q`, untouched) + HTTP Request Tools get_weather / get_exchange_rates / get_public_holidays + the script's system message; built by `capture/v08_build.ts` (stages base/weather/currency/all/sys + step presets).
  - Live data was 1 Dec 2026 (script's numbers were 17 Nov): MXN 18.908 (30 Oct) → 19.6989 (30 Nov) ≈ +4.2%; CNY flat; Nager.Date returns 204/empty for AE. Live run: SafeHands Co. MEDIUM 4/10, others LOW, Gulf 3 (UAE National Day 2–3 Dec). Fire drill (24 Sep, typhoon): Shenzhen BrightTech HIGH 8/10; it only called the currency tool (China holidays already in memory). Narration (`vo/build_v08.py`) rewritten to match.
  - Rules sheet rendered from the real activity xlsx (`work/v08/sheet/gen.py`), each scoring level on its own line.
  - Fixes already done before review: zoomed API pages, readable Rules sheet, dark text on white on-camera cards, missing run-frame capture.
  - 30 clips, no retakes; intro 1–8, why-it-matters 9–15 (+ silent Pause & Think hold), guidance 16–22, outro 23–30. Clip 8 trailing "the ERP./Thank you" trimmed.
  - Next: user's corrections → `VO_DIR=vo08 python vo/build_fish.py` etc. → 4K (copy `work/v07/pipeline_4k.sh` → v08) → Lesson 8 Skool pack (slides from `Video_08/source/V08_Slides_Content_Outline.md`).
- **V09** Memory and Reports, **V10** – not started (inputs in their folders).

## Housekeeping done
- 3 Dec 2026: cleaned ~28 GB (render chunks, raw renders, old review copies, processing backups, .DS_Store). Kept everything needed to re-edit: recordings, processed clips (`work/v0X/oncam`, `work/oncam` for V01), captures, VO, Chrome profile, node_modules, whisper.cpp.
- Last push: commit `01e73ff` (branch `v01-production-prompts`).

## Gotchas learned
- n8n: a focus click can hit a node's hover toolbar (deactivate!) and the dirty tab autosaves over REST PATCHes → click empty canvas only; navigate to /home/workflows, PATCH, then verify no `disabled` nodes (`capture/v08_check.ts`).
- If the user closes the capture Chrome, CDP breaks ("Browser context management is not supported") → `pkill -f work/chrome-profile` and relaunch `tools_chrome.sh`.
- Keynote PDF export can drop the AppleScript connection → quit Keynote, retry with `activate` + delays.
- Remotion render fails hard on a missing image → check every referenced capture exists before rendering.

- 8 Dec 2026: Lesson 8 Skool pack made (V08_Slides.pptx/.pdf 19 slides, Skool_Classroom_Setup_Guide_Lesson_8.pdf, Skool_Copy_Text_Lesson_8.html, Skool_Quiz_Forms_Lesson_8.gs). The user said they are uploading Video 8; only the 1080p temp-voice review existed then (no Fish/4K final, no corrections received).
- Dec 2026 (other project): free live masterclass registration form `Live-Session/Live_Masterclass_Registration_Form.gs` (Google Form + Sheet + confirmation email). Suggested 8:30 PM IST = 10:00 AM ET on 10 Dec; user's final time not confirmed yet.
- 8 Dec 2026: Video 8 Fish Audio done (`VO_DIR=vo08` build_fish → tools_vo_swap → tools_align_vo); all 40 OK, all 164 screen cue phrases still resolve; total 22:28. 4K deferred by the user.
- 8 Dec 2026: 1080p Fish preview rendered: Video_08/Edit/V08_REVIEW_1080p_FISH.mp4 (22:27, -14 LUFS, no black frames). Chunk 8 crashed at concurrency 6 (memory); resumed at concurrency 3 with --timeout=120000 (now in tools_render08.sh). Use concurrency 3 for V08 renders.

## Separate project: "Claude at Work" course (Agentic SCM) — `Claude course/`
- Lesson 1 "Introduction to Claude for Supply Chain Professionals" (Module 1 · Chapter 1), 8 Dec 2026. Source: `Claude course/Lesson 1/1-6.mp4` (720p; 1 & 6 on camera, 2–5 OBS screen recordings with face bubble; 4 = live demo) + speaking-script docx.
- User choices: 1080p output; word-highlight captions; Claude-style side cards; audio clean-up + jump cuts; lighter colour grade on camera clips; cut silent starts/ends and the OBS screens; Claude-themed title card ("Introduction to Claude for Supply Chain Professionals"); blur private items (recent artifacts, Google bookmarks/shortcuts/search history, profile photos).
- Code: `_video/src/c1/` (Main, timeline, theme1 = ivory #F5F4EE / coral #D97757 / Newsreader serif), `tools_process_vc1.py`, `tools_words_vc1.py`, `tools_captions_c1.ts`, `tools_render_c1.sh`, `tools_finalize_c1.sh`; work files in `work/vc1`. OnCamSegment got optional `bg` and `overlay` props (no change for ERP videos).
- Output: `Claude course/Lesson 1/Edit/Lesson1_Introduction_to_Claude_1080p.mp4` (+ .srt/.vtt). Length 5:44.
- 9 Dec 2026: Lesson 1 v2: Claude-style graphic cards in screen clips (split layout: recording shrinks left to 0.72, card panel right), coral slide highlights (clip 3 tiles, clip 5 paragraphs), clip 3 Claude-home blur. User liked the theme.
- 9 Dec 2026: Lesson 1 v3: 7 filler sounds cut in clip 4 (CUTS in src/c1/timeline.ts, found by voiced-gap analysis), full prompt side box with line highlights (PromptCard). 5:41.
- 9 Dec 2026: Lesson 2 "Writing Effective Prompts for Supply Chain Tasks" (Module 1 · Chapter 2). Source `Claude course/lesson 2/1-6.mp4` (1 & 6 on camera, 2–5 screen). Same style as Lesson 1. User choices: clip 5 keep speech + correction cards (the follow-up was typed in the same chat, so Claude kept PO-1045 / 15 Dec — not "generic"); ending = activity card (7.5 s) then end card "Next: Writing Supplier Emails". Code: `src/c2/` (Main, timeline with filler CUTS), `tools_process_vc2.py`, `tools_words_vc2.py`, `tools_captions_c2.ts`, `tools_render_c2.sh`, `tools_finalize_c2.sh`; generic filler finder `tools_fillers.py <vcN> <clips…>`. Blur: Chrome profile avatar in clips 2/4/5. Length 8:07. Output: `Claude course/lesson 2/Edit/Lesson2_Writing_Effective_Prompts_1080p.mp4`.
- Note: Lesson 1 end card says "Next: Writing Better Prompts" but Lesson 2's title is "Writing Effective Prompts…" (offered to fix).
- 9 Dec 2026: Lesson 10 Skool pack made (the user made/uploads Video 10 themselves): Video_10/V10_Slides.pptx/.pdf (24 slides, build_v10, no captures), Skool_Classroom_Setup_Guide_Lesson_10.pdf, Skool_Copy_Text_Lesson_10.html (SKOOL_SET=10), Skool_Quiz_Forms_Lesson_10.gs (build_quiz_gs.py now handles 10; "next" = your capstone project). Page 5 = "Share Your Capstone" (Community category "Capstone"). Lesson 9 Skool pack still not made.
- 10 Dec 2026: Lesson 3 "Understanding Claude's Capabilities and Limitations" (Module 1 · Lesson 3). Source `Claude course/Lesson 3/` (1 & outro on camera; 2a–2d, 3, 4a–4c, 5a, 5b, 6 screen). Same style as Lessons 1–2. Response highlights placed per the script (stills checked). User choices: 4b production note ("not to force a mistake") cut and replaced by a "Check it against the source" card; ending = activity card "Can you trust Claude's answer?" (7.5 s) + end card "Next module: Practical Supply Chain Applications". Code: `src/c3/` (string clip ids), `tools_process_vc3.py`, `tools_words_vc3.py`, `tools_captions_c3.ts`, `tools_render_c3.sh`, `tools_finalize_c3.sh`. Blurs: Chrome avatars, bookmark bar, Recent artifacts, file dialog, and the user's first name in the 4b greeting. Length 14:09, −14 LUFS, no black frames. Output: `Claude course/Lesson 3/Edit/Lesson3_Understanding_Claude_Capabilities_Limitations_1080p.mp4` (+ .srt/.vtt).
