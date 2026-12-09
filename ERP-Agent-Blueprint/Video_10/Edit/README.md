# Video 10 edit: Going Live Safely + Your Capstone Project

| File | What it is |
|---|---|
| `V10_REVIEW_1080p.mp4` | 1080p review cut (temporary Ryan voice for the screen sections, captions burned in). |
| `V10_REVIEW_1080p.srt` / `.vtt` | Captions for the review cut. |
| `VO_for_FishAudio.txt` | The 33 screen-section voice-over paragraphs, labelled `[S1_01]` … `[S6_04]`, already corrected to match the real screens. |

The editing project lives in `ERP-Agent-Blueprint/_video_V10/` (a copy of `_video_V05/`, so Video 5 is untouched). Raw footage is in `Video_10/Recording/` (git-ignored): 59 camera clips, one per shot, used in order.

## After the 1080p review is approved: Fish Audio voice + 4K
In `ERP-Agent-Blueprint/_video_V10/` (Git Bash):
```
python -I vo/build_fish.py
python -I tools_vo_swap.py && python -I tools_align_vo.py && npx tsx tools_captions.ts work/captions_tmp
rm -rf work/chunks_*
CH=2000 bash tools_render.sh 2 16 out/V10_final_4k_raw.mp4 3 && bash tools_finalize.sh out/V10_final_4k_raw.mp4 ../Video_10/Edit/V10_Final_4K.mp4
```
If a chunk keeps failing with "No frame found" (it happened around camera clip 12), `tools_render.sh` retries it in 250-frame pieces, then 25-frame micro-pieces at concurrency 1. Never use `REMOTION_V_TAG=video` for a final: Chrome's video tag is not frame-accurate and the camera "shivers" (review 8 Dec). Clip 55 is rendered from a stabilised copy of the recording (`_video_V10/work/stab/v10_55.mp4`, vidstab).

This PC has 7 GB of RAM: run only ONE heavy job at a time (clip processing, Whisper, or a render). Two at once crash with "Cannot allocate memory".

## What is real and what is drawn
Real captures (1 Dec 2026, capture Chrome = the Video 5 profile; personal details masked as Sarah Mitchell / BrightLeaf):
- **Odoo** `brightleaf-supplies.odoo.com` (Odoo 20 trial): user **Stocky Bot** (`stocky.bot@brightleaf.example`, Role User, Purchase User, Inventory User). The admin signs in with Google (no password), so the bot's password was set through Odoo's data API; the video shows the gear menu and Odoo's "Access Control" box. Bot API keys: `n8n-Stocky-2026-12`, then rotated to `n8n-Stocky-2027-01` (old one deleted). A normal user's key can only last 1 Day or 1 Month, so the voice-over says "rotate monthly". **Purchase Order Approval ($5,000)** was switched on for the shot and switched back off afterwards.
- **odoo.com My Databases** (Vishnu's account): the trial's gear menu has no "Duplicate" (only Domain Names, Tags, Hide, Manage). The voice-over explains that Duplicate is a paid-plan feature.
- **n8n** `brightleaf.app.n8n.cloud`: new credentials **Odoo – Stocky Bot (LIVE)** and **(TEST)** (the Video 5 credential is untouched); new workflows **Stocky – Chat**, **Daily Reorder Check**, **Supplier Risk Check**, **Monday Report**, **Error Alerts**, plus **Daily Reorder Check – BACKUP 2026-12-01** and **Daily Reorder Check (TEST)**. Max Iterations = 10 on every agent. Everything is unpublished again.
  - Live lock test: Stocky – Chat asked for "last month's sales orders": Odoo refused (`sale.order` access error) and Stocky answered that it has no access to sales data.
  - Real failure demo: the TEST copy ran every minute with a broken key, failed at Get Products with **Access Denied** (execution 47), and Error Alerts sent the alert email (execution 48).
- **Claude Console**: spend-limit dialogs typed ($20 / $10) and cancelled; the real account keeps its own limits.

Drawn (no live equivalent, or by decision): the activity workbook tabs and the capstone brief (their real contents), the "Never put a key in" list, Sarah's inbox with the real alert email, the "Stocky Backups" Drive folder, the Loom recorder and the Skool post (nothing posted, no Loom account).

## Pipeline
- Camera clips: `tools_process_oncam_v10.py` (same grade / voice chain as Videos 1–5, 4K all-intra). `work/oncam_all.sh` processes any missing clip one at a time.
- Captions / cues: `tools_words_v10.py` aligns Whisper to `V10_Full_Script_Revised_On_Camera.pdf` (+ `FIXES` for mishearings). Clips 55, 57, 58 and 59 are extra outro lines not in the script; they are kept.
- Screens: `capture/v10_*.ts`; voice-over rewrites in `vo/build_vo.py` (`REWRITE`), each read off a real screen.

## To tidy up after the video is approved (optional)
In n8n: the Video 10 workflows and the two Stocky Bot credentials. In Odoo: archive the Stocky Bot user (this also kills its key). In Odoo's Purchase settings nothing needs changing (approval is already off).
