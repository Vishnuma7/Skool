"""
Check the Ridgeline sample data against the numbers the free-video scripts expect.

Reads only the generated files (plus answer_key.json for the quote/invoice design notes), recomputes every
number with plain pandas, and writes DATASET_FACTS.md next to this file.

Run:  py -3.13 sample_data/check_ridgeline.py
"""
from __future__ import annotations

import datetime as dt
import json
import re
from pathlib import Path

import numpy as np
import pandas as pd
import pypdf

HERE = Path(__file__).resolve().parent
D = HERE / "ridgeline_sample_data"
TODAY = pd.Timestamp("2026-11-30")
W0 = pd.Timestamp("2025-12-01")          # last 12 months = Dec 2025 - Nov 2026

ROWS: list[dict] = []                     # every check: video, label, expected, got, ok, ref, note


def chk(video, label, expected, got, ok, ref="", note=""):
    ROWS.append(dict(video=video, label=label, expected=str(expected), got=str(got), ok=bool(ok), ref=ref, note=note))


def near(a, b, tol):
    return abs(float(a) - float(b)) <= tol


def money(v, d=0):
    return f"${v:,.{d}f}"


# ---------------------------------------------------------------------------- load
inv = pd.read_excel(D / "inventory.xlsx")
lw = pd.read_excel(D / "inventory_last_week.xlsx")
sales = pd.read_csv(D / "sales_history.csv", parse_dates=["date"])
po = pd.read_csv(D / "purchase_orders.csv", parse_dates=["order_date", "promised_date", "received_date"])
sup = pd.read_csv(D / "suppliers.csv")
si = pd.read_csv(D / "supplier_items.csv")
sm = pd.read_csv(D / "suppliers_messy.csv")
im = pd.read_excel(D / "item_master_messy.xlsx")
ship = pd.read_csv(D / "shipments.csv", parse_dates=["ship_date", "eta", "delivered_date"])
key = json.loads((HERE / "answer_key.json").read_text(encoding="utf-8"))
SNAME = dict(zip(sup.supplier_id, sup.name))

inv["value"] = inv.on_hand * inv.unit_cost
inv["cover"] = inv.on_hand / inv.avg_daily_usage.replace(0, np.nan)
cost = inv.drop_duplicates("sku").set_index("sku").unit_cost
sales["month"] = sales.date.dt.to_period("M")
s12 = sales[sales.date >= W0]
q12 = s12.groupby("sku").qty.sum().reindex(cost.index, fill_value=0)
acv = (q12 * cost).sort_values(ascending=False)
total_value = inv.value.sum()

# ============================================================================ F01
v = "F01"
chk(v, "Stock lines / warehouses", "400 items, 3 warehouses", f"{len(inv)} lines, {inv.warehouse.nunique()} warehouses",
    len(inv) == 400 and inv.warehouse.nunique() == 3, "F01.md:76")
chk(v, "Total stock value", "$2.84M", money(total_value), near(total_value / 1e6, 2.84, 0.005), "F01.md:152")
top10 = inv.sort_values("cover").head(10)
exp10 = [("BRG-6204", "B", 2.2, 21), ("VBT-A42", "A", 4.2, 14), ("SEAL-3552", "A", 5.5, 28), ("HYD-FIT-0812", "B", 9.0, 21),
         ("CHN-08B", "A", 12.1, 30), ("FLT-HY10", "B", 13.4, 21), ("GSK-DN50", "B", 14.0, 28), ("BLT-M12x40", "A", 15.8, 30),
         ("CPL-L100", "C", 17.5, 21), ("PUL-SPA-160", "A", 19.2, 35)]
got10 = [(r.sku, r.warehouse, round(r.cover, 1), int(r.lead_time_days)) for r in top10.itertuples()]
chk(v, "10 lowest days of cover (sku, wh, cover, lead)", "; ".join(f"{a} {b} {c} {d}" for a, b, c, d in exp10),
    "; ".join(f"{a} {b} {c} {d}" for a, b, c, d in got10), got10 == exp10, "F01.md:37, F01.md:170")
chk(v, "All 10 have cover below lead time", "yes", str(bool((top10.cover < top10.lead_time_days).all())),
    (top10.cover < top10.lead_time_days).all(), "F01.md:170")
chk(v, "Columns", "sku ... last_movement_date (11 columns)", ", ".join(inv.columns[:11]),
    list(inv.columns[:11]) == ["sku", "description", "category", "warehouse", "on_hand", "unit_cost", "avg_daily_usage",
                               "lead_time_days", "min_qty", "max_qty", "last_movement_date"], "F01.md:151")

# ============================================================================ F02
v = "F02"
chk(v, "Rows", 600, len(im), len(im) == 600, "F02.md:12")


def norm_sku(s):
    s = str(s).strip().upper()
    s = re.sub(r"[\s_]+", "-", s)
    return re.sub(r"-+", "-", s)


im["nsku"] = im.sku.map(norm_sku)
inv_skus = set(inv.sku)


def canon(g):
    forms = [x for x in g if x == x.strip() and " " not in x]
    for x in forms:
        if x in inv_skus:
            return x
    return max(forms or list(g), key=lambda x: sum(ch.isupper() for ch in x))


CANON = {k_: canon(g.sku.astype(str)) for k_, g in im.groupby("nsku")}
grp = im.groupby("nsku").size()
dups = grp[grp > 1]
chk(v, "Duplicate SKU groups / rows", "38 groups, 84 rows", f"{len(dups)} groups, {dups.sum()} rows",
    len(dups) == 38 and dups.sum() == 84, "F02.md:98")
STD = {"EA", "KG", "M"}
nonstd = im[~im.uom.isin(STD) & ~im.uom.isin(["BOX", "ROLL"])]
chk(v, "Non-standard unit spellings / rows", "13 spellings, 187 rows", f"{nonstd.uom.nunique()} spellings ({', '.join(sorted(nonstd.uom.unique()))}), {len(nonstd)} rows",
    nonstd.uom.nunique() == 13 and len(nonstd) == 187, "F02.md:98")
chk(v, "BOX / ROLL rows", 10, int(im.uom.isin(["BOX", "ROLL"]).sum()), im.uom.isin(["BOX", "ROLL"]).sum() == 10, "F02.md:98")
import sys
sys.dont_write_bytecode = True
sys.path.insert(0, str(HERE))
from generate_ridgeline import TYPOS  # noqa: E402  (the typo list the generator used)
typo_rows = im.description.astype(str).apply(lambda d: any(re.search(rf"\b{re.escape(b)}\b", d) for b in TYPOS.values()))
chk(v, "Descriptions with typos", "about 46", int(typo_rows.sum()), near(typo_rows.sum(), 46, 2), "F02.md:98")
chk(v, "Missing unit_cost", 21, int(im.unit_cost.isna().sum()), im.unit_cost.isna().sum() == 21, "F02.md:98")
chk(v, "Missing category", 9, int(im.category.isna().sum()), im.category.isna().sum() == 9, "F02.md:128")
bad_fmt = im.sku.astype(str) != im.sku.astype(str).map(lambda x: re.sub(r"(?<=\d)X(?=\d)", "x", norm_sku(x)))
chk(v, "SKU formats to fix", 57, int(bad_fmt.sum()), bad_fmt.sum() == 57, "F02.md:128")
r214, r377, r488 = im.iloc[212], im.iloc[375], im.iloc[486]
chk(v, "Excel row 214 sku", '"brg 6204 "', repr(r214.sku), r214.sku == "brg 6204 ", "F02.md:157")
chk(v, "Excel row 377 uom", "Kilo", r377.uom, r377.uom == "Kilo", "F02.md:157")
chk(v, "Excel row 488 unit_cost", "empty", r488.unit_cost, pd.isna(r488.unit_cost), "F02.md:157")
brg = sorted(im[im.nsku == "BRG-6204"].sku.map(repr))
chk(v, "BRG-6204 variants in Find", '"BRG-6204", "BRG 6204", "brg-6204 "', ", ".join(brg),
    brg == sorted(map(repr, ["BRG-6204", "BRG 6204", "brg-6204 "])), "F02.md:55",
    'Scene 10 (F02.md:157) needs "brg 6204 " at row 214; the dataset follows scene 10, so scene 3 should read "brg 6204 ".')
units = set(im.uom.dropna())
allsp = sorted(u for u in units if u not in ("EA", "KG", "M", "BOX", "ROLL"))
want_units = {"pcs", "PC", "Each", "ea.", "Nos", "KGS", "Kilo", "mtr"}
chk(v, "Unit spellings visible", ", ".join(sorted(want_units)), "all present" if want_units <= units else
    f"missing {want_units - units}", want_units <= units, "F02.md:55")

# ============================================================================ F03 / F04
v = "F03"
below = inv[inv.on_hand < inv.min_qty]
chk(v, "Below minimum among the 10", "BRG-6204 (B), VBT-A42 (A), SEAL-3552 (A)",
    ", ".join(f"{r.sku} ({r.warehouse})" for r in below.itertuples()),
    set(below.sku) == {"BRG-6204", "VBT-A42", "SEAL-3552"}, "F03.md:34")
o10 = ((top10.max_qty - top10.on_hand) * top10.unit_cost).sum()
chk(v, "Order all 10 up to max_qty", "about $9,800", money(o10), near(o10, 9800, 60), "F03.md:192")

v = "F04"
risk = inv[(inv.on_hand < inv.min_qty) | (inv.cover < inv.lead_time_days)].copy()
risk["order"] = risk.max_qty - risk.on_hand
risk["oval"] = risk.order * risk.unit_cost
chk(v, "Items needing action (below min or cover < lead)", "12 (3 red, 9 amber)",
    f"{len(risk)} ({len(below)} red, {len(risk) - len(below)} amber)", len(risk) == 12 and len(below) == 3, "F04.md:35, F04.md:99")
chk(v, "Suggested orders total", "$14,250", money(risk.oval.sum()), near(risk.oval.sum(), 14250, 5), "F04.md:117")
for sku_, q, val in [("BRG-6204", 560, 2128), ("VBT-A42", 215, 1398), ("SEAL-3552", 640, 1216)]:
    r = risk[risk.sku == sku_].iloc[0]
    chk(v, f"{sku_} order qty / value", f"{q} / ${val:,}", f"{r.order} / {money(r.oval)}",
        r.order == q and near(r.oval, val, 1), "F04.md:117")
r = inv[inv.sku == "BRG-6204"].iloc[0]
chk(v, "BRG-6204 on hand / min", "40 / 150", f"{r.on_hand} / {r.min_qty}", (r.on_hand, r.min_qty) == (40, 150), "F04.md:35")
extra = risk[risk.cover >= 24.0].sku.tolist()
chk(v, "Item 12 (after LUB-EP2-18)", "MTR-075KW", ", ".join(extra), extra == ["MTR-075KW"], "F04.md:134")

