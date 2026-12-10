# Claude Code for Supply Chain: Premium Skool Companions (Production Bible)

Every free YouTube video `F-xx` in [01_FREE_YouTube_Use_Cases.md](01_FREE_YouTube_Use_Cases.md) has a premium companion lesson `P-xx` here. On top of that, there are 5 premium-only flagship systems (S1–S5) that members can only get inside Agentic SCM.

**The promise to members:** YouTube shows you how it works. Inside the community you get it **done, automated, adapted to your ERP, and built with help.**

**Release rule:** a P-xx lesson is published in Skool **before** its F-xx video goes public. All 26 videos launch together, so every P-xx lesson must be live before launch day. Then every YouTube CTA leads to something that's already there.

**Weekly lives (9 PM IST):** Tuesday is the **free community live**, open to everyone: questions, help when you're stuck, and talking with other members. Saturday is the **live build session**, where we build things live together. There are no release weeks: the "Live" line in each lesson below is a Saturday build idea, and the order is chosen later.

---

## Part 1. Skool setup

### 1.1 Classroom structure
| Course (Classroom) | Contents | Access now | Access after gating |
|---|---|---|---|
| **Claude Code for Supply Chain: Premium Builds** (new) | P01–P26, one module per video, grouped in sections that match the playlists | Open | Premium |
| **AI Agents for SCM: ERP, APIs & Databases** (existing) | Main course; P21/P22 link into it | Open | Premium |
| **5-Day Challenge** (existing shell) | S1 | — | Premium |
| **Advanced AI Automations for Supply Chain** (existing shell) | S2 + S3 | — | Premium |
| **Build an AI Supply Chain Control Tower** (existing shell) | S4 | — | Premium |
| **Monthly Live: AI Agent Builds** (existing shell) | Saturday live build recordings, plus Tuesday community live recordings (S5) | — | Premium |

The 4 existing VIP shells get filled by the flagship systems below, so the roadmap post becomes true over time.

