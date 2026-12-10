# Ridgeline sample data: facts and checks

Company: **Ridgeline Industrial Supply** (fictional industrial parts distributor, 3 warehouses A/B/C, currency $). Reference date ("today"): **30 November 2026**. Last 12 months = 1 Dec 2025 - 30 Nov 2026. Sales history 1 Dec 2024 - 30 Nov 2026 (month 19 = June 2026). Shipments: 1 Dec 2025 - 30 Nov 2026.

Built by `generate_ridgeline.py` (fixed seed, identical files on every run). This page is written by `check_ridgeline.py`, which reads the generated files and recomputes every number. Line references point to `scripts/free/Fxx.md`.

**Summary: 180 checks match, 25 do not.** Mismatches are listed at the end with a suggested fix.

## Files

| File | Size |
|---|---|
| `ridgeline_sample_data/erp_exports/dynamics_bc_items.xlsx` | Items: 394 rows |
| `ridgeline_sample_data/erp_exports/dynamics_bc_purchase_lines.xlsx` | Purchase Lines: 115 rows |
| `ridgeline_sample_data/erp_exports/netsuite_inventory_saved_search.csv` | 400 rows |
| `ridgeline_sample_data/erp_exports/netsuite_purchase_orders_saved_search.csv` | 1,800 rows |
| `ridgeline_sample_data/erp_exports/oracle_otbi_onhand_quantity.xlsx` | On-hand Quantity Report: 400 rows |
| `ridgeline_sample_data/erp_exports/oracle_otbi_purchase_order_schedules.xlsx` | PO Schedules: 1,800 rows |
| `ridgeline_sample_data/erp_exports/sap_mb52.xlsx` | Sheet1: 400 rows |
| `ridgeline_sample_data/erp_exports/sap_me2n.xlsx` | Sheet1: 1,800 rows |
| `ridgeline_sample_data/inventory.xlsx` | inventory: 400 rows |
| `ridgeline_sample_data/inventory_last_week.xlsx` | inventory: 400 rows |
| `ridgeline_sample_data/invoices/Brightline_Bearings_BLB-26-27-4640.pdf` | 3 KB |
| `ridgeline_sample_data/invoices/Delta_Seals_Gaskets_DSG-2026-8928.pdf` | 2 KB |
| `ridgeline_sample_data/invoices/Meridian_Electrical_ME-INV-7368.pdf` | 2 KB |
| `ridgeline_sample_data/invoices/Northfield_Steel_Supply_NSS-6181.pdf` | 2 KB |
| `ridgeline_sample_data/invoices/Orion_Hydraulics_OH-5237.pdf` | 2 KB |
| `ridgeline_sample_data/invoices/Shree_Ganesh_Engineering_Works_SGEW-6542.pdf` | 2 KB |
| `ridgeline_sample_data/item_master_messy.xlsx` | items: 600 rows |
| `ridgeline_sample_data/purchase_orders.csv` | 1,800 rows |
| `ridgeline_sample_data/quotes/Harbor_Industrial_Quote.xlsx` | Quotation: 25 rows |
| `ridgeline_sample_data/quotes/Kestrel_Fasteners_quote_email.txt` | 2 KB |
| `ridgeline_sample_data/quotes/Northfield_Steel_Q-4471.pdf` | 3 KB |
| `ridgeline_sample_data/sales_history.csv` | 99,121 rows |
| `ridgeline_sample_data/shipments.csv` | 900 rows |
| `ridgeline_sample_data/supplier_items.csv` | 900 rows |
| `ridgeline_sample_data/suppliers.csv` | 25 rows |
| `ridgeline_sample_data/suppliers_messy.csv` | 60 rows |
| `props/old_sop_pack/*` (F16 prop, not in the zip) | 6 messy xlsx + `SOP_Nov_draft2.pptx` |
| `props/monday_report/*` (F20 prop, not in the zip) | `Monday_report_wk48.xlsx` (Stock, POs, Shipments, KPIs, Notes) + `monday_email_draft.txt` |
| `answer_key.json` (not in the zip) | quote totals, invoice errors, Kestrel SKUs, multi-supplier SKUs |

## Stories in the data and where they live

| Story | Where |
|---|---|
| 12 items need action (3 below min, 9 at risk), led by BRG-6204 in warehouse B | `inventory.xlsx` |
| Warehouse C holds 81% of dead stock (GBX-200, PMP-CENT-50, MTR-5.5KW-IE1); 6 transfer SKUs sit in C and A/B | `inventory.xlsx` |
| June 2026 (month 19) project order: Northline Rail Services on BRG-6310-ZZ and CPL-FLEX-45, plus a fastener/BRG-6204/HYD-FIT-0812 spike | `sales_history.csv` |
| Trend changes: HYD-HOSE-12 up from Aug (14 South customers), PMP-IMP-80 and FLT-OIL-200 up, GSK-NBR-50 down (Delta Pumps Pvt Ltd stopped), VBT-A42 down | `sales_history.csv` |
| HX-M10-050: 120/day (sd 35), Kestrel lead time 18 days (sd 6) vs quoted 14 | `sales_history.csv`, `purchase_orders.csv`, `suppliers.csv` |
| Kestrel Fasteners late (OTIF 55%, 14 overdue lines incl. PO-10871), Delta Seals short-ships (PO-10611), Orion late on 2 Q3 orders | `purchase_orders.csv` |
| Price creep: Kestrel +6.8%, Orion +4.1% | `purchase_orders.csv` |
| Pack vs piece pricing (WSH-M10, CBL-TIE-300), unclear unit on FLT-HY10 | `purchase_orders.csv`, quotes |
| 60 vendor records for 25 suppliers (Kestrel x4, Ironvale x3) | `suppliers_messy.csv`, `purchase_orders.csv` (vendor_record_id) |
| Messy item master: duplicates, 13 unit spellings, typos, missing cost/category | `item_master_messy.xlsx` |
| SwiftHaul on Chennai -> Pune: late (68%) and expensive ($0.62/kg) | `shipments.csv` |
| Three quote formats (PDF, Excel, email) with different units and wording | `quotes/` |
| 2 of 6 invoices fail three-way match (Meridian price +6.0%, Northfield bills more than received) | `invoices/`, `purchase_orders.csv` |
| Same stock and POs as SAP MB52/ME2N, Oracle OTBI, Dynamics 365 BC, NetSuite exports | `erp_exports/` |

## F01

| Check | Script expects | Dataset gives | Match | Ref |
|---|---|---|---|---|
| Stock lines / warehouses | 400 items, 3 warehouses | 400 lines, 3 warehouses | yes | F01.md:76 |
| Total stock value | $2.84M | $2,839,958 | yes | F01.md:152 |
| 10 lowest days of cover (sku, wh, cover, lead) | BRG-6204 B 2.2 21; VBT-A42 A 4.2 14; SEAL-3552 A 5.5 28; HYD-FIT-0812 B 9.0 21; CHN-08B A 12.1 30; FLT-HY10 B 13.4 21; GSK-DN50 B 14.0 28; BLT-M12x40 A 15.8 30; CPL-L100 C 17.5 21; PUL-SPA-160 A 19.2 35 | BRG-6204 B 2.2 21; VBT-A42 A 4.2 14; SEAL-3552 A 5.5 28; HYD-FIT-0812 B 9.0 21; CHN-08B A 12.1 30; FLT-HY10 B 13.4 21; GSK-DN50 B 14.0 28; BLT-M12x40 A 15.8 30; CPL-L100 C 17.5 21; PUL-SPA-160 A 19.2 35 | yes | F01.md:37, F01.md:170 |
| All 10 have cover below lead time | yes | True | yes | F01.md:170 |
| Columns | sku ... last_movement_date (11 columns) | sku, description, category, warehouse, on_hand, unit_cost, avg_daily_usage, lead_time_days, min_qty, max_qty, last_movement_date | yes | F01.md:151 |