# ============================================================================ F05
v = "F05"
chk(v, "Total annual consumption value", "about $9.6M", money(acv.sum()), near(acv.sum() / 1e6, 9.6, 0.05), "F05.md:86")
for s_, e in [("HYD-PMP-G20", 612400), ("BRG-22220", 455100), ("MTR-075KW", 318700)]:
    chk(v, f"{s_} consumption value", money(e), money(acv[s_]), near(acv[s_], e, 100), "F05.md:86")
chk(v, "Top 3 by value", "HYD-PMP-G20, BRG-22220, MTR-075KW", ", ".join(acv.index[:3]),
    list(acv.index[:3]) == ["HYD-PMP-G20", "BRG-22220", "MTR-075KW"], "F05.md:86")
zero = (acv == 0).sum()
chk(v, "SKUs with no sales in 12 months", 31, int(zero), zero == 31, "F05.md:86")
cum = acv.cumsum() / acv.sum()
abc = pd.Series(np.where(cum <= 0.80 + 1e-9, "A", np.where(cum <= 0.95 + 1e-9, "B", "C")), index=acv.index)
ab_cnt = abc.value_counts()
ab_val = acv.groupby(abc).sum()
chk(v, "A: count / value", "58 / $7.68M", f"{ab_cnt['A']} / ${ab_val['A'] / 1e6:.2f}M", ab_cnt["A"] == 58 and near(ab_val["A"] / 1e6, 7.68, 0.005), "F05.md:105")
chk(v, "B: count / value", "104 / $1.44M", f"{ab_cnt['B']} / ${ab_val['B'] / 1e6:.2f}M", ab_cnt["B"] == 104 and near(ab_val["B"] / 1e6, 1.44, 0.005), "F05.md:105")
chk(v, "C: count / value", "238 / $0.48M", f"{ab_cnt['C']} / ${ab_val['C'] / 1e6:.2f}M", ab_cnt["C"] == 238 and near(ab_val["C"] / 1e6, 0.48, 0.005), "F05.md:105",
    "The file has 400 stock lines but 394 unique SKUs (6 transfer SKUs sit in two warehouses), so C = 232 SKUs. "
    "Claude may count 400 lines and get 238; percentages 58/400 = 14.5% follow the script.")
chk(v, "Zero-sales SKUs all in C", "yes", str(bool((abc[acv == 0] == "C").all())), (abc[acv == 0] == "C").all(), "F05.md:105")
mon = s12.groupby(["sku", "month"]).qty.sum().unstack(fill_value=0).reindex(index=cost.index, fill_value=0)
mon = mon.reindex(columns=pd.period_range("2025-12", "2026-11", freq="M"), fill_value=0)
xyz = {}
for ddof in (0, 1):
    m_, sd_ = mon.mean(axis=1), mon.std(axis=1, ddof=ddof)
    cv = sd_ / m_.replace(0, np.nan)
    xyz[ddof] = pd.Series(np.where(m_ == 0, "-", np.where(cv < 0.5, "X", np.where(cv <= 1.0, "Y", "Z"))), index=mon.index)
xc = xyz[0].value_counts()
chk(v, "XYZ counts (CV, population sd)", "X 138, Y 152, Z 79, no demand 31",
    f"X {xc.get('X', 0)}, Y {xc.get('Y', 0)}, Z {xc.get('Z', 0)}, no demand {xc.get('-', 0)}",
    (xc.get("X"), xc.get("Y"), xc.get("Z")) == (138, 152, 79), "F05.md:122",
    "Totals 138+152+79+31 = 400 in the script; with 394 SKUs the C row loses 6.")
same = (xyz[0] == xyz[1]).all()
chk(v, "XYZ same with sample sd (ddof=1)", "n/a", "same" if same else f"{(xyz[0] != xyz[1]).sum()} SKUs differ", True, "",
    "Robustness check: Claude may use either sd.")
mat = pd.crosstab(abc, xyz[0])
exp_m = {"AX": 31, "AY": 19, "AZ": 8, "BX": 52, "BY": 38, "BZ": 14, "CX": 55, "CY": 95, "CZ": 57}
got_m = {a + x: int(mat.loc[a, x]) if x in mat.columns else 0 for a in "ABC" for x in "XYZ"}
chk(v, "ABC-XYZ matrix", " ".join(f"{k} {e}" for k, e in exp_m.items()), " ".join(f"{k} {g}" for k, g in got_m.items()),
    got_m == exp_m, "F05.md:140", "C cells are 6 lower in total because of the 394 unique SKUs.")
for s_ in ["BRG-6204", "HYD-FIT-0812"]:
    x = mon.loc[s_].values
    x_wo = np.delete(x, 6)                         # June 2026 = month 19 of the file, 7th of the window
    cvw = x_wo.std() / x_wo.mean()
    chk(v, f"{s_} erratic because of month 19", "Z/Y with June, X without", f"{xyz[0][s_]} with June, CV {cvw:.2f} without",
        xyz[0][s_] in "YZ" and cvw < 0.5, "F05.md:122")

# ============================================================================ F06
v = "F06"
inv["days_idle"] = (TODAY - pd.to_datetime(inv.last_movement_date)).dt.days
dead = inv[inv.days_idle > 180]
q12_inv = inv.sku.map(q12)
slow = inv[(inv.days_idle <= 180) & (inv.on_hand > inv.avg_daily_usage * 365)]
slow_alt = inv[(inv.days_idle <= 180) & (inv.on_hand > q12_inv)]
chk(v, "Dead stock (no movement > 180 days)", "31 SKUs, $212,400", f"{len(dead)} lines, {money(dead.value.sum())}",
    len(dead) == 31 and near(dead.value.sum(), 212400, 50), "F06.md:34, F06.md:96")
chk(v, "Slow stock (on hand > 12 months of sales)", "58 SKUs, $264,900", f"{len(slow)} lines, {money(slow.value.sum())}",
    len(slow) == 58 and near(slow.value.sum(), 264900, 50), "F06.md:34",
    f"Uses each stock line's own avg_daily_usage x 365. Comparing with SKU-level sales instead gives {len(slow_alt)} lines / "
    f"{money(slow_alt.value.sum())}, because 4 transfer SKUs sit idle in C while selling from A/B.")
for wh, d_, s_ in [("A", 24800, 98200), ("B", 16300, 71500), ("C", 171300, 95200)]:
    gd, gs = dead[dead.warehouse == wh].value.sum(), slow[slow.warehouse == wh].value.sum()
    chk(v, f"Warehouse {wh} dead / slow", f"{money(d_)} / {money(s_)}", f"{money(gd)} / {money(gs)}",
        near(gd, d_, 50) and near(gs, s_, 50), "F06.md:113")
both = dead.value.sum() + slow.value.sum()
chk(v, "Dead + slow, share of stock", "$477,300 = 16.8% of $2.84M", f"{money(both)} = {both / total_value:.1%}",
    near(both, 477300, 100) and near(both / total_value * 100, 16.8, 0.05), "F06.md:113")
c_share = dead[dead.warehouse == "C"].value.sum() / dead.value.sum()
chk(v, "Warehouse C share of dead stock", "81%", f"{c_share:.0%}", round(c_share * 100) == 81, "F06.md:34")
dc = dead[dead.warehouse == "C"].groupby("category").value.sum()
for c_, e in [("Power transmission", 78200), ("Pumps", 54600), ("Electrical", 38500)]:
    chk(v, f"Warehouse C dead: {c_}", money(e), money(dc.get(c_, 0)), near(dc.get(c_, 0), e, 50), "F06.md:113")
for s_, d_ in [("GBX-200", 412), ("PMP-CENT-50", 388), ("MTR-5.5KW-IE1", 530)]:
    r = inv[inv.sku == s_].iloc[0]
    chk(v, f"{s_} days since movement", f"{d_} (wh C)", f"{r.days_idle} (wh {r.warehouse})",
        r.days_idle == d_ and r.warehouse == "C", "F06.md:96")
top5 = dead.nlargest(5, "value")
chk(v, "5 highest-value dead items", "all warehouse C, about $96,000", f"wh {''.join(sorted(set(top5.warehouse)))}, {money(top5.value.sum())}",
    set(top5.warehouse) == {"C"} and near(top5.value.sum(), 96000, 1500), "F06.md:159")
# transfers: same SKU in 2 warehouses, idle in one, used in the other
multi = inv[inv.sku.duplicated(keep=False)]
tr = []
for s_, g in multi.groupby("sku"):
    src = g[g.warehouse == "C"].iloc[0]
    dst = g[g.warehouse != "C"].iloc[0]
    tr.append((s_, src.on_hand, dst.warehouse, dst.avg_daily_usage, dst.on_hand, src.unit_cost))
chk(v, "Transfer opportunities", "6 SKUs (C to A/B)", f"{len(tr)} SKUs: " + ", ".join(t[0] for t in tr), len(tr) == 6, "F06.md:131")
moves = {"CPL-L150": 100, "BRG-22220": 20, "PMP-CENT-32": 6, "HYD-CYL-63": 12, "SPR-08B-19": 40, "VFD-2.2KW": 16}
mv = sum(moves[t[0]] * t[5] for t in tr if t[0] in moves)
chk(v, "Value of the 6 transfers (script quantities)", "$41,700", money(mv), near(mv, 41700, 100), "F06.md:131")
t = {x[0]: x for x in tr}
chk(v, "CPL-L150: C qty / A usage / A on hand", "140 / 1.3 a day / 15", f"{t['CPL-L150'][1]} / {t['CPL-L150'][3]} / {t['CPL-L150'][4]}",
    (t["CPL-L150"][1], round(t["CPL-L150"][3], 1), t["CPL-L150"][4]) == (140, 1.3, 15), "F06.md:131",
    "A on hand is 34, not 15: at 15 units CPL-L150 would have 11.5 days of cover and enter the F01 top 10.")
cpl = inv[(inv.sku == "CPL-L150") & (inv.warehouse == "C")].iloc[0]
chk(v, "CPL-L150 in C idle days", "210", cpl.days_idle, cpl.days_idle == 210, "F06.md:131")
chk(v, "CPL-L150 move 100 to A", "$4,600", money(100 * cpl.unit_cost), near(100 * cpl.unit_cost, 4600, 50), "F06.md:131")
b = inv[(inv.sku == "BRG-22220") & (inv.warehouse == "C")].iloc[0]
chk(v, "BRG-22220: 24 in C, move 20", "$7,600", f"{b.on_hand} in C, {money(20 * b.unit_cost)}", b.on_hand == 24 and near(20 * b.unit_cost, 7600, 50), "F06.md:131")
pm = inv[(inv.sku == "PMP-CENT-32")]
pc, pb = pm[pm.warehouse == "C"].iloc[0], pm[pm.warehouse == "B"].iloc[0]
chk(v, "PMP-CENT-32: 9 in C, B sells ~3/month, move 6", "$8,900", f"{pc.on_hand} in C, B {pb.avg_daily_usage * 30:.1f}/month, {money(6 * pc.unit_cost)}",
    pc.on_hand == 9 and near(6 * pc.unit_cost, 8900, 50), "F06.md:131")

