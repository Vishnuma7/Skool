# Skool DM tools

Send personal DMs to Skool members from the admin account, one at a time, with a 60–120 second gap between messages. First used on 1 Dec 2026 to tell the 30 most recently active members about the ERP course: 30 of 30 were delivered.

## Rules (to keep the account safe)

- **Small batches**, around 30 a day, most recently active members first. Never the whole community in one go.
- **Every message worded differently.** Vary the opener, the order and the closing line, not just the name.
- **Review every message before sending.** Send #1, check it in Skool, then send the rest.
- **Anyone who asks you to stop is never messaged again.** Skool counts continued messages after that as harassment.
- **Never say "free".** The course is paid.
- **Member data stays local.** `members.json`, `outbox.json` and `sendlog.json` are git-ignored. Delete them when the batch is done.

## Steps

1. **Open the separate Chrome window** (its own profile, controllable on port 9333), then log in to Skool in it:
   ```
   "C:\Program Files\Google\Chrome\Application\chrome.exe" --remote-debugging-port=9333 --user-data-dir=%LOCALAPPDATA%\SkoolAgentProfile https://www.skool.com/agentic-scm-6915
   ```
2. **Read the member list.** This saves everyone, most recently active first, with tier and bio:
   ```
   node scrape_members.cjs members.json
   ```
   The Leaderboard isn't useful while almost everyone is Level 1, so "last active" is the best sign of who is active.
3. **Write `outbox.json`**: the chosen members, each with their own message:
   ```json
   [{"name": "Manish Gokani", "handle": "@manish-gokani-7604", "msg": "Hi Manish!\n\n..."}]
   ```
   Use `\n` for line breaks; they are typed as Shift+Enter, so paragraphs survive.
4. **Send #1 only**, then open that chat in Skool and check it:
   ```
   node send_dms.cjs outbox.json sendlog.json 1 1
   ```
5. **Send the rest.** This takes about 1.5–2 minutes per message. Keep the Chrome window open and the laptop awake; minimising is fine.
   ```
   node send_dms.cjs outbox.json sendlog.json 2 30
   ```
   If a message can't be confirmed, it stops and saves a screenshot. Re-running skips anyone already sent.

Run everything from this folder. It uses Playwright from `ERP-Agent-Blueprint/_video/node_modules` (run `npm install` there once). To use it with another community, set `SKOOL_GROUP` to that community's URL name.