## F02

| Check | Script expects | Dataset gives | Match | Ref |
|---|---|---|---|---|
| Rows | 600 | 600 | yes | F02.md:12 |
| Duplicate SKU groups / rows | 38 groups, 84 rows | 38 groups, 84 rows | yes | F02.md:98 |
| Non-standard unit spellings / rows | 13 spellings, 187 rows | 13 spellings (Each, KGS, Kilo, MTR, Mtr, Nos, PC, ea., kg, meter, mtr, pc, pcs), 187 rows | yes | F02.md:98 |
| BOX / ROLL rows | 10 | 10 | yes | F02.md:98 |
| Descriptions with typos | about 46 | 46 | yes | F02.md:98 |
| Missing unit_cost | 21 | 21 | yes | F02.md:98 |
| Missing category | 9 | 9 | yes | F02.md:128 |
| SKU formats to fix | 57 | 57 | yes | F02.md:128 |
| Excel row 214 sku | "brg 6204 " | 'brg 6204 ' | yes | F02.md:157 |
| Excel row 377 uom | Kilo | Kilo | yes | F02.md:157 |
| Excel row 488 unit_cost | empty | nan | yes | F02.md:157 |
| BRG-6204 variants in Find | "BRG-6204", "BRG 6204", "brg-6204 " | 'BRG 6204', 'BRG-6204', 'brg 6204 ' | **no** | F02.md:55 |
| Unit spellings visible | Each, KGS, Kilo, Nos, PC, ea., mtr, pcs | all present | yes | F02.md:55 |

- *BRG-6204 variants in Find:* Scene 10 (F02.md:157) needs "brg 6204 " at row 214; the dataset follows scene 10, so scene 3 should read "brg 6204 ".

## F03

| Check | Script expects | Dataset gives | Match | Ref |
|---|---|---|---|---|
| Below minimum among the 10 | BRG-6204 (B), VBT-A42 (A), SEAL-3552 (A) | VBT-A42 (A), SEAL-3552 (A), BRG-6204 (B) | yes | F03.md:34 |
| Order all 10 up to max_qty | about $9,800 | $9,801 | yes | F03.md:192 |

## F04

| Check | Script expects | Dataset gives | Match | Ref |
|---|---|---|---|---|
| Items needing action (below min or cover < lead) | 12 (3 red, 9 amber) | 12 (3 red, 9 amber) | yes | F04.md:35, F04.md:99 |
| Suggested orders total | $14,250 | $14,250 | yes | F04.md:117 |
| BRG-6204 order qty / value | 560 / $2,128 | 560 / $2,128 | yes | F04.md:117 |
| VBT-A42 order qty / value | 215 / $1,398 | 215 / $1,398 | yes | F04.md:117 |
| SEAL-3552 order qty / value | 640 / $1,216 | 640 / $1,216 | yes | F04.md:117 |
| BRG-6204 on hand / min | 40 / 150 | 40 / 150 | yes | F04.md:35 |
| Item 12 (after LUB-EP2-18) | MTR-075KW | MTR-075KW | yes | F04.md:134 |

## F05

| Check | Script expects | Dataset gives | Match | Ref |
|---|---|---|---|---|
| Total annual consumption value | about $9.6M | $9,599,164 | yes | F05.md:86 |
| HYD-PMP-G20 consumption value | $612,400 | $612,403 | yes | F05.md:86 |
| BRG-22220 consumption value | $455,100 | $455,120 | yes | F05.md:86 |
| MTR-075KW consumption value | $318,700 | $318,716 | yes | F05.md:86 |
| Top 3 by value | HYD-PMP-G20, BRG-22220, MTR-075KW | HYD-PMP-G20, BRG-22220, MTR-075KW | yes | F05.md:86 |
| SKUs with no sales in 12 months | 31 | 31 | yes | F05.md:86 |
| A: count / value | 58 / $7.68M | 58 / $7.68M | yes | F05.md:105 |
| B: count / value | 104 / $1.44M | 104 / $1.44M | yes | F05.md:105 |
| C: count / value | 238 / $0.48M | 232 / $0.48M | **no** | F05.md:105 |
| Zero-sales SKUs all in C | yes | True | yes | F05.md:105 |
| XYZ counts (CV, population sd) | X 138, Y 152, Z 79, no demand 31 | X 136, Y 150, Z 77, no demand 31 | **no** | F05.md:122 |
| XYZ same with sample sd (ddof=1) | n/a | same | info |  |
| ABC-XYZ matrix | AX 31 AY 19 AZ 8 BX 52 BY 38 BZ 14 CX 55 CY 95 CZ 57 | AX 31 AY 19 AZ 8 BX 52 BY 38 BZ 14 CX 53 CY 93 CZ 55 | **no** | F05.md:140 |
| BRG-6204 erratic because of month 19 | Z/Y with June, X without | Z with June, CV 0.23 without | yes | F05.md:122 |
| HYD-FIT-0812 erratic because of month 19 | Z/Y with June, X without | Z with June, CV 0.28 without | yes | F05.md:122 |

- *C: count / value:* The file has 400 stock lines but 394 unique SKUs (6 transfer SKUs sit in two warehouses), so C = 232 SKUs. Claude may count 400 lines and get 238; percentages 58/400 = 14.5% follow the script.

- *XYZ counts (CV, population sd):* Totals 138+152+79+31 = 400 in the script; with 394 SKUs the C row loses 6.

- *XYZ same with sample sd (ddof=1):* Robustness check: Claude may use either sd.

- *ABC-XYZ matrix:* C cells are 6 lower in total because of the 394 unique SKUs.

## F06