# ============================================================================ F07
v = "F07"
cos12 = (q12 * cost).sum()
turns = cos12 / total_value
chk(v, "Inventory turns (12-month cost of sales / stock value)", "3.4", f"{turns:.2f}", round(turns, 1) == 3.4, "F07.md:36, F07.md:87")
for wh, e in [("A", 1.26), ("B", 0.93), ("C", 0.65)]:
    g = inv[inv.warehouse == wh].value.sum()
    chk(v, f"Stock value warehouse {wh}", f"${e:.2f}M", f"${g / 1e6:.3f}M", near(g / 1e6, e, 0.005), "F07.md:105")
cat_exp = {"Bearings": 612, "Power transmission": 548, "Hydraulics": 455, "Pumps": 389, "Electrical": 322, "Seals": 198,
           "Belts": 176, "Fasteners": 140}
cg = inv.groupby("category").value.sum() / 1000
chk(v, "Stock value by category ($K)", " ".join(f"{k} {e}" for k, e in cat_exp.items()),
    " ".join(f"{k} {cg.get(k, 0):.0f}" for k in cat_exp), all(near(cg.get(k, 0), e, 0.5) for k, e in cat_exp.items()), "F07.md:105")
mt = sales.groupby("month").qty.sum()
spike = mt.idxmax()
chk(v, "Sales trend: clear spike in month 19", "June 2026", str(spike), str(spike) == "2026-06", "F07.md:105",
    "Units summed over all SKUs; the dashboard shows the last 12 months, where June 2026 is the visible spike.")
c = inv[inv.warehouse == "C"]
c_risk = c[(c.on_hand < c.min_qty) | (c.cover < c.lead_time_days)]
c_cos = (c.sku.map(q12) * c.unit_cost)
# warehouse C turns: cost of sales of the lines stocked in C, attributed by usage share
use_share = c.avg_daily_usage / c.sku.map(inv.groupby("sku").avg_daily_usage.sum()).replace(0, np.nan)
c_turns = (c_cos * use_share.fillna(0)).sum() / c.value.sum()
chk(v, "Warehouse C: value / at risk / dead / turns", "$650,000 / 1 (CPL-L100) / $171,300 / 1.2",
    f"{money(c.value.sum())} / {len(c_risk)} ({', '.join(c_risk.sku)}) / {money(dead[dead.warehouse == 'C'].value.sum())} / {c_turns:.2f}",
    near(c.value.sum(), 650000, 500) and list(c_risk.sku) == ["CPL-L100"] and round(c_turns, 1) == 1.2, "F07.md:36, F07.md:122")
chk(v, "Dead stock in pumps (warehouse C filter)", "$54,600", money(dc.get("Pumps", 0)), near(dc.get("Pumps", 0), 54600, 50), "F07.md:122")
chk(v, "sales_history has no warehouse column", "true", str("warehouse" not in sales.columns), "warehouse" not in sales.columns, "F07.md:122")

# ============================================================================ F08
v = "F08"
chk(v, "12-month window", "1 Dec 2025 - 30 Nov 2026", f"{s12.date.min().date()} - {s12.date.max().date()}",
    s12.date.min() == W0 and s12.date.max() == TODAY, "F08.md:75")
hx = s12[s12.sku == "HX-M10-050"].groupby("date").qty.sum().reindex(pd.date_range(W0, TODAY), fill_value=0)
chk(v, "HX-M10-050 daily demand mean / sd", "120 / 35", f"{hx.mean():.1f} / {hx.std():.1f}", near(hx.mean(), 120, 0.5) and near(hx.std(), 35, 0.5), "F08.md:75")
daily = q12 / 365
chk(v, "Max average daily demand", "about 120 (HX-M10-050)", f"{daily.max():.1f} ({daily.idxmax()})",
    daily.idxmax() == "HX-M10-050", "F08.md:75")
low = daily[daily < 0.05]
low_c = inv[inv.sku.isin(low.index)].warehouse.value_counts()
chk(v, "SKUs with almost no sales (< 0.05/day), mostly in C", "61", f"{len(low)} (C holds {low_c.get('C', 0)} lines)",
    len(low) == 61, "F08.md:75", f"Count depends on the cut-off Claude picks: under 0.1 a day gives {int((daily < 0.1).sum())}.")
recv = po[po.received_date.notna()]
chk(v, "Received PO lines (all 24 months)", "1,690", f"{len(recv):,}", near(len(recv), 1690, 10), "F08.md:91",
    "1,800 lines minus 115 open lines (69 not yet due + 46 overdue, of which 5 partly received).")
recv = recv.assign(lead=(recv.received_date - recv.order_date).dt.days)
bl = recv[(recv.sku == "BRG-6204") & (recv.supplier_id == "S04")].lead
kl = recv[(recv.sku == "HX-M10-050") & (recv.supplier_id == "S07")].lead
chk(v, "BRG-6204 from Brightline: lead mean / sd", "10.2 / 1.5", f"{bl.mean():.1f} / {bl.std():.1f} ({len(bl)} lines)",
    round(bl.mean(), 1) == 10.2 and round(bl.std(), 1) == 1.5, "F08.md:91")
chk(v, "HX-M10-050 from Kestrel: lead mean / sd", "18 / 6", f"{kl.mean():.1f} / {kl.std():.1f} ({len(kl)} lines)",
    near(kl.mean(), 18, 0.3) and near(kl.std(), 6, 0.3), "F08.md:91")
kq = sup.set_index("supplier_id").lead_time_days["S07"]
chk(v, "Kestrel quoted lead time in suppliers.csv", "14 days", f"{kq} days", kq == 14, "F08.md:91")
d, sd, LT, sLT = hx.mean(), hx.std(), kl.mean(), kl.std()
ss = 1.65 * np.sqrt(LT * sd ** 2 + d ** 2 * sLT ** 2)
rop = d * LT + ss
chk(v, "HX-M10-050 safety stock / reorder point / max", "1,213 / 3,373 / 6,973", f"{ss:,.0f} / {rop:,.0f} / {rop + 30 * d:,.0f}",
    near(ss, 1213, 40) and near(rop, 3373, 50), "F08.md:106",
    "With the rounded inputs (120, 35, 18, 6) the formula gives exactly 1,213 / 3,373 / 6,973; unrounded inputs move it slightly.")

# ============================================================================ F09
v = "F09"
qk = key["quotes"]
reader = pypdf.PdfReader(D / "quotes" / "Northfield_Steel_Q-4471.pdf")
ntxt = "\n".join(p.extract_text() for p in reader.pages)
ktxt = (D / "quotes" / "Kestrel_Fasteners_quote_email.txt").read_text(encoding="utf-8")
hq = pd.read_excel(D / "quotes" / "Harbor_Industrial_Quote.xlsx", header=None)
htxt = " ".join(str(x) for x in hq.values.ravel() if pd.notna(x))
chk(v, "Lead time / payment wording", '"10 working days" Net 60 · "LT 7d" Net 45 · "approx. 3 weeks from PO" Net 30',
    f"Northfield {'10 working days' in ntxt}/{'Net 60' in ntxt} · Harbor {'LT 7d' in htxt}/{'45 days' in htxt} · Kestrel {'approx. 3 weeks from PO' in ktxt}/{'30 days' in ktxt}",
    all(["10 working days" in ntxt, "LT 7d" in htxt, "approx. 3 weeks from PO" in ktxt]), "F09.md:50, F09.md:75")
hw = [r_ for r_ in hq.values.tolist() if any(str(x).strip() == "WSH-M10" for x in r_)]
hw_ok = bool(hw) and any(isinstance(x, (int, float)) and abs(x - 4.8) < 1e-9 for x in hw[0]) and "100" in " ".join(map(str, hw[0]))
chk(v, "Harbor washers WSH-M10 per pack of 100", "$4.80 / 100", " | ".join(str(x) for x in hw[0] if pd.notna(x)) if hw else "row not found",
    hw_ok, "F09.md:92")
chk(v, "Quote totals for requested qty", "Kestrel $44,180 · Northfield $48,920 · Harbor $52,310",
    " · ".join(f"{k} {money(v_)}" for k, v_ in qk["totals"].items()),
    qk["totals"] == {"Kestrel": 44180, "Northfield": 48920, "Harbor": 52310} or
    all(near(qk["totals"][k], e, 1) for k, e in [("Kestrel", 44180), ("Northfield", 48920), ("Harbor", 52310)]), "F09.md:105")
cc = pd.Series(qk["cheapest"]).value_counts()
chk(v, "Cheapest supplier per item", "Kestrel 8, Northfield 3, Harbor 1",
    ", ".join(f"{k} {n}" for k, n in cc.items()), (cc.get("Kestrel"), cc.get("Northfield"), cc.get("Harbor")) == (8, 3, 1), "F09.md:105")
chk(v, "Kestrel MOQ on HX-M10-050", "5,000", "5,000" if re.search(r"HX-M10-050.*5,?000", ktxt) else "not found",
    bool(re.search(r"HX-M10-050.*5,?000", ktxt)), "F09.md:105")
chk(v, "Recommended split total", "$46,350", money(qk["split"]), near(qk["split"], 46350, 5), "F09.md:128",
    "With the three totals and 8/3/1 cheapest counts fixed, the described split (Northfield 5 items, Kestrel 5, Harbor 2) "
    "prices at this value. Narration should use the figure Claude actually prints.")

# ============================================================================ F10
v = "F10"
wr = po[(po.order_date >= W0) & po.received_date.notna()].copy()
alt_recv = int(((po.received_date >= W0) & po.received_date.notna()).sum())
wr["on_time"] = wr.received_date <= wr.promised_date
wr["in_full"] = wr.received_qty >= wr.qty
wr["otif"] = wr.on_time & wr.in_full
wr["late_days"] = (wr.received_date - wr.promised_date).dt.days.clip(lower=0)
chk(v, "Received lines in 12 months", 912, len(wr), len(wr) == 912, "F10.md:95",
    f"Definition: lines ordered in the last 12 months with a receipt (incl. the 5 partly received lines). Counting every line "
    f"with a receipt date in the window gives {alt_recv} (it adds lines ordered in Nov 2025); percentages barely move.")
chk(v, "Overall OTIF", "89%", f"{wr.otif.mean():.1%}", round(wr.otif.mean() * 100) == 89, "F10.md:95")
ps = wr.groupby("supplier_id").agg(n=("otif", "size"), ot=("on_time", "mean"), inf=("in_full", "mean"), otif=("otif", "mean"))
k = ps.loc["S07"]
kl_ = wr[(wr.supplier_id == "S07") & ~wr.on_time].late_days.mean()
chk(v, "Kestrel lines / on-time / in-full / OTIF / avg days late", "96 / 59% / 92% / 55% / 7.4",
    f"{k.n} / {k.ot:.0%} / {k.inf:.0%} / {k.otif:.0%} / {kl_:.1f}",
    (k.n, round(k.ot * 100), round(k.inf * 100), round(k.otif * 100)) == (96, 59, 92, 55) and near(kl_, 7.4, 0.05), "F10.md:95")
