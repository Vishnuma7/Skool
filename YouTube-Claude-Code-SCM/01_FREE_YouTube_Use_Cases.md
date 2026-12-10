 # Claude Code for Supply Chain: Free YouTube Videos (Production Bible)

26 standalone videos, each complete and useful on its own. Each one links to a premium companion in Skool (`P-xx` in [02_PREMIUM_Skool_Companions.md](02_PREMIUM_Skool_Companions.md)).

**The rule for every video:** a viewer can do this at work after watching, without joining anything. Premium adds templates, automation, ERP-specific versions and live help. It never adds the "missing half" of the video.

---

## Part 1. Standards that apply to every video

### 1.1 Format
| Item | Standard |
|---|---|
| Length | 8–12 min (F01 setup: max 10 min) |
| Resolution | 1920×1080, 30 fps; screen zoomed to 125–150% so text is readable on mobile |
| Voice | **Fish Audio clone of Adithyan's own voice** for all narration (decided 9 Dec 2026); real face (webcam) for intro and outro |
| Screen recording | Real time, on the real system, driven to feel human: typed character by character, real loading, natural mouse movement, small natural mistakes kept. Normal playback speed; long waits cut to a few seconds with a "sped up" label |
| Captions | Burned-in key phrases (Remotion) and an uploaded SRT file |
| Publishing | **All 26 published at once** as one playlist, in the order in 1.10 |
| Live sessions | **Tuesday 9 PM IST:** free community live, open to everyone (questions, help, engagement) · **Saturday 9 PM IST:** live build session, members only |
| Colours | Cream `#FDFBF8`, orange `#E8622C`, ink `#141414`, soft orange `#FDE7DC` (full palette: bright orange `#EE5F24`, peach `#F7B08C`, muted text `#6E6863`, border `#F0D9CC`, cards `#FFFFFF`; CTA gradient `#EE7440` → `#D9521E`; success `#2E9E5B` on `#E7F5EC`, alert `#C23B12` on `#FDE3DA`). Headlines Playfair Display 800, body Inter |

### 1.2 Video structure (every video follows this)
| # | Part | Who | Time |
|---|---|---|---|
| 1 | **Hook:** show the finished result first, then one line naming the problem | Screen + voice | 0:00–0:20 |
| 2 | **Intro:** "I'm Adithyan, I build AI agents for supply chain. Today…" | Face | 0:20–0:35 |
| 3 | **Why it matters:** the manual way and the hours it costs | Screen + voice | 0:35–1:30 |
| 4 | **What you need:** tools and sample file (link in description) | Screen + voice | 1:30–2:00 |
| 5 | **The build:** the exact prompts typed into Claude Code, step by step | Screen + voice | 2:00–9:00 |
| 6 | **Result + "use it Monday morning"** | Screen + voice | 9:00–9:40 |
| 7 | **Outro + CTA:** premium upgrade, Saturday live builds, next video | Face | 9:40–10:10 |

### 1.3 Standard outro script (adapt the bracketed part)
> Outro shape (v3, wording varies per video): one-line result · one-line premium extra (from the P-xx line) · "inside Agentic SCM, link in the description, 7-day free trial" · live mention (odd videos: free community live, Tuesday at 9 PM IST; even videos: members build live, Saturday at 9 PM IST) · "Next: [Fn+1 teaser]". The intro never repeats the hook. Full text: Agentic_SCM_OnCamera_Intros_Outros_v3.docx.

### 1.4 Standard intro script (record 10 variations in one batch)
> "Hi, I'm Adithyan. I build AI agents for supply chain teams, no coding needed. In this video, [one-line promise]. Let's go."

### 1.5 Standard description (unique part first, then the footer)
```
[2 unique lines from the video's entry: these show in search]

📂 Sample data used in this video: [link]
🧠 Prompts from this video: in the pinned comment

⏱ Chapters
[from the video's entry]

🚀 Want the full version? Templates, automation, SAP/Oracle/NetSuite versions
and weekly live builds are inside Agentic SCM (7-day free trial):
https://www.skool.com/agentic-scm-6915/about

▶️ Full playlist, Claude Code for Supply Chain: [playlist link]
🌐 https://agenticscm.org

Requirements: Claude Code needs a paid Claude plan (Pro or above) or API credits.
Sample data is fictional ("Ridgeline Industrial Supply").

#ClaudeCode #SupplyChain #AIAgents
```