| Check | Script expects | Dataset gives | Match | Ref |
|---|---|---|---|---|
| Dead stock (no movement > 180 days) | 31 SKUs, $212,400 | 31 lines, $212,400 | yes | F06.md:34, F06.md:96 |
| Slow stock (on hand > 12 months of sales) | 58 SKUs, $264,900 | 58 lines, $264,900 | yes | F06.md:34 |
| Warehouse A dead / slow | $24,800 / $98,200 | $24,800 / $98,200 | yes | F06.md:113 |
| Warehouse B dead / slow | $16,300 / $71,500 | $16,300 / $71,500 | yes | F06.md:113 |
| Warehouse C dead / slow | $171,300 / $95,200 | $171,300 / $95,200 | yes | F06.md:113 |
| Dead + slow, share of stock | $477,300 = 16.8% of $2.84M | $477,300 = 16.8% | yes | F06.md:113 |
| Warehouse C share of dead stock | 81% | 81% | yes | F06.md:34 |
| Warehouse C dead: Power transmission | $78,200 | $78,200 | yes | F06.md:113 |
| Warehouse C dead: Pumps | $54,600 | $54,600 | yes | F06.md:113 |
| Warehouse C dead: Electrical | $38,500 | $38,500 | yes | F06.md:113 |
| GBX-200 days since movement | 412 (wh C) | 412 (wh C) | yes | F06.md:96 |
| PMP-CENT-50 days since movement | 388 (wh C) | 388 (wh C) | yes | F06.md:96 |
| MTR-5.5KW-IE1 days since movement | 530 (wh C) | 530 (wh C) | yes | F06.md:96 |
| 5 highest-value dead items | all warehouse C, about $96,000 | wh C, $95,805 | yes | F06.md:159 |
| Transfer opportunities | 6 SKUs (C to A/B) | 6 SKUs: BRG-22220, CPL-L150, HYD-CYL-63, PMP-CENT-32, SPR-08B-19, VFD-2.2KW | yes | F06.md:131 |
| Value of the 6 transfers (script quantities) | $41,700 | $41,696 | yes | F06.md:131 |
| CPL-L150: C qty / A usage / A on hand | 140 / 1.3 a day / 15 | 140 / 1.3 / 34 | **no** | F06.md:131 |
| CPL-L150 in C idle days | 210 | 210 | yes | F06.md:131 |
| CPL-L150 move 100 to A | $4,600 | $4,600 | yes | F06.md:131 |
| BRG-22220: 24 in C, move 20 | $7,600 | 24 in C, $7,598 | yes | F06.md:131 |
| PMP-CENT-32: 9 in C, B sells ~3/month, move 6 | $8,900 | 9 in C, B 3.0/month, $8,898 | yes | F06.md:131 |

- *Slow stock (on hand > 12 months of sales):* Uses each stock line's own avg_daily_usage x 365. Comparing with SKU-level sales instead gives 54 lines / $223,375, because 4 transfer SKUs sit idle in C while selling from A/B.

- *CPL-L150: C qty / A usage / A on hand:* A on hand is 34, not 15: at 15 units CPL-L150 would have 11.5 days of cover and enter the F01 top 10.

## F07

| Check | Script expects | Dataset gives | Match | Ref |
|---|---|---|---|---|
| Inventory turns (12-month cost of sales / stock value) | 3.4 | 3.38 | yes | F07.md:36, F07.md:87 |
| Stock value warehouse A | $1.26M | $1.260M | yes | F07.md:105 |
| Stock value warehouse B | $0.93M | $0.930M | yes | F07.md:105 |
| Stock value warehouse C | $0.65M | $0.650M | yes | F07.md:105 |
| Stock value by category ($K) | Bearings 612 Power transmission 548 Hydraulics 455 Pumps 389 Electrical 322 Seals 198 Belts 176 Fasteners 140 | Bearings 612 Power transmission 548 Hydraulics 455 Pumps 389 Electrical 322 Seals 198 Belts 176 Fasteners 140 | yes | F07.md:105 |
| Sales trend: clear spike in month 19 | June 2026 | 2026-06 | yes | F07.md:105 |
| Warehouse C: value / at risk / dead / turns | $650,000 / 1 (CPL-L100) / $171,300 / 1.2 | $649,999 / 1 (CPL-L100) / $171,300 / 1.20 | yes | F07.md:36, F07.md:122 |
| Dead stock in pumps (warehouse C filter) | $54,600 | $54,600 | yes | F07.md:122 |
| sales_history has no warehouse column | true | True | yes | F07.md:122 |

- *Sales trend: clear spike in month 19:* Units summed over all SKUs; the dashboard shows the last 12 months, where June 2026 is the visible spike.

## F08

| Check | Script expects | Dataset gives | Match | Ref |
|---|---|---|---|---|
| 12-month window | 1 Dec 2025 - 30 Nov 2026 | 2025-12-01 - 2026-11-30 | yes | F08.md:75 |
| HX-M10-050 daily demand mean / sd | 120 / 35 | 120.0 / 35.0 | yes | F08.md:75 |
| Max average daily demand | about 120 (HX-M10-050) | 120.0 (HX-M10-050) | yes | F08.md:75 |
| SKUs with almost no sales (< 0.05/day), mostly in C | 61 | 61 (C holds 31 lines) | yes | F08.md:75 |
| Received PO lines (all 24 months) | 1,690 | 1,690 | yes | F08.md:91 |
| BRG-6204 from Brightline: lead mean / sd | 10.2 / 1.5 | 10.2 / 1.5 (6 lines) | yes | F08.md:91 |
| HX-M10-050 from Kestrel: lead mean / sd | 18 / 6 | 18.0 / 6.1 (12 lines) | yes | F08.md:91 |
| Kestrel quoted lead time in suppliers.csv | 14 days | 14 days | yes | F08.md:91 |
| HX-M10-050 safety stock / reorder point / max | 1,213 / 3,373 / 6,973 | 1,242 / 3,402 / 7,002 | yes | F08.md:106 |

- *SKUs with almost no sales (< 0.05/day), mostly in C:* Count depends on the cut-off Claude picks: under 0.1 a day gives 82.

- *Received PO lines (all 24 months):* 1,800 lines minus 115 open lines (69 not yet due + 46 overdue, of which 5 partly received).

- *HX-M10-050 safety stock / reorder point / max:* With the rounded inputs (120, 35, 18, 6) the formula gives exactly 1,213 / 3,373 / 6,973; unrounded inputs move it slightly.

## F09

| Check | Script expects | Dataset gives | Match | Ref |
|---|---|---|---|---|
| Lead time / payment wording | "10 working days" Net 60 · "LT 7d" Net 45 · "approx. 3 weeks from PO" Net 30 | Northfield True/True · Harbor True/True · Kestrel True/True | yes | F09.md:50, F09.md:75 |
| Harbor washers WSH-M10 per pack of 100 | $4.80 / 100 | WSH-M10 / Flat washer M10 zinc / 20000 / PC / 4.8 / 100 / 1000 / 960 | yes | F09.md:92 |
| Quote totals for requested qty | Kestrel $44,180 · Northfield $48,920 · Harbor $52,310 | Kestrel $44,180 · Northfield $48,920 · Harbor $52,310 | yes | F09.md:105 |
| Cheapest supplier per item | Kestrel 8, Northfield 3, Harbor 1 | Kestrel 8, Northfield 3, Harbor 1 | yes | F09.md:105 |
| Kestrel MOQ on HX-M10-050 | 5,000 | 5,000 | yes | F09.md:105 |
| Recommended split total | $46,350 | $44,040 | **no** | F09.md:128 |

- *Recommended split total:* With the three totals and 8/3/1 cheapest counts fixed, the described split (Northfield 5 items, Kestrel 5, Harbor 2) prices at this value. Narration should use the figure Claude actually prints.

## F10