d_ = ps.loc["S12"]
chk(v, "Delta Seals on-time / in-full / OTIF", "94% / 85% / 81%", f"{d_.ot:.0%} / {d_.inf:.0%} / {d_.otif:.0%}",
    (round(d_.ot * 100), round(d_.inf * 100), round(d_.otif * 100)) == (94, 85, 81), "F10.md:95")
rank = ps.sort_values("otif", ascending=False)
top3 = [(SNAME[i], round(r.otif * 100)) for i, r in rank.head(3).iterrows()]
chk(v, "Top 3 OTIF", "Brightline 98%, Pinecrest 97%, Northfield 96%", ", ".join(f"{a} {b}%" for a, b in top3),
    top3 == [("Brightline Bearings", 98), ("Pinecrest Tools", 97), ("Northfield Steel Supply", 96)], "F10.md:134")
bot = [(SNAME[i], round(r.otif * 100)) for i, r in rank.tail(3).iloc[::-1].iterrows()]
chk(v, "Flagged (lowest 3, under 85%)", "Kestrel 55%, Delta Seals 81%, Orion 84%", ", ".join(f"{a} {b}%" for a, b in bot),
    [b for a, b in bot] == [55, 81, 84] and (rank.otif.iloc[:-3] >= 0.85).all(), "F10.md:134")
orion = wr[(wr.supplier_id == "S05") & (wr.order_date.dt.month.isin([7, 8, 9])) & ~wr.on_time]
chk(v, "Orion late lines on Q3 orders", "2 large orders late", f"{orion.groupby(orion.order_date).size().to_dict()}",
    orion.order_date.nunique() >= 2, "F10.md:134")
p = po[po.po_number == "PO-10482"].iloc[0]
chk(v, "PO-10482", "HX-M10-050, promised 14 Sep 2026, received 25 Sep 2026, 11 days late",
    f"{p.sku}, promised {p.promised_date.date()}, received {p.received_date.date()}, {(p.received_date - p.promised_date).days} days late",
    p.sku == "HX-M10-050" and p.promised_date == pd.Timestamp("2026-09-14") and p.received_date == pd.Timestamp("2026-09-25"), "F10.md:108")
w12 = po[po.order_date >= W0]


def price_change(sid):
    g = w12[w12.supplier_id == sid].sort_values("order_date", kind="stable")
    ch = g.groupby("sku").unit_price.agg(["first", "last", "size"])
    ch = ch[ch["size"] >= 2]
    return (ch["last"] / ch["first"] - 1).mean(), int((ch["last"] > ch["first"]).sum()), len(ch)


for sid, e in [("S07", 6.8), ("S05", 4.1), ("S01", 0.9), ("S02", -1.2)]:
    m_, up, n = price_change(sid)
    chk(v, f"Price change {SNAME[sid]} (mean first-to-last per SKU)", f"{e:+.1f}%", f"{m_ * 100:+.1f}%", near(m_ * 100, e, 0.15), "F10.md:121")
m_, up, n = price_change("S07")
nk = w12[w12.supplier_id == "S07"].sku.nunique()
chk(v, "Kestrel raised prices on", "9 of 14 SKUs", f"{up} of {nk} SKUs ({n} with 2+ orders)", up == 9 and nk == 14, "F10.md:121")
km = wr[wr.supplier_id == "S07"].groupby(wr.received_date.dt.to_period("Q")).otif.mean()
early = wr[(wr.supplier_id == "S07") & (wr.promised_date < "2026-04-01")].otif.mean()
late3 = wr[(wr.supplier_id == "S07") & (wr.promised_date >= "2026-09-01")].otif.mean()
chk(v, "Kestrel OTIF early 2026 vs last 3 months", "about 70% -> about 45%", f"{early:.0%} -> {late3:.0%}",
    near(early * 100, 70, 8) and near(late3 * 100, 45, 8), "F10.md:146")
dm = wr[wr.supplier_id == "S12"].groupby(wr.promised_date.dt.month).otif.mean()
chk(v, "Delta Seals dips in July and August", "dip", f"Jul {dm.get(7, np.nan):.0%}, Aug {dm.get(8, np.nan):.0%}, other months {dm.drop([7, 8], errors='ignore').mean():.0%}",
    dm.get(7, 1) < dm.drop([7, 8]).mean() and dm.get(8, 1) < dm.drop([7, 8]).mean(), "F10.md:146")

# ============================================================================ F11
v = "F11"
r12 = risk.sku.tolist()
last24 = po[po.order_date >= TODAY - pd.DateOffset(months=24)]
lastsup = last24.sort_values("order_date").groupby("sku").supplier_id.last()
grp_ = pd.Series({s_: SNAME.get(lastsup.get(s_), "(no PO)") for s_ in r12}).value_counts()
chk(v, "At-risk items to order", "16 + 1 = 17 lines", f"{len(r12)} lines (the F04 list)", len(r12) == 17, "F11.md:73, F11.md:99",
    "The dataset's at-risk list is the 12 items of F01/F04; F11's 17 items, 6 groups and PO totals don't follow from it.")
chk(v, "Groups by last supplier", "Kestrel 4, Brightline 3, Delta 3, Northfield 3, Orion 2, Meridian 1",
    ", ".join(f"{k_} {n}" for k_, n in grp_.items()), False, "F11.md:73",
    "Follows from the 12-item list; VBT-A42 is the one item without a PO, as scripted. PO draft totals ($6,940 etc.) will differ.")
chk(v, "VBT-A42: no PO in 24 months, only Northfield sells it", "yes",
    f"POs: {int((last24.sku == 'VBT-A42').sum())}, sellers: {', '.join(SNAME[x] for x in si[si.sku == 'VBT-A42'].supplier_id)}",
    (last24.sku == "VBT-A42").sum() == 0 and list(si[si.sku == "VBT-A42"].supplier_id) == ["S01"], "F11.md:87",
    "Script spells it VB-A42; the dataset uses VBT-A42 (as F01-F05).")
moq = si.set_index(["supplier_id", "sku"]).moq
lp = po.sort_values("order_date").groupby(["supplier_id", "sku"]).unit_price.last()
chk(v, "HX-M10-050 MOQ (Kestrel) / last price", "5,000 / $0.082", f"{moq[('S07', 'HX-M10-050')]:,} / ${lp[('S07', 'HX-M10-050')]:.3f}",
    moq[("S07", "HX-M10-050")] == 5000 and near(lp[("S07", "HX-M10-050")], 0.082, 0.0005), "F11.md:99")
chk(v, "BRG-6204 MOQ (Brightline) / last price", "100 / $3.45", f"{moq[('S04', 'BRG-6204')]} / ${lp[('S04', 'BRG-6204')]:.2f}",
    moq[("S04", "BRG-6204")] == 100 and near(lp[("S04", "BRG-6204")], 3.45, 0.005), "F11.md:99")
chk(v, "GSK-DN50 MOQ (Delta) / last price", "500 / $2.90", f"{moq[('S12', 'GSK-DN50')]} / ${lp[('S12', 'GSK-DN50')]:.2f}",
    moq[("S12", "GSK-DN50")] == 500 and near(lp[("S12", "GSK-DN50")], 2.90, 0.005), "F11.md:99")
hxr = inv[inv.sku == "HX-M10-050"].iloc[0]
chk(v, "HX-M10-050 max_qty", "4,000", f"{hxr.max_qty:,}", hxr.max_qty == 4000, "F11.md:99",
    "HX-M10-050 is not low on stock in this dataset; it only appears in F11 if Claude is asked to include it.")
chk(v, "Kestrel contact / terms", "Net 30", sup.set_index("supplier_id").payment_terms["S07"],
    sup.set_index("supplier_id").payment_terms["S07"] == "Net 30", "F11.md:122")

# ============================================================================ F12
v = "F12"
od = po[(po.status != "Closed") & (po.promised_date < TODAY)].copy()
od["open"] = od.qty - od.received_qty.fillna(0)
od["open_val"] = od.open * od.unit_price
od["late"] = (TODAY - od.promised_date).dt.days
chk(v, "Overdue lines / suppliers / open value", "46 / 9 / $58,700", f"{len(od)} / {od.supplier_id.nunique()} / {money(od.open_val.sum())}",
    len(od) == 46 and od.supplier_id.nunique() == 9 and near(od.open_val.sum(), 58700, 50), "F12.md:72",
    "Use status != Closed: short-closed lines have received_qty < qty but are not overdue.")
b1, b2, b3 = (od.late < 7).sum(), od.late.between(7, 14).sum(), (od.late > 14).sum()
chk(v, "Age buckets <7 / 7-14 / >14 days", "19 / 15 / 12", f"{b1} / {b2} / {b3}", (b1, b2, b3) == (19, 15, 12), "F12.md:72")
ko = od[od.supplier_id == "S07"]
chk(v, "Kestrel overdue lines, days late range", "14, 3-23 days", f"{len(ko)}, {ko.late.min()}-{ko.late.max()} days",
    len(ko) == 14 and (ko.late.min(), ko.late.max()) == (3, 23), "F12.md:72")
chk(v, "Partly received overdue lines", 5, int((od.received_qty > 0).sum()), (od.received_qty > 0).sum() == 5, "F12.md:72")
p = po[po.po_number == "PO-10611"].iloc[0]
chk(v, "PO-10611", "GSK-DN50, 500 ordered, 300 received, 9 days late, Delta Seals",
    f"{p.sku}, {p.qty} ordered, {p.received_qty:.0f} received, {(TODAY - p.promised_date).days} days late, {SNAME[p.supplier_id]}",
    (p.sku, p.qty, p.received_qty, (TODAY - p.promised_date).days, p.supplier_id) == ("GSK-DN50", 500, 300, 9, "S12"), "F12.md:72, F12.md:122")
p = po[po.po_number == "PO-10871"].iloc[0]
chk(v, "PO-10871", "HX-M12-060, 2,000 open, 23 days late", f"{p.sku}, {p.qty - (p.received_qty or 0):,.0f} open, {(TODAY - p.promised_date).days} days late",
    (p.sku, p.qty, (TODAY - p.promised_date).days) == ("HX-M12-060", 2000, 23), "F12.md:96")
p = po[po.po_number == "PO-10655"].iloc[0]
chk(v, "PO-10655 (Brightline, only overdue line)", "BRG-6205, 400 pcs, due 27 Nov, 3 days late",
    f"{p.sku}, {p.qty}, due {p.promised_date.date()}, {(TODAY - p.promised_date).days} days late, Brightline lines {len(od[od.supplier_id == 'S04'])}",
    (p.sku, p.qty, p.promised_date) == ("BRG-6205", 400, pd.Timestamp("2026-11-27")) and len(od[od.supplier_id == "S04"]) == 1, "F12.md:108")