### 1.6 Standard metadata
| Field | Value |
|---|---|
| Category | Education |
| Audience | Not made for kids |
| Altered or synthetic content | **Yes** (the narration is a Fish Audio clone of Adithyan's voice) |
| Language | English; upload English SRT |
| Default tags (+ the video's own tags) | claude code, claude ai, supply chain, ai agents, supply chain ai, no code ai, ai for supply chain, agentic scm |
| End screen | Next video (from the entry) + Subscribe + playlist |
| Cards | 2:00 → F01 (setup) for every video except F01 |
| Pinned comment | The prompts used in the video + the Skool link |

### 1.7 Thumbnail standard
Cream background, one big orange keyword, max 4 words, Adithyan's face (cutout) on the right, a small "Claude Code" chip at the top left. Built from the Remotion still template.

### 1.8 Sample dataset: "Ridgeline Industrial Supply" (fictional industrial parts distributor)
Generated once and reused in every video. Shared as a public download (zip).

| File | Columns | Size |
|---|---|---|
| `inventory.xlsx` | sku, description, category, warehouse, on_hand, unit_cost, avg_daily_usage, lead_time_days, min_qty, max_qty, last_movement_date | 400 SKUs, 3 warehouses |
| `sales_history.csv` | date, sku, qty, customer, region, unit_price | 24 months daily |
| `purchase_orders.csv` | po_number, supplier_id, sku, qty, unit_price, order_date, promised_date, received_date, received_qty | 1,800 lines |
| `suppliers.csv` | supplier_id, name, country, contact_name, contact_email, payment_terms, lead_time_days | 25 suppliers |
| `quotes/` | 3 supplier quotes for the same 12 items, in different formats (PDF, Excel, email text) | 3 files |
| `shipments.csv` | shipment_id, carrier, origin, destination, ship_date, eta, delivered_date (blank = still in transit), cost, weight_kg | 900 rows |
| `invoices/` | 6 supplier invoice PDFs (2 with deliberate mismatches) | 6 files |
| `supplier_items.csv` | supplier_id, sku, moq, price, lead_time_days (which supplier sells what, at what MOQ) | 900 rows |
| `suppliers_messy.csv` | the 25 suppliers typed 60 different ways (case, abbreviations, typos, extra spaces) | 60 rows |
| `inventory_last_week.xlsx` | same layout as inventory.xlsx, one week earlier (for week-over-week comparisons) | 400 SKUs |
| `item_master_messy.xlsx` | duplicate SKUs, mixed units, typos, missing fields | 600 rows |
| `erp_exports/` | **The same Ridgeline data laid out like real ERP exports:** SAP (MB52 stock, ME2N POs), Oracle (OTBI-style inventory/PO reports), Dynamics 365 (Excel export), NetSuite (Saved Search CSV) | 1 set per ERP |

**ERP priority across all videos:** SAP → Oracle → Dynamics 365 → NetSuite → open-source (Odoo/ERPNext). Excel works for everyone. When a video shows "export from your ERP", it shows the **SAP layout first**, then mentions the others.

The data has deliberate stories so the videos have something to discover: 3 SKUs going below minimum, 1 unreliable supplier, a demand spike in month 19, dead stock in warehouse C, one expensive freight lane.

### 1.9 Playlists
| Playlist | Videos |
|---|---|
| ⭐ Claude Code for Supply Chain (master, all videos) | F01–F26 |
| Getting started | F01–F03 |
| Inventory | F04–F08 |
| Procurement | F09–F13 |
| Demand & planning | F14–F16 |
| Logistics | F17–F19 |
| Reporting & ERP | F20–F26 (ERP order: SAP F21–F22 → Dynamics F25 → open source F26) |

### 1.10 Playlist order (all 26 published at once)
The master playlist runs **F01 → F26 in number order**. The numbers already follow the topics (getting started, inventory, procurement, planning, logistics, reporting and ERP), and every outro teases the next number, with its end screen pointing to it (fixed 9 Dec 2026; before that the teasers followed the old 9-week release plan).

The Saturday live builds (members-only, 9 PM IST) build the **premium versions** of these themes, in an order chosen later. Help and questions go to the free Tuesday community live (9 PM IST, open to everyone).

---

## Part 2. The videos

Each entry: **title** (≤70 characters), **thumbnail**, **hook**, **for / problem**, **result**, **needs**, **build steps with the exact prompts**, **chapters**, **description (unique lines)**, **tags**, **premium link**, **end screen**, **LinkedIn clip** (the best 60–90 seconds).

---

### F01 · Claude Code for Supply Chain: Setup in 10 Minutes (No Coding)
- **Playlist:** Getting started · **Premium:** P01
- **Thumbnail:** "SETUP IN 10 MIN" · terminal on the left, face on the right
- **Hook:** "By the end of this video, Claude will be reading your inventory file and answering questions about it, and you won't write a single line of code."
- **For / problem:** supply chain people who've heard of Claude Code but think it's only for developers.
- **Result:** Claude Code installed, a project folder created, and the first question answered from `inventory.xlsx`.
- **Needs:** Claude Pro (or above), a Windows or Mac laptop, the sample data zip.
- **Build steps:**
  1. Install Claude Code using the official installer from claude.ai/code (on Windows, install Git for Windows first if the installer asks for it). **Check the current command on the day of recording.**
  2. Create the folder `ridgeline-supply-chain`, put the sample data in it, open a terminal there, and type `claude`.
  3. Log in with the Claude account.
  4. First prompt: `Look at inventory.xlsx and tell me in plain English what's in this file.`
  5. Second prompt: `Which 10 items have the lowest stock compared to their daily usage?`
  6. Explain permissions: Claude asks before running anything, and you approve.
- **Chapters:** 0:00 What we'll build · 0:35 What Claude Code is · 1:30 What you need · 2:00 Install · 4:00 Your first project folder · 5:30 First question · 7:30 Lowest stock items · 9:00 Staying safe: permissions · 9:40 Next steps
- **Description:** "Set up Claude Code for supply chain work in 10 minutes, no coding needed. By the end, Claude reads your inventory file and answers real questions about it."
- **Tags:** claude code setup, claude code tutorial, claude code for beginners, install claude code
- **Premium:** P01, setup troubleshooting + the "Supply Chain Starter Kit" folder
- **End screen:** F02
- **LinkedIn clip:** step 5, Claude listing the 10 riskiest items.

---

### F02 · Clean a Messy Inventory File with Claude Code
- **Playlist:** Getting started · **Premium:** P02
- **Thumbnail:** "MESSY → CLEAN" · before/after spreadsheet
- **Hook:** "600 rows of duplicate SKUs, mixed units and typos, cleaned in under 2 minutes."
- **For / problem:** anyone who spends hours fixing exported ERP data before they can use it.
- **Result:** `item_master_clean.xlsx` + a change log showing every fix.
- **Needs:** `item_master_messy.xlsx`
- **Build steps:**
  1. `Analyse item_master_messy.xlsx and list every data quality problem you find, grouped by type.`
  2. `Fix these problems: mark duplicate SKUs and propose one merged record per group (keep the originals in the change log), standardise units to EA/KG/M, fix obvious typos in descriptions, and flag rows with missing cost. Don't delete anything.`
  3. `Save the result as item_master_clean.xlsx and create a change_log.xlsx listing every change with before and after values.`
  4. Open both files and spot-check 3 rows.
- **Chapters:** 0:00 Before & after · 0:35 Why dirty data costs you · 2:00 Finding the problems · 4:30 Fixing them safely · 7:00 The change log · 8:30 Checking the result · 9:30 Next
- **Description:** "Clean a messy item master (duplicates, mixed units, typos) with Claude Code in minutes, with a full change log so you can trust every fix."
- **Tags:** data cleaning ai, clean excel with ai, master data cleansing, inventory data quality
- **Premium:** P02, a reusable "data cleaner" for any export + validation rules
- **End screen:** F03
- **LinkedIn clip:** the before/after scroll.

---

### F03 · Teach Claude Your Business: CLAUDE.md for Supply Chain
- **Playlist:** Getting started · **Premium:** P03
- **Thumbnail:** "TEACH CLAUDE YOUR BUSINESS"
- **Hook:** "Stop explaining your warehouse, suppliers and rules every time. Write it once, and Claude remembers it forever."
- **For / problem:** people re-typing the same context into every AI chat.
- **Result:** a `CLAUDE.md` with company context, units, KPIs, reorder rules and report style. Claude follows it automatically.
- **Needs:** the project folder from F01.
- **Build steps:**
  1. Run `/init` and explain what CLAUDE.md is.
  2. `Interview me with 10 questions about my company's supply chain, then write a CLAUDE.md from my answers.` (Answer as Ridgeline.)
  3. Add rules: "Always show money in USD", "A stockout risk means cover below lead time", "Reports: summary first, then table".
  4. Test: ask the F01 question again and show that the answer now follows the rules.
- **Chapters:** 0:00 Claude that knows your business · 0:35 The problem with re-explaining · 2:00 What CLAUDE.md is · 3:00 Let Claude interview you · 6:00 Adding your rules · 8:00 Before vs after · 9:30 Next
- **Description:** "Give Claude Code permanent knowledge of your supply chain (warehouses, KPIs, rules) with one CLAUDE.md file, so every answer fits your business."
- **Tags:** claude.md, claude code memory, claude code context, ai for business rules
- **Premium:** P03, a full CLAUDE.md template library by role (buyer, planner, warehouse, logistics)
- **End screen:** F04
- **LinkedIn clip:** the before vs after answer.

---

### F04 · Low-Stock Alert from Excel in 5 Minutes
- **Playlist:** Inventory · **Premium:** P04
- **Thumbnail:** "STOCK ALERT IN 5 MIN" · red alert icon
- **Hook:** "Every morning, before you open your laptop, you'll know exactly what's about to run out."
- **For / problem:** planners and buyers checking stock by hand every day.
- **Result:** a `low_stock_report.html` listing items below minimum or with cover shorter than lead time, colour-coded, with suggested order quantities.
- **Needs:** `inventory.xlsx`
- **Build steps:**
  1. `Using inventory.xlsx, find every item where on_hand is below min_qty, or where days of cover (on_hand / avg_daily_usage) is less than lead_time_days.`
  2. `For each one, suggest an order quantity to bring it up to max_qty.`
  3. `Create low_stock_report.html: red for already below minimum, amber for at risk within lead time, sorted by urgency, with a summary at the top.`
  4. `Turn this into a script I can rerun any day: low_stock.py, reading the latest inventory.xlsx.`
  5. Run the script again to prove it's repeatable.
- **Chapters:** 0:00 The morning alert · 0:35 Checking stock by hand · 2:00 Defining "low stock" · 3:30 Finding the risky items · 5:30 Order suggestions · 6:30 A report you can read · 8:00 Make it repeatable · 9:30 Next
- **Description:** "Build a low-stock alert from your Excel inventory with Claude Code: items below minimum, days of cover and suggested order quantities, in one rerunnable report."
- **Tags:** low stock alert, inventory alert excel, reorder report, stockout prevention, inventory management ai
- **Premium:** P04, the automatic daily email, multi-warehouse version and ERP versions
- **End screen:** F05
- **LinkedIn clip:** the colour-coded report appearing.

---

### F05 · ABC Analysis of Your Inventory, Automatically
- **Playlist:** Inventory · **Premium:** P05
- **Thumbnail:** "ABC IN 2 MIN"
- **Hook:** "20% of your items drive 80% of your money. Here's how to find them in 2 minutes."
- **For / problem:** inventory managers who need to prioritise but never have time for a proper ABC.
- **Result:** an ABC (value) + XYZ (demand variability) classification, a Pareto chart and a recommended policy per class.
- **Needs:** `inventory.xlsx`, `sales_history.csv`
- **Build steps:**
  1. `Calculate annual consumption value per SKU from sales_history.csv and unit_cost in inventory.xlsx.`
  2. `Classify SKUs as A (top 80% of value), B (next 15%), C (last 5%). Show counts and value share.`
  3. `Add an XYZ classification based on the coefficient of variation of monthly demand.`
  4. `Create abc_analysis.html with a Pareto chart, the ABC-XYZ matrix, and a recommended review policy for each cell.`
- **Chapters:** 0:00 The 80/20 of inventory · 0:35 Why ABC matters · 2:00 Consumption value · 4:00 ABC classes · 5:30 Adding XYZ · 7:30 The matrix and policies · 9:30 Next
- **Description:** "Run a full ABC-XYZ inventory analysis with Claude Code: Pareto chart, classification matrix and policies, straight from your sales and stock data."
- **Tags:** abc analysis, abc xyz analysis, inventory classification, pareto analysis inventory
- **Premium:** P05, a monthly auto-refresh + safety stock per class
- **End screen:** F06
- **LinkedIn clip:** the Pareto chart and the matrix.

---

### F06 · Find Dead and Slow-Moving Stock
- **Playlist:** Inventory · **Premium:** P06
- **Thumbnail:** "$ STUCK ON SHELVES"
- **Hook:** "There's money sitting on your shelves doing nothing. Let's find exactly how much."
- **For / problem:** finance and ops teams chasing excess and obsolete stock.
- **Result:** a dead/slow stock report: value tied up, by warehouse and category, with action suggestions (return, discount, transfer, write-off).
- **Needs:** `inventory.xlsx`, `sales_history.csv`
- **Build steps:**
  1. `Find SKUs with no movement in 180+ days (dead) and with less than 1 month of sales in the last 12 months relative to stock (slow).`
  2. `Calculate the value tied up per warehouse and category.`
  3. `Check if a slow item in one warehouse is selling in another, and suggest transfers.`
  4. `Make dead_stock_report.html with totals at the top and an action column.`
- **Chapters:** 0:00 Money on the shelf · 0:35 The cost of dead stock · 2:00 Defining dead vs slow · 4:00 Value tied up · 6:00 Transfer opportunities · 7:30 Action report · 9:30 Next
- **Description:** "Find dead and slow-moving stock with Claude Code, see exactly how much cash is tied up, and get suggested actions per item."
- **Tags:** dead stock, slow moving inventory, excess inventory, obsolete stock analysis
- **Premium:** P06, a quarterly review pack + a supplier-return email generator
- **End screen:** F07
- **LinkedIn clip:** the total value of dead stock appearing.

---

### F07 · Build an Inventory Dashboard from a Spreadsheet
- **Playlist:** Inventory · **Premium:** P07
- **Thumbnail:** "EXCEL → DASHBOARD"
- **Hook:** "From a boring spreadsheet to a live dashboard you can send your manager, in one conversation."
- **For / problem:** people building the same Excel charts every week.
- **Result:** a single-file `dashboard.html`: KPIs (stock value, items at risk, dead stock, turns), charts by warehouse and category, filters.
- **Needs:** `inventory.xlsx`, `sales_history.csv`
- **Build steps:**
  1. `Build a single-file HTML dashboard from inventory.xlsx and sales_history.csv with 4 KPI cards: total stock value, items at risk, dead stock value, inventory turns.`
  2. `Add charts: stock value by warehouse, by category, and a 12-month sales trend.`
  3. `Add a filter for warehouse and category.`
  4. `Use a cream background and orange accents.` (Show restyling.)
  5. Open it in the browser and click through.
- **Chapters:** 0:00 The dashboard · 0:35 The weekly Excel grind · 2:00 KPI cards · 4:00 Charts · 6:00 Filters · 7:30 Styling it · 8:30 Sharing it · 9:30 Next
- **Description:** "Turn your inventory spreadsheet into an interactive dashboard with Claude Code: KPI cards, charts and filters in one HTML file you can share."
- **Tags:** inventory dashboard, excel to dashboard, ai dashboard, supply chain dashboard
- **Premium:** P07, the auto-refreshing dashboard + a hosted version for your team
- **End screen:** F08
- **LinkedIn clip:** clicking the filters.

---

### F08 · Reorder Point and Safety Stock Calculator
- **Playlist:** Inventory · **Premium:** P08
- **Thumbnail:** "STOP GUESSING MIN/MAX"
- **Hook:** "Your min and max levels were probably set years ago. Let's recalculate all 400 in a minute."
- **For / problem:** planners using outdated or gut-feel min/max levels.
- **Result:** recommended safety stock, reorder point and max per SKU, compared with the current settings, plus the biggest changes.
- **Needs:** `inventory.xlsx`, `sales_history.csv`, `purchase_orders.csv` (actual lead times)
- **Build steps:**
  1. `Calculate average and standard deviation of daily demand per SKU from the last 12 months.`
  2. `Calculate actual average lead time and its variability per SKU from purchase_orders.csv.`
  3. `Compute safety stock for a 95% service level, the reorder point and a suggested max. Explain the formula in plain English.`
  4. `Compare with current min_qty/max_qty and list the 20 biggest differences.`
- **Chapters:** 0:00 Outdated min/max · 0:35 Why it matters · 2:00 Demand variability · 3:30 Real lead times · 5:00 Safety stock explained · 7:00 Current vs recommended · 9:00 Using it · 9:30 Next
- **Description:** "Recalculate safety stock and reorder points for every item with Claude Code, using your real demand and real supplier lead times."
- **Tags:** safety stock calculation, reorder point, min max inventory, inventory optimization
- **Premium:** P08, service level per ABC class + a write-back file for the ERP
- **End screen:** F09
- **LinkedIn clip:** the "current vs recommended" table.

---

### F09 · Compare Supplier Quotes in 2 Minutes
- **Playlist:** Procurement · **Premium:** P09
- **Thumbnail:** "3 QUOTES → 1 ANSWER"
- **Hook:** "Three suppliers, three different formats, one PDF, one Excel, one email. Compared side by side in 2 minutes."
- **For / problem:** buyers copying quote data into comparison sheets by hand.
- **Result:** a comparison table (unit price, total, lead time, payment terms, MOQ) + a recommendation with reasoning.
- **Needs:** the `quotes/` folder
- **Build steps:**
  1. `Read all three quotes in the quotes folder and extract item, unit price, MOQ, lead time and payment terms for each supplier.`
  2. `Build a side-by-side comparison table and save it as quote_comparison.xlsx.`
  3. `Recommend a supplier per item, considering price, lead time and terms. Explain why.`
  4. `Draft a short email to the winning supplier asking to confirm price and delivery.`
- **Chapters:** 0:00 Three quotes, one answer · 0:35 The copy-paste problem · 2:00 Reading different formats · 4:30 Side-by-side table · 6:30 The recommendation · 8:00 Confirmation email · 9:30 Next
- **Description:** "Compare supplier quotes from PDFs, Excel files and emails with Claude Code, and get a side-by-side table plus a reasoned recommendation."
- **Tags:** supplier quote comparison, procurement ai, rfq comparison, bid analysis
- **Premium:** P09, an RFQ pack generator + weighted scoring + negotiation brief
- **End screen:** F10
- **LinkedIn clip:** three files becoming one table.

---

### F10 · Supplier Performance Scorecard from PO History
- **Playlist:** Procurement · **Premium:** P10
- **Thumbnail:** "WHO'S REALLY ON TIME?"
- **Hook:** "One of your suppliers is quietly late 40% of the time. Your PO history already knows who."
- **For / problem:** procurement teams with no real supplier KPIs.
- **Result:** a scorecard per supplier (on-time %, in-full %, OTIF, average delay, price variance), a ranking, and the worst performers flagged.
- **Needs:** `purchase_orders.csv`, `suppliers.csv`
- **Build steps:**
  1. `From purchase_orders.csv, calculate per supplier: on-time %, in-full %, OTIF %, average days late.`
  2. `Add price variance: how much each supplier's unit price changed over 12 months.`
  3. `Rank suppliers and flag anyone below 85% OTIF.`
  4. `Create supplier_scorecard.html with a ranking table and a trend line for the worst 3.`
- **Chapters:** 0:00 The late supplier · 0:35 Why you need KPIs · 2:00 OTIF explained · 4:00 Calculating it · 6:00 Price variance · 7:30 Ranking & flags · 9:30 Next
- **Description:** "Build a supplier performance scorecard (OTIF, delays, price variance) from your purchase order history with Claude Code."
- **Tags:** supplier scorecard, otif, supplier performance, vendor rating, procurement kpi
- **Premium:** P10, a monthly scorecard emailed to each supplier + a risk score
- **End screen:** F11
- **LinkedIn clip:** the ranking with the red-flagged supplier.

---

### F11 · Draft Purchase Orders from Low Stock Automatically
- **Playlist:** Procurement · **Premium:** P11
- **Thumbnail:** "LOW STOCK → PO DRAFTS"
- **Hook:** "From 'we're running low' to ready-to-send purchase orders, grouped by supplier, in one step."
- **For / problem:** buyers manually turning stock reports into POs.
- **Result:** draft POs (one per supplier) as Excel/PDF with item, quantity, last price and needed-by date, ready for approval.
- **Needs:** `inventory.xlsx`, `suppliers.csv`, `purchase_orders.csv` (last price), the F04 output
- **Build steps:**
  1. `Take the items from low_stock_report and group them by preferred supplier (the last supplier used in purchase_orders.csv).`
  2. `For each supplier, create a draft PO with the item, suggested qty (round up to the MOQ in supplier_items.csv), last unit price and needed-by date (today + lead time).`
  3. `Save each as a PDF in po_drafts/, and a summary sheet with the total value per supplier.`
  4. Show a human approval step: the review before anything is sent.
- **Chapters:** 0:00 Running low → POs · 0:35 The manual way · 2:00 Grouping by supplier · 4:00 Quantities & prices · 6:00 PO PDFs · 8:00 Approve before sending · 9:30 Next
- **Description:** "Turn low-stock items into draft purchase orders grouped by supplier with Claude Code, ready for your approval."
- **Tags:** purchase order automation, auto po, procurement automation, replenishment
- **Premium:** P11, approval workflow + sending + creating POs in the ERP (SAP upload file, Dynamics 365 live)
- **End screen:** F12
- **LinkedIn clip:** the folder filling with PO PDFs.

---

### F12 · Write Supplier Follow-Up Emails for Late POs
- **Playlist:** Procurement · **Premium:** P12
- **Thumbnail:** "CHASE SUPPLIERS IN 1 CLICK"
- **Hook:** "Chasing late suppliers takes hours every week. Let's write all of those emails in 30 seconds."
- **For / problem:** buyers writing the same "where is my order?" emails all day.
- **Result:** one personalised email per supplier listing their overdue lines, tone adjusted to how late they are, saved as drafts.
- **Needs:** `purchase_orders.csv`, `suppliers.csv`
- **Build steps:**
  1. `Find all PO lines past their promised_date and not fully received.`
  2. `Group by supplier and write one email each, listing the PO numbers, items, quantities and days late. Polite if under 7 days late, firmer if over 14.`
  3. `Save them as .eml drafts in followups/ with the header X-Unsent: 1, so Outlook opens each one as an editable draft I can send.`
  4. Open one in Outlook to show it's ready.
- **Chapters:** 0:00 Hours of chasing · 0:35 Finding overdue lines · 2:30 One email per supplier · 5:00 Adjusting the tone · 7:00 Ready-to-send drafts · 9:30 Next
- **Description:** "Generate personalised follow-up emails for every late purchase order with Claude Code, grouped by supplier, with the tone matched to the delay."
- **Tags:** supplier follow up email, late purchase orders, expediting, procurement emails ai
- **Premium:** P12, auto-sending + reply tracking + an escalation sequence
- **End screen:** F13
- **LinkedIn clip:** the emails appearing one by one.

---

### F13 · Spend Analysis: Where Your Money Really Goes
- **Playlist:** Procurement · **Premium:** P13
- **Thumbnail:** "WHERE'S THE MONEY GOING?"
- **Hook:** "You're buying the same item from 4 suppliers at 4 different prices. Let's find every case."
- **For / problem:** procurement managers without spend visibility.
- **Result:** a spend cube (by supplier, category, month), price inconsistencies, consolidation opportunities and estimated savings.
- **Needs:** `purchase_orders.csv`, `inventory.xlsx` (categories), `suppliers.csv`
- **Build steps:**
  1. `Summarise total spend by supplier, category and month for the last 12 months.`
  2. `Find items bought from more than one supplier and the price difference between them.`
  3. `Estimate savings if each item had been bought at its lowest price.`
  4. `Create spend_analysis.html with the top 10 savings opportunities.`
- **Chapters:** 0:00 Same item, 4 prices · 0:35 Why spend visibility matters · 2:00 The spend cube · 4:30 Price inconsistencies · 6:30 Savings estimate · 8:00 Top 10 opportunities · 9:30 Next
- **Description:** "Run a procurement spend analysis with Claude Code: spend by supplier and category, price inconsistencies and real savings opportunities."
- **Tags:** spend analysis, procurement savings, spend cube, cost reduction procurement
- **Premium:** P13, a quarterly spend review deck + negotiation targets
- **End screen:** F14
- **LinkedIn clip:** the savings number.

---

### F14 · Simple Demand Forecast from Sales History
- **Playlist:** Demand & planning · **Premium:** P14
- **Thumbnail:** "FORECAST IN 5 MIN"
- **Hook:** "No expensive planning software. Just your sales history and a forecast you can explain to your boss."
- **For / problem:** planners forecasting in Excel or by gut feel.
- **Result:** a 3-month forecast per SKU (moving average + seasonality), accuracy on the last 3 months (backtest), and a chart for the top items.
- **Needs:** `sales_history.csv`
- **Build steps:**
  1. `Aggregate sales_history.csv to monthly demand per SKU.`
  2. `Forecast the next 3 months using a seasonal method suitable for 24 months of data. Explain it simply.`
  3. `Test it: hide the last 3 months, forecast them, and show accuracy per SKU as WAPE (weighted error, which works even when some months have zero sales).`
  4. `Chart actual vs forecast for the top 10 items in forecast.html.`
- **Chapters:** 0:00 A forecast you can explain · 0:35 Forecasting by gut feel · 2:00 Monthly demand · 3:30 The method · 5:30 Testing accuracy · 7:30 Charts · 9:30 Next
- **Description:** "Build a simple, explainable demand forecast from your sales history with Claude Code, including a backtest so you know how accurate it is."
- **Tags:** demand forecasting, sales forecast ai, demand planning, forecast accuracy
- **Premium:** P14, method comparison + forecast-to-purchase plan
- **End screen:** F15
- **LinkedIn clip:** the actual vs forecast chart.

---

### F15 · Spot Demand Spikes and Anomalies Before They Hurt
- **Playlist:** Demand & planning · **Premium:** P15
- **Thumbnail:** "CATCH THE SPIKE"
- **Hook:** "Month 19, something weird happened to demand. Let's catch things like this automatically."
- **For / problem:** planners who find out about demand changes too late.
- **Result:** a list of anomalies (spikes, drops, new trends) per SKU and customer, with the likely cause, as an alert report.
- **Needs:** `sales_history.csv`
- **Build steps:**
  1. `Find unusual weeks or months per SKU: demand more than 2 standard deviations from normal.`
  2. `For each anomaly, check whether one customer or region caused it.`
  3. `Separate one-off spikes from real trend changes.`
  4. `Create anomaly_report.html, most important first, with a suggested action for each.`
- **Chapters:** 0:00 The month-19 mystery · 0:35 Why late detection hurts · 2:00 What "unusual" means · 4:00 Finding the cause · 6:00 Spike vs trend · 7:30 The alert report · 9:30 Next
- **Description:** "Detect demand spikes, drops and trend changes in your sales data with Claude Code, and find which customer or region caused them."
- **Tags:** demand anomaly detection, demand sensing, sales spikes, supply chain analytics
- **Premium:** P15, a weekly automatic anomaly email + forecast override suggestions
- **End screen:** F16
- **LinkedIn clip:** the chart with the spike circled and the cause explained.

---

### F16 · Build Your S&OP Meeting Pack in Minutes
- **Playlist:** Demand & planning · **Premium:** P16
- **Thumbnail:** "S&OP PACK IN MINUTES"
- **Hook:** "The S&OP pack that takes your team two days, built in minutes."
- **For / problem:** S&OP leads assembling monthly packs by hand.
- **Result:** a 6-slide-style HTML/PDF pack: demand vs forecast, supply risks, inventory health, supplier issues, decisions needed.
- **Needs:** all sample files (+ outputs of F04, F10, F14 if available)
- **Build steps:**
  1. `Using all the data, prepare an S&OP pack: 1) demand vs last forecast, 2) next 3 months outlook, 3) supply risks, 4) inventory health, 5) supplier issues, 6) decisions needed.`
  2. `Make it one page per section, executive style: headline first, then evidence.`
  3. `Export to sop_pack.pdf.`
  4. Show editing: `Make section 6 more specific with numbers.`
- **Chapters:** 0:00 Two days → minutes · 0:35 The monthly pack grind · 2:00 The structure · 3:30 Building each section · 7:00 Executive style · 8:00 Export & edit · 9:30 Next
- **Description:** "Generate a full S&OP meeting pack (demand, supply risks, inventory health, decisions) from your data with Claude Code."
- **Tags:** s&op, sales and operations planning, s&op meeting, planning automation
- **Premium:** P16, a branded PowerPoint version + month-over-month commentary
- **End screen:** F17
- **LinkedIn clip:** flipping through the finished pack.

---

### F17 · Track Late Shipments with a Daily Delay Report
- **Playlist:** Logistics · **Premium:** P17
- **Thumbnail:** "WHERE'S MY SHIPMENT?"
- **Hook:** "Which shipments are late, which will be late, and who to call, in one report."
- **For / problem:** logistics coordinators checking carrier portals one by one.
- **Result:** a delay report: delivered late, in transit past ETA, at-risk shipments, carrier on-time %.
- **Needs:** `shipments.csv`
- **Build steps:**
  1. `Find shipments delivered after ETA, and in-transit shipments (no delivered_date yet) already past ETA.`
  2. `Calculate on-time delivery % per carrier and per lane.`
  3. `Flag at-risk shipments: in transit with ETA in the next 2 days on a lane with under 80% on-time.`
  4. `Create delay_report.html with a "call today" list at the top.`
- **Chapters:** 0:00 One delay report · 0:35 Portal hopping · 2:00 Late & overdue · 4:00 Carrier performance · 6:00 Predicting risk · 7:30 The "call today" list · 9:30 Next
- **Description:** "Build a daily shipment delay report with Claude Code: late deliveries, overdue shipments, carrier on-time % and an at-risk list."
- **Tags:** shipment tracking, late shipments, carrier performance, logistics ai
- **Premium:** P17, a daily email + customer delay notifications
- **End screen:** F18
- **LinkedIn clip:** the "call today" list.

---

### F18 · Freight Cost Analysis by Lane and Carrier
- **Playlist:** Logistics · **Premium:** P18
- **Thumbnail:** "FREIGHT: FIND THE LEAK"
- **Hook:** "One of your lanes costs twice what it should. Let's find it."
- **For / problem:** logistics managers with no visibility on freight cost drivers.
- **Result:** cost per kg by lane and carrier, outliers, the cheapest carrier per lane, and estimated savings.
- **Needs:** `shipments.csv`
- **Build steps:**
  1. `Calculate cost per kg and cost per shipment by lane and carrier.`
  2. `Find lanes where one carrier is much more expensive than another.`
  3. `Estimate savings from moving volume to the best carrier per lane, considering on-time performance too.`
  4. `Create freight_analysis.html with a lane-by-carrier heatmap.`
- **Chapters:** 0:00 The expensive lane · 0:35 Hidden freight costs · 2:00 Cost per kg · 4:00 Carrier comparison · 6:00 Savings with service level · 7:30 Heatmap · 9:30 Next
- **Description:** "Analyse freight costs by lane and carrier with Claude Code, find the outliers, and estimate savings without hurting delivery performance."
- **Tags:** freight cost analysis, transportation cost, carrier comparison, logistics cost reduction
- **Premium:** P18, a carrier tender pack + monthly freight review
- **End screen:** F19
- **LinkedIn clip:** the heatmap with the red lane.

---

### F19 · Clean and Standardise Supplier Master Data
- **Playlist:** Logistics · **Premium:** P19
- **Thumbnail:** "25 SUPPLIERS, 60 NAMES?"
- **Hook:** "Ironvale Steel, IRONVALE STEEL LTD, Ironvale Stl. Same supplier, three records. Let's fix that."
- **For / problem:** teams whose supplier and address data is full of duplicates.
- **Result:** a deduplicated supplier list, standardised names, addresses and countries, plus a mapping table (old → new).
- **Needs:** `suppliers_messy.csv` (the same 25 suppliers typed 60 different ways) + `purchase_orders.csv`
- **Build steps:**
  1. `Find supplier records that are probably the same company, with a confidence score.`
  2. `Propose a single standard name and address for each group. Ask me before merging anything under 90% confidence.`
  3. `Create suppliers_clean.csv and supplier_mapping.csv.`
  4. `Re-run the spend total per supplier with the clean names and show the difference.`
- **Chapters:** 0:00 Three names, one supplier · 0:35 Why duplicates hurt · 2:00 Finding matches · 4:00 Confidence & approval · 6:00 The mapping table · 7:30 Before vs after spend · 9:30 Next
- **Description:** "Clean and deduplicate supplier master data with Claude Code, with confidence scores, your approval, and a mapping table for your ERP."
- **Tags:** supplier master data, data deduplication, vendor master cleanup, data quality ai
- **Premium:** P19, an ongoing data quality check + ERP import file
- **End screen:** F20
- **LinkedIn clip:** the before vs after spend.

---

### F20 · Automate Your Weekly Supply Chain Report
- **Playlist:** Reporting & ERP · **Premium:** P20
- **Thumbnail:** "WEEKLY REPORT: DONE"
- **Hook:** "That Monday report that eats your whole morning? Let's make it build itself."
- **For / problem:** anyone producing the same weekly report by hand.
- **Result:** a one-command weekly report: KPIs, stock risks, late POs, late shipments and highlights, as HTML/PDF.
- **Needs:** all sample files
- **Build steps:**
  1. `Build weekly_report.py that reads all files and produces a weekly report: KPIs, top 10 stock risks, late POs, late shipments, 3 highlights written in plain English.`
  2. `Make the highlights compare this week with last week, using inventory_last_week.xlsx as last week's snapshot.`
  3. `Export to PDF and HTML in reports/ with the date in the filename.`
  4. Run it twice to show it's one command each week.
- **Chapters:** 0:00 The Monday report · 0:35 The manual way · 2:00 What goes in · 3:30 Building the script · 6:00 Week-over-week highlights · 7:30 One command · 9:30 Next
- **Description:** "Automate your weekly supply chain report with Claude Code: KPIs, risks, late orders and plain-English highlights, generated with one command."
- **Tags:** weekly report automation, supply chain reporting, kpi report, report automation ai
- **Premium:** P20, fully scheduled (runs and emails itself every Monday)
- **End screen:** F21
- **LinkedIn clip:** running one command → the finished PDF.

---

### F21 · Claude Code + SAP: Read Real SAP Data Through the API
- **Playlist:** Reporting & ERP · **Premium:** P21
- **Thumbnail:** "CLAUDE ↔ SAP" · SAP-blue chip
- **API names to verify on api.sap.com before recording:** Material Stock (`API_MATERIAL_STOCK_SRV`), Purchase Order (`API_PURCHASEORDER_PROCESS_SRV`), Sales Order (`API_SALES_ORDER_SRV`); the sandbox key goes in the `APIKey` request header
- **Hook:** "No more MB52 exports. Claude reads stock and purchase orders straight from SAP's own API."
- **For / problem:** SAP users exporting reports to Excel for every question.
- **Result:** Claude Code querying the **SAP S/4HANA sandbox APIs** (SAP Business Accelerator Hub, free account): products, stock and purchase orders, summarised in plain English.
- **Needs:** a free SAP account on api.sap.com and the sandbox API key. **Check the current sandbox APIs on the day of recording** (e.g. material stock and purchase order APIs).
- **Build steps:**
  1. Show api.sap.com: find the S/4HANA material stock and purchase order APIs and copy the sandbox key (stored in `.env`, never on screen).
  2. `Write a script that calls the SAP sandbox material stock API with the key from .env and lists the 10 materials with the lowest stock.`
  3. `Now call the purchase order API and show open POs by supplier.`
  4. Explain: the sandbox uses SAP's sample data. On a real system, IT gives you the same API with your company's data, and the prompts stay identical.
  5. Show the fallback: the same analysis from an MB52 export (`erp_exports/sap_mb52.xlsx`) for people without API access.
- **Chapters:** 0:00 SAP data, no exports · 0:35 The export trap · 2:00 SAP's free API sandbox · 3:30 API key (safely) · 5:00 Stock from SAP · 6:30 Purchase orders · 8:00 No API access? The export path · 9:30 Next
- **Description:** "Connect Claude Code to SAP S/4HANA APIs using SAP's sandbox and query stock and purchase orders in plain English, plus the export path if your IT won't give you API access."
- **Tags:** sap api, claude sap, sap s4hana ai, sap ai integration, sap odata, erp ai integration
- **Premium:** P21, connecting to your company's SAP properly + the main course
- **End screen:** F22
- **LinkedIn clip:** a question answered from SAP's API.

---

### F22 · Ask SAP Questions in Plain English
- **Playlist:** Reporting & ERP · **Premium:** P22
- **Thumbnail:** "TALK TO YOUR ERP"
- **Hook:** "'What's running low and who supplies it?' Typed in plain English, answered from the live ERP."
- **For / problem:** managers who can't get answers without asking IT or a key user.
- **Result:** a reusable "ERP assistant" in the project: plain-English questions → answers from the SAP sandbox, with a list of example questions.
- **Needs:** the F21 connection
- **Build steps:**
  1. `Turn the SAP connection into a set of helper functions: stock levels, open POs, supplier details, sales by product.`
  2. Ask 5 real questions live: "What's running low?", "Which supplier is late most often this month?", "Top 5 products by sales this quarter?"…
  3. `Add a rule to CLAUDE.md: always say which data the answer came from.`
- **Chapters:** 0:00 Talk to your ERP · 0:35 Waiting on IT · 2:00 Helper functions · 4:00 Five real questions · 8:00 Trusting the answers · 9:30 Next
- **Description:** "Ask SAP questions in plain English with Claude Code: answers about stock, purchase orders, suppliers and sales straight from SAP's APIs."
- **Tags:** natural language erp, chat with sap, sap ai assistant, erp assistant
- **Premium:** P22, an always-on agent (Slack/Teams/email) + multi-user setup
- **End screen:** F23
- **LinkedIn clip:** a question typed → the answer.

---

### F23 · Three-Way Match: PO vs Receipt vs Invoice
- **Playlist:** Reporting & ERP · **Premium:** P23
- **Thumbnail:** "CATCH INVOICE ERRORS"
- **Hook:** "Two of these six invoices are wrong. Claude finds them before you pay."
- **For / problem:** AP and procurement teams checking invoices by hand.
- **Result:** invoice data extracted from PDFs, matched to PO and receipt, mismatches flagged (price, quantity, missing receipt).
- **Needs:** `invoices/`, `purchase_orders.csv`
- **Build steps:**
  1. `Extract invoice number, supplier, PO number, lines, quantities and prices from every PDF in invoices/.`
  2. `Match each invoice line to the PO and the received quantity.`
  3. `Flag price differences over 2%, quantities above received, and missing receipts.`
  4. `Create match_report.html: approved, on hold, and why.`
- **Chapters:** 0:00 Two wrong invoices · 0:35 Manual matching · 2:00 Reading PDFs · 4:00 Matching lines · 6:00 Flagging mismatches · 7:30 The hold list · 9:30 Next
- **Description:** "Automate three-way matching (PO, receipt, invoice) with Claude Code: extract invoice PDFs, match them and catch errors before you pay."
- **Tags:** three way match, invoice matching, accounts payable automation, invoice processing ai
- **Premium:** P23, a dispute email generator + ERP posting file
- **End screen:** F24
- **LinkedIn clip:** the two flagged invoices.

---

### F24 · Turn Your Weekly Task into a One-Word Command
- **Playlist:** Reporting & ERP · **Premium:** P24
- **Thumbnail:** "ONE WORD = WHOLE TASK"
- **Hook:** "Type /stockcheck and your whole Monday routine runs itself."
- **For / problem:** people repeating the same multi-step prompts.
- **Result:** custom slash commands (`/stockcheck`, `/chasesuppliers`, `/weeklyreport`) and a Skill that packages a workflow.
- **Needs:** the project folder + any earlier workflow
- **Build steps:**
  1. Show the problem: retyping a long prompt.
  2. `Create a slash command /stockcheck that runs the low-stock analysis and creates the report.` (Show the file in `.claude/commands/`.)
  3. `Create a Skill for supplier follow-ups, with the rules for tone and grouping.` (Show `.claude/skills/`.)
  4. Run both.
- **Chapters:** 0:00 One word, whole task · 0:35 Retyping prompts · 2:00 Slash commands · 5:00 Skills · 7:30 Running them · 9:30 Next
- **Description:** "Package your repeated supply chain tasks into one-word slash commands and Skills in Claude Code, so your routine runs with one command."
- **Tags:** claude code slash commands, claude skills, claude code automation, workflow automation
- **Premium:** P24, the Agentic SCM command pack (20+ ready commands and Skills)
- **End screen:** F25
- **LinkedIn clip:** typing /stockcheck → the report.

---

### F25 · Claude Code + Microsoft Dynamics 365: From Export to Action Report
- **Playlist:** Reporting & ERP · **Premium:** P25
- **Thumbnail:** "CLAUDE ↔ DYNAMICS 365"
- **Hook:** "Two clicks in Dynamics 365, one prompt in Claude: what to reorder and which vendors are late."
- **For / problem:** mid-size manufacturers and distributors on Dynamics who live in Excel exports.
- **Result:** a reorder + late-vendor report built from Business Central's own "Open in Excel" exports (demo company CRONUS). It works for any Dynamics user without IT help. The live API connection is in premium (P25), because it needs an Azure app registration.
- **Needs:** a free Business Central 30-day trial (work email). **Record all Dynamics content within one trial window.**
- **Build steps:**
  1. Start the trial with the CRONUS demo company.
  2. Items list → **Open in Excel** → save as `bc_items.xlsx`; Purchase Orders (lines) → **Open in Excel** → save as `bc_purchase_lines.xlsx`. Drop both into the project folder.
  3. `Look at bc_items.xlsx and list every item where Inventory is below Reorder Point. Suggest a quantity up to Maximum Inventory.`
  4. `From bc_purchase_lines.xlsx, show open purchase lines by vendor and flag lines past their Expected Receipt Date.`
  5. `Combine both into dynamics_action_report.html: reorder list first, then late vendors.`
- **Chapters:** 0:00 Dynamics + Claude · 0:35 The export habit · 2:00 The demo company · 3:00 Two exports · 4:30 Below reorder point · 6:30 Late vendors · 8:00 The action report · 9:30 Next
- **Description:** "Turn two Microsoft Dynamics 365 Business Central exports into a reorder and late-vendor action report with Claude Code, with no IT or API access needed."
- **Tags:** dynamics 365 business central, dynamics 365 ai, business central api, claude dynamics
- **Premium:** P25, the live API connection + creating POs in Business Central + a scheduled stock check
- **End screen:** F26
- **LinkedIn clip:** the "below reorder point" answer.

---

### F26 · Claude Code with an Open-Source ERP: ERPNext on Your Laptop
- **Playlist:** Reporting & ERP · **Premium:** P26
- **Thumbnail:** "OPEN-SOURCE ERP + CLAUDE"
- **Hook:** "No SAP budget? ERPNext is open source, it runs on your own laptop, and it works brilliantly with Claude."
- **For / problem:** small companies (very common in India) and anyone who wants a practice ERP at home.
- **Result:** ERPNext running locally, with Claude Code reading stock below reorder level, creating a draft purchase order (after approval) and listing late POs. ERPNext only: Odoo is covered in depth in the main course.
- **Needs:** Docker Desktop (on Windows it uses WSL2). ERPNext runs alone, so 8 GB RAM is enough with other heavy apps closed (the recording PC has 7.2 GB; use a `.wslconfig` memory limit). Runs locally with no expiry. Fallback if too slow: ERPNext's free trial on Frappe Cloud (free trial only, no paid plan)
- **Build steps:**
  1. `Help me run ERPNext locally with Docker, using the official frappe_docker project. My laptop has about 7 GB of RAM, so run only what ERPNext needs.`
  2. `Connect to ERPNext and list items below their reorder level.`
  3. `Create a draft purchase order in ERPNext for the lowest-stock item.` (Writing data: approve first.)
  4. `Show me submitted purchase orders past their required-by date, grouped by supplier. Read only.`
  5. Explain: this is the best place to practise everything in this playlist safely.
- **Chapters:** 0:00 ERP on your laptop · 0:35 Why practise on open source · 1:45 What you need · 2:30 Running ERPNext · 4:30 Reading stock · 6:30 Creating a PO · 8:00 Late POs · 8:30 Your practice lab · 9:30 Next
- **Description:** "Run ERPNext on your own laptop and connect Claude Code to it: read stock, create a draft purchase order, and find late POs. Your own practice ERP lab."
- **Tags:** erpnext, open source erp, erpnext api, erpnext docker, frappe docker, frappe cloud, claude erp
- **Premium:** P26, the full ERPNext practice lab with the Ridgeline data + a one-command reset
- **End screen:** F01 (back to the start of the playlist)
- **LinkedIn clip:** Claude creating the PO.

---

## Part 3. Production checklist per video
1. ☐ The demo runs end to end on the sample data (tested twice)
2. ☐ The script is written from the entry (Claude), timed to about 10 min
3. ☐ Screen recorded (automated), with no keys or personal data visible
4. ☐ Voiceover generated with the Fish Audio clone from the final script (numbers matching the real take); intro and outro picked from the batch
5. ☐ Edited in Remotion: captions, zooms, chapter markers, CTA card
6. ☐ Thumbnail rendered
7. ☐ Description, tags and chapters filled in from this file; pinned comment ready
8. ☐ **The premium companion (P-xx) is published in Skool first**
9. ☐ Adithyan reviews (10–15 min) → uploads → playlist → synthetic content box ticked (cloned voice)
10. ☐ LinkedIn clip cut and scheduled