| Check | Script expects | Dataset gives | Match | Ref |
|---|---|---|---|---|
| Received lines in 12 months | 912 | 912 | yes | F10.md:95 |
| Overall OTIF | 89% | 88.7% | yes | F10.md:95 |
| Kestrel lines / on-time / in-full / OTIF / avg days late | 96 / 59% / 92% / 55% / 7.4 | 96.0 / 59% / 92% / 55% / 7.4 | yes | F10.md:95 |
| Delta Seals on-time / in-full / OTIF | 94% / 85% / 81% | 94% / 85% / 81% | yes | F10.md:95 |
| Top 3 OTIF | Brightline 98%, Pinecrest 97%, Northfield 96% | Brightline Bearings 98%, Pinecrest Tools 97%, Northfield Steel Supply 96% | yes | F10.md:134 |
| Flagged (lowest 3, under 85%) | Kestrel 55%, Delta Seals 81%, Orion 84% | Kestrel Fasteners Ltd 55%, Delta Seals & Gaskets 81%, Orion Hydraulics 84% | yes | F10.md:134 |
| Orion late lines on Q3 orders | 2 large orders late | {Timestamp('2026-08-18 00:00:00'): 3, Timestamp('2026-09-08 00:00:00'): 3} | yes | F10.md:134 |
| PO-10482 | HX-M10-050, promised 14 Sep 2026, received 25 Sep 2026, 11 days late | HX-M10-050, promised 2026-09-14, received 2026-09-25, 11 days late | yes | F10.md:108 |
| Price change Kestrel Fasteners Ltd (mean first-to-last per SKU) | +6.8% | +6.8% | yes | F10.md:121 |
| Price change Orion Hydraulics (mean first-to-last per SKU) | +4.1% | +4.1% | yes | F10.md:121 |
| Price change Northfield Steel Supply (mean first-to-last per SKU) | +0.9% | +0.9% | yes | F10.md:121 |
| Price change Harbor Industrial Supply (mean first-to-last per SKU) | -1.2% | -1.2% | yes | F10.md:121 |
| Kestrel raised prices on | 9 of 14 SKUs | 9 of 14 SKUs (14 with 2+ orders) | yes | F10.md:121 |
| Kestrel OTIF early 2026 vs last 3 months | about 70% -> about 45% | 75% -> 39% | yes | F10.md:146 |
| Delta Seals dips in July and August | dip | Jul 0%, Aug 17%, other months 92% | yes | F10.md:146 |

- *Received lines in 12 months:* Definition: lines ordered in the last 12 months with a receipt (incl. the 5 partly received lines). Counting every line with a receipt date in the window gives 950 (it adds lines ordered in Nov 2025); percentages barely move.

## F11

| Check | Script expects | Dataset gives | Match | Ref |
|---|---|---|---|---|
| At-risk items to order | 16 + 1 = 17 lines | 12 lines (the F04 list) | **no** | F11.md:73, F11.md:99 |
| Groups by last supplier | Kestrel 4, Brightline 3, Delta 3, Northfield 3, Orion 2, Meridian 1 | Northfield Steel Supply 3, Brightline Bearings 2, Delta Seals & Gaskets 2, Orion Hydraulics 2, (no PO) 1, Kestrel Fasteners Ltd 1, Meridian Electrical 1 | **no** | F11.md:73 |
| VBT-A42: no PO in 24 months, only Northfield sells it | yes | POs: 0, sellers: Northfield Steel Supply | yes | F11.md:87 |
| HX-M10-050 MOQ (Kestrel) / last price | 5,000 / $0.082 | 5,000 / $0.082 | yes | F11.md:99 |
| BRG-6204 MOQ (Brightline) / last price | 100 / $3.45 | 100 / $3.45 | yes | F11.md:99 |
| GSK-DN50 MOQ (Delta) / last price | 500 / $2.90 | 500 / $2.90 | yes | F11.md:99 |
| HX-M10-050 max_qty | 4,000 | 4,000 | yes | F11.md:99 |
| Kestrel contact / terms | Net 30 | Net 30 | yes | F11.md:122 |

- *At-risk items to order:* The dataset's at-risk list is the 12 items of F01/F04; F11's 17 items, 6 groups and PO totals don't follow from it.

- *Groups by last supplier:* Follows from the 12-item list; VBT-A42 is the one item without a PO, as scripted. PO draft totals ($6,940 etc.) will differ.

- *VBT-A42: no PO in 24 months, only Northfield sells it:* Script spells it VB-A42; the dataset uses VBT-A42 (as F01-F05).

- *HX-M10-050 max_qty:* HX-M10-050 is not low on stock in this dataset; it only appears in F11 if Claude is asked to include it.

## F12

| Check | Script expects | Dataset gives | Match | Ref |
|---|---|---|---|---|
| Overdue lines / suppliers / open value | 46 / 9 / $58,700 | 46 / 9 / $58,702 | yes | F12.md:72 |
| Age buckets <7 / 7-14 / >14 days | 19 / 15 / 12 | 19 / 15 / 12 | yes | F12.md:72 |
| Kestrel overdue lines, days late range | 14, 3-23 days | 14, 3-23 days | yes | F12.md:72 |
| Partly received overdue lines | 5 | 5 | yes | F12.md:72 |
| PO-10611 | GSK-DN50, 500 ordered, 300 received, 9 days late, Delta Seals | GSK-DN50, 500 ordered, 300 received, 9 days late, Delta Seals & Gaskets | yes | F12.md:72, F12.md:122 |
| PO-10871 | HX-M12-060, 2,000 open, 23 days late | HX-M12-060, 2,000 open, 23 days late | yes | F12.md:96 |
| PO-10655 (Brightline, only overdue line) | BRG-6205, 400 pcs, due 27 Nov, 3 days late | BRG-6205, 400, due 2026-11-27, 3 days late, Brightline lines 1 | yes | F12.md:108 |
| Kestrel contact | Mark Ellison, m.ellison@kestrelfasteners.example | Mark Ellison, m.ellison@kestrelfasteners.example | yes | F12.md:85, F12.md:144 |
| Brightline contact | Priya Nair | Priya Nair | yes | F12.md:108 |

- *Overdue lines / suppliers / open value:* Use status != Closed: short-closed lines have received_qty < qty but are not overdue.

## F13

| Check | Script expects | Dataset gives | Match | Ref |
|---|---|---|---|---|
| 12-month spend / suppliers | $2,436,800 / 25 | $2,436,984 / 25 | yes | F13.md:72 |
| Categories | 7 | 8 (Bearings, Belts, Electrical, Fasteners, Hydraulics, Power transmission, Pumps, Seals) | **no** | F13.md:72, F13.md:86 |
| Top supplier | Northfield Steel Supply $412,300 (17%) | Northfield Steel Supply $412,305 (17%) | yes | F13.md:72 |
| Top 5 suppliers share | 58% | 58% | yes | F13.md:72 |
| Biggest category | Fasteners $498,600 | Fasteners $498,600 | yes | F13.md:72 |
| July 2026 jump vs monthly average | about +30% | +30% | yes | F13.md:72 |
| Fasteners: suppliers / top share / under $25k | 6 / 41% / 4 | 6 / 41% / 4 | yes | F13.md:86 |
| Electrical: suppliers / top share | 5 / 52% | 5 / 52% | yes | F13.md:86 |
| SKUs bought from more than one supplier | 64 | 64 | yes | F13.md:99 |
| BRG-6204 prices | Brightline $3.45, Northfield $3.62, Harbor $3.80, Summit $4.25 | Brightline $3.45, Northfield $3.62, Harbor $3.80, Summit $4.25 | yes | F13.md:99 |
| GSK-DN50 prices | Delta $2.90, Harbor $3.55 | Delta $2.90, Harbor $3.55 | yes | F13.md:99 |
| WSH-M10 price gap (pack of 100 vs piece) | about 95x | 95x | yes | F13.md:99 |
| FLT-HY10 unclear unit (two price levels) | flag | Orion $8.20, Lakeview $46.20 | yes | F13.md:113 |
| Savings ceiling | $112,400 (4.6%) | $113,138 (4.6%) | yes | F13.md:125 |
| MTR-075KW ceiling (realistic in script) | realistic $14,200 | ceiling $6,242 | **no** | F13.md:139 |
| GSK-DN50 ceiling (realistic in script) | realistic $9,800 | ceiling $871 | **no** | F13.md:139 |
| BRG-6204 ceiling (realistic in script) | realistic $8,700 | ceiling $3,174 | **no** | F13.md:139 |
| PO spend vs consumption | n/a (consistency) | PO spend $2,436,984 vs consumption at cost $9,599,164 | info |  |