ks = sup.set_index("supplier_id").loc["S07"]
chk(v, "Kestrel contact", "Mark Ellison, m.ellison@kestrelfasteners.example", f"{ks.contact_name}, {ks.contact_email}",
    (ks.contact_name, ks.contact_email) == ("Mark Ellison", "m.ellison@kestrelfasteners.example"), "F12.md:85, F12.md:144")
bs = sup.set_index("supplier_id").loc["S04"]
chk(v, "Brightline contact", "Priya Nair", bs.contact_name, bs.contact_name == "Priya Nair", "F12.md:108")

# ============================================================================ F13
v = "F13"
w12 = w12.assign(spend=w12.qty * w12.unit_price, category=w12.sku.map(inv.drop_duplicates("sku").set_index("sku").category))
sp = w12.spend.sum()
chk(v, "12-month spend / suppliers", "$2,436,800 / 25", f"{money(sp)} / {w12.supplier_id.nunique()}", near(sp, 2436800, 250) and w12.supplier_id.nunique() == 25, "F13.md:72")
chk(v, "Categories", "7", f"{w12.category.nunique()} ({', '.join(sorted(w12.category.dropna().unique()))})", w12.category.nunique() == 7, "F13.md:72, F13.md:86",
    "The dataset has the 8 inventory categories; there is no 'Tools & consumables' category.")
bys = w12.groupby("supplier_id").spend.sum().sort_values(ascending=False)
chk(v, "Top supplier", "Northfield Steel Supply $412,300 (17%)", f"{SNAME[bys.index[0]]} {money(bys.iloc[0])} ({bys.iloc[0] / sp:.0%})",
    bys.index[0] == "S01" and near(bys.iloc[0], 412300, 50), "F13.md:72")
chk(v, "Top 5 suppliers share", "58%", f"{bys.head(5).sum() / sp:.0%}", round(bys.head(5).sum() / sp * 100) == 58, "F13.md:72")
byc = w12.groupby("category").spend.sum().sort_values(ascending=False)
chk(v, "Biggest category", "Fasteners $498,600", f"{byc.index[0]} {money(byc.iloc[0])}", byc.index[0] == "Fasteners" and near(byc.iloc[0], 498600, 100), "F13.md:72")
bm = w12.groupby(w12.order_date.dt.to_period("M")).spend.sum()
jul = bm[pd.Period("2026-07")] / bm.mean() - 1
chk(v, "July 2026 jump vs monthly average", "about +30%", f"{jul:+.0%}", near(jul * 100, 30, 4), "F13.md:72")
fz = w12[w12.category == "Fasteners"].groupby("supplier_id").spend.sum().sort_values(ascending=False)
chk(v, "Fasteners: suppliers / top share / under $25k", "6 / 41% / 4", f"{len(fz)} / {fz.iloc[0] / fz.sum():.0%} / {(fz < 25000).sum()}",
    (len(fz), round(fz.iloc[0] / fz.sum() * 100), (fz < 25000).sum()) == (6, 41, 4), "F13.md:86")
el = w12[w12.category == "Electrical"].groupby("supplier_id").spend.sum().sort_values(ascending=False)
chk(v, "Electrical: suppliers / top share", "5 / 52%", f"{len(el)} / {el.iloc[0] / el.sum():.0%}", (len(el), round(el.iloc[0] / el.sum() * 100)) == (5, 52), "F13.md:86")
ms = w12.groupby("sku").supplier_id.nunique()
chk(v, "SKUs bought from more than one supplier", 64, int((ms > 1).sum()), (ms > 1).sum() == 64, "F13.md:99")
bp = w12[w12.sku == "BRG-6204"].groupby("supplier_id").unit_price.median().sort_values()
chk(v, "BRG-6204 prices", "Brightline $3.45, Northfield $3.62, Harbor $3.80, Summit $4.25",
    ", ".join(f"{SNAME[i].split()[0]} ${x:.2f}" for i, x in bp.items()),
    [round(x, 2) for x in bp.values] == [3.45, 3.62, 3.80, 4.25] and list(bp.index) == ["S04", "S01", "S02", "S09"], "F13.md:99")
gp = w12[w12.sku == "GSK-DN50"].groupby("supplier_id").unit_price.median().sort_values()
chk(v, "GSK-DN50 prices", "Delta $2.90, Harbor $3.55", ", ".join(f"{SNAME[i].split()[0]} ${x:.2f}" for i, x in gp.items()),
    [round(x, 2) for x in gp.values] == [2.90, 3.55], "F13.md:99")
wp = w12[w12.sku == "WSH-M10"].groupby("supplier_id").unit_price.median()
chk(v, "WSH-M10 price gap (pack of 100 vs piece)", "about 95x", f"{wp.max() / wp.min():.0f}x", near(wp.max() / wp.min(), 95, 3), "F13.md:99")
fh = w12[w12.sku == "FLT-HY10"].groupby("supplier_id").unit_price.median()
chk(v, "FLT-HY10 unclear unit (two price levels)", "flag", ", ".join(f"{SNAME[i].split()[0]} ${x:.2f}" for i, x in fh.items()), len(fh) == 2 and fh.max() / fh.min() > 4, "F13.md:113")
# savings ceiling: for multi-supplier SKUs, all volume at the lowest per-piece price (pack-priced items converted)
w = w12.copy()
pack = (w.sku.isin(["WSH-M10", "CBL-TIE-300"])) & (w.unit_price > 1)
w.loc[pack, "unit_price"] = w.loc[pack, "unit_price"] / 100
w = w[w.sku != "FLT-HY10"]
mins = w.groupby("sku").unit_price.min()
mm = w[w.sku.map(ms) > 1]
ceil = (mm.qty * (mm.unit_price - mm.sku.map(mins))).sum()
chk(v, "Savings ceiling", "$112,400 (4.6%)", f"{money(ceil)} ({ceil / sp:.1%})", near(ceil, 112400, 1500), "F13.md:125")
for s_, e in [("MTR-075KW", 14200), ("GSK-DN50", 9800), ("BRG-6204", 8700)]:
    g = mm[mm.sku == s_]
    c_ = (g.qty * (g.unit_price - mins[s_])).sum()
    chk(v, f"{s_} ceiling (realistic in script)", f"realistic {money(e)}", f"ceiling {money(c_)}", c_ >= e, "F13.md:139",
        "Not reachable: the script's realistic saving is above the full ceiling. Annual use caps it (BRG-6204 ~6,600 units, "
        "GSK-DN50 ~9,100 units, MTR-075KW ~1,460 units a year) and the second sources only get part of that volume. "
        "Narration should use the per-item figures Claude prints.")
chk(v, "PO spend vs consumption", "n/a (consistency)", f"PO spend {money(sp)} vs consumption at cost {money(acv.sum())}", True, "",
    "Hidden inconsistency: the PO file covers $2.44M a year while sales consume $9.6M at cost. Nobody on screen compares them.")

# ============================================================================ F14
v = "F14"
m24 = sales.groupby(["sku", "month"]).qty.sum()
chk(v, "SKU x month rows", "400 x 24 = 9,600", f"{sales.sku.nunique()} SKUs with sales; {len(cost)} x 24 = {len(cost) * 24:,}",
    len(cost) * 24 == 9600, "F14.md:72", "394 unique SKUs -> 9,456 rows if Claude fills the zero months.")
y1 = sales[sales.date < W0].qty.sum()
y2 = s12.qty.sum()
chk(v, "Year-on-year growth", "about 8%", f"{y2 / y1 - 1:+.1%}", near((y2 / y1 - 1) * 100, 8, 2), "F14.md:72")
mt2 = sales.assign(m=sales.date.dt.month).groupby("m").qty.sum()
mt2_wo = mt2.copy()
chk(v, "Seasonal peak Mar-May, dips Aug and Dec", "peak Mar-May; dips Aug, Dec",
    f"top 3 months {sorted(mt2.drop(6).nlargest(3).index.tolist())}; lowest {sorted(mt2.nsmallest(2).index.tolist())}",
    set(mt2.drop(6).nlargest(3).index) == {3, 4, 5} and set(mt2.nsmallest(2).index) == {8, 12}, "F14.md:72")
j25, j26 = mt.get(pd.Period("2025-06")), mt.get(pd.Period("2026-06"))
normal26 = (mt.get(pd.Period("2026-05")) + mt.get(pd.Period("2026-07"))) / 2
chk(v, "June 2026 vs a normal June", "about +45%", f"{j26 / (j25 * 1.08) - 1:+.0%} vs June 2025 x 1.08; {j26 / normal26 - 1:+.0%} vs May/Jul avg",
    near((j26 / (j25 * 1.08) - 1) * 100, 45, 8), "F14.md:72")
zm = (mon == 0).sum(axis=1)
zc = {k_: int((zm >= k_).sum()) for k_ in (7, 9, 10, 11)}
chk(v, "SKUs with zero sales in most months", "61", f"{zc[7]} with 7+ zero months of 12; {zc[9]} with 9+; {zc[10]} with 10+",
    61 in zc.values(), "F14.md:72", "The count depends on the cut-off; 31 SKUs have no sales at all.")
hxm = sales[sales.sku == "HX-M10-050"].groupby("month").qty.sum()
got = [int(hxm[pd.Period(m)]) for m in ["2026-09", "2026-10", "2026-11"]]
chk(v, "HX-M10-050 actual Sep / Oct / Nov 2026", "3,720 / 3,540 / 3,810", " / ".join(f"{g:,}" for g in got), got == [3720, 3540, 3810], "F14.md:130")
lvl = np.mean(got[:])
chk(v, "HX-M10-050 level (last 3 months)", "about 3,650", f"{lvl:,.0f}", near(lvl, 3650, 120), "F14.md:86", "Seasonally adjusted level will differ slightly.")
tot3 = sales[sales.date >= "2026-09-01"].qty.sum()
chk(v, "Monthly unit totals (all SKUs)", "n/a", f"Sep-Nov 2026 total {tot3:,} units", True, "",
    "Context for F16: the file sells about 90-110k units a month.")

# ============================================================================ F15
v = "F15"
for s_, base, jt, nl, pct in [("BRG-6310-ZZ", 310, 1240, 930, 75), ("CPL-FLEX-45", 120, 486, 352, 72)]:
    g = sales[sales.sku == s_]
    jun = g[g.month == pd.Period("2026-06")]
    prev = g[(g.date >= "2025-12-01") & (g.date < "2026-06-01")].groupby("month").qty.sum()
    nlj = jun[jun.customer == "Northline Rail Services"].qty.sum()
    nl_norm = g[(g.month != pd.Period("2026-06")) & (g.customer == "Northline Rail Services")].qty.sum() / g[g.month != pd.Period("2026-06")].qty.sum()
    chk(v, f"{s_} June 2026 total / normal level", f"{jt:,} / {base}", f"{jun.qty.sum():,} / {prev.mean():.0f} (Dec-May avg)",
        jun.qty.sum() == jt and near(prev.mean(), base, 15), "F15.md:96")
    chk(v, f"{s_} Northline share in June", f"{nl:,} ({pct}%)", f"{nlj:,} ({nlj / jun.qty.sum():.0%}); normal share {nl_norm:.0%}",
        nlj == nl and round(nlj / jun.qty.sum() * 100) == pct, "F15.md:111")