### 1.2 Lesson template (every P-xx follows this)
| # | Section | Format |
|---|---|---|
| 1 | **Watch first:** link to the free F-xx video (members can skip if they've seen it) | Link |
| 2 | **The extended build:** the premium step-by-step | Video, 15–30 min (screen + your recorded voice) |
| 3 | **Downloads:** templates, scripts, prompt files, slash commands | Files attached to the lesson |
| 4 | **Make it automatic:** schedule it or trigger it | Short video + checklist |
| 5 | **Adapt it to your ERP:** where the same data comes from in SAP, Oracle, NetSuite, Dynamics and Excel | Text table |
| 6 | **When it breaks:** edge cases and fixes | Text |
| 7 | **Your task:** build it on your own data, post a screenshot in the community | Call to action |
| 8 | **Live help:** "Stuck? Bring it to Tuesday's community live (9 PM IST)" | Link to the calendar |

### 1.3 What premium always adds (the 5 layers)
1. **Ready-to-use files:** download, change one setting, run.
2. **Automation:** runs daily or weekly by itself, emails results.
3. **ERP adaptation:** the same workflow on SAP, Oracle, NetSuite, Dynamics, Odoo or Excel.
4. **Depth:** more scenarios, edge cases, approval steps, making it reliable.
5. **People:** Tuesday community live for help, Saturday live builds, feedback on your build, a community of peers.

---

## Part 2. Shared references (used by many lessons)

### 2.0 ERP priority (what members actually use, not what's free)
Every lesson covers ERPs in this order. A member paying $49/month should see **their** ERP treated as first-class, not an afterthought.

| Priority | ERP | Who uses it | How premium covers it (₹0 cost to us) |
|---|---|---|---|
| 1 | **SAP (S/4HANA / ECC)** | Large companies; strongest in Germany and Europe | Real export layouts (MB52, ME2N, MB51, VA05) + **SAP Business Accelerator Hub sandbox APIs** for live demos |
| 2 | **Oracle (Fusion Cloud / EBS / JD Edwards)** | Large enterprises; Gulf, US | Real export layouts (OTBI / BI Publisher style) + REST API patterns from Oracle's public docs |
| 3 | **Microsoft Dynamics 365 (BC / F&SCM)** | Mid-market manufacturing and distribution | **Business Central 30-day trial** for live demos; record all Dynamics content in one trial window |
| 4 | **NetSuite** | Mid-market, US | Saved Search export layouts + SuiteQL/REST patterns from public docs |
| 5 | **Odoo / ERPNext / Zoho / Tally** | Small companies; India | Live, open source on a laptop: the safe practice lab |
| ∞ | **Excel** | Everyone | The universal layer: every workflow runs from an export |

**Rules:**
- Lessons show the **SAP version first**.
- We never claim a live connection to a system we didn't actually connect to. The sandbox and trial demos say clearly what they are.
- Ask new members which ERP they use (welcome DM + "Start here" post). If the mix changes, change this order.

### 2.1 ERP data source reference
Typical places to get the same data. Confirm with your key user or IT, because setups differ.

| Data | SAP (ECC / S/4HANA) | Oracle (Fusion / EBS) | Dynamics 365 BC | NetSuite | Odoo / ERPNext |
|---|---|---|---|---|---|
| Stock on hand | MB52 / MMBE export to Excel; OData APIs (sandbox: api.sap.com) | OTBI inventory report export; REST API | Items list → Export to Excel; API | Saved Search (Items) → CSV; SuiteQL | API (`stock.quant` / `Bin`) |
| Purchase orders | ME2N / ME2M export; purchase order API | OTBI purchasing report; REST API | Purchase Orders → Excel; API | Saved Search (Transactions: PO) | API (`purchase.order` / `Purchase Order`) |
| Goods receipts | MB51 / ME2N history | Receiving report export | Posted receipts → Excel | Item Receipts search | API |
| Sales history | VA05 / sales reports / BW | OTBI order management export | Sales lines → Excel | Saved Search (Sales Orders) | API |
| Suppliers | XK03 / vendor list export (S/4: business partner) | Supplier export / REST | Vendors → Excel | Vendors search | API |

The **Excel-first path** works for everyone: export → put the file in the project folder → run the same command. API access is the upgrade path (taught in the main course).

### 2.2 Automation reference
| Need | Windows | Mac / Linux |
|---|---|---|
| Run a saved command on a schedule | Task Scheduler → action: `claude -p "/stockcheck"` in the project folder | `cron` with the same command |
| Run a plain script on a schedule | Task Scheduler → `python low_stock.py` | `cron` |
| Send the result by email | Outlook draft (safe default) or SMTP with an app password | SMTP |
| Safety | Restrict tools (`--allowedTools`) for scheduled runs; never put passwords in prompts; keep keys in `.env` | Same |

**Check the current Claude Code flags in the official docs before recording.** They change over time.

### 2.3 Standard downloads folder (shipped with P01, extended by each lesson)
```
agentic-scm-kit/
  CLAUDE.md                  ← company context template (P03)
  .claude/commands/          ← slash commands (/stockcheck, /chasesuppliers, …)
  .claude/skills/            ← Skills (supplier-followup, s-and-op-pack, …)
  scripts/                   ← low_stock.py, weekly_report.py, …
  templates/                 ← Excel/HTML report templates in Agentic SCM style
  data/                      ← Ridgeline sample data
  schedule/                  ← Task Scheduler XML + cron examples
  .env.example               ← where API keys go
```

---

## Part 3. Companion lessons P01–P26

### P01 · Setup Done Right + the Supply Chain Starter Kit
- **Extends:** F01 (setup)
- **Extended build:** set up the full `agentic-scm-kit` folder; troubleshooting installs on company laptops (proxy, permissions, PowerShell policy); using Claude Code inside VS Code/Cursor; safe permission settings.
- **Downloads:** the `agentic-scm-kit` zip, an install troubleshooting PDF, a "what to ask IT" email template.
- **Automation:** —
- **ERP adaptation:** where to save ERP exports so every command finds them.
- **When it breaks:** login loops, blocked installs, file path issues on OneDrive.
- **Your task:** post "✅ setup done + your ERP" in the community.
- **Live:** Saturday build idea (no fixed week), setup clinic.

### P02 · The Reusable Data Cleaner
- **Extends:** F02 (clean messy inventory file)
- **Extended build:** a `/cleandata` command with saved validation rules (units, naming, mandatory fields) for any export; a data quality score before and after.
- **Downloads:** `/cleandata` command, a rules template (Excel), a data quality scorecard template.
- **Automation:** run on every new export dropped into `data/inbox/`.
- **ERP adaptation:** typical dirty fields per ERP export (units, leading zeros in SAP material numbers, NetSuite internal IDs).
- **When it breaks:** huge files, merged cells, multiple header rows.
- **Your task:** run it on a real export; post your before/after quality score.
- **Live:** Saturday build idea (no fixed week).

### P03 · CLAUDE.md Template Library by Role
- **Extends:** F03 (CLAUDE.md)
- **Extended build:** layered context (company → team → personal); role templates for buyer, planner, warehouse, logistics and S&OP lead; KPI definitions everyone agrees on.
- **Downloads:** 5 role-based CLAUDE.md templates, a KPI glossary.
- **Automation:** —
- **ERP adaptation:** ERP-specific vocabulary sections (SAP: plant, storage location, material; NetSuite: location, item).
- **When it breaks:** contradictory rules, files getting too long.
- **Your task:** share your (anonymised) rules section.
- **Live:** Saturday build idea (no fixed week).

### P04 · Automatic Daily Low-Stock Email (Multi-Warehouse)
- **Extends:** F04 (low-stock alert)
- **Extended build:** multi-warehouse logic (transfer before you buy), a supplier MOQ rule, an email digest at 7 AM, history kept so you see trends.
- **Downloads:** `low_stock.py` (pro version), `/stockcheck`, an HTML email template, a Task Scheduler file.
- **Automation:** daily scheduled run → email to you or your team.
- **ERP adaptation:** stock + min/max sources per ERP (Part 2.1), SAP first; a live version on the SAP sandbox and in Dynamics 365.
- **When it breaks:** zero-usage items, new items without history, negative stock.
- **Your task:** get your first morning email; post a screenshot (numbers blurred).
- **Live:** Saturday build idea (no fixed week), built live.

### P05 · Monthly ABC-XYZ with Service Levels per Class
- **Extends:** F05 (ABC analysis)
- **Extended build:** auto-refresh each month; service level targets per cell; links into safety stock (P08); a "class changes" report (items moving A→B…).
- **Downloads:** ABC-XYZ script, a policy matrix template, a monthly class change report.
- **Automation:** 1st of every month.
- **ERP adaptation:** where to find consumption value; writing classes back (SAP ABC indicator in the material master; Dynamics/NetSuite item fields; Odoo/ERPNext tags).
- **When it breaks:** new products, returns, one-off big orders.
- **Your task:** post your ABC split (counts only).
- **Live:** Saturday build idea (no fixed week).

### P06 · Quarterly Excess & Obsolete Review Pack
- **Extends:** F06 (dead/slow stock)
- **Extended build:** a quarterly E&O pack for finance; supplier return request emails; a discount/liquidation list; provision estimate.
- **Downloads:** E&O pack template, a return-request email Skill, an action tracker.
- **Automation:** quarterly run + reminder.
- **ERP adaptation:** last movement date sources (SAP MB5M-style aging / MB51; NetSuite item aging saved search).
- **When it breaks:** seasonal items flagged wrongly, consignment stock.
- **Your task:** post your dead stock value as a % of total.
- **Live:** Saturday build idea (no fixed week).

### P07 · Auto-Refreshing Team Dashboard
- **Extends:** F07 (inventory dashboard)
- **Extended build:** the dashboard refreshes from the latest export or ERP; drill-downs; sharing options (SharePoint/Teams page, internal web share, PDF snapshot).
- **Downloads:** a dashboard template (Agentic SCM style + neutral style), a refresh script.
- **Automation:** daily refresh.
- **ERP adaptation:** swapping the data source from Excel to ERP API.
- **When it breaks:** large data, browser limits, sharing restrictions.
- **Your task:** post a screenshot of your dashboard.
- **Live:** Saturday build idea (no fixed week), built live.

### P08 · Safety Stock per Class + ERP Write-Back File
- **Extends:** F08 (reorder point & safety stock)
- **Extended build:** service level by ABC-XYZ class; lead time variability; the impact on stock value (what this change costs or saves); an upload file in ERP format.
- **Downloads:** calculator script, a parameter change approval sheet, upload templates (SAP mass-change file, Dynamics, NetSuite CSV, generic CSV).
- **Automation:** quarterly recalculation.
- **ERP adaptation:** where reorder point, safety stock and max live (SAP MRP views; Oracle item planning attributes; Dynamics reordering policy; NetSuite item reorder fields; Odoo/ERPNext reordering rules).
- **When it breaks:** intermittent demand, very long lead times.
- **Your task:** post how much stock value your new parameters change.
- **Live:** Saturday build idea (no fixed week).

### P09 · RFQ Pack + Weighted Supplier Scoring + Negotiation Brief
- **Extends:** F09 (compare quotes)
- **Extended build:** generate an RFQ pack to send; weighted scoring (price, lead time, quality, terms); a negotiation brief with target prices and arguments.
- **Downloads:** RFQ template, scoring model (Excel), a negotiation brief Skill.
- **Automation:** drop quotes in `quotes/inbox/` → comparison created.
- **ERP adaptation:** creating the winning PO/contract in the ERP.
- **When it breaks:** different units or currencies, missing fields in quotes.
- **Your task:** run it on a real RFQ.
- **Live:** Saturday build idea (no fixed week).

### P10 · Monthly Supplier Scorecards Sent to Suppliers
- **Extends:** F10 (supplier scorecard)
- **Extended build:** a one-page scorecard PDF per supplier; trends; a supplier risk score (performance + dependency + country); a review meeting agenda.
- **Downloads:** scorecard PDF template, risk score model, a supplier review agenda.
- **Automation:** monthly generation + emails drafted per supplier.
- **ERP adaptation:** PO and receipt history sources (Part 2.1).
- **When it breaks:** partial deliveries, changed promise dates.
- **Your task:** post your top supplier's OTIF.
- **Live:** Saturday build idea (no fixed week).

### P11 · PO Approval Workflow + Creating POs in Your ERP
- **Extends:** F11 (draft POs)
- **Extended build:** an approval step (approve/reject sheet), sending approved POs, and creating the POs in the ERP: live in Dynamics 365 (trial) and ERPNext; an upload-ready file for SAP.
- **Downloads:** approval sheet template, a PO email Skill, a PO creation script (Dynamics / ERPNext), a SAP PO upload template.
- **Automation:** daily: low stock → drafts → approval → send.
- **ERP adaptation:** PO creation options (SAP: upload file or purchase order API via IT; Oracle: FBDI/REST via IT; Dynamics: API; NetSuite: CSV import; Odoo/ERPNext: API).
- **When it breaks:** price changes, blocked suppliers, budget limits.
- **Your task:** approve your first auto-drafted PO.
- **Live:** Saturday build idea (no fixed week), built live.

### P12 · Auto-Chasing with an Escalation Sequence
- **Extends:** F12 (supplier follow-ups)
- **Extended build:** a 3-step sequence (reminder → firm → escalation to the supplier's manager); tracking who replied; a weekly "still open" summary.
- **Downloads:** follow-up Skill (pro), an escalation template set, a tracker.
- **Automation:** daily check + drafts; optional sending.
- **ERP adaptation:** where promised dates live; updating confirmed dates.
- **When it breaks:** partial shipments, wrong contacts.
- **Your task:** post how many hours of chasing this saved you.
- **Live:** Saturday build idea (no fixed week).

### P13 · Quarterly Spend Review Deck + Negotiation Targets
- **Extends:** F13 (spend analysis)
- **Extended build:** a board-style spend deck; savings tracking over time; category strategy suggestions; target list for negotiations.
- **Downloads:** spend deck template (PowerPoint), a savings tracker.
- **Automation:** quarterly.
- **ERP adaptation:** spend data sources; category mapping when the ERP lacks categories.
- **When it breaks:** currencies, credit notes, unclassified spend.
- **Your task:** post your top savings opportunity (no names).
- **Live:** Saturday build idea (no fixed week).

### P14 · Forecast Method Comparison + Forecast-to-Purchase Plan
- **Extends:** F14 (demand forecast)
- **Extended build:** compare 3 methods and pick the best per SKU automatically; turn the forecast into a 3-month purchase plan.
- **Downloads:** forecasting script (pro), a purchase plan template.
- **Automation:** monthly.
- **ERP adaptation:** loading forecasts into the ERP (SAP planned independent requirements via upload; Oracle/Dynamics demand forecast import; Odoo/ERPNext forecast).
- **When it breaks:** new products, promotions, short history.
- **Your task:** post your forecast accuracy (WAPE).
- **Live:** Saturday build idea (no fixed week).

### P15 · Weekly Anomaly Alert + Forecast Overrides
- **Extends:** F15 (demand anomalies)
- **Extended build:** a weekly alert email; suggested forecast overrides; customer-level explanations.
- **Downloads:** anomaly script (pro), an alert email template.
- **Automation:** weekly.
- **ERP adaptation:** sales data refresh per ERP.
- **When it breaks:** holidays, data gaps.
- **Your task:** share one anomaly you caught.
- **Live:** Saturday build idea (no fixed week).

### P16 · Branded S&OP PowerPoint + Monthly Commentary
- **Extends:** F16 (S&OP pack)
- **Extended build:** a real PowerPoint in your company template; month-over-month commentary; a decision log.
- **Downloads:** S&OP Skill, PowerPoint template, decision log.
- **Automation:** monthly, before the S&OP meeting.
- **ERP adaptation:** pulling all inputs automatically.
- **When it breaks:** missing inputs, late data.
- **Your task:** use it in your next S&OP.
- **Live:** Saturday build idea (no fixed week).

### P17 · Daily Delay Email + Customer Notifications
- **Extends:** F17 (late shipments)
- **Extended build:** a daily delay email; customer notification drafts for affected orders; carrier performance trend.
- **Downloads:** delay script (pro), customer notification templates.
- **Automation:** daily.
- **ERP adaptation:** shipment data from TMS, carrier portals or ERP delivery documents.
- **When it breaks:** missing ETAs, split shipments.
- **Your task:** post your carriers' on-time %.
- **Live:** Saturday build idea (no fixed week).

### P18 · Carrier Tender Pack + Monthly Freight Review
- **Extends:** F18 (freight cost)
- **Extended build:** a tender pack for carriers; scenario comparison; a monthly freight review.
- **Downloads:** tender template, a freight review template.
- **Automation:** monthly.
- **ERP adaptation:** freight cost data sources (invoices, TMS).
- **When it breaks:** accessorial charges, fuel surcharges.
- **Your task:** post your most expensive lane (no names).
- **Live:** Saturday build idea (no fixed week).

### P19 · Ongoing Master Data Quality Check + ERP Import File
- **Extends:** F19 (supplier master data)
- **Extended build:** a weekly data quality check for suppliers and items; an import file to fix records in the ERP; data ownership rules.
- **Downloads:** data quality Skill, import templates.
- **Automation:** weekly.
- **ERP adaptation:** mass update options per ERP.
- **When it breaks:** legitimate similar names, group companies.
- **Your task:** post your duplicate count before and after.
- **Live:** Saturday build idea (no fixed week).

### P20 · The Self-Running Monday Report
- **Extends:** F20 (weekly report)
- **Extended build:** fully scheduled: runs Sunday night, emails Monday 7 AM; custom KPIs; distribution list; archive.
- **Downloads:** weekly report script (pro), a schedule file, an email template.
- **Automation:** weekly, no clicks.
- **ERP adaptation:** automatic data pull per ERP.
- **When it breaks:** missing files, laptop asleep (how to run it on an always-on machine).
- **Your task:** post "my Monday report arrived by itself" ✅.
- **Live:** Saturday build idea (no fixed week), built live.

### P21 · Your ERP, Connected Properly
- **Extends:** F21 (Claude Code + SAP sandbox) → leads into the main course (which is built on Odoo; add a SAP module to it later)
- **Extended build:** a secure connection setup; read-only users; read and write patterns; links to the main course modules for APIs and databases.
- **Downloads:** connection templates, a security checklist for IT.
- **Automation:** —
- **ERP adaptation:** API options and what to ask IT for each ERP.
- **When it breaks:** auth errors, rate limits, field names.
- **Your task:** connect to your test or demo system.
- **Live:** Saturday build idea (no fixed week).

### P22 · Always-On ERP Assistant for Your Team
- **Extends:** F22 (talk to your ERP)
- **Extended build:** an assistant your team can ask through email or Teams/Slack; question logging; guardrails (read-only, cite sources).
- **Downloads:** assistant setup files, a guardrails checklist.
- **Automation:** always on.
- **ERP adaptation:** per-ERP helper functions.
- **When it breaks:** vague questions, permissions.
- **Your task:** post the best question your team asked it.
- **Live:** Saturday build idea (no fixed week).

### P23 · Invoice Disputes + ERP Posting File
- **Extends:** F23 (three-way match)
- **Extended build:** dispute email generation; a hold/release tracker; a posting file for approved invoices.
- **Downloads:** matching script (pro), dispute templates.
- **Automation:** daily invoice inbox processing.
- **ERP adaptation:** invoice verification flows (SAP MIRO context; NetSuite vendor bills).
- **When it breaks:** scanned PDFs, multi-PO invoices.
- **Your task:** post how many mismatches you caught.
- **Live:** Saturday build idea (no fixed week).

### P24 · The Agentic SCM Command Pack
- **Extends:** F24 (slash commands & Skills)
- **Extended build:** 20+ ready commands and Skills covering every workflow in this series; how to share them across a team.
- **Downloads:** the full command pack (updated monthly).
- **Automation:** —
- **ERP adaptation:** command variants per ERP.
- **When it breaks:** conflicting commands, version updates.
- **Your task:** post your own custom command.
- **Live:** Saturday build idea (no fixed week).

### P25 · Dynamics 365: Live API Connection, PO Creation + a Scheduled Stock Check
- **Extends:** F25 (Claude Code + Dynamics 365 Business Central)
- **Extended build:** the live API connection (register an app in Microsoft Entra ID, which is free in the trial tenant; grant Business Central API permissions; add the app in Business Central's "Microsoft Entra Applications" page); then creating purchase orders through the API with approval; a scheduled daily stock check; vendor performance from posted receipts.
- **Downloads:** BC connection template, PO creation script, a scheduled-check file.
- **Automation:** daily.
- **ERP adaptation:** differences between Business Central and Dynamics 365 Finance & Supply Chain (F&SCM uses different entities: what to ask IT for).
- **When it breaks:** API permissions, company IDs, trial expiry.
- **Your task:** post your first "below reorder point" result.
- **Live:** Saturday build idea (no fixed week).

### P26 · Your ERP Practice Lab (ERPNext)
- **Extends:** F26 (ERPNext on your laptop)
- **Extended build:** a full practice lab with the Ridgeline data loaded into ERPNext, so members can practise every lesson safely before touching their company's system. ERPNext only (the main course goes deep on Odoo).
- **Downloads:** ERPNext setup notes (frappe_docker, pinned version), `.wslconfig` example for 8 GB and 16 GB laptops, Ridgeline data import files per ERPNext doctype, a loader, a reset script, `/labcheck`.
- **Automation:** one command to rebuild the lab.
- **ERP adaptation:** how practice-lab skills map to SAP/Oracle/Dynamics/NetSuite at work.
- **When it breaks:** Docker on Windows, ports, memory on 8 GB laptops; fallback: ERPNext's free trial on Frappe Cloud (free trial only).
- **Your task:** post a screenshot of your running lab.
- **Live:** Tuesday 9 PM IST members' live for Docker/lab help; Saturday 9 PM IST live build idea: the P04 → P11 → P12 chain against the ERPNext lab.

---

## Part 4. Premium-only flagship systems (no free version)

### S1 · 5-Day Challenge: Build Your First SCM AI Agent
- **Fills:** the existing "5-Day Challenge" course shell
- **Built from:** P01 → P04 → P11 → P12 → P20
- **Format:** one lesson + one task per day; a live kick-off and a live demo day; a leaderboard of completions.
- **Outcome:** a working agent that checks stock, drafts POs, chases suppliers and sends a Monday report.
- **Run:** monthly as a cohort. The fixed start date creates urgency and a reason to join now.

### S2 · Procurement Agent
- **Fills:** "Advanced AI Automations for Supply Chain" (part 1)
- **Built from:** P09–P13 + P23
- **Outcome:** one agent handling quotes → POs → follow-ups → invoice matching → spend review, with approvals.

### S3 · Planning Copilot
- **Fills:** "Advanced AI Automations for Supply Chain" (part 2)
- **Built from:** P05, P08, P14, P15, P16
- **Outcome:** a monthly planning cycle: classify → forecast → detect anomalies → set parameters → S&OP pack.

### S4 · AI Supply Chain Control Tower
- **Fills:** the existing "Build an AI Supply Chain Control Tower" shell
- **Built from:** everything + P21/P22 (SAP APIs) and P25 (Dynamics); runs on the P26 practice lab for members without API access
- **Outcome:** one live view of stock, suppliers, shipments and alerts, with an assistant you can question; daily briefing email.
- **Format:** an 8-part build (matching the shell's 8 modules), one part per Saturday live build over 2 months.

### S5 · Monthly Live Builds library
- **Fills:** the "Monthly Live: AI Agent Builds" shell
- **Contents:** every Saturday live build recording, titled by what was built, with files attached, plus the Tuesday community live recordings.

---

## Part 5. What a member gets each month (the retention promise)
| Every month | Count |
|---|---|
| New premium companion lessons (with files) | ~12 |
| Saturday live builds (recorded into S5) | 4 |
| Tuesday community lives | 4 |
| Flagship progress (S1 cohort or S4 parts) | 1 cohort + 4 parts |
| Command pack update | 1 |

Post this as the monthly "What's new" update on the 1st of each month. It reminds paying members why they stay.

---

## Part 6. Production checklist per companion lesson
1. ☐ The extended build works on sample data AND on the relevant demo system (SAP sandbox → Dynamics trial → ERPNext/Odoo)
2. ☐ Download files tested from a clean folder (unzip → run)
3. ☐ Extended build video recorded (15–30 min) and edited
4. ☐ "Adapt to your ERP" table filled in (from Part 2.1 + lesson specifics)
5. ☐ "When it breaks" section written from real test failures
6. ☐ Lesson published in the right Skool module **before** the F-xx goes public
7. ☐ The member task post is ready to publish on release day
8. ☐ Saturday live build idea added to the build ideas list