- *Categories:* The dataset has the 8 inventory categories; there is no 'Tools & consumables' category.

- *MTR-075KW ceiling (realistic in script):* Not reachable: the script's realistic saving is above the full ceiling. Annual use caps it (BRG-6204 ~6,600 units, GSK-DN50 ~9,100 units, MTR-075KW ~1,460 units a year) and the second sources only get part of that volume. Narration should use the per-item figures Claude prints.

- *GSK-DN50 ceiling (realistic in script):* Not reachable: the script's realistic saving is above the full ceiling. Annual use caps it (BRG-6204 ~6,600 units, GSK-DN50 ~9,100 units, MTR-075KW ~1,460 units a year) and the second sources only get part of that volume. Narration should use the per-item figures Claude prints.

- *BRG-6204 ceiling (realistic in script):* Not reachable: the script's realistic saving is above the full ceiling. Annual use caps it (BRG-6204 ~6,600 units, GSK-DN50 ~9,100 units, MTR-075KW ~1,460 units a year) and the second sources only get part of that volume. Narration should use the per-item figures Claude prints.

- *PO spend vs consumption:* Hidden inconsistency: the PO file covers $2.44M a year while sales consume $9.6M at cost. Nobody on screen compares them.

## F14

| Check | Script expects | Dataset gives | Match | Ref |
|---|---|---|---|---|
| SKU x month rows | 400 x 24 = 9,600 | 392 SKUs with sales; 394 x 24 = 9,456 | **no** | F14.md:72 |
| Year-on-year growth | about 8% | +8.0% | yes | F14.md:72 |
| Seasonal peak Mar-May, dips Aug and Dec | peak Mar-May; dips Aug, Dec | top 3 months [3, 4, 5]; lowest [8, 12] | yes | F14.md:72 |
| June 2026 vs a normal June | about +45% | +39% vs June 2025 x 1.08; +46% vs May/Jul avg | yes | F14.md:72 |
| SKUs with zero sales in most months | 61 | 102 with 7+ zero months of 12; 74 with 9+; 61 with 10+ | yes | F14.md:72 |
| HX-M10-050 actual Sep / Oct / Nov 2026 | 3,720 / 3,540 / 3,810 | 3,720 / 3,540 / 3,810 | yes | F14.md:130 |
| HX-M10-050 level (last 3 months) | about 3,650 | 3,690 | yes | F14.md:86 |
| Monthly unit totals (all SKUs) | n/a | Sep-Nov 2026 total 356,915 units | info |  |

- *SKU x month rows:* 394 unique SKUs -> 9,456 rows if Claude fills the zero months.

- *SKUs with zero sales in most months:* The count depends on the cut-off; 31 SKUs have no sales at all.

- *HX-M10-050 level (last 3 months):* Seasonally adjusted level will differ slightly.

- *Monthly unit totals (all SKUs):* Context for F16: the file sells about 90-110k units a month.

## F15

| Check | Script expects | Dataset gives | Match | Ref |
|---|---|---|---|---|
| BRG-6310-ZZ June 2026 total / normal level | 1,240 / 310 | 1,240 / 314 (Dec-May avg) | yes | F15.md:96 |
| BRG-6310-ZZ Northline share in June | 930 (75%) | 930 (75%); normal share 7% | yes | F15.md:111 |
| CPL-FLEX-45 June 2026 total / normal level | 486 / 120 | 486 / 123 (Dec-May avg) | yes | F15.md:96 |
| CPL-FLEX-45 Northline share in June | 352 (72%) | 352 (72%); normal share 5% | yes | F15.md:111 |
| BRG-6310-ZZ June z-score (rolling 12 months) | about 19 sd (sd 48) | 30 sd (sd 31) | yes | F15.md:96 |
| HYD-HOSE-12 trend since 2026-08 | +38% | +34% seasonally adjusted (raw vs prior 6 months +19%) | yes | F15.md:126 |
| PMP-IMP-80 trend since 2026-09 | +22% | +26% seasonally adjusted (raw vs prior 6 months +18%) | yes | F15.md:126 |
| FLT-OIL-200 trend since 2026-09 | +18% | +19% seasonally adjusted (raw vs prior 6 months +9%) | yes | F15.md:126 |
| GSK-NBR-50 trend since 2026-09 | -61% | -62% seasonally adjusted (raw vs prior 6 months -63%) | yes | F15.md:126 |
| VBT-A42 trend since 2026-10 | -27% | -30% seasonally adjusted (raw vs prior 6 months -32%) | yes | F15.md:126 |
| HYD-HOSE-12 growth spread across South customers | 14 customers | 14 South customers | yes | F15.md:126 |
| GSK-NBR-50: Delta Pumps share before / after Sep 2026 | stopped ordering | 58% of lines / 0 lines after | yes | F15.md:126 |

- *BRG-6310-ZZ June z-score (rolling 12 months):* Exact sd depends on the window Claude uses.

- *HYD-HOSE-12 trend since 2026-08:* Seasonally adjusted = year-on-year ratio after the change vs before it.

- *PMP-IMP-80 trend since 2026-09:* Seasonally adjusted = year-on-year ratio after the change vs before it.

- *FLT-OIL-200 trend since 2026-09:* Seasonally adjusted = year-on-year ratio after the change vs before it.

- *GSK-NBR-50 trend since 2026-09:* Seasonally adjusted = year-on-year ratio after the change vs before it.

- *VBT-A42 trend since 2026-10:* Seasonally adjusted = year-on-year ratio after the change vs before it.

## F16