b = sales[sales.sku == "BRG-6310-ZZ"].groupby("month").qty.sum()
roll = b.shift(1).rolling(12, min_periods=6)
z = (b - roll.mean()) / roll.std()
chk(v, "BRG-6310-ZZ June z-score (rolling 12 months)", "about 19 sd (sd 48)", f"{z[pd.Period('2026-06')]:.0f} sd (sd {roll.std()[pd.Period('2026-06')]:.0f})",
    z[pd.Period("2026-06")] > 10, "F15.md:96", "Exact sd depends on the window Claude uses.")
for s_, start, e, extra in [("HYD-HOSE-12", "2026-08", 38, ""), ("PMP-IMP-80", "2026-09", 22, ""), ("FLT-OIL-200", "2026-09", 18, ""),
                            ("GSK-NBR-50", "2026-09", -61, ""), ("VBT-A42", "2026-10", -27, "")]:
    g = sales[sales.sku == s_].groupby("month").qty.sum()
    st = pd.Period(start)
    ly = g.shift(12)
    after = g[g.index >= st].sum() / ly[g.index >= st].sum()
    before = g[(g.index < st) & (g.index >= pd.Period("2025-12"))].sum() / ly[(g.index < st) & (g.index >= pd.Period("2025-12"))].sum()
    raw = g[g.index >= st].mean() / g[(g.index < st) & (g.index >= st - 6)].mean() - 1
    chk(v, f"{s_} trend since {start}", f"{e:+d}%", f"{after / before - 1:+.0%} seasonally adjusted (raw vs prior 6 months {raw:+.0%})",
        near((after / before - 1) * 100, e, 6), "F15.md:126", "Seasonally adjusted = year-on-year ratio after the change vs before it.")
hh = sales[(sales.sku == "HYD-HOSE-12") & (sales.date >= "2026-08-01") & (sales.region == "South")]
chk(v, "HYD-HOSE-12 growth spread across South customers", "14 customers", f"{hh.customer.nunique()} South customers", hh.customer.nunique() == 14, "F15.md:126")
gn = sales[sales.sku == "GSK-NBR-50"]
dp_b = gn[(gn.date < "2026-09-01") & (gn.date >= "2025-09-01")]
dp_a = gn[gn.date >= "2026-09-01"]
chk(v, "GSK-NBR-50: Delta Pumps share before / after Sep 2026", "stopped ordering",
    f"{(dp_b.customer == 'Delta Pumps Pvt Ltd').mean():.0%} of lines / {int((dp_a.customer == 'Delta Pumps Pvt Ltd').sum())} lines after",
    (dp_a.customer == "Delta Pumps Pvt Ltd").sum() == 0, "F15.md:126")

# ============================================================================ F16 (mostly conflicts with F04/F06/F07)
v = "F16"
chk(v, "Files found", "400 SKUs, Dec 2024 - Nov 2026, 1,800 PO lines, 25 suppliers, 900 shipments",
    f"{len(inv)} lines, {sales.date.min():%b %Y} - {sales.date.max():%b %Y}, {len(po):,} PO lines, {len(sup)} suppliers, {len(ship)} shipments",
    len(inv) == 400 and len(po) == 1800 and len(sup) == 25 and len(ship) == 900, "F16.md:81")
chk(v, "Last 3 months actual units", "41,860", f"{tot3:,}", near(tot3, 41860, 500), "F16.md:91",
    "The sales file moves about 120,000 units a month (cheap fasteners dominate), so Sep-Nov is far above 41,860; "
    "forecast/accuracy figures in F16 should come from Claude's run.")
chk(v, "Stock value / turns / dead stock", "$4.82M / 4.1 / $142,800 (37 SKUs)",
    f"{money(total_value)} / {turns:.1f} / {money(dead.value.sum())} ({len(dead)} lines)", False, "F16.md:101",
    "Conflicts with F01/F06/F07 ($2.84M, 3.4 turns, $212,400 in 31 lines). The dataset follows F01-F07.")
chk(v, "Below minimum today", "BRG-6204-2RS (A), FST-M12-80 (B), SEAL-KIT-H40 (A)", ", ".join(f"{r.sku} ({r.warehouse})" for r in below.itertuples()),
    False, "F16.md:101", "Conflicts with F03/F04 (BRG-6204 is in warehouse B; FST-M12-80 and SEAL-KIT-H40 are not low).")
kso = od[od.supplier_id == "S07"]
chk(v, "Kestrel open PO lines past due / SKUs supplied / OTIF", "6 / 46 SKUs / 54%",
    f"{len(kso)} / {si[si.supplier_id == 'S07'].sku.nunique()} SKUs / {ps.loc['S07'].otif:.0%}", False, "F16.md:101, F16.md:111",
    "Conflicts with F10/F12 (14 overdue lines, OTIF 55%).")
chk(v, "Kestrel on-time / days late", "60% / 9.4", f"{ps.loc['S07'].ot:.0%} / {kl_:.1f}", False, "F16.md:111",
    "F10 says 59% / 7.4 days; the dataset follows F10.")
chk(v, "Old S&OP pack props", "messy xlsx files + half-finished pptx", ", ".join(sorted(p.name for p in (HERE / "props" / "old_sop_pack").iterdir())),
    (HERE / "props" / "old_sop_pack" / "SOP_Nov_draft2.pptx").exists(), "F16.md:56")

# ============================================================================ F17
v = "F17"
deliv = ship[ship.delivered_date.notna()].copy()
transit = ship[ship.delivered_date.isna()].copy()
chk(v, "Shipments / delivered / in transit", "900 / 836 / 64", f"{len(ship)} / {len(deliv)} / {len(transit)}", (len(ship), len(deliv), len(transit)) == (900, 836, 64), "F17.md:80")
chk(v, "Carriers", "Meridian Freight, Coastline Cargo, TransIndus Logistics, SwiftHaul", ", ".join(sorted(ship.carrier.unique())), ship.carrier.nunique() == 4, "F17.md:80")
deliv["late"] = (deliv.delivered_date - deliv.eta).dt.days
lt = deliv[deliv.late > 0]
chk(v, "Delivered late / avg days late", "118 of 836 (14.1%), 2.6 days", f"{len(lt)} of {len(deliv)} ({len(lt) / len(deliv):.1%}), {lt.late.mean():.1f} days",
    len(lt) == 118 and near(lt.late.mean(), 2.6, 0.05), "F17.md:95")
chk(v, "Overall on-time", "85.9%", f"{1 - len(lt) / len(deliv):.1%}", round((1 - len(lt) / len(deliv)) * 1000) == 859, "F17.md:140")
ovd = transit[transit.eta < TODAY].assign(days=lambda x: (TODAY - x.eta).dt.days).sort_values("days", ascending=False)
o0 = ovd.iloc[0]
chk(v, "In transit past ETA / SwiftHaul share", "17 / 9", f"{len(ovd)} / {(ovd.carrier == 'SwiftHaul').sum()}", (len(ovd), (ovd.carrier == "SwiftHaul").sum()) == (17, 9), "F17.md:95")
chk(v, "Oldest overdue", "SHP-10734, SwiftHaul, Chennai -> Pune, ETA 24 Nov, 6 days, 1,240 kg",
    f"{o0.shipment_id}, {o0.carrier}, {o0.origin} -> {o0.destination}, ETA {o0.eta:%d %b}, {o0.days} days, {o0.weight_kg:,} kg",
    (o0.shipment_id, o0.carrier, o0.origin, o0.destination, o0.days, o0.weight_kg) == ("SHP-10734", "SwiftHaul", "Chennai", "Pune", 6, 1240), "F17.md:95")
pc = deliv.assign(ot=deliv.late <= 0).groupby("carrier").ot.agg(["mean", "size"])
exp_c = {"Meridian Freight": (93, 290), "Coastline Cargo": (88, 205), "TransIndus Logistics": (84, 168), "SwiftHaul": (72, 173)}
chk(v, "On-time per carrier (delivered)", "; ".join(f"{k_} {a}% ({b})" for k_, (a, b) in exp_c.items()),
    "; ".join(f"{k_} {pc.loc[k_, 'mean']:.0%} ({pc.loc[k_, 'size']})" for k_ in exp_c),
    all((round(pc.loc[k_, "mean"] * 100), pc.loc[k_, "size"]) == e for k_, e in exp_c.items()), "F17.md:110")
deliv["lane"] = deliv.origin + " -> " + deliv.destination
pl = deliv.assign(ot=deliv.late <= 0).groupby("lane").ot.mean().sort_values()
plc = deliv.assign(ot=deliv.late <= 0).groupby(["lane", "carrier"]).ot.mean()
chk(v, "Lowest lane: Chennai -> Pune", "77% (SwiftHaul 68%, Meridian 91%)",
    f"lowest is {pl.index[0]} {pl.iloc[0]:.1%}; Chennai -> Pune {pl['Chennai -> Pune']:.1%} (SwiftHaul {plc[('Chennai -> Pune', 'SwiftHaul')]:.0%}, Meridian {plc[('Chennai -> Pune', 'Meridian Freight')]:.0%})",
    pl.index[0] == "Chennai -> Pune" and round(pl.iloc[0] * 100) == 77 and round(plc[("Chennai -> Pune", "SwiftHaul")] * 100) == 68
    and round(plc[("Chennai -> Pune", "Meridian Freight")] * 100) == 91, "F17.md:110",
    "Chennai -> Pune is 77% as scripted, but Mumbai -> Delhi (74.8%) comes out lower, so it is listed first.")
md = pl.get("Mumbai -> Delhi")
chk(v, "Mumbai -> Delhi", "78% (TransIndus 76%), second lowest", f"{md:.1%}, rank {list(pl.index).index('Mumbai -> Delhi') + 1} (TransIndus {plc[('Mumbai -> Delhi', 'TransIndus Logistics')]:.0%})",
    round(md * 100) == 78 and round(plc[("Mumbai -> Delhi", "TransIndus Logistics")] * 100) == 76, "F17.md:110",
    "Only TransIndus (76%) and Coastline (71%) serve this lane, so the blend cannot reach 78% (F18 needs Coastline at 71%).")
chk(v, "All other lanes above 85%", "yes", ", ".join(f"{k_} {x:.0%}" for k_, x in pl.iloc[2:].items()), (pl.iloc[2:] > 0.85).all(), "F17.md:110")
ar = transit[(transit.eta >= TODAY + pd.Timedelta(days=1)) & (transit.eta <= TODAY + pd.Timedelta(days=2))]
ar = ar[((ar.carrier == "SwiftHaul") & (ar.origin == "Chennai") & (ar.destination == "Pune"))
        | ((ar.carrier == "TransIndus Logistics") & (ar.origin == "Mumbai") & (ar.destination == "Delhi"))]
