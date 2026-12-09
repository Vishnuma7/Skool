# Video 05 — edit package

## What's here
| File | What it is |
|---|---|
| `V05_REVIEW_1080p.mp4` | Full review cut (1080p) with the **temporary British voice (Ryan)** on the screen sections. Captions are burned in, and also a toggleable track. |
| `V05_REVIEW_1080p.srt` / `.vtt` | Caption files. |
| `VO_for_FishAudio.txt` | The 42 screen-section voice-over paragraphs, labelled `[S1_01]` … `[S6_08]`, already corrected to match the real screens. |
| `../V05_Full_Script_Corrected.pdf` | The script with those corrections (camera parts = your revised wording, unchanged). |

The editing project lives in `ERP-Agent-Blueprint/_video_V05/` (a copy of `_video_V03/`, so Video 3 is untouched). Raw footage stays in `Video_05/Recording/` (git-ignored).

## After the 1080p review is approved: Fish Audio voice + 4K
In `ERP-Agent-Blueprint/_video_V05/` (Git Bash):
```
python -I vo/build_fish.py                                   # one Fish file per paragraph -> vo/fish/
python -I tools_vo_swap.py && python -I tools_align_vo.py && npx tsx tools_captions.ts work/captions_tmp
rm -rf work/chunks_*
CH=2000 bash tools_render.sh 2 16 out/V05_final_4k_raw.mp4 3 && bash tools_finalize.sh out/V05_final_4k_raw.mp4 ../Video_05/Edit/V05_Final_4K.mp4
```

## Re-rendering
- Preview / tweak: `npx remotion studio` (each segment is its own composition, e.g. `seg-S2`, `seg-c5`).
- Review cut: `bash tools_render.sh 1 23 out/V05_review_1080p_raw.mp4 4 && bash tools_finalize.sh out/V05_review_1080p_raw.mp4 ../Video_05/Edit/V05_REVIEW_1080p.mp4`
- Delete `work/chunks_*` before re-rendering after an edit (finished chunks are reused).

## How it was built (Windows)
- On-camera: `tools_process_oncam_v5.py`: Video 1/3 grade (green wall → teal studio), voice chain, 1080p60 → 4K30, **all-intra x264** (`-g 1 -bf 0`), which stops the 4K "No frame found" crashes and the frame-jitter seen on Video 3.
- Captions / cues: `tools_words_v5.py` aligns Whisper (`whisper.cpp`, medium.en) to `V05_Full_Script_Revised_On_Camera.pdf`; `tools_keeps.py` makes the jump cuts.
- Screens: real captures from the capture Chrome (27–28 Nov 2026), scripts in `capture/v05_*.ts`:
  - n8n `brightleaf.app.n8n.cloud`: the real "V05 Hello World" workflow was built and run (Claude Sonnet 5.5, 4.08 s). Other workflows / credentials are hidden in the shots only.
  - Claude Console `platform.claude.com`: owner masked as Sarah Mitchell / BrightLeaf Supplies; billing block blurred; nothing bought; limit dialogs typed then cancelled (the real account keeps $3 / $2).
  - Odoo `brightleaf-supplies.odoo.com`: developer-mode / menu screens reused from Video 3; key "n8n Stocky" (RPC, 1 year).
  - Every API key is masked inside the captures themselves (never on screen in full).
- Screens with no live equivalent (n8n account-name / survey / inbox steps, Claude's "Individual or Organization" question) are drawn in the same style.
- Voice-over corrections vs. the original prompts are in `REWRITE` / `FIXES` in `vo/build_vo.py` (each one read off a real screen).

## Accounts / keys created for this video
- Claude Console key `n8n-stocky-brightleaf` (expires Dec 27, 2026), stored only in n8n credential "Anthropic – BrightLeaf".
- Odoo key "n8n Stocky" (expires in 1 year), stored only in n8n credential "Odoo – BrightLeaf" (type "Odoo API").