| Check | Script expects | Dataset gives | Match | Ref |
|---|---|---|---|---|
| Files found | 400 SKUs, Dec 2024 - Nov 2026, 1,800 PO lines, 25 suppliers, 900 shipments | 400 lines, Dec 2024 - Nov 2026, 1,800 PO lines, 25 suppliers, 900 shipments | yes | F16.md:81 |
| Last 3 months actual units | 41,860 | 356,915 | **no** | F16.md:91 |
| Stock value / turns / dead stock | $4.82M / 4.1 / $142,800 (37 SKUs) | $2,839,958 / 3.4 / $212,400 (31 lines) | **no** | F16.md:101 |
| Below minimum today | BRG-6204-2RS (A), FST-M12-80 (B), SEAL-KIT-H40 (A) | VBT-A42 (A), SEAL-3552 (A), BRG-6204 (B) | **no** | F16.md:101 |
| Kestrel open PO lines past due / SKUs supplied / OTIF | 6 / 46 SKUs / 54% | 14 / 14 SKUs / 55% | **no** | F16.md:101, F16.md:111 |
| Kestrel on-time / days late | 60% / 9.4 | 59% / 7.4 | **no** | F16.md:111 |
| Old S&OP pack props | messy xlsx files + half-finished pptx | SOP_Nov_draft2.pptx, decisions_tracker_Nov.xlsx, demand_v3_final.xlsx, forecast_vs_actual_OLD.xlsx, inventory_health_v2 (1).xlsx, stock_check_JM.xlsx, supplier_issues_copy.xlsx | yes | F16.md:56 |

- *Last 3 months actual units:* The sales file moves about 120,000 units a month (cheap fasteners dominate), so Sep-Nov is far above 41,860; forecast/accuracy figures in F16 should come from Claude's run.

- *Stock value / turns / dead stock:* Conflicts with F01/F06/F07 ($2.84M, 3.4 turns, $212,400 in 31 lines). The dataset follows F01-F07.

- *Below minimum today:* Conflicts with F03/F04 (BRG-6204 is in warehouse B; FST-M12-80 and SEAL-KIT-H40 are not low).

- *Kestrel open PO lines past due / SKUs supplied / OTIF:* Conflicts with F10/F12 (14 overdue lines, OTIF 55%).

- *Kestrel on-time / days late:* F10 says 59% / 7.4 days; the dataset follows F10.

## F17

| Check | Script expects | Dataset gives | Match | Ref |
|---|---|---|---|---|
| Shipments / delivered / in transit | 900 / 836 / 64 | 900 / 836 / 64 | yes | F17.md:80 |
| Carriers | Meridian Freight, Coastline Cargo, TransIndus Logistics, SwiftHaul | Coastline Cargo, Meridian Freight, SwiftHaul, TransIndus Logistics | yes | F17.md:80 |
| Delivered late / avg days late | 118 of 836 (14.1%), 2.6 days | 118 of 836 (14.1%), 2.6 days | yes | F17.md:95 |
| Overall on-time | 85.9% | 85.9% | yes | F17.md:140 |
| In transit past ETA / SwiftHaul share | 17 / 9 | 17 / 9 | yes | F17.md:95 |
| Oldest overdue | SHP-10734, SwiftHaul, Chennai -> Pune, ETA 24 Nov, 6 days, 1,240 kg | SHP-10734, SwiftHaul, Chennai -> Pune, ETA 24 Nov, 6 days, 1,240 kg | yes | F17.md:95 |
| On-time per carrier (delivered) | Meridian Freight 93% (290); Coastline Cargo 88% (205); TransIndus Logistics 84% (168); SwiftHaul 72% (173) | Meridian Freight 93% (290); Coastline Cargo 88% (205); TransIndus Logistics 84% (168); SwiftHaul 72% (173) | yes | F17.md:110 |
| Lowest lane: Chennai -> Pune | 77% (SwiftHaul 68%, Meridian 91%) | lowest is Mumbai -> Delhi 74.8%; Chennai -> Pune 77.4% (SwiftHaul 68%, Meridian 91%) | **no** | F17.md:110 |
| Mumbai -> Delhi | 78% (TransIndus 76%), second lowest | 74.8%, rank 1 (TransIndus 76%) | **no** | F17.md:110 |
| All other lanes above 85% | yes | Chennai -> Bengaluru 87%, Pune -> Mumbai 88%, Delhi -> Jaipur 93%, Mumbai -> Pune 94% | yes | F17.md:110 |
| At-risk (ETA 1-2 Dec, weak carrier/lane) | 9: 6 SwiftHaul C->P, 3 TransIndus M->D, 7,860 kg | 9: 6 SwiftHaul C->P, 3 TransIndus M->D, 7,860 kg | yes | F17.md:125 |
| Other in-transit shipments due 1-2 Dec | none that look risky | 13 (Coastline Cargo, Meridian Freight, TransIndus Logistics) | info |  |
| Overdue by carrier | SwiftHaul 9, TransIndus 4, Coastline 3, Meridian 1 | SwiftHaul 9, TransIndus Logistics 4, Coastline Cargo 3, Meridian Freight 1 | yes | F17.md:140 |

- *Lowest lane: Chennai -> Pune:* Chennai -> Pune is 77% as scripted, but Mumbai -> Delhi (74.8%) comes out lower, so it is listed first.

- *Mumbai -> Delhi:* Only TransIndus (76%) and Coastline (71%) serve this lane, so the blend cannot reach 78% (F18 needs Coastline at 71%).

- *Other in-transit shipments due 1-2 Dec:* These are on good carrier/lane cells, so Claude should not flag them.

## F18

| Check | Script expects | Dataset gives | Match | Ref |
|---|---|---|---|---|
| Lanes | Chennai->Pune, Mumbai->Delhi, Chennai->Bengaluru, Mumbai->Pune, Delhi->Jaipur, Pune->Mumbai | Chennai -> Bengaluru, Chennai -> Pune, Delhi -> Jaipur, Mumbai -> Delhi, Mumbai -> Pune, Pune -> Mumbai | yes | F18.md:80 |
| Chennai -> Pune / SwiftHaul | 96 shipments, 58,400 kg, $36,200, $0.62/kg, $377/shipment | 96.0 shipments, 58,400.0 kg, $36,200, $0.62/kg, $377/shipment | yes | F18.md:80 |
| Chennai -> Pune / Meridian Freight | 71 shipments, 41,900 kg, $13,000, $0.31/kg, $183/shipment | 71.0 shipments, 41,900.0 kg, $13,000, $0.31/kg, $183/shipment | yes | F18.md:80 |
| Other cells range $/kg | $0.24 - $0.41 | $0.24 - $0.41 | yes | F18.md:80 |
| Top 5 by cost per kg | Chennai -> Pune SwiftHaul $0.62; Mumbai -> Delhi TransIndus Logistics $0.41; Delhi -> Jaipur Coastline Cargo $0.36; Chennai -> Bengaluru SwiftHaul $0.35; Mumbai -> Delhi Coastline Cargo $0.33 | Chennai -> Pune SwiftHaul $0.62; Mumbai -> Delhi TransIndus Logistics $0.41; Delhi -> Jaipur Coastline Cargo $0.36; Chennai -> Bengaluru SwiftHaul $0.35; Mumbai -> Delhi Coastline Cargo $0.33 | yes | F18.md:95 |
| Mumbai -> Delhi / Coastline per shipment, avg weight | $412, 1,250 kg | $413, 1,250 kg | yes | F18.md:95 |
| Highest cost per shipment | Mumbai -> Delhi / Coastline Cargo | Mumbai -> Delhi / Coastline Cargo | yes | F18.md:95 |
| Delhi -> Jaipur: Coastline vs Meridian | $0.36 vs $0.27 (+33%) | $0.36 vs $0.27 (+33%) | yes | F18.md:110 |
| Savings: C->P move to Meridian / D->J move to Meridian / total | $18,100 / $2,000 / $20,100 | $18,081 / $1,980 (22,000.0 kg) / $20,061 | yes | F18.md:135 |
| Meridian on-time on Delhi -> Jaipur | 94% | 94% | yes | F18.md:135 |
| Coastline on-time on Mumbai -> Delhi | 71% | 71% | yes | F18.md:135 |
| Shipments window | 12 months | 2025-12-01 - 2026-11-30 | yes | F18.md:135 |