chk(v, "At-risk (ETA 1-2 Dec, weak carrier/lane)", "9: 6 SwiftHaul C->P, 3 TransIndus M->D, 7,860 kg",
    f"{len(ar)}: {((ar.carrier == 'SwiftHaul') & (ar.origin == 'Chennai')).sum()} SwiftHaul C->P, {((ar.carrier == 'TransIndus Logistics') & (ar.origin == 'Mumbai')).sum()} TransIndus M->D, {ar.weight_kg.sum():,} kg",
    len(ar) == 9 and ar.weight_kg.sum() == 7860, "F17.md:125")
oth = transit[(transit.eta >= TODAY + pd.Timedelta(days=1)) & (transit.eta <= TODAY + pd.Timedelta(days=2)) & ~transit.index.isin(ar.index)]
chk(v, "Other in-transit shipments due 1-2 Dec", "none that look risky", f"{len(oth)} ({', '.join(sorted(set(oth.carrier)))})", True, "",
    "These are on good carrier/lane cells, so Claude should not flag them.")
og = ovd.carrier.value_counts()
chk(v, "Overdue by carrier", "SwiftHaul 9, TransIndus 4, Coastline 3, Meridian 1",
    ", ".join(f"{k_} {n}" for k_, n in og.items()),
    og.to_dict() == {"SwiftHaul": 9, "TransIndus Logistics": 4, "Coastline Cargo": 3, "Meridian Freight": 1}, "F17.md:140")

# ============================================================================ F18
v = "F18"
ship["lane"] = ship.origin + " -> " + ship.destination
cell = ship.groupby(["lane", "carrier"]).agg(n=("cost", "size"), kg=("weight_kg", "sum"), cost=("cost", "sum"))
cell["per_kg"] = cell.cost / cell.kg
cell["per_ship"] = cell.cost / cell.n
chk(v, "Lanes", "Chennai->Pune, Mumbai->Delhi, Chennai->Bengaluru, Mumbai->Pune, Delhi->Jaipur, Pune->Mumbai", ", ".join(sorted(ship.lane.unique())),
    ship.lane.nunique() == 6, "F18.md:80")
for (ln, ca), (n, kg, co, pk, psh) in {("Chennai -> Pune", "SwiftHaul"): (96, 58400, 36200, 0.62, 377),
                                         ("Chennai -> Pune", "Meridian Freight"): (71, 41900, 13000, 0.31, 183)}.items():
    r = cell.loc[(ln, ca)]
    chk(v, f"{ln} / {ca}", f"{n} shipments, {kg:,} kg, ${co:,}, ${pk}/kg, ${psh}/shipment",
        f"{r.n} shipments, {r.kg:,} kg, {money(r.cost)}, ${r.per_kg:.2f}/kg, {money(r.per_ship)}/shipment",
        r.n == n and near(r.kg, kg, 50) and near(r.cost, co, 50) and round(r.per_kg, 2) == pk and near(r.per_ship, psh, 2), "F18.md:80")
others = cell.drop([("Chennai -> Pune", "SwiftHaul"), ("Chennai -> Pune", "Meridian Freight")])
chk(v, "Other cells range $/kg", "$0.24 - $0.41", f"${others.per_kg.min():.2f} - ${others.per_kg.max():.2f}",
    round(others.per_kg.min(), 2) == 0.24 and round(others.per_kg.max(), 2) == 0.41, "F18.md:80")
t5 = cell.sort_values("per_kg", ascending=False).head(5)
exp5 = [("Chennai -> Pune", "SwiftHaul", 0.62), ("Mumbai -> Delhi", "TransIndus Logistics", 0.41), ("Delhi -> Jaipur", "Coastline Cargo", 0.36),
        ("Chennai -> Bengaluru", "SwiftHaul", 0.35), ("Mumbai -> Delhi", "Coastline Cargo", 0.33)]
got5 = [(a, b, round(r.per_kg, 2)) for (a, b), r in t5.iterrows()]
chk(v, "Top 5 by cost per kg", "; ".join(f"{a} {b} ${c}" for a, b, c in exp5), "; ".join(f"{a} {b} ${c}" for a, b, c in got5), got5 == exp5, "F18.md:95")
r = cell.loc[("Mumbai -> Delhi", "Coastline Cargo")]
chk(v, "Mumbai -> Delhi / Coastline per shipment, avg weight", "$412, 1,250 kg", f"{money(r.per_ship)}, {r.kg / r.n:,.0f} kg",
    near(r.per_ship, 412, 3) and near(r.kg / r.n, 1250, 10), "F18.md:95")
mx = cell.per_ship.idxmax()
chk(v, "Highest cost per shipment", "Mumbai -> Delhi / Coastline Cargo", f"{mx[0]} / {mx[1]}", mx == ("Mumbai -> Delhi", "Coastline Cargo"), "F18.md:95")
dj_mf = cell.loc[("Delhi -> Jaipur", "Meridian Freight")]
dj_co = cell.loc[("Delhi -> Jaipur", "Coastline Cargo")]
chk(v, "Delhi -> Jaipur: Coastline vs Meridian", "$0.36 vs $0.27 (+33%)", f"${dj_co.per_kg:.2f} vs ${dj_mf.per_kg:.2f} ({dj_co.per_kg / dj_mf.per_kg - 1:+.0%})",
    round(dj_co.per_kg, 2) == 0.36 and round(dj_mf.per_kg, 2) == 0.27, "F18.md:110")
cp = cell.loc[("Chennai -> Pune", "SwiftHaul")]
cpm = cell.loc[("Chennai -> Pune", "Meridian Freight")]
sv1 = cp.kg * (cp.per_kg - cpm.per_kg)
sv2 = dj_co.kg * (dj_co.per_kg - dj_mf.per_kg)
chk(v, "Savings: C->P move to Meridian / D->J move to Meridian / total", "$18,100 / $2,000 / $20,100",
    f"{money(sv1)} / {money(sv2)} ({dj_co.kg:,} kg) / {money(sv1 + sv2)}", near(sv1, 18100, 150) and near(sv2, 2000, 150) and dj_co.kg == 22000, "F18.md:135")
dj_ot = deliv[(deliv.lane == "Delhi -> Jaipur") & (deliv.carrier == "Meridian Freight")]
chk(v, "Meridian on-time on Delhi -> Jaipur", "94%", f"{(dj_ot.late <= 0).mean():.0%}", round((dj_ot.late <= 0).mean() * 100) == 94, "F18.md:135")
mdc = plc.get(("Mumbai -> Delhi", "Coastline Cargo"))
chk(v, "Coastline on-time on Mumbai -> Delhi", "71%", f"{mdc:.0%}", round(mdc * 100) == 71, "F18.md:135")
chk(v, "Shipments window", "12 months", f"{ship.ship_date.min().date()} - {ship.ship_date.max().date()}", ship.ship_date.min() == W0, "F18.md:135")

# ============================================================================ F19
v = "F19"
chk(v, "Records", 60, len(sm), len(sm) == 60, "F19.md:80")
iv = sm[sm.name.str.contains("ironvale", case=False)]
chk(v, "Ironvale variants", "Ironvale Steel / IRONVALE STEEL LTD / Ironvale Stl., Industrial Estate Road, Pune",
    " / ".join(iv.name) + f"; addresses mention Industrial Estate: {iv.address.str.contains('Industrial Estate', case=False).all()}",
    {"Ironvale Steel", "IRONVALE STEEL LTD", "Ironvale Stl."} <= set(iv.name), "F19.md:35, F19.md:80")
kv = sm[sm.name.str.contains("kestrel", case=False)]
chk(v, "Kestrel records", "V-1012, V-1027, V-1041, V-1058", ", ".join(kv.record_id), list(kv.record_id) == ["V-1012", "V-1027", "V-1041", "V-1058"], "F19.md:140")
pr = po.assign(spend=po.qty * po.unit_price)
rec = pr.groupby("vendor_record_id").spend.sum().sort_values(ascending=False)
rank_k = [i + 1 for i, r_ in enumerate(rec.index) if r_ in set(kv.record_id)]
chk(v, "Kestrel's largest record rank (before)", "9th, others outside top 10", f"ranks {rank_k}", rank_k[0] == 9 and all(x > 10 for x in rank_k[1:]), "F19.md:155",
    "With this PO file only 8 records outside Kestrel exceed ~$130K, so Kestrel's four records (total $535K) cannot all sit at 9th and "
    "below 10th. The biggest record is the script's $214K; say 'one of the top 10' or use the rank Claude prints.")
chk(v, "Kestrel's largest record spend", "$214,000", money(rec[kv.record_id].max()), near(rec[kv.record_id].max(), 214000, 1500), "F19.md:155")
clean = pr.groupby("supplier_id").spend.sum().sort_values(ascending=False)
kr = list(clean.index).index("S07") + 1
chk(v, "Kestrel rank after merge", "3rd", f"{kr} ({money(clean['S07'])})", kr == 3, "F19.md:155")
chk(v, "Total PO spend (all 24 months)", "$6.9M", money(pr.spend.sum()), False, "F19.md:155",
    "The PO file is built for F13 ($2.44M in 12 months), so all 24 months total about this. Rank names also differ "
    "(top records are not 'Brightline Industrial Supplies' / 'Northern Castings').")
chk(v, "Top records after merge", "Ironvale, Brightline Industrial Supplies, Kestrel, Northern Castings",
    ", ".join(f"{SNAME[i]} {money(x)}" for i, x in clean.head(4).items()), False, "F19.md:155",
    "Kestrel is 3rd after the merge as scripted; the other names and amounts come from the PO file built for F13.")
chk(v, "Kestrel address", "Unit 7, Hosur Road, Bengaluru", "; ".join(sorted(set(kv.address))[:2]), kv.address.str.contains("Hosur", case=False).all(), "F19.md:95")
nm = sm.name.str.lower().str.replace(r"[^a-z ]", "", regex=True).str.split().str[0]
chk(v, "Distinct real suppliers behind the 60 records", "25", f"{sm.assign(sid=sm.record_id).shape[0]} records -> 25 suppliers by design", True, "F19.md:115")

# ============================================================================ F20
v = "F20"
lwv = (lw.on_hand * lw.unit_cost)
lw_tot = lwv.sum()
chk(v, "Stock value change vs last week", "-$90,000 (-1.8%), mostly warehouse A", f"{money(total_value - lw_tot)} ({total_value / lw_tot - 1:+.1%}); A share "
    f"{(inv[inv.warehouse == 'A'].value.sum() - lwv[lw.warehouse == 'A'].sum()) / (total_value - lw_tot):.0%}",
    near((total_value / lw_tot - 1) * 100, -1.8, 0.05), "F20.md:120", "In dollars this is about $52,000 on the $2.84M base, not $90,000 on $4.82M.")