## F19

| Check | Script expects | Dataset gives | Match | Ref |
|---|---|---|---|---|
| Records | 60 | 60 | yes | F19.md:80 |
| Ironvale variants | Ironvale Steel / IRONVALE STEEL LTD / Ironvale Stl., Industrial Estate Road, Pune | IRONVALE STEEL LTD / Ironvale Steel / Ironvale Stl.; addresses mention Industrial Estate: True | yes | F19.md:35, F19.md:80 |
| Kestrel records | V-1012, V-1027, V-1041, V-1058 | V-1012, V-1027, V-1041, V-1058 | yes | F19.md:140 |
| Kestrel's largest record rank (before) | 9th, others outside top 10 | ranks [6, 9, 13, 22] | **no** | F19.md:155 |
| Kestrel's largest record spend | $214,000 | $214,305 | yes | F19.md:155 |
| Kestrel rank after merge | 3rd | 3 ($535,528) | yes | F19.md:155 |
| Total PO spend (all 24 months) | $6.9M | $4,832,953 | **no** | F19.md:155 |
| Top records after merge | Ironvale, Brightline Industrial Supplies, Kestrel, Northern Castings | Northfield Steel Supply $784,585, Brightline Bearings $648,481, Kestrel Fasteners Ltd $535,528, Orion Hydraulics $492,152 | **no** | F19.md:155 |
| Kestrel address | Unit 7, Hosur Road, Bengaluru |   Unit 7,  Hosur Road,  Bommasandra ; Unit 7 Hosur Road Bommasandra | yes | F19.md:95 |
| Distinct real suppliers behind the 60 records | 25 | 60 records -> 25 suppliers by design | yes | F19.md:115 |

- *Kestrel's largest record rank (before):* With this PO file only 8 records outside Kestrel exceed ~$130K, so Kestrel's four records (total $535K) cannot all sit at 9th and below 10th. The biggest record is the script's $214K; say 'one of the top 10' or use the rank Claude prints.

- *Total PO spend (all 24 months):* The PO file is built for F13 ($2.44M in 12 months), so all 24 months total about this. Rank names also differ (top records are not 'Brightline Industrial Supplies' / 'Northern Castings').

- *Top records after merge:* Kestrel is 3rd after the merge as scripted; the other names and amounts come from the PO file built for F13.

## F20

| Check | Script expects | Dataset gives | Match | Ref |
|---|---|---|---|---|
| Stock value change vs last week | -$90,000 (-1.8%), mostly warehouse A | $-52,056 (-1.8%); A share 64% | yes | F20.md:120 |
| Items below minimum last week -> now | 1 -> 3 | 1 (BRG-6204) -> 3 | yes | F20.md:120 |
| In-transit shipments past ETA / on-time | 17 / 85.9% | 17 / 85.9% | yes | F20.md:95 |
| Stock value / dead stock / late PO lines | $4.82M / $142,800 / 23 lines (6 Kestrel) | $2,839,958 / $212,400 / 46 lines (14 Kestrel) | **no** | F20.md:95 |
| Top stock risk | FST-M12-80 (B, 4 days cover, lead 21) | BRG-6204 (B, 2.2 days) | **no** | F20.md:105 |
| Monday report prop tabs | Stock, POs, Shipments, KPIs, Notes | Stock, POs, Shipments, KPIs, Notes | yes | F20.md:55 |

- *Stock value change vs last week:* In dollars this is about $52,000 on the $2.84M base, not $90,000 on $4.82M.

- *Stock value / dead stock / late PO lines:* Same conflict as F16; the dataset follows F01-F07 and F12.

- *Top stock risk:* Same conflict as F16; the dataset's top risks are the F01 list.

## F21

| Check | Script expects | Dataset gives | Match | Ref |
|---|---|---|---|---|
| MB52 headers | Material, Plant, Storage Location, Unrestricted | Material, Plant, Storage Location, Unrestricted | yes | F21.md:163 |
| MB52 total value = inventory value | $2,839,958 | $2,839,958 | yes | F21.md:163 |

## F23

| Check | Script expects | Dataset gives | Match | Ref |
|---|---|---|---|---|
| Invoices | 6 PDFs | 6 PDFs | yes | F23.md:70 |
| Held invoices | 2: price 6.0% above PO; invoiced qty above received | Meridian_Electrical_ME-INV-7368.pdf VFD-2.2KW price +6.0%; Northfield_Steel_Supply_NSS-6181.pdf HX-M6-016 qty 74500 > received 67400 | yes | F23.md:34, F23.md:123 |
| Bill-to name | Ridgeline (legal name on invoices) | Ridgeline Industrial Supply Pvt. Ltd. | info |  |

## Mismatches (script vs dataset)