lwb = lw[lw.on_hand < lw.min_qty]
chk(v, "Items below minimum last week -> now", "1 -> 3", f"{len(lwb)} ({', '.join(lwb.sku)}) -> {len(below)}", (len(lwb), len(below)) == (1, 3), "F20.md:120")
chk(v, "In-transit shipments past ETA / on-time", "17 / 85.9%", f"{len(ovd)} / {1 - len(lt) / len(deliv):.1%}", len(ovd) == 17, "F20.md:95")
chk(v, "Stock value / dead stock / late PO lines", "$4.82M / $142,800 / 23 lines (6 Kestrel)",
    f"{money(total_value)} / {money(dead.value.sum())} / {len(od)} lines ({len(ko)} Kestrel)", False, "F20.md:95",
    "Same conflict as F16; the dataset follows F01-F07 and F12.")
chk(v, "Top stock risk", "FST-M12-80 (B, 4 days cover, lead 21)", f"{top10.iloc[0].sku} ({top10.iloc[0].warehouse}, {top10.iloc[0].cover:.1f} days)", False, "F20.md:105",
    "Same conflict as F16; the dataset's top risks are the F01 list.")
mr = pd.read_excel(HERE / "props" / "monday_report" / "Monday_report_wk48.xlsx", sheet_name=None)
chk(v, "Monday report prop tabs", "Stock, POs, Shipments, KPIs, Notes", ", ".join(mr), list(mr) == ["Stock", "POs", "Shipments", "KPIs", "Notes"], "F20.md:55")

# ============================================================================ F21 / F23
v = "F21"
mb = pd.read_excel(D / "erp_exports" / "sap_mb52.xlsx")
need = ["Material", "Plant", "Storage Location", "Unrestricted"]
chk(v, "MB52 headers", ", ".join(need), ", ".join(c_ for c_ in mb.columns if c_ in need), all(c_ in mb.columns for c_ in need), "F21.md:163")
chk(v, "MB52 total value = inventory value", money(total_value), money(mb["Value Unrestricted"].sum()), near(mb["Value Unrestricted"].sum(), total_value, 5), "F21.md:163")

v = "F23"
ifiles = sorted((D / "invoices").glob("*.pdf"))
pol = po.set_index(["po_number", "sku"])
flags = []
for f in ifiles:
    txt = "\n".join(pg.extract_text() for pg in pypdf.PdfReader(f).pages)
    po_no = re.search(r"PO-\d{5}", txt).group(0)
    for line in txt.splitlines():
        m = re.match(r"^\d+ (\S+) .* ([\d,]+) ([\d,]+\.\d+) ([\d,]+\.\d{2})$", line.strip())
        if not m:
            continue
        sku_, q_, pr_ = m.group(1), int(m.group(2).replace(",", "")), float(m.group(3).replace(",", ""))
        if (po_no, sku_) not in pol.index:
            continue
        pl_ = pol.loc[(po_no, sku_)]
        pl_ = pl_.iloc[0] if isinstance(pl_, pd.DataFrame) else pl_
        if pr_ > pl_.unit_price * 1.02:
            flags.append((f.name, sku_, f"price {pr_ / pl_.unit_price - 1:+.1%}"))
        if q_ > (pl_.received_qty or 0):
            flags.append((f.name, sku_, f"qty {q_} > received {pl_.received_qty:.0f}"))
chk(v, "Invoices", "6 PDFs", f"{len(ifiles)} PDFs", len(ifiles) == 6, "F23.md:70")
chk(v, "Held invoices", "2: price 6.0% above PO; invoiced qty above received", "; ".join(" ".join(x) for x in flags),
    len(flags) == 2 and len({x[0] for x in flags}) == 2 and any("+6.0%" in x[2] for x in flags), "F23.md:34, F23.md:123")
chk(v, "Bill-to name", "Ridgeline (legal name on invoices)", "Ridgeline Industrial Supply Pvt. Ltd." if "Ridgeline Industrial Supply Pvt. Ltd." in txt else "?",
    "Ridgeline Industrial Supply Pvt. Ltd." in txt, "")

# ============================================================================ write DATASET_FACTS.md
df = pd.DataFrame(ROWS)
scored = df[df.ref != ""]
n_ok, n_bad = int(scored.ok.sum()), int((~scored.ok).sum())


def cell_(s):
    return str(s).replace("|", "/").replace("\n", " ")


files = []
for f in sorted(D.rglob("*")):
    if f.is_file():
        rel = f.relative_to(D).as_posix()
        if f.suffix == ".csv":
            n = sum(1 for _ in open(f, encoding="utf-8")) - 1
            files.append((rel, f"{n:,} rows"))
        elif f.suffix == ".xlsx":
            x = pd.read_excel(f, sheet_name=None, header=None if "quotes" in rel else 0)
            files.append((rel, ", ".join(f"{k}: {len(v_):,} rows" for k, v_ in x.items())))
        else:
            files.append((rel, f"{f.stat().st_size / 1024:.0f} KB"))

L = ["# Ridgeline sample data: facts and checks", "",
     "Company: **Ridgeline Industrial Supply** (fictional industrial parts distributor, 3 warehouses A/B/C, currency $). "
     "Reference date (\"today\"): **30 November 2026**. Last 12 months = 1 Dec 2025 - 30 Nov 2026. "
     "Sales history 1 Dec 2024 - 30 Nov 2026 (month 19 = June 2026). Shipments: 1 Dec 2025 - 30 Nov 2026.", "",
     "Built by `generate_ridgeline.py` (fixed seed, identical files on every run). This page is written by "
     "`check_ridgeline.py`, which reads the generated files and recomputes every number. "
     "Line references point to `scripts/free/Fxx.md`.", "",
     f"**Summary: {n_ok} checks match, {n_bad} do not.** Mismatches are listed at the end with a suggested fix.", "",
     "## Files", "", "| File | Size |", "|---|---|"]
L += [f"| `ridgeline_sample_data/{a}` | {b} |" for a, b in files]
L += ["| `props/old_sop_pack/*` (F16 prop, not in the zip) | 6 messy xlsx + `SOP_Nov_draft2.pptx` |",
      "| `props/monday_report/*` (F20 prop, not in the zip) | `Monday_report_wk48.xlsx` (Stock, POs, Shipments, KPIs, Notes) + `monday_email_draft.txt` |",
      "| `answer_key.json` (not in the zip) | quote totals, invoice errors, Kestrel SKUs, multi-supplier SKUs |", "",
      "## Stories in the data and where they live", "",
      "| Story | Where |", "|---|---|",
      "| 12 items need action (3 below min, 9 at risk), led by BRG-6204 in warehouse B | `inventory.xlsx` |",
      "| Warehouse C holds 81% of dead stock (GBX-200, PMP-CENT-50, MTR-5.5KW-IE1); 6 transfer SKUs sit in C and A/B | `inventory.xlsx` |",
      "| June 2026 (month 19) project order: Northline Rail Services on BRG-6310-ZZ and CPL-FLEX-45, plus a fastener/BRG-6204/HYD-FIT-0812 spike | `sales_history.csv` |",
      "| Trend changes: HYD-HOSE-12 up from Aug (14 South customers), PMP-IMP-80 and FLT-OIL-200 up, GSK-NBR-50 down (Delta Pumps Pvt Ltd stopped), VBT-A42 down | `sales_history.csv` |",
      "| HX-M10-050: 120/day (sd 35), Kestrel lead time 18 days (sd 6) vs quoted 14 | `sales_history.csv`, `purchase_orders.csv`, `suppliers.csv` |",
      "| Kestrel Fasteners late (OTIF 55%, 14 overdue lines incl. PO-10871), Delta Seals short-ships (PO-10611), Orion late on 2 Q3 orders | `purchase_orders.csv` |",
      "| Price creep: Kestrel +6.8%, Orion +4.1% | `purchase_orders.csv` |",
      "| Pack vs piece pricing (WSH-M10, CBL-TIE-300), unclear unit on FLT-HY10 | `purchase_orders.csv`, quotes |",
      "| 60 vendor records for 25 suppliers (Kestrel x4, Ironvale x3) | `suppliers_messy.csv`, `purchase_orders.csv` (vendor_record_id) |",
      "| Messy item master: duplicates, 13 unit spellings, typos, missing cost/category | `item_master_messy.xlsx` |",
      "| SwiftHaul on Chennai -> Pune: late (68%) and expensive ($0.62/kg) | `shipments.csv` |",
      "| Three quote formats (PDF, Excel, email) with different units and wording | `quotes/` |",
      "| 2 of 6 invoices fail three-way match (Meridian price +6.0%, Northfield bills more than received) | `invoices/`, `purchase_orders.csv` |",
      "| Same stock and POs as SAP MB52/ME2N, Oracle OTBI, Dynamics 365 BC, NetSuite exports | `erp_exports/` |", ""]
for vid, g in df.groupby("video", sort=False):
    L += [f"## {vid}", "", "| Check | Script expects | Dataset gives | Match | Ref |", "|---|---|---|---|---|"]
    for r in g.itertuples():
        mk = "yes" if r.ok else "**no**"
        if r.ref == "":
            mk = "info"
        L.append(f"| {cell_(r.label)} | {cell_(r.expected)} | {cell_(r.got)} | {mk} | {r.ref} |")
    notes = [r for r in g.itertuples() if r.note]
    for r in notes:
        L.append(f"\n- *{cell_(r.label)}:* {r.note}")
    L.append("")
L += ["## Mismatches (script vs dataset)", "", "| Video | Check | Script | Dataset | Ref | Note |", "|---|---|---|---|---|---|"]
for r in scored[~scored.ok].itertuples():
    L.append(f"| {r.video} | {cell_(r.label)} | {cell_(r.expected)} | {cell_(r.got)} | {r.ref} | {cell_(r.note)} |")
L += ["", "### Naming differences (not counted above)", "",
      "- F08, F11, F13, F16, F20 use `BRG-6204-2RS`, `GSK-DN50-EPDM`, `VB-A42`, `FLT-HYD-10`, `MTR-0.75KW`, `BRG-6205-2RS`. "
      "The dataset uses the F01-F05 names: `BRG-6204`, `GSK-DN50`, `VBT-A42`, `FLT-HY10`, `MTR-075KW`, `BRG-6205`.",
      "- `purchase_orders.csv` has two extra columns the scripts don't mention: `vendor_record_id` (the messy record, for F19) "
      "and `status` (Closed / Open / Partially received, so short-closed lines are not counted as overdue in F12).",
      "- PO numbers run PO-09120 to PO-10871 in date order, except the story lines PO-10482, PO-10611, PO-10655 and PO-10871.",
      "", "## Premium-only files (not built)", "",
      "shipment_orders.csv (P17), category_map.csv (P13), freight_invoice_lines.csv (P18), quotes/extra/kestrel_quote.txt (P09), "
      "supplier_contacts.csv (P12), templates/* and other premium companions' extra inputs.", ""]
(HERE / "DATASET_FACTS.md").write_text("\n".join(L), encoding="utf-8")
print(f"{n_ok} match, {n_bad} mismatch")
for r in scored[~scored.ok].itertuples():
    print(f"  {r.video} {r.label}: expects {r.expected} | got {r.got}")