| Video | Check | Script | Dataset | Ref | Note |
|---|---|---|---|---|---|
| F02 | BRG-6204 variants in Find | "BRG-6204", "BRG 6204", "brg-6204 " | 'BRG 6204', 'BRG-6204', 'brg 6204 ' | F02.md:55 | Scene 10 (F02.md:157) needs "brg 6204 " at row 214; the dataset follows scene 10, so scene 3 should read "brg 6204 ". |
| F05 | C: count / value | 238 / $0.48M | 232 / $0.48M | F05.md:105 | The file has 400 stock lines but 394 unique SKUs (6 transfer SKUs sit in two warehouses), so C = 232 SKUs. Claude may count 400 lines and get 238; percentages 58/400 = 14.5% follow the script. |
| F05 | XYZ counts (CV, population sd) | X 138, Y 152, Z 79, no demand 31 | X 136, Y 150, Z 77, no demand 31 | F05.md:122 | Totals 138+152+79+31 = 400 in the script; with 394 SKUs the C row loses 6. |
| F05 | ABC-XYZ matrix | AX 31 AY 19 AZ 8 BX 52 BY 38 BZ 14 CX 55 CY 95 CZ 57 | AX 31 AY 19 AZ 8 BX 52 BY 38 BZ 14 CX 53 CY 93 CZ 55 | F05.md:140 | C cells are 6 lower in total because of the 394 unique SKUs. |
| F06 | CPL-L150: C qty / A usage / A on hand | 140 / 1.3 a day / 15 | 140 / 1.3 / 34 | F06.md:131 | A on hand is 34, not 15: at 15 units CPL-L150 would have 11.5 days of cover and enter the F01 top 10. |
| F09 | Recommended split total | $46,350 | $44,040 | F09.md:128 | With the three totals and 8/3/1 cheapest counts fixed, the described split (Northfield 5 items, Kestrel 5, Harbor 2) prices at this value. Narration should use the figure Claude actually prints. |
| F11 | At-risk items to order | 16 + 1 = 17 lines | 12 lines (the F04 list) | F11.md:73, F11.md:99 | The dataset's at-risk list is the 12 items of F01/F04; F11's 17 items, 6 groups and PO totals don't follow from it. |
| F11 | Groups by last supplier | Kestrel 4, Brightline 3, Delta 3, Northfield 3, Orion 2, Meridian 1 | Northfield Steel Supply 3, Brightline Bearings 2, Delta Seals & Gaskets 2, Orion Hydraulics 2, (no PO) 1, Kestrel Fasteners Ltd 1, Meridian Electrical 1 | F11.md:73 | Follows from the 12-item list; VBT-A42 is the one item without a PO, as scripted. PO draft totals ($6,940 etc.) will differ. |
| F13 | Categories | 7 | 8 (Bearings, Belts, Electrical, Fasteners, Hydraulics, Power transmission, Pumps, Seals) | F13.md:72, F13.md:86 | The dataset has the 8 inventory categories; there is no 'Tools & consumables' category. |
| F13 | MTR-075KW ceiling (realistic in script) | realistic $14,200 | ceiling $6,242 | F13.md:139 | Not reachable: the script's realistic saving is above the full ceiling. Annual use caps it (BRG-6204 ~6,600 units, GSK-DN50 ~9,100 units, MTR-075KW ~1,460 units a year) and the second sources only get part of that volume. Narration should use the per-item figures Claude prints. |
| F13 | GSK-DN50 ceiling (realistic in script) | realistic $9,800 | ceiling $871 | F13.md:139 | Not reachable: the script's realistic saving is above the full ceiling. Annual use caps it (BRG-6204 ~6,600 units, GSK-DN50 ~9,100 units, MTR-075KW ~1,460 units a year) and the second sources only get part of that volume. Narration should use the per-item figures Claude prints. |
| F13 | BRG-6204 ceiling (realistic in script) | realistic $8,700 | ceiling $3,174 | F13.md:139 | Not reachable: the script's realistic saving is above the full ceiling. Annual use caps it (BRG-6204 ~6,600 units, GSK-DN50 ~9,100 units, MTR-075KW ~1,460 units a year) and the second sources only get part of that volume. Narration should use the per-item figures Claude prints. |
| F14 | SKU x month rows | 400 x 24 = 9,600 | 392 SKUs with sales; 394 x 24 = 9,456 | F14.md:72 | 394 unique SKUs -> 9,456 rows if Claude fills the zero months. |
| F16 | Last 3 months actual units | 41,860 | 356,915 | F16.md:91 | The sales file moves about 120,000 units a month (cheap fasteners dominate), so Sep-Nov is far above 41,860; forecast/accuracy figures in F16 should come from Claude's run. |
| F16 | Stock value / turns / dead stock | $4.82M / 4.1 / $142,800 (37 SKUs) | $2,839,958 / 3.4 / $212,400 (31 lines) | F16.md:101 | Conflicts with F01/F06/F07 ($2.84M, 3.4 turns, $212,400 in 31 lines). The dataset follows F01-F07. |
| F16 | Below minimum today | BRG-6204-2RS (A), FST-M12-80 (B), SEAL-KIT-H40 (A) | VBT-A42 (A), SEAL-3552 (A), BRG-6204 (B) | F16.md:101 | Conflicts with F03/F04 (BRG-6204 is in warehouse B; FST-M12-80 and SEAL-KIT-H40 are not low). |
| F16 | Kestrel open PO lines past due / SKUs supplied / OTIF | 6 / 46 SKUs / 54% | 14 / 14 SKUs / 55% | F16.md:101, F16.md:111 | Conflicts with F10/F12 (14 overdue lines, OTIF 55%). |
| F16 | Kestrel on-time / days late | 60% / 9.4 | 59% / 7.4 | F16.md:111 | F10 says 59% / 7.4 days; the dataset follows F10. |
| F17 | Lowest lane: Chennai -> Pune | 77% (SwiftHaul 68%, Meridian 91%) | lowest is Mumbai -> Delhi 74.8%; Chennai -> Pune 77.4% (SwiftHaul 68%, Meridian 91%) | F17.md:110 | Chennai -> Pune is 77% as scripted, but Mumbai -> Delhi (74.8%) comes out lower, so it is listed first. |
| F17 | Mumbai -> Delhi | 78% (TransIndus 76%), second lowest | 74.8%, rank 1 (TransIndus 76%) | F17.md:110 | Only TransIndus (76%) and Coastline (71%) serve this lane, so the blend cannot reach 78% (F18 needs Coastline at 71%). |
| F19 | Kestrel's largest record rank (before) | 9th, others outside top 10 | ranks [6, 9, 13, 22] | F19.md:155 | With this PO file only 8 records outside Kestrel exceed ~$130K, so Kestrel's four records (total $535K) cannot all sit at 9th and below 10th. The biggest record is the script's $214K; say 'one of the top 10' or use the rank Claude prints. |
| F19 | Total PO spend (all 24 months) | $6.9M | $4,832,953 | F19.md:155 | The PO file is built for F13 ($2.44M in 12 months), so all 24 months total about this. Rank names also differ (top records are not 'Brightline Industrial Supplies' / 'Northern Castings'). |
| F19 | Top records after merge | Ironvale, Brightline Industrial Supplies, Kestrel, Northern Castings | Northfield Steel Supply $784,585, Brightline Bearings $648,481, Kestrel Fasteners Ltd $535,528, Orion Hydraulics $492,152 | F19.md:155 | Kestrel is 3rd after the merge as scripted; the other names and amounts come from the PO file built for F13. |
| F20 | Stock value / dead stock / late PO lines | $4.82M / $142,800 / 23 lines (6 Kestrel) | $2,839,958 / $212,400 / 46 lines (14 Kestrel) | F20.md:95 | Same conflict as F16; the dataset follows F01-F07 and F12. |
| F20 | Top stock risk | FST-M12-80 (B, 4 days cover, lead 21) | BRG-6204 (B, 2.2 days) | F20.md:105 | Same conflict as F16; the dataset's top risks are the F01 list. |

### Naming differences (not counted above)

- F08, F11, F13, F16, F20 use `BRG-6204-2RS`, `GSK-DN50-EPDM`, `VB-A42`, `FLT-HYD-10`, `MTR-0.75KW`, `BRG-6205-2RS`. The dataset uses the F01-F05 names: `BRG-6204`, `GSK-DN50`, `VBT-A42`, `FLT-HY10`, `MTR-075KW`, `BRG-6205`.
- `purchase_orders.csv` has two extra columns the scripts don't mention: `vendor_record_id` (the messy record, for F19) and `status` (Closed / Open / Partially received, so short-closed lines are not counted as overdue in F12).
- PO numbers run PO-09120 to PO-10871 in date order, except the story lines PO-10482, PO-10611, PO-10655 and PO-10871.

## Premium-only files (not built)

shipment_orders.csv (P17), category_map.csv (P13), freight_invoice_lines.csv (P18), quotes/extra/kestrel_quote.txt (P09), supplier_contacts.csv (P12), templates/* and other premium companions' extra inputs.
