#!/usr/bin/env python3
"""
Generate the "Ridgeline Industrial Supply" sample dataset for the series
"Claude Code for Supply Chain" (26 free videos).

    py -3.13 sample_data/generate_ridgeline.py

Everything is driven by one fixed random seed, so re-running gives identical
data (and, because xlsx/pdf/zip timestamps are pinned, identical files).

Reference "today" = 30 Nov 2026 (the export date of every file).
  sales_history.csv   1 Dec 2024 - 30 Nov 2026 (24 months, month 19 = June 2026)
  purchase_orders.csv orders 1 Dec 2024 - 30 Nov 2026
  shipments.csv       ship dates 1 Dec 2025 - 30 Nov 2026 (12 months)
  inventory.xlsx      snapshot 30 Nov 2026, inventory_last_week.xlsx = 23 Nov 2026

The deliberate stories (and which script needs them) are constants at the top.
Run check_ridgeline.py afterwards to recompute every expected number and write
DATASET_FACTS.md.
"""
from __future__ import annotations

import datetime as dt
import math
import shutil
import zipfile
from pathlib import Path

import numpy as np
import pandas as pd

# ---------------------------------------------------------------------------
# 0. Global settings
# ---------------------------------------------------------------------------
SEED = 20261130
TODAY = dt.date(2026, 11, 30)
LAST_WEEK = dt.date(2026, 11, 23)
SALES_START = dt.date(2024, 12, 1)
WIN_START = dt.date(2025, 12, 1)          # "last 12 months" = Dec 2025 - Nov 2026
SHIP_START = dt.date(2025, 12, 1)
FIXED_TS = dt.datetime(2026, 11, 30, 7, 0, 0)   # pinned file timestamp

HERE = Path(__file__).resolve().parent
OUT = HERE / "ridgeline_sample_data"
PROPS = HERE / "props"

MONTHS = pd.period_range("2024-12", "2026-11", freq="M")      # 24 months
Y2 = MONTHS[12:]                                                # Dec 2025 - Nov 2026
JUNE26 = pd.Period("2026-06", "M")                               # month 19

WAREHOUSES = ["A", "B", "C"]

# ---------------------------------------------------------------------------
# 1. Story constants (numbers the scripts show on screen)
# ---------------------------------------------------------------------------
# Inventory value targets (F01, F06, F07)
STOCK_VALUE_BY_WH = {"A": 1_260_000, "B": 930_000, "C": 650_000}          # total $2.84M
STOCK_VALUE_BY_CAT = {"Bearings": 612_000, "Power transmission": 548_000, "Hydraulics": 455_000,
                      "Pumps": 389_000, "Electrical": 322_000, "Seals": 198_000,
                      "Belts": 176_000, "Fasteners": 140_000}
DEAD_VALUE_BY_WH = {"A": 24_800, "B": 16_300, "C": 171_300}                # $212,400, 31 rows
DEAD_C_BY_CAT = {"Power transmission": 78_200, "Pumps": 54_600, "Electrical": 38_500}
SLOW_VALUE_BY_WH = {"A": 98_200, "B": 71_500, "C": 95_200}                # $264,900, 58 rows
C_TURNS = 1.2                                                              # F07 warehouse C filter

# F05 ABC on 12-month consumption value (sales qty x unit_cost)
ABC_TOTALS = {"A": 7_678_000, "B": 1_437_000, "C": 484_000}   # 79.99% / 94.96% cumulative -> 58 A, 104 B
ABC_COUNTS = {"A": 58, "B": 104}            # C = the rest (232 SKUs incl. 31 with no sales)
XYZ_TARGET = {"A": {"X": 31, "Y": 19, "Z": 8},
              "B": {"X": 52, "Y": 38, "Z": 14},
              "C": {"X": 53, "Y": 93, "Z": 55}}  # C scaled from 55/95/57 because 394 unique SKUs

# The 12 items needing action (F01, F03, F04, F24).  cover = on_hand / usage.
# sku: (description, category, wh, on_hand, usage, lead, min, max, unit_cost)
AT_RISK = {
    "BRG-6204":     ("Ball bearing 6204-2RS", "Bearings", "B", 40, 18.2, 21, 150, 600, 3.80),
    "VBT-A42":      ("V-belt A42", "Belts", "A", 25, 6.0, 14, 80, 240, 6.50),
    "SEAL-3552":    ("Oil seal 35x52x7 NBR", "Seals", "A", 60, 10.9, 28, 200, 700, 1.90),
    "HYD-FIT-0812": ("Hydraulic adapter JIC 08 x BSP 12", "Hydraulics", "B", 72, 8.0, 21, 60, 300, 3.10),
    "CHN-08B":      ("Roller chain 08B-1, 5 m box", "Power transmission", "A", 40, 3.3, 30, 30, 80, 16.15),
    "FLT-HY10":     ("Hydraulic filter element 10 micron", "Hydraulics", "B", 67, 5.0, 21, 50, 150, 8.40),
    "GSK-DN50":     ("Gasket DN50 PN16 EPDM", "Seals", "B", 350, 25.0, 28, 250, 1010, 2.95),
    "BLT-M12x40":   ("Hex bolt M12x40 8.8 zinc", "Fasteners", "A", 1580, 100.0, 30, 1000, 2600, 0.21),
    "CPL-L100":     ("Jaw coupling L100 complete", "Power transmission", "C", 35, 2.0, 21, 30, 55, 28.00),
    "PUL-SPA-160":  ("V-belt pulley SPA 160-2", "Power transmission", "A", 48, 2.5, 35, 40, 60, 24.00),
    "LUB-EP2-18":   ("EP2 lithium grease, 18 kg pail", "Bearings", "A", 55, 2.5, 28, 40, 81, 53.00),
    "MTR-075KW":    ("Motor 0.75 kW IE3 4-pole B3", "Electrical", "B", 96, 4.0, 35, 80, 110, 219.35),
}
LOW_STOCK_TOTAL_TARGET = 14_250       # F04 suggested orders, all 12
TOP10_ORDER_TARGET = 9_800            # F03 "ordering all 10 up to max_qty"

# F05 top three consumption values
TOP_ACV = {"HYD-PMP-G20": 612_400, "BRG-22220": 455_120, "MTR-075KW": 318_715}

# F06 named dead items in warehouse C: sku -> (description, category, days since movement, on_hand, cost)
DEAD_NAMED = {
    "GBX-200":       ("Worm gearbox size 200, ratio 20:1", "Power transmission", 412, 22, 1450.00),
    "PMP-CENT-50":   ("Centrifugal pump 50 mm, cast iron", "Pumps", 388, 14, 1650.00),
    "MTR-5.5KW-IE1": ("Motor 5.5 kW IE1 (old efficiency class)", "Electrical", 530, 30, 620.00),
}
# F06 transfer opportunities: sku -> (desc, cat, cost, idle_wh, idle_qty, idle_kind, idle_days,
#                                     selling_wh, selling_usage, selling_on_hand, move_qty)
TRANSFERS = {
    "CPL-L150":   ("Jaw coupling L150 complete", "Power transmission", 46.00, "C", 140, "dead", 210, "A", 1.3, 34, 100),
    "BRG-22220":  ("Spherical roller bearing 22220 E", "Bearings", 379.90, "C", 24, "slow", 95, "A", None, None, 20),
    "PMP-CENT-32": ("Centrifugal pump 32 mm, cast iron", "Pumps", 1483.00, "C", 9, "slow", 120, "B", 0.1, 4, 6),
    "HYD-CYL-63": ("Hydraulic cylinder 63/36 x 300 stroke", "Hydraulics", 845.00, "C", 12, "slow", 150, "B", 0.4, 18, 12),
    "SPR-08B-19": ("Sprocket 08B-1, 19 teeth, pilot bore", "Power transmission", 38.50, "C", 60, "dead", 250, "A", 0.9, 30, 40),
    "VFD-2.2KW":  ("Variable frequency drive 2.2 kW", "Electrical", 557.50, "C", 16, "slow", 110, "B", 0.2, 12, 16),
}

# F08 HX-M10-050: 12-month daily demand mean 120, sd 35; monthly totals Dec 2025 - Nov 2026 (F14)
HX_MONTHLY_Y2 = [3150, 3450, 3500, 3800, 3900, 3780, 4630, 3420, 3100, 3720, 3540, 3810]
HX_DAILY_MEAN, HX_DAILY_SD = 120.0, 35.0

# F15 demand stories (sales_history)
NORTHLINE = "Northline Rail Services"           # the June 2026 (month 19) project customer
DELTA_PUMPS = "Delta Pumps Pvt Ltd"             # stopped ordering GSK-NBR-50 in Sep 2026
JUNE_SPIKES = {   # sku: (normal monthly level, June 2026 total, Northline units in June, July 2026 total)
    "BRG-6310-ZZ": (310, 1240, 930, 302),
    "CPL-FLEX-45": (120, 486, 352, 118),
}
TRENDS = {        # sku: (first month of the change, factor)
    "HYD-HOSE-12": ("2026-08", 1.38),
    "PMP-IMP-80": ("2026-09", 1.22),
    "FLT-OIL-200": ("2026-09", 1.18),
    "GSK-NBR-50": ("2026-09", 0.39),
    "VBT-A42": ("2026-10", 0.73),
}

# ---------------------------------------------------------------------------
# 2. Suppliers (25)
# ---------------------------------------------------------------------------
# id, name, city, street address, country, contact, payment terms, quoted lead time
SUPPLIERS = [
    ("S01", "Northfield Steel Supply", "Chennai", "No. 41, SIDCO Industrial Estate, Ambattur", "India", "Ravi Menon", "Net 60", 16),
    ("S02", "Harbor Industrial Supply", "Mumbai", "Gala 12, Marol Industrial Area, Andheri East", "India", "Neha Joshi", "Net 45", 7),
    ("S03", "Ironvale Steel Ltd", "Pune", "Plot 14, Industrial Estate Road, Bhosari", "India", "Sachin Patwardhan", "Net 45", 12),
    ("S04", "Brightline Bearings", "Chennai", "18 Guindy Industrial Estate, Unit 4", "India", "Priya Nair", "Net 30", 14),
    ("S05", "Orion Hydraulics", "Coimbatore", "SF 212, Avinashi Road, Peelamedu", "India", "Karthik Raman", "Net 45", 21),
    ("S06", "Pinecrest Tools", "Pune", "B-7, Chakan MIDC Phase 2", "India", "Meera Kulkarni", "Net 30", 10),
    ("S07", "Kestrel Fasteners Ltd", "Bengaluru", "Unit 7, Hosur Road, Bommasandra", "India", "Mark Ellison", "Net 30", 14),
    ("S08", "Meridian Electrical", "Mumbai", "204 Lotus Industrial Park, Thane West", "India", "Farhan Qureshi", "Net 30", 18),
    ("S09", "Summit MRO Supply", "Delhi", "C-56, Okhla Industrial Area Phase 2", "India", "Rohit Deshmukh", "Net 30", 7),
    ("S10", "Northern Castings Pvt Ltd", "Chennai", "Plot 9, Thirumudivakkam Industrial Estate", "India", "Lakshmi Iyer", "Net 60", 30),
    ("S11", "Northern Casting Works", "Coimbatore", "122 Ganapathy Main Road", "India", "Senthil Kumar", "Net 45", 35),
    ("S12", "Delta Seals & Gaskets", "Ahmedabad", "Shed 31, GIDC Vatva Phase 4", "India", "Hetal Shah", "Net 30", 12),
    ("S13", "Shree Ganesh Engineering Works", "Rajkot", "Survey 87, Aji GIDC", "India", "Jignesh Patel", "Net 30", 20),
    ("S14", "Polaris Bearings GmbH", "Stuttgart", "Industriestrasse 22", "Germany", "Klaus Hartmann", "Net 60", 45),
    ("S15", "Polaris Bearing India Pvt Ltd", "Pune", "Gat 112, Talegaon MIDC", "India", "Ananya Bose", "Net 45", 21),
    ("S16", "Vulcan Drives & Gears", "Ludhiana", "Focal Point Phase 5, Plot 33", "India", "Harpreet Gill", "Net 45", 28),
    ("S17", "Marina Lubricants", "Chennai", "7 Ennore High Road", "India", "Thomas Varghese", "Net 30", 10),
    ("S18", "Indus Pump Works", "Coimbatore", "44 Sathy Road, Ganapathy", "India", "Deepak Rao", "Net 45", 30),
    ("S19", "Tarang Hose & Fittings", "Pune", "S. No. 21, Kudalwadi, Chikhali", "India", "Swati Pawar", "Net 30", 14),
    ("S20", "Saffron Cables & Switchgear", "Vadodara", "Plot 610, Makarpura GIDC", "India", "Nikhil Trivedi", "Net 45", 21),
    ("S21", "Banyan Belts & Drives", "Kolkata", "16 Taratala Road", "India", "Arijit Sen", "Net 30", 14),
    ("S22", "Lakeview Filtration", "Hyderabad", "Plot 5, IDA Balanagar", "India", "Kavya Reddy", "Net 30", 14),
    ("S23", "Eastwind Electric Motors", "Nashik", "F-18, Satpur MIDC", "India", "Vikram Sethi", "Net 60", 35),
    ("S24", "Granite Fastening Systems", "Jalandhar", "Industrial Area-B, Plot 71", "India", "Gurpreet Sandhu", "Net 30", 21),
    ("S25", "Kaveri Seals", "Hyderabad", "Plot 19, Cherlapally Phase 2", "India", "Suresh Babu", "Net 30", 14),
]
SUP = {s[0]: s for s in SUPPLIERS}
SUP_BY_NAME = {s[1]: s[0] for s in SUPPLIERS}


def email_for(sid: str) -> str:
    _, name, _, _, _, contact, _, _ = SUP[sid]
    first, last = contact.split()[0], contact.split()[-1]
    words = [w for w in name.replace("&", "").replace(".", "").split()
             if w.lower() not in ("ltd", "pvt", "gmbh", "and")]
    domain = "".join(words[:2]).lower()
    return f"{first[0].lower()}.{last.lower()}@{domain}.example"


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------
def rng_for(tag: str) -> np.random.Generator:
    """Independent, deterministic random stream per section."""
    h = sum((i + 1) * ord(c) for i, c in enumerate(tag))
    return np.random.default_rng([SEED, h])


def nice_round(x: float) -> int:
    """Round to 'gut feel' planner numbers (5, 10, 25, 50, 100, 250, 500, 1,500 ...)."""
    if x <= 0:
        return 0
    if x < 10:
        return int(max(1, round(x)))
    mag = 10 ** math.floor(math.log10(x))
    for step in (mag / 4, mag / 2, mag):
        pass
    step = mag / 2 if x / mag < 3 else mag / 2 if x / mag < 6 else mag
    if x < 30:
        step = 5
    return int(max(step, round(x / step) * step))


def month_days(p: pd.Period) -> list[dt.date]:
    start = p.start_time.date()
    return [start + dt.timedelta(days=i) for i in range(p.days_in_month)]


def write_xlsx(path: Path, sheets: dict[str, pd.DataFrame], money_cols=(), date_cols=(),
               widths: dict[str, int] | None = None, freeze=True):
    """Write a clean xlsx (no index, header bold, sensible widths, pinned timestamp)."""
    path.parent.mkdir(parents=True, exist_ok=True)
    with pd.ExcelWriter(path, engine="xlsxwriter",
                        engine_kwargs={"options": {"strings_to_numbers": False}}) as xw:
        wb = xw.book
        wb.set_properties({"title": path.stem, "author": "Ridgeline Industrial Supply", "company": "Ridgeline Industrial Supply",
                           "created": FIXED_TS})
        hdr = wb.add_format({"bold": True, "bg_color": "#F2EDE4", "border": 1, "text_wrap": True,
                             "valign": "top"})
        datefmt = wb.add_format({"num_format": "yyyy-mm-dd"})
        for sheet, df in sheets.items():
            df = df.copy()
            for c in df.columns:
                if c in date_cols:
                    df[c] = pd.to_datetime(df[c])
            df.to_excel(xw, sheet_name=sheet, index=False)
            ws = xw.sheets[sheet]
            for j, c in enumerate(df.columns):
                ws.write(0, j, c, hdr)
                sample = [len(str(c))] + [len(str(v)) for v in df[c].head(300).tolist()]
                w = min(max(sample) + 2, 48)
                if widths and c in widths:
                    w = widths[c]
                fmt = datefmt if c in date_cols else None
                ws.set_column(j, j, max(w, 10 if c in date_cols else 6), fmt)
            if freeze:
                ws.freeze_panes(1, 0)
            if len(df):
                ws.autofilter(0, 0, len(df), len(df.columns) - 1)


# ---------------------------------------------------------------------------
# 3. SKU catalogue (394 unique SKUs, 8 categories)
# ---------------------------------------------------------------------------
CAT_COUNTS = {"Bearings": 66, "Power transmission": 62, "Hydraulics": 52, "Pumps": 34,
              "Electrical": 50, "Seals": 48, "Belts": 36, "Fasteners": 46}

NAMED_SKUS = {  # other SKUs the scripts name: sku -> (description, category, unit cost)
    "HX-M10-050": ("Hex bolt M10x50 8.8 zinc", "Fasteners", 0.085),
    "HX-M12-060": ("Hex bolt M12x60 8.8 zinc", "Fasteners", 0.13),
    "WSH-M10": ("Flat washer M10 zinc", "Fasteners", 0.05),
    "NUT-M10": ("Hex nut M10 class 8 zinc", "Fasteners", 0.04),
    "SCR-M6-20": ("Socket cap screw M6x20 12.9", "Fasteners", 0.07),
    "FST-M12-80": ("Hex bolt M12x80 8.8 HDG", "Fasteners", 0.36),
    "BRG-6205": ("Ball bearing 6205-2RS", "Bearings", 4.30),
    "BRG-6310-ZZ": ("Deep groove ball bearing 6310 ZZ", "Bearings", 14.20),
    "HYD-PMP-G20": ("Hydraulic gear pump 20 cc/rev", "Hydraulics", 480.00),
    "HYD-HOSE-12": ("Hydraulic hose 12 mm 2SN, per m", "Hydraulics", 6.80),
    "FLT-OIL-200": ("Oil filter element 200 l/min", "Hydraulics", 18.50),
    "PMP-IMP-80": ("Pump impeller 80 mm, bronze", "Pumps", 142.00),
    "GSK-NBR-50": ("Gasket NBR 50 mm", "Seals", 1.15),
    "ORG-NBR-40": ("O-ring NBR 40 x 3 mm", "Seals", 0.12),
    "SEAL-KIT-H40": ("Seal kit for hydraulic cylinder bore 40", "Seals", 36.00),
    "CPL-FLEX-45": ("Flexible jaw coupling 45 mm", "Power transmission", 22.50),
    "CBL-TIE-300": ("Cable tie 300 x 4.8 mm, black", "Electrical", 0.06),
}


def _pool(cat: str, rng) -> list[tuple[str, str, float]]:
    """Candidate (sku, description, cost) for one category, in a fixed order."""
    out = []
    if cat == "Bearings":
        for series, lo, hi in (("60", 0, 12), ("62", 0, 12), ("63", 0, 12)):
            for n in range(lo, hi + 1):
                code = f"{series}{n:02d}"
                if code in ("6204", "6205"):
                    continue
                suf = ["-2RS", "-ZZ"][n % 2]
                base = {"60": 1.6, "62": 2.4, "63": 4.2}[series] * (1 + n * 0.22)
                out.append((f"BRG-{code}{suf}", f"Deep groove ball bearing {code} {suf[1:]}", base))
        for n in range(8, 21):
            out.append((f"BRG-222{n:02d}", f"Spherical roller bearing 222{n:02d} E", 60 + n * 14))
        for n in range(4, 13):
            out.append((f"BRG-302{n:02d}", f"Taper roller bearing 302{n:02d}", 7 + n * 2.6))
        for n in range(4, 13):
            out.append((f"BRG-UCP2{n:02d}", f"Pillow block bearing unit UCP2{n:02d}", 11 + n * 2.4))
        out += [("LUB-EP2-05", "EP2 lithium grease, 5 kg tub", 17.5),
                ("LUB-EP2-C400", "EP2 grease cartridge 400 g", 3.9),
                ("LUB-HT-18", "High-temperature bearing grease, 18 kg pail", 88.0)]
    elif cat == "Power transmission":
        for c in ("06B", "10B", "12B", "16B", "20B", "08B-2", "10B-2"):
            out.append((f"CHN-{c}", f"Roller chain {c}{'' if '-' in c else '-1'}, 5 m box", 12 + len(out) * 6))
        for t in (13, 15, 17, 21, 23, 25, 30, 38):
            out.append((f"SPR-08B-{t}", f"Sprocket 08B-1, {t} teeth, pilot bore", 20 + t * 0.95))
        for t in (13, 15, 17, 19, 21, 25, 30, 38):
            out.append((f"SPR-10B-{t}", f"Sprocket 10B-1, {t} teeth, pilot bore", 26 + t * 1.2))
        for d in (20, 25, 30, 35, 40, 50):
            out.append((f"SHC-{d}", f"Shaft collar {d} mm, set screw", 3 + d * 0.12))
        for s in ("050", "070", "075", "090", "110", "125", "190"):
            out.append((f"CPL-L{s}", f"Jaw coupling L{s} complete", 6 + int(s) * 0.25))
        for s in (28, 38, 55, 65):
            out.append((f"CPL-FLEX-{s}", f"Flexible jaw coupling {s} mm", 10 + s * 0.35))
        for d in (100, 125, 140, 180, 200, 250):
            out.append((f"PUL-SPA-{d}", f"V-belt pulley SPA {d}-2", 10 + d * 0.11))
        for d in (125, 160, 200, 250):
            out.append((f"PUL-SPB-{d}", f"V-belt pulley SPB {d}-3", 18 + d * 0.15))
        for s, r in ((30, 10), (40, 15), (50, 20), (63, 25), (75, 30), (90, 40), (110, 50), (130, 30), (150, 40)):
            out.append((f"GBX-{s:03d}", f"Worm gearbox size {s}, ratio {r}:1", 110 + s * 6.2))
        for b in ("1008", "1108", "1210", "1610", "2012", "2517"):
            out.append((f"TBK-{b}", f"Taper bush {b}", 4 + int(b[:2]) * 0.6))
    elif cat == "Hydraulics":
        for a in ("0406", "0606", "0608", "0810", "1012", "1216", "0404", "1010", "0612", "1616"):
            out.append((f"HYD-FIT-{a}", f"Hydraulic adapter JIC {a[:2]} x BSP {a[2:]}", 2 + int(a[:2]) * 0.35))
        for d in (6, 8, 10, 16, 19, 25):
            out.append((f"HYD-HOSE-{d:02d}", f"Hydraulic hose {d} mm 2SN, per m", 3 + d * 0.38))
        for g in (5, 8, 10, 12, 16, 25, 32):
            out.append((f"HYD-PMP-G{g:02d}", f"Hydraulic gear pump {g} cc/rev", 190 + g * 15))
        for b in (40, 50, 80, 100):
            out.append((f"HYD-CYL-{b}", f"Hydraulic cylinder {b} bore x 300 stroke", 300 + b * 8))
        for v in ("DCV-06", "DCV-10", "RV-06", "RV-10", "FCV-06", "CHK-10", "BV-12", "BV-25"):
            out.append((f"HYD-VLV-{v}", f"Hydraulic valve {v}", 45 + len(v) * 12))
        for f in ("HY03", "HY25", "HY40"):
            out.append((f"FLT-{f}", f"Hydraulic filter element {int(f[2:])} micron", 7 + int(f[2:]) * 0.05))
        for f in (100, 300, 450):
            out.append((f"FLT-OIL-{f}", f"Oil filter element {f} l/min", 9 + f * 0.05))
        for f in ("A10", "A20", "A40"):
            out.append((f"FLT-AIR-{f}", f"Breather air filter {f}", 6 + int(f[1:]) * 0.2))
        for d in (6, 10, 12, 16):
            out.append((f"HYD-QC-{d:02d}", f"Hydraulic quick coupling {d} mm pair", 18 + d * 1.1))
        for d in (6, 10, 16, 19):
            out.append((f"HYD-FER-{d:02d}", f"Hose ferrule 2SN {d} mm, pack of 10", 6 + d * 0.3))
        for v in (1, 4):
            out.append((f"HYD-ACC-{v}L", f"Bladder accumulator {v} litre", 210 + v * 45))
        for g_ in (46, 68):
            out.append((f"HYD-OIL-{g_}-20L", f"Hydraulic oil ISO VG {g_}, 20 litre", 48.0))
        for c in ("G1/4", "G1/2", "G3/4"):
            out.append((f"HYD-GAU-{c.replace('/', '')}", f"Pressure gauge 0-250 bar {c}", 14.0))
    elif cat == "Pumps":
        for s in (25, 40, 65, 80, 100):
            out.append((f"PMP-CENT-{s}", f"Centrifugal pump {s} mm, cast iron", 600 + s * 18))
        for s in (50, 65, 100, 125, 150):
            out.append((f"PMP-IMP-{s}", f"Pump impeller {s} mm, bronze", 60 + s * 1.0))
        for s in (16, 20, 25, 30, 35, 40, 45):
            out.append((f"PMP-MSK-{s}", f"Mechanical seal kit {s} mm", 38 + s * 2.2))
        for s in (25, 40, 50):
            out.append((f"PMP-DIA-{s}", f"Air-operated diaphragm pump {s} mm", 420 + s * 18))
        for s in (2, 3, 5):
            out.append((f"PMP-SUB-{s}HP", f"Submersible dewatering pump {s} HP", 650 + s * 150))
        for s in (32, 50, 65):
            out.append((f"PMP-CPLG-{s}", f"Pump coupling spider {s}", 9 + s * 0.2))
        for s in (32, 40, 50, 65):
            out.append((f"PMP-BRG-{s}", f"Pump bearing housing kit {s} mm", 85 + s * 1.5))
        for s in ("V40", "V65"):
            out.append((f"PMP-FTV-{s}", f"Foot valve with strainer {s[1:]} mm", 35 + int(s[1:]) * 0.6))
        for s_ in (25, 35, 45):
            out.append((f"PMP-SHAFT-{s_}", f"Pump shaft {s_} mm, stainless", 70 + s_ * 2))
        for s_ in (40, 65):
            out.append((f"PMP-GLD-{s_}", f"Gland packing set {s_} mm", 18 + s_ * 0.2))
        for s in ("WR-40", "WR-65", "WR-80"):
            out.append((f"PMP-{s}", f"Wear ring set {s[3:]} mm", 28.0))
    elif cat == "Electrical":
        for k, kw in (("037", 0.37), ("055", 0.55), ("110", 1.1), ("150", 1.5), ("220", 2.2),
                      ("300", 3.0), ("400", 4.0), ("550", 5.5), ("750", 7.5)):
            out.append((f"MTR-{k}KW", f"Motor {kw} kW IE3 4-pole B3", 120 + kw * 95))
        for kw in ("0.75", "1.5", "4.0", "5.5"):
            out.append((f"VFD-{kw}KW", f"Variable frequency drive {kw} kW", 180 + float(kw) * 110))
        for a in (9, 12, 18, 25, 32, 40, 65, 95):
            out.append((f"CON-{a}A", f"Contactor {a} A, 230 V coil", 14 + a * 1.1))
        for r in ("8P", "11P", "14P"):
            out.append((f"RLY-{r}", f"Control relay {r}, 24 V DC", 6.5))
        for a in (6, 10, 16, 20, 32, 63):
            out.append((f"MCB-C{a}", f"Miniature circuit breaker C{a} 3-pole", 9 + a * 0.3))
        for s in ("M12", "M18", "M30"):
            out.append((f"PRX-{s}", f"Inductive proximity sensor {s} PNP", 22 + int(s[1:]) * 0.6))
        for s in (100, 200, 450):
            out.append((f"CBL-TIE-{s}", f"Cable tie {s} mm, black", 0.02 + s * 0.0002))
        for s in ("1.5", "2.5", "4.0"):
            out.append((f"CBL-{s}SQ", f"Control cable {s} sq mm 4-core, per m", 0.9 + float(s) * 0.5))
        for s in ("R", "G", "Y"):
            out.append((f"LMP-22-{s}", f"Pilot lamp 22 mm {dict(R='red', G='green', Y='amber')[s]}", 2.2))
        for s_ in ("G", "R", "B"):
            out.append((f"PB-22-{s_}", f"Push button 22 mm {dict(G='green', R='red', B='black')[s_]} 1NO", 3.1))
        for a in (2, 6, 10, 16):
            out.append((f"FUS-{a}A", f"HRC fuse {a} A, pack of 10", 4 + a * 0.2))
        for s_ in ("2.5", "4", "6"):
            out.append((f"TB-{s_}", f"DIN rail terminal block {s_} sq mm", 0.45))
        out += [("MTR-5.5KW-IE2", "Motor 5.5 kW IE2 (old efficiency class)", 540.0),
                ("MTR-3KW-IE1", "Motor 3 kW IE1 (old efficiency class)", 380.0)]
    elif cat == "Seals":
        for d, D, w in ((20, 35, 7), (25, 40, 7), (30, 47, 7), (40, 62, 8), (45, 65, 8), (50, 72, 8),
                        (55, 80, 10), (60, 85, 10), (70, 90, 10), (80, 100, 10), (25, 47, 7), (32, 52, 7)):
            out.append((f"SEAL-{d}{D}", f"Oil seal {d}x{D}x{w} NBR", 0.6 + d * 0.035))
        for n in (15, 25, 32, 40, 65, 80, 100, 150):
            out.append((f"GSK-DN{n}", f"Gasket DN{n} PN16 EPDM", 0.8 + n * 0.04))
        for n in (25, 32, 65, 80, 100):
            out.append((f"GSK-NBR-{n}", f"Gasket NBR {n} mm", 0.5 + n * 0.012))
        for n in (10, 15, 20, 25, 30, 50, 60, 80):
            out.append((f"ORG-NBR-{n}", f"O-ring NBR {n} x 3 mm", 0.05 + n * 0.002))
        for n in (20, 40, 60):
            out.append((f"ORG-VIT-{n}", f"O-ring Viton {n} x 3 mm", 0.4 + n * 0.01))
        for d, D, w in ((15, 30, 7), (17, 35, 7), (22, 40, 7), (28, 47, 7), (35, 50, 7), (38, 55, 8),
                        (42, 62, 8), (65, 90, 10), (75, 95, 10), (90, 110, 12)):
            out.append((f"SEAL-{d}{D}", f"Oil seal {d}x{D}x{w} NBR", 0.6 + d * 0.035))
        for n in (20, 125, 200):
            out.append((f"GSK-DN{n}", f"Gasket DN{n} PN16 EPDM", 0.8 + n * 0.04))
        for n in (30, 45, 60):
            out.append((f"VRG-{n}", f"V-ring seal VA {n}", 0.9 + n * 0.02))
        for b in (50, 63, 80):
            out.append((f"SEAL-KIT-H{b}", f"Seal kit for hydraulic cylinder bore {b}", 30 + b * 0.25))
    elif cat == "Belts":
        for n in (30, 33, 36, 38, 45, 48, 51, 55, 60, 68):
            out.append((f"VBT-A{n}", f"V-belt A{n}", 4 + n * 0.05))
        for n in (40, 50, 53, 57, 64, 75):
            out.append((f"VBT-A{n}", f"V-belt A{n}", 4 + n * 0.05))
        for n in (35, 68, 85):
            out.append((f"VBT-B{n}", f"V-belt B{n}", 6 + n * 0.07))
        for n in (40, 45, 50, 56, 62, 75, 90):
            out.append((f"VBT-B{n}", f"V-belt B{n}", 6 + n * 0.07))
        for n in (1000, 1250, 1500, 1800):
            out.append((f"VBT-SPA-{n}", f"Wedge belt SPA {n}", 7 + n * 0.004))
        for n in (1400, 1800, 2240):
            out.append((f"VBT-SPB-{n}", f"Wedge belt SPB {n}", 10 + n * 0.005))
        for n in (600, 800, 1000, 1200, 1400):
            out.append((f"TBT-HTD-{n}-8M", f"Timing belt HTD {n}-8M-30", 14 + n * 0.012))
        for n in (6, 8, 10, 12):
            out.append((f"PVB-{n}PJ-1200", f"Poly-V belt {n}PJ 1200", 5 + n * 0.8))
    elif cat == "Fasteners":
        for m, lengths in ((6, (16, 25, 30)), (8, (20, 30, 40)), (10, (25, 30, 40, 70)),
                           (12, (40, 50, 80)), (16, (50, 80, 100)), (20, (60, 100))):
            for L in lengths:
                out.append((f"HX-M{m}-{L:03d}", f"Hex bolt M{m}x{L} 8.8 zinc", 0.01 * m * (1 + L / 60)))
        for m in (6, 8, 12, 16, 20):
            out.append((f"NUT-M{m}", f"Hex nut M{m} class 8 zinc", 0.004 * m))
        for m in (6, 8, 12, 16, 20):
            out.append((f"WSH-M{m}", f"Flat washer M{m} zinc", 0.005 * m))
        for m, L in ((4, 12), (5, 16), (8, 25), (10, 30), (12, 40)):
            out.append((f"SCR-M{m}-{L}", f"Socket cap screw M{m}x{L} 12.9", 0.01 * m * (1 + L / 50)))
        for m, L in ((8, 50), (10, 60), (12, 70), (16, 60), (6, 40), (20, 80)):
            out.append((f"HX-M{m}-{L:03d}", f"Hex bolt M{m}x{L} 8.8 zinc", 0.01 * m * (1 + L / 60)))
        for m in (10, 12, 16):
            out.append((f"SWS-M{m}", f"Spring washer M{m} zinc", 0.004 * m))
        for m, L in ((6, 30), (8, 40), (10, 50)):
            out.append((f"SCR-M{m}-{L}", f"Socket cap screw M{m}x{L} 12.9", 0.01 * m * (1 + L / 50)))
        for m in (8, 10, 12, 16):
            out.append((f"ANC-M{m}", f"Wedge anchor M{m} x 100 zinc", 0.15 * m))
        for m in (12, 16, 20):
            out.append((f"STD-M{m}", f"Threaded stud bolt M{m} x 1 m", 0.4 * m))
    return out


def build_catalogue() -> pd.DataFrame:
    rng = rng_for("catalogue")
    fixed = {}
    for sku, v in AT_RISK.items():
        fixed[sku] = (v[0], v[1], v[8])
    for sku, v in NAMED_SKUS.items():
        fixed[sku] = (v[0], v[1], v[2])
    for sku, v in DEAD_NAMED.items():
        fixed[sku] = (v[0], v[1], v[4])
    for sku, v in TRANSFERS.items():
        fixed[sku] = (v[0], v[1], v[2])
    rows = [dict(sku=k, description=v[0], category=v[1], unit_cost=v[2], fixed=True) for k, v in fixed.items()]
    for cat, n in CAT_COUNTS.items():
        have = sum(1 for r in rows if r["category"] == cat)
        pool = [p for p in _pool(cat, rng) if p[0] not in fixed]
        need = n - have
        assert need <= len(pool), (cat, need, len(pool))
        idx = sorted(rng.choice(len(pool), size=need, replace=False))
        for i in idx:
            sku, desc, cost = pool[i]
            cost = float(cost) * float(rng.uniform(0.9, 1.1))
            cost = round(cost, 3) if cost < 1 else round(cost, 2)
            rows.append(dict(sku=sku, description=desc, category=cat, unit_cost=cost, fixed=False))
    cat = pd.DataFrame(rows)
    assert cat.sku.is_unique and len(cat) == 394, len(cat)
    return cat.sort_values("sku").reset_index(drop=True)


# ---------------------------------------------------------------------------
# 4. Customers (sales_history.csv)
# ---------------------------------------------------------------------------
CUSTOMERS = {
    "North": [NORTHLINE, "Ganga Agro Processing", "Himalaya Packaging Pvt Ltd", "Doaba Tractor Components",
              "Yamuna Steel Fabricators", "Capital Metro Maintenance", "Kashi Textiles", "Shivalik Paper Mills",
              "Rajdhani Engineering Co", "Aravali Minerals"],
    "South": [DELTA_PUMPS, "Cauvery Sugar Mills", "Nilgiri Tea Estates Co", "Deccan Auto Components",
              "Malabar Rubber Works", "Chola Cement Works", "Tamira Textile Mills", "Vaigai Water Systems",
              "Palani Foods", "Thirumalai Plastics", "Hampi Granite Exports", "Bay Marine Engineering",
              "Godavari Fertilisers", "Krishna Valley Dairy", "Hosur Precision Castings", "Kochi Port Services",
              "Mysore Silk Processing"],
    "West": ["Sahyadri Sugar Co-op", "Konkan Shipyard Services", "Narmada Chemicals", "Saurashtra Salt Works",
             "Pune Forge & Press", "Nashik Valley Foods", "Thane Plastic Moulders", "Vapi Dye Intermediates",
             "Kutch Cement Works", "Aurangabad Auto Ancillaries"],
    "East": ["Hooghly Jute Mills", "Damodar Power Services", "Kalinga Steel Works", "Brahmaputra Tea Co",
             "Jharia Coal Handling", "Haldia Petro Services", "Teesta Hydro Maintenance", "Ranchi Heavy Fabrication"],
}
CUST_REGION = {c: r for r, cs in CUSTOMERS.items() for c in cs}
ALL_CUSTOMERS = [c for cs in CUSTOMERS.values() for c in cs]

# Seasonal index by calendar month (peak Mar-May, dips Aug and Dec)
SEASON = {1: 0.95, 2: 1.01, 3: 1.11, 4: 1.14, 5: 1.10, 6: 1.02, 7: 0.99, 8: 0.86,
          9: 1.00, 10: 0.97, 11: 1.01, 12: 0.88}
YOY_GROWTH = 1.08

# Extra SKUs that spike in June 2026 because of the Northline project (F05, F14, F15)
SPIKE_FAST_N, SPIKE_FAST_FACTOR = 8, 4.0     # extra fastener SKUs in the Northline June order
TOTAL_YOY_UNITS = 1.08                        # F14: total demand grew about 8% year on year
JUNE_SPIKE_FACTORS = {"BRG-6204": 8.0, "HYD-FIT-0812": 8.5, "HX-M12-060": 1.8, "BLT-M12x40": 1.6,
                      "FST-M12-80": 2.4, "NUT-M10": 1.7, "WSH-M10": 1.7}


# ---------------------------------------------------------------------------
# 5. Demand plan: roles, warehouses, 12-month consumption value (ABC), volumes
# ---------------------------------------------------------------------------
def plan_skus(cat: pd.DataFrame) -> pd.DataFrame:
    rng = rng_for("plan")
    p = cat.set_index("sku").copy()
    p["role"] = "normal"
    p["wh"] = ""
    p["acv_fixed"] = np.nan
    p["q12_fixed"] = np.nan

    for sku, v in AT_RISK.items():
        p.loc[sku, ["role", "wh"]] = ["atrisk", v[2]]
        q = 1453 if sku == "MTR-075KW" else round(v[4] * 365)
        p.loc[sku, "q12_fixed"] = q
    for sku, v in TRANSFERS.items():
        p.loc[sku, ["role", "wh"]] = ["transfer", v[7]]
    p.loc["HYD-PMP-G20", ["unit_cost", "q12_fixed"]] = [479.94, 1276]
    p.loc["BRG-22220", "q12_fixed"] = 1198
    for sku, v in TRANSFERS.items():
        if v[8] is not None:
            p.loc[sku, "q12_fixed"] = {"PMP-CENT-32": 36}.get(sku, round(v[8] * 365))
    p.loc["HX-M10-050", "q12_fixed"] = sum(HX_MONTHLY_Y2)
    for sku, v in DEAD_NAMED.items():
        p.loc[sku, ["role", "wh"]] = ["dead", "C"]

    protected = set(AT_RISK) | set(TRANSFERS) | set(DEAD_NAMED) | set(NAMED_SKUS)
    free = [s for s in p.index if s not in protected]
    free = list(rng.permutation(free))

    def take(n, cats=None, exclude=()):
        out = []
        for s in free:
            if s in exclude or p.loc[s, "role"] != "normal" or p.loc[s, "wh"]:
                continue
            if cats and p.loc[s, "category"] not in cats:
                continue
            out.append(s)
            if len(out) == n:
                break
        assert len(out) == n, (n, cats)
        return out

    # dead singles: C 14 more (PT 4, Pumps 5, Electrical 5), A 7, B 5
    for c, n in (("Power transmission", 4), ("Pumps", 5), ("Electrical", 5)):
        for s in take(n, [c]):
            p.loc[s, ["role", "wh"]] = ["dead", "C"]
    for wh, n in (("A", 7), ("B", 5)):
        for s in take(n, ["Bearings", "Seals", "Belts", "Hydraulics", "Fasteners", "Power transmission"]):
            p.loc[s, ["role", "wh"]] = ["dead", wh]
    # no-sales slow items (stock counted / received recently, but no sales in 12 months)
    for wh in ("A", "B"):
        for s in take(1, ["Seals", "Belts"]):
            p.loc[s, ["role", "wh"]] = ["zero_slow", wh]
    # slow singles: A 19, B 15, C 18
    for wh, n in (("A", 19), ("B", 15), ("C", 18)):
        for s in take(n):
            p.loc[s, ["role", "wh"]] = ["slow", wh]
    return p


def _geom_values(n, hi, total, lo_min=1.0):
    """n decreasing values from hi with a geometric decay chosen so they sum to total."""
    if n == 0:
        return np.array([])
    lo_a, lo_b = lo_min, hi
    for _ in range(200):
        lo = (lo_a + lo_b) / 2
        v = hi * (lo / hi) ** (np.arange(n) / max(n - 1, 1))
        if v.sum() > total:
            lo_b = lo
        else:
            lo_a = lo
    return v * total / v.sum()


def assign_volumes(p: pd.DataFrame) -> pd.DataFrame:
    """Give every SKU a 12-month sales quantity so that ABC classes land on the F05 numbers."""
    rng = rng_for("acv")
    p = p.copy()
    # story volumes that are defined as monthly levels
    story_q = {
        "BRG-6310-ZZ": 310 * 10 + 1240 + 302,
        "CPL-FLEX-45": 120 * 10 + 486 + 118,
        "HYD-HOSE-12": 1500 * 12,
        "PMP-IMP-80": 300,
        "FLT-OIL-200": 960,
        "GSK-NBR-50": 3600,
        "HX-M12-060": 21900,
        "BRG-6205": 2920,
    }
    for s, q in story_q.items():
        p.loc[s, "q12_fixed"] = q
    zero = p.role.isin(["dead", "zero_slow"])
    p.loc[zero, "q12_fixed"] = 0
    p["acv"] = p.q12_fixed * p.unit_cost

    fixed = p[p.acv.notna()]
    freeidx = p.index[p.acv.isna()]
    # class of fixed SKUs by value
    A_LO, B_LO = 53_000, 6_000
    fa = fixed[fixed.acv >= A_LO]
    fb = fixed[(fixed.acv < A_LO) & (fixed.acv >= B_LO)]
    fc = fixed[(fixed.acv < B_LO)]
    nA = ABC_COUNTS["A"] - len(fa)
    nB = ABC_COUNTS["B"] - len(fb)
    nC = len(freeidx) - nA - nB
    # slow singles must be low-value C items: they take the bottom of the C curve
    vA = _geom_values(nA, 290_000, ABC_TOTALS["A"] - fa.acv.sum(), lo_min=A_LO * 1.02)
    vB = _geom_values(nB, 47_000, ABC_TOTALS["B"] - fb.acv.sum(), lo_min=B_LO * 1.02)
    vC = _geom_values(nC, 5_600, ABC_TOTALS["C"] - fc.acv.sum(), lo_min=4)
    # pricier categories get the high values (with noise)
    weight = {"Pumps": 1.3, "Hydraulics": 1.3, "Electrical": 2.2, "Power transmission": 2.4, "Bearings": 2.6,
              "Belts": 4.5, "Seals": 4.5, "Fasteners": 4.5}
    free = p.loc[freeidx]
    slow = free.index[free.role == "slow"].tolist()
    others = free.index[free.role != "slow"].tolist()
    score = {s: weight[p.loc[s, "category"]] * float(rng.lognormal(0, 0.8)) * p.loc[s, "unit_cost"] ** 0.25
             for s in others}
    others_sorted = sorted(others, key=lambda s: -score[s])
    # A and B from "others"; C = remaining others + slow (slow get the smallest values)
    a_skus = others_sorted[:nA]
    b_skus = others_sorted[nA:nA + nB]
    c_others = others_sorted[nA + nB:]
    c_order = list(rng.permutation(c_others))
    n_slow = len(slow)
    c_vals = list(vC)
    slow_vals = c_vals[-(n_slow + 30):]                     # bottom of the curve
    slow_pick = sorted(rng.choice(len(slow_vals), size=n_slow, replace=False))
    slow_assign = [slow_vals[i] for i in slow_pick]
    rest_vals = [v for i, v in enumerate(slow_vals) if i not in set(slow_pick)]
    c_rest_vals = c_vals[:-(n_slow + 30)] + rest_vals
    for s, v in zip(a_skus, vA):
        p.loc[s, "acv"] = v
    for s, v in zip(b_skus, vB):
        p.loc[s, "acv"] = v
    for s, v in zip(c_order, sorted(c_rest_vals, reverse=True)):
        p.loc[s, "acv"] = v
    for s, v in zip(rng.permutation(slow), slow_assign):
        p.loc[s, "acv"] = v
    # convert value to quantity; nudge cost so qty is a whole number and value stays exact
    for s in freeidx:
        cost = p.loc[s, "unit_cost"]
        q = max(1, int(round(p.loc[s, "acv"] / cost)))
        if q > 30_000:       # keep every item below HX-M10-050 (the top mover, F08)
            q = int(rng.integers(18_000, 30_000))
            cost = p.loc[s, "acv"] / q
        if q < 3:      # very low value: make it a cheap, slow item instead of a fraction
            q = int(rng.integers(3, 12))
        newcost = p.loc[s, "acv"] / q
        if 0.6 * cost <= newcost <= 1.6 * cost:
            cost = newcost
        p.loc[s, "unit_cost"] = round(cost, 3) if cost < 1 else round(cost, 2)
        p.loc[s, "q12_fixed"] = q
    # exact class totals by rank (58 A, 104 B, rest C): rounding and the 3-unit floor above push values around
    free_set = set(freeidx) - set(slow)
    nA_, nB_ = ABC_COUNTS["A"], ABC_COUNTS["B"]
    for _ in range(8):
        val = p.q12_fixed * p.unit_cost
        order = val.sort_values(ascending=False, kind="stable").index
        for k_, idx in (("A", order[:nA_]), ("B", order[nA_:nA_ + nB_]), ("C", order[nA_ + nB_:])):
            fr = [x for x in idx if x in free_set]
            big = sorted(fr, key=lambda x: -val[x])[: max(5, len(fr) // 2)]
            rest = val[[x for x in idx if x not in big]].sum()
            f = (ABC_TOTALS[k_] - rest) / val[big].sum()
            for x in big:
                p.loc[x, "q12_fixed"] = max(3, int(round(p.loc[x, "q12_fixed"] * f)))
            res = ABC_TOTALS[k_] - rest - sum(p.loc[x, "q12_fixed"] * p.loc[x, "unit_cost"] for x in big)
            x = min(big[:15], key=lambda y: p.loc[y, "unit_cost"])
            p.loc[x, "q12_fixed"] += int(round(res / p.loc[x, "unit_cost"]))
    val = (p.q12_fixed * p.unit_cost).sort_values(ascending=False)
    cum = val.cumsum() / val.sum()
    assert (cum <= 0.80).sum() == nA_ and (cum <= 0.95).sum() == nA_ + nB_, ((cum <= 0.80).sum(), (cum <= 0.95).sum())
    p["q12"] = p.q12_fixed.astype(int)
    p["acv"] = p.q12 * p.unit_cost
    return p.drop(columns=["q12_fixed", "acv_fixed"])


# ---------------------------------------------------------------------------
# 6. Monthly demand per SKU (24 months), with XYZ classes and the stories
# ---------------------------------------------------------------------------
def _cv(x, ddof):
    x = np.asarray(x, float)
    m = x.mean()
    return np.inf if m == 0 else x.std(ddof=ddof) / m


def _xyz(x):
    c1, c0 = _cv(x, 1), _cv(x, 0)
    def cls(c):
        return "X" if c < 0.5 else ("Y" if c <= 1.0 else "Z")
    return cls(c1) if cls(c1) == cls(c0) else "?"


def _int_split(weights, total, rng=None):
    """Split integer total proportionally to weights (largest remainder)."""
    w = np.asarray(weights, float)
    if total == 0 or w.sum() == 0:
        return np.zeros(len(w), int)
    raw = w / w.sum() * total
    base = np.floor(raw).astype(int)
    rem = total - base.sum()
    order = np.argsort(-(raw - base), kind="stable")
    base[order[:rem]] += 1
    return base


def gen_monthly(q12: int, target: str, rng, cat_season: dict) -> np.ndarray:
    """24 monthly quantities: year 2 sums to q12, year 1 is ~8% lower."""
    q1 = int(round(q12 / YOY_GROWTH * rng.uniform(0.92, 1.06)))
    seas = np.array([cat_season[p.month] for p in MONTHS])
    for attempt in range(400):
        if target == "X":
            sig = rng.uniform(0.06, 0.22)
            w = seas * np.exp(rng.normal(0, sig, 24))
        elif target == "Y":
            sig = rng.uniform(0.55, 0.8)
            w = seas * np.exp(rng.normal(0, sig, 24))
        else:
            pocc = rng.uniform(0.15, 0.45)
            w = seas * (rng.random(24) < pocc) * rng.gamma(0.7, 1.0, 24)
            if w[12:].sum() == 0 or w[:12].sum() == 0:
                continue
        y1 = _int_split(w[:12], q1)
        y2 = _int_split(w[12:], q12)
        if _xyz(y2) == target or target == "?":
            return np.concatenate([y1, y2])
    return np.concatenate([y1, y2])


def build_monthly(p: pd.DataFrame) -> tuple[pd.DataFrame, dict]:
    rng = rng_for("monthly")
    cat_season = {}
    for c in CAT_COUNTS:
        cat_season[c] = {m: v * (1 + rng.uniform(-0.03, 0.03)) for m, v in SEASON.items()}
    monthly = {}
    # --- story series first ----------------------------------------------
    # HX-M10-050: fixed monthly totals in year 2
    hx_y2 = np.array(HX_MONTHLY_Y2)
    hx_y1 = _int_split([cat_season["Fasteners"][m.month] for m in MONTHS[:12]], int(sum(hx_y2) / YOY_GROWTH))
    monthly["HX-M10-050"] = np.concatenate([hx_y1, hx_y2])
    # June spike items with a stated normal level
    for s, (lvl, jun, _, jul) in JUNE_SPIKES.items():
        y = np.array([lvl * cat_season[p.loc[s, "category"]][m.month] / 1.0 for m in MONTHS])
        y *= np.exp(rng.normal(0, 0.05, 24))
        y[:12] /= YOY_GROWTH
        y = np.round(y).astype(int)
        y[MONTHS.get_loc(JUNE26)] = jun
        y[MONTHS.get_loc(JUNE26) + 1] = jul
        # make year 2 sum exactly q12
        others = [i for i in range(12, 24) if MONTHS[i] not in (JUNE26, JUNE26 + 1)]
        y[others] = _int_split(y[others], p.loc[s, "q12"] - jun - jul)
        monthly[s] = y
    # Northline-driven spikes on other SKUs (base series X, then June multiplied)
    spike_factors = dict(JUNE_SPIKE_FACTORS)
    big_fast = p[(p.category == "Fasteners") & (p.q12 > 0) & (~p.index.isin(list(spike_factors) + ["HX-M10-050"]))]
    for s in big_fast.sort_values("q12", ascending=False).index[:SPIKE_FAST_N]:
        spike_factors[s] = SPIKE_FAST_FACTOR
    p.attrs["spike_factors"] = spike_factors
    for s, f in spike_factors.items():
        q12 = p.loc[s, "q12"]
        seas = np.array([cat_season[p.loc[s, "category"]][m.month] for m in MONTHS])
        best = None
        for _ in range(300):
            noise = 0.28 if s in ("BRG-6204", "HYD-FIT-0812") else 0.12
            w = seas * np.exp(rng.normal(0, noise, 24))
            w[:12] /= YOY_GROWTH
            w[MONTHS.get_loc(JUNE26)] *= f
            y2 = _int_split(w[12:], q12)
            y1 = _int_split(w[:12], int(round(q12 / YOY_GROWTH * w[:12].sum() / max(w[12:].sum(), 1) * YOY_GROWTH)))
            if s in ("BRG-6204", "HYD-FIT-0812"):
                no_june = np.delete(y2, 6)
                if _xyz(y2) == "Z" and _xyz(no_june) == "X":
                    best = np.concatenate([y1, y2])
                    break
            else:
                best = np.concatenate([y1, y2])
                break
        monthly[s] = best
    # trend changes
    for s, (start, factor) in TRENDS.items():
        if s in monthly:
            continue
        q12 = p.loc[s, "q12"]
        seas = np.array([cat_season[p.loc[s, "category"]][m.month] for m in MONTHS])
        w = seas * np.exp(rng.normal(0, 0.03, 24))
        w[:12] /= YOY_GROWTH
        sp = pd.Period(start, "M")
        for i, m in enumerate(MONTHS):
            if m >= sp:
                w[i] *= factor
        y2 = _int_split(w[12:], q12)
        y1 = _int_split(w[:12], int(round(q12 * w[:12].sum() / w[12:].sum())))
        monthly[s] = np.concatenate([y1, y2])
    # VBT-A42 is at-risk and trending down
    s = "VBT-A42"
    q12 = p.loc[s, "q12"]
    seas = np.array([cat_season["Belts"][m.month] for m in MONTHS])
    w = seas * np.exp(rng.normal(0, 0.03, 24))
    w[:12] /= YOY_GROWTH
    for i, m in enumerate(MONTHS):
        if m >= pd.Period("2026-10", "M"):
            w[i] *= 0.73
    monthly[s] = np.concatenate([_int_split(w[:12], int(round(q12 * w[:12].sum() / w[12:].sum()))),
                                 _int_split(w[12:], q12)])

    # --- XYZ targets for the rest ------------------------------------------
    p = p.copy()
    p["abc"] = ""
    order = p.sort_values("acv", ascending=False)
    cum = order.acv.cumsum() / order.acv.sum()
    abc = np.where(cum <= 0.80, "A", np.where(cum <= 0.95, "B", "C"))
    p.loc[order.index, "abc"] = abc
    p.loc[p.q12 == 0, "abc"] = "C"
    need = {k: dict(v) for k, v in XYZ_TARGET.items()}
    for s, y in monthly.items():
        cls = _xyz(y[12:])
        need[p.loc[s, "abc"]][cls] -= 1
    targets = {}
    for cls in ("A", "B", "C"):
        cand = p[(p.abc == cls) & (p.q12 > 0) & (~p.index.isin(list(monthly)))]
        cand = cand.assign(vol=cand.q12 / 12 * np.exp(rng_for("xyz" + cls).normal(0, 0.35, len(cand))))
        cand = cand.sort_values("vol", ascending=False)
        nX, nY, nZ = need[cls]["X"], need[cls]["Y"], need[cls]["Z"]
        lab = ["X"] * nX + ["Y"] * nY + ["Z"] * nZ
        if len(lab) != len(cand):
            # absorb any difference in Y
            diff = len(cand) - len(lab)
            lab = ["X"] * nX + ["Y"] * (nY + diff) + ["Z"] * nZ
        for s, t in zip(cand.index, lab):
            targets[s] = t
    # very low-volume items cannot be steady: force them to Z (swap with the highest-volume Z)
    for s in p.index:
        if s in monthly:
            continue
        q12 = int(p.loc[s, "q12"])
        if q12 == 0:
            q1 = 0
            y = np.zeros(24, int)
            if p.loc[s, "role"] == "dead":
                # some sales in year 1, before the last movement date
                q1 = int(rng.integers(2, 25))
                w = rng.gamma(0.7, 1, 12)
                y[:12] = _int_split(w, q1)
            monthly[s] = y
            continue
        monthly[s] = gen_monthly(q12, targets.get(s, "Y"), rng, cat_season[p.loc[s, "category"]])
    mdf = pd.DataFrame(monthly, index=[str(m) for m in MONTHS]).T
    mdf = mdf.loc[p.index]
    # scale year 1 of the ordinary SKUs so total units grow TOTAL_YOY_UNITS year on year
    y1c, y2c = [str(m) for m in MONTHS[:12]], [str(m) for m in MONTHS[12:]]
    story = set(JUNE_SPIKES) | set(TRENDS) | {"HX-M10-050", "VBT-A42"}
    free = [s for s in mdf.index if s not in story and p.loc[s, "role"] != "dead"]
    fixed_y1 = mdf.loc[[s for s in mdf.index if s not in free], y1c].values.sum()
    k = (mdf[y2c].values.sum() / TOTAL_YOY_UNITS - fixed_y1) / mdf.loc[free, y1c].values.sum()
    mdf.loc[free, y1c] = np.round(mdf.loc[free, y1c].values * k).astype(int)
    mdf.attrs["spike_factors"] = spike_factors
    return mdf, cat_season


# ---------------------------------------------------------------------------
# 7. sales_history.csv (order lines: date, sku, qty, customer, region, unit_price)
# ---------------------------------------------------------------------------
MARKUP = {"Fasteners": (1.6, 1.9), "Seals": (1.5, 1.8), "Belts": (1.4, 1.6), "Bearings": (1.3, 1.5),
          "Power transmission": (1.3, 1.5), "Hydraulics": (1.3, 1.45), "Pumps": (1.22, 1.35),
          "Electrical": (1.25, 1.45)}


def hx_daily() -> dict[dt.date, int]:
    """HX-M10-050 daily demand: year-2 mean exactly 120/day and sd 35 (F08)."""
    rng = rng_for("hx")
    out = {}
    # year 2: fixed month totals, noise scaled to give the target sd
    days, mu = [], []
    for m, tot in zip(Y2, HX_MONTHLY_Y2):
        d = month_days(m)
        days += d
        mu += [tot / len(d)] * len(d)
    mu = np.array(mu)
    e = rng.normal(0, 1, len(days))
    idx = 0
    for m in Y2:                       # demean noise within each month
        n = m.days_in_month
        e[idx:idx + n] -= e[idx:idx + n].mean()
        idx += n
    target_ss = HX_DAILY_SD ** 2 * (len(days) - 1) - ((mu - HX_DAILY_MEAN) ** 2).sum()
    e *= math.sqrt(target_ss / (e ** 2).sum())
    vals = mu + e
    idx = 0
    ints = np.zeros(len(days), int)
    for m, tot in zip(Y2, HX_MONTHLY_Y2):
        n = m.days_in_month
        ints[idx:idx + n] = _int_split(np.maximum(vals[idx:idx + n], 1), tot)
        idx += n
    for d, v in zip(days, ints):
        out[d] = int(v)
    # year 1: similar shape, lower level
    for m in MONTHS[:12]:
        d = month_days(m)
        tot = int(round(sum(HX_MONTHLY_Y2) / YOY_GROWTH / 12 * SEASON[m.month] * 1.0))
        w = np.maximum(rng.normal(1, 0.27, len(d)), 0.1)
        for day, v in zip(d, _int_split(w, tot)):
            out[day] = int(v)
    return out


def build_sales(p: pd.DataFrame, monthly: pd.DataFrame) -> pd.DataFrame:
    rng = rng_for("sales")
    rows = []
    south = CUSTOMERS["South"]
    # customer affinity per SKU
    affinity = {}
    for s in p.index:
        k = int(rng.integers(4, 16))
        custs = list(rng.choice([c for c in ALL_CUSTOMERS if c not in (NORTHLINE, DELTA_PUMPS)], size=k, replace=False))
        w = list(rng.dirichlet(np.ones(k) * 0.8))
        affinity[s] = (custs, w)
    # Northline buys a little of the spike items all year (about 5% of BRG-6310-ZZ)
    spike_factors = p.attrs.get("spike_factors", JUNE_SPIKE_FACTORS)
    for s in list(JUNE_SPIKES) + list(spike_factors):
        custs, w = affinity[s]
        affinity[s] = (custs + [NORTHLINE], [x * 0.95 for x in w] + [0.05])
    custs, w = affinity["GSK-NBR-50"]
    affinity["GSK-NBR-50"] = (custs + [DELTA_PUMPS], [x * 0.39 for x in w] + [0.61])
    disc = {c: float(rng.choice([0, 0.02, 0.04, 0.05, 0.08, 0.10])) for c in ALL_CUSTOMERS}
    markup = {s: float(rng.uniform(*MARKUP[p.loc[s, "category"]])) for s in p.index}

    def price(s, d, c):
        lp = p.loc[s, "unit_cost"] * markup[s] * (1.03 if d >= dt.date(2026, 4, 1) else 1.0)
        v = lp * (1 - disc[c])
        return round(v, 3) if v < 1 else round(v, 2)

    def pick_days(m, n):
        ds = [d for d in month_days(m) if d.weekday() != 6]
        return sorted(rng.choice(ds, size=n, replace=n > len(ds)).tolist())

    def emit(s, d, q, c):
        rows.append((d, s, int(q), c, CUST_REGION[c], price(s, d, c)))

    hx = hx_daily()
    for s in p.index:
        if s == "HX-M10-050":
            custs, w = affinity[s]
            for d, q in sorted(hx.items()):
                n = int(rng.integers(1, 4))
                parts = _int_split(rng.dirichlet(np.ones(n)), q)
                for part in parts:
                    if part > 0:
                        emit(s, d, part, custs[int(rng.choice(len(custs), p=np.array(w) / sum(w)))])
            continue
        custs, w = affinity[s]
        wn = np.array(w) / sum(w)
        for mi, m in enumerate(MONTHS):
            M = int(monthly.loc[s, str(m)])
            if M <= 0:
                continue
            special = {}
            if m == JUNE26 and s in JUNE_SPIKES:
                special[NORTHLINE] = JUNE_SPIKES[s][2]
            elif m == JUNE26 and s in spike_factors:
                f = spike_factors[s]
                special[NORTHLINE] = int(round(M * (f - 1) / f * 0.97))
            if s == "GSK-NBR-50" and m >= pd.Period("2026-09", "M"):
                wn_use = np.array([x if c != DELTA_PUMPS else 0 for c, x in zip(custs, w)])
                wn_use = wn_use / wn_use.sum()
            else:
                wn_use = wn
            if NORTHLINE in special:
                wn_use = np.array([x if c != NORTHLINE else 0 for c, x in zip(custs, wn_use)])
                wn_use = wn_use / wn_use.sum()
            if s == "HYD-HOSE-12" and m >= pd.Period("2026-08", "M"):
                extra = int(round(M * (1 - 1 / 1.38)))
                hose14 = [c for c in south if c != DELTA_PUMPS][:14]
                for c, q in zip(hose14, _int_split(np.ones(14), extra)):
                    special[c] = special.get(c, 0) + int(q)
            rest = M - sum(special.values())
            for c, q in special.items():
                n = 3 if q > 30 else 1
                for d, part in zip(pick_days(m, n), _int_split(np.ones(n), q)):
                    if part:
                        emit(s, d, part, c)
            if rest <= 0:
                continue
            L = int(min(rest, max(1, round((1.5 + 0.9 * math.sqrt(rest)) * rng.uniform(0.7, 1.3)))))
            L = min(L, 40)
            parts = _int_split(rng.dirichlet(np.ones(L) * 1.5), rest)
            days = pick_days(m, L)
            if str(m) == "2026-11" and s in ("VBT-A42", "SEAL-3552"):
                # one large order in the last week (F20: both drop below minimum this week)
                big = int(round(rest * 0.6))
                parts = _int_split(rng.dirichlet(np.ones(L) * 1.5), rest - big)
                emit(s, dt.date(2026, 11, 26), big, custs[0])
            for d, part in zip(days, parts):
                if part > 0:
                    c = custs[int(rng.choice(len(custs), p=wn_use))]
                    emit(s, d, part, c)
    df = pd.DataFrame(rows, columns=["date", "sku", "qty", "customer", "region", "unit_price"])
    df = df.sort_values(["date", "sku", "customer"], kind="stable").reset_index(drop=True)
    return df


# ---------------------------------------------------------------------------
# 8. inventory.xlsx (400 stock lines = 394 SKUs, 6 of them held in two warehouses)
# ---------------------------------------------------------------------------
LEAD_RANGE = {"Bearings": (14, 35), "Power transmission": (14, 45), "Hydraulics": (14, 35),
              "Pumps": (21, 60), "Electrical": (14, 45), "Seals": (7, 28), "Belts": (7, 21), "Fasteners": (7, 30)}


def _min_max(rng, usage, lead, on_hand, kind):
    if kind == "normal":
        mn = nice_round(usage * lead * rng.uniform(0.6, 1.4))
        if mn > on_hand:
            mn = nice_round(on_hand * rng.uniform(0.4, 0.8))
            mn = min(mn, on_hand)
        mx = nice_round(max(mn * rng.uniform(2.0, 3.5), on_hand * rng.uniform(1.0, 1.5)))
    else:  # slow / dead: old settings, stock far above max
        mn = nice_round(max(1, on_hand * rng.uniform(0.05, 0.2)))
        mx = nice_round(max(mn + 1, on_hand * rng.uniform(0.3, 0.7)))
    return int(mn), int(max(mx, mn + 1))


def _fit_values(values, targets_groups, iters=200):
    """Scale positive values per group so each group's sum hits its target (raking)."""
    v = values.copy()
    for _ in range(iters):
        for grp, target in targets_groups:
            cur = v[grp].sum()
            if cur > 0:
                v[grp] *= target / cur
    return v


def build_inventory(p: pd.DataFrame, sales: pd.DataFrame) -> pd.DataFrame:
    rng = rng_for("inventory")
    rows = []

    def add(sku, wh, on_hand, usage, lead, mn, mx, last_days, kind):
        rows.append(dict(sku=sku, description=p.loc[sku, "description"], category=p.loc[sku, "category"],
                         warehouse=wh, on_hand=int(on_hand), unit_cost=float(p.loc[sku, "unit_cost"]),
                         avg_daily_usage=float(usage), lead_time_days=int(lead), min_qty=int(mn), max_qty=int(mx),
                         last_movement_date=TODAY - dt.timedelta(days=int(last_days)), kind=kind))

    def lead_for(sku):
        lo, hi = LEAD_RANGE[p.loc[sku, "category"]]
        return int(rng.integers(lo, hi + 1))

    # 8a. the 12 at-risk items, exactly as the scripts show them
    for sku, (desc, c, wh, oh, use, lead, mn, mx, cost) in AT_RISK.items():
        add(sku, wh, oh, use, lead, mn, mx, int(rng.integers(0, 4)), "atrisk")
    # 8b. transfer SKUs: idle row in C + selling row elsewhere
    for sku, v in TRANSFERS.items():
        desc, c, cost, iwh, iqty, ikind, idays, swh, suse, soh, mv = v
        q12 = p.loc[sku, "q12"]
        use = round(q12 / 365, 2) if suse is None else suse
        soh = soh if soh is not None else int(round(use * 40))
        lead = lead_for(sku)
        mn, mx = _min_max(rng, use, lead, soh, "normal")
        mn = min(mn, soh)
        add(sku, swh, soh, use, lead, mn, mx, int(rng.integers(0, 5)), "normal_fixed")
        mn2, mx2 = _min_max(rng, 0, lead, iqty, "slow")
        add(sku, iwh, iqty, 0.0, lead, mn2, mx2, idays, ikind)

    # 8c. dead singles
    dead = p[(p.role == "dead")]
    for sku in dead.index:
        wh = p.loc[sku, "wh"]
        if sku in DEAD_NAMED:
            days, oh = DEAD_NAMED[sku][2], DEAD_NAMED[sku][3]
        else:
            days = int(rng.integers(190, 520)) if wh == "C" else int(rng.integers(185, 380))
            oh = max(2, int(rng.lognormal(math.log(4000 / p.loc[sku, "unit_cost"] + 2), 0.5)))
        lead = lead_for(sku)
        mn, mx = _min_max(rng, 0, lead, oh, "slow")
        add(sku, wh, oh, 0.0, lead, mn, mx, days, "dead")
    # 8d. slow singles (usage > 0 but more than 12 months of cover) and no-sales slow items
    for sku in p.index[p.role.isin(["slow", "zero_slow"])]:
        wh = p.loc[sku, "wh"]
        use = p.loc[sku, "q12"] / 365
        if use > 0:
            oh = int(math.ceil(p.loc[sku, "q12"] * rng.uniform(1.5, 4.0)))
        else:
            oh = max(3, int(1500 / p.loc[sku, "unit_cost"]))
        lead = lead_for(sku)
        mn, mx = _min_max(rng, use, lead, oh, "slow")
        add(sku, wh, oh, round(use, 2), lead, mn, mx, int(rng.integers(25, 170)), "slow")

    # 8e. normal SKUs: choose warehouses (C gets the agreed consumption for turns 1.2)
    normal = [s for s in p.index[p.role == "normal"]]
    fixed_wh = {"HX-M10-050": "A", "HX-M12-060": "A", "WSH-M10": "A", "NUT-M10": "A", "SCR-M6-20": "A",
                "FST-M12-80": "B", "BRG-6205": "B", "BRG-6310-ZZ": "A", "HYD-PMP-G20": "A",
                "HYD-HOSE-12": "B", "FLT-OIL-200": "B", "PMP-IMP-80": "B", "GSK-NBR-50": "B",
                "ORG-NBR-40": "A", "SEAL-KIT-H40": "A", "CPL-FLEX-45": "A", "CBL-TIE-300": "B"}
    pool = [s for s in normal if s not in fixed_wh]
    c_target = C_TURNS * STOCK_VALUE_BY_WH["C"] - AT_RISK["CPL-L100"][4] * 365 * AT_RISK["CPL-L100"][8]
    c_target -= sum(p.loc[s, "acv"] for s in p.index[(p.role == "slow") & (p.wh == "C")])
    n_c = 63
    acv = p.acv.to_dict()
    perm = list(rng.permutation(pool))
    chosen = perm[:n_c]
    others = perm[n_c:]
    for _ in range(4000):  # swap search towards the consumption target
        cur = sum(acv[s] for s in chosen)
        i, j = int(rng.integers(n_c)), int(rng.integers(len(others)))
        new = cur - acv[chosen[i]] + acv[others[j]]
        if abs(new - c_target) < abs(cur - c_target):
            chosen[i], others[j] = others[j], chosen[i]
    wh_of = dict(fixed_wh)
    for s in chosen:
        wh_of[s] = "C"
    others = list(rng.permutation(others))
    n_a = 129 - sum(1 for v in fixed_wh.values() if v == "A")
    for k, s in enumerate(others):
        wh_of[s] = "A" if k < n_a else "B"

    # 8f. normal rows: covers fitted so warehouse and category stock values hit the targets
    inv_fixed = pd.DataFrame(rows)
    inv_fixed["value"] = inv_fixed.on_hand * inv_fixed.unit_cost
    # dead and slow value targets: scale on_hand of the non-named rows
    for kind, targets in (("dead", DEAD_VALUE_BY_WH), ("slow", SLOW_VALUE_BY_WH)):
        for wh, tgt in targets.items():
            groups = [(None, tgt)]
            if kind == "dead" and wh == "C":
                groups = list(DEAD_C_BY_CAT.items())
            for cat_, t in groups:
                m = (inv_fixed.kind == kind) & (inv_fixed.warehouse == wh)
                if cat_:
                    m &= inv_fixed.category == cat_
                locked = m & (inv_fixed.sku.isin(list(DEAD_NAMED) + list(TRANSFERS)))
                free = m & ~locked
                need = t - inv_fixed.loc[locked, "value"].sum()
                cur = inv_fixed.loc[free, "value"].sum()
                assert need > 0 and cur > 0, (kind, wh, cat_, need, cur)
                held = m & False
                if kind == "slow":
                    # slow = more than 12 months of cover: rows that would drop below 1.06 years stay at that floor
                    floor = np.ceil(inv_fixed.avg_daily_usage * 365 * 1.06)
                    for _ in range(20):
                        k = (need - inv_fixed.loc[held, "value"].sum()) / inv_fixed.loc[free, "value"].sum()
                        bad = free & (inv_fixed.on_hand * k < floor)
                        if not bad.any():
                            break
                        inv_fixed.loc[bad, "on_hand"] = floor[bad].astype(int)
                        inv_fixed["value"] = inv_fixed.on_hand * inv_fixed.unit_cost
                        free, held = free & ~bad, held | bad
                else:
                    k = need / cur
                inv_fixed.loc[free, "on_hand"] = np.maximum(1, np.round(inv_fixed.loc[free, "on_hand"] * k)).astype(int)
                inv_fixed["value"] = inv_fixed.on_hand * inv_fixed.unit_cost
                # exact: put the rounding difference into the most expensive free row's unit cost
                idx = inv_fixed.loc[free, "unit_cost"].idxmax()
                others_v = inv_fixed.loc[free | held, "value"].sum() - inv_fixed.loc[idx, "value"]
                newc = (need - others_v) / inv_fixed.loc[idx, "on_hand"]
                inv_fixed.loc[idx, "unit_cost"] = round(newc, 2)
                p.loc[inv_fixed.loc[idx, "sku"], "unit_cost"] = round(newc, 2)
                inv_fixed["value"] = inv_fixed.on_hand * inv_fixed.unit_cost

    nrows = []
    for s in normal:
        use = p.loc[s, "q12"] / 365
        lead = 14 if s == "HX-M10-050" else lead_for(s)
        nrows.append(dict(sku=s, wh=wh_of[s], cat=p.loc[s, "category"], use=use, cost=p.loc[s, "unit_cost"],
                          lead=lead, lo=float(max(lead + 4, 27)), hi=300.0))
    nd = pd.DataFrame(nrows)
    nd["cover"] = np.clip(rng.lognormal(math.log(80), 0.5, len(nd)), nd.lo, nd.hi)
    nd.loc[nd.sku == "HX-M10-050", ["cover", "lo", "hi"]] = [3150 / 120, 3150 / 120, 3150 / 120]
    fixed_val = inv_fixed.groupby("warehouse").value.sum()
    fixed_cat = inv_fixed.groupby("category").value.sum()
    t_wh = {w: STOCK_VALUE_BY_WH[w] - fixed_val.get(w, 0) for w in WAREHOUSES}
    t_cat = {c: STOCK_VALUE_BY_CAT[c] - fixed_cat.get(c, 0) for c in CAT_COUNTS}
    for _ in range(300):
        for key, tg in (("wh", t_wh), ("cat", t_cat)):
            for g, t in tg.items():
                m = nd[key] == g
                cur = (nd.cover[m] * nd.use[m] * nd.cost[m]).sum()
                nd.loc[m, "cover"] = np.clip(nd.cover[m] * t / cur, nd.lo[m], nd.hi[m])
    nd["on_hand"] = np.maximum(1, np.round(nd.cover * nd.use)).astype(int)
    # keep cover above lead time after rounding
    low = nd.on_hand < np.ceil(nd.lo * nd.use)
    nd.loc[low, "on_hand"] = np.ceil(nd.lo[low] * nd.use[low]).astype(int)
    for _, r in nd.iterrows():
        s = r.sku
        oh = int(r.on_hand)
        if s == "HX-M10-050":
            mn, mx = 1500, 4000
        else:
            mn, mx = _min_max(rng, r.use, r.lead, oh, "normal")
        if s == "HX-M12-060":
            mn = 900
        days = int(rng.integers(0, 6)) if r.use > 0.3 else int(rng.integers(3, 45))
        rows.append(dict(sku=s, description=p.loc[s, "description"], category=r["cat"], warehouse=r.wh,
                         on_hand=oh, unit_cost=float(r.cost), avg_daily_usage=round(float(r.use), 2),
                         lead_time_days=int(r.lead), min_qty=int(mn), max_qty=int(mx),
                         last_movement_date=TODAY - dt.timedelta(days=days), kind="normal"))
    # combine: fixed rows (with fitted dead/slow quantities) + normal rows
    inv = pd.concat([inv_fixed.drop(columns=["value"]), pd.DataFrame(rows[len(inv_fixed):])], ignore_index=True)
    inv["unit_cost"] = inv.sku.map(p.unit_cost).where(~inv.sku.isin(list(AT_RISK)), inv.unit_cost)
    # exact warehouse and category values (F07): nudge on_hand of ordinary rows with spare cover
    val = inv.on_hand * inv.unit_cost
    dev_w = {w: STOCK_VALUE_BY_WH[w] - val[inv.warehouse == w].sum() for w in WAREHOUSES}
    dev_c = {c: STOCK_VALUE_BY_CAT[c] - val[inv.category == c].sum() for c in CAT_COUNTS}
    def room(w, c):
        r_ = inv[(inv.kind == "normal") & (inv.warehouse == w) & (inv.category == c) & (inv.avg_daily_usage > 0)]
        spare = r_.on_hand - np.ceil(r_.avg_daily_usage * (r_.lead_time_days + 8))
        return float((spare.clip(lower=0) * r_.unit_cost).sum())
    cells = {}
    for c, d in dev_c.items():
        w_c = max(WAREHOUSES, key=lambda w: room(w, c))
        cells[(w_c, c)] = cells.get((w_c, c), 0) + d
    for w in WAREHOUSES:
        rest_w = dev_w[w] - sum(d for (w2, _), d in cells.items() if w2 == w)
        cells[(w, "Bearings")] = cells.get((w, "Bearings"), 0) + rest_w
    for (w, c), d in cells.items():
        m = (inv.kind == "normal") & (inv.warehouse == w) & (inv.category == c) & (inv.avg_daily_usage > 0)
        cand = inv[m & (inv.on_hand / inv.avg_daily_usage.replace(0, np.nan) > inv.lead_time_days + 8)]
        order_ = list(cand.on_hand.mul(cand.unit_cost).sort_values(ascending=False).index[:5]) +             list(cand.unit_cost.sort_values().index)
        for j in order_:
            if abs(d) < 1:
                break
            dq = int(round(d / inv.loc[j, "unit_cost"]))
            floor = int(np.ceil(inv.loc[j, "avg_daily_usage"] * (inv.loc[j, "lead_time_days"] + 6)))
            new = max(floor, int(inv.loc[j, "on_hand"]) + dq)
            d -= (new - inv.loc[j, "on_hand"]) * inv.loc[j, "unit_cost"]
            inv.loc[j, "on_hand"] = new
    inv = inv.sort_values(["warehouse", "category", "sku"]).reset_index(drop=True)
    assert len(inv) == 400, len(inv)
    return inv


# ---------------------------------------------------------------------------
# 9. Purchase orders (1,800 lines) and supplier_items (900 rows)
# ---------------------------------------------------------------------------
# 12-month spend (order date Dec 2025 - Nov 2026, incl. open lines) per supplier and category (F13)
SPEND_PLAN = {
    "S01": {"Fasteners": 199_800, "Power transmission": 190_000, "Belts": 12_000, "Bearings": 10_500},
    "S02": {"Fasteners": 24_100, "Electrical": 70_000, "Bearings": 15_000, "Hydraulics": 10_000, "Seals": 12_000},
    "S03": {"Fasteners": 22_800, "Power transmission": 30_000},
    "S04": {"Bearings": 336_000},
    "S05": {"Hydraulics": 255_000},
    "S06": {"Electrical": 23_000, "Hydraulics": 13_700},
    "S07": {"Fasteners": 204_400},
    "S08": {"Electrical": 203_700},
    "S09": {"Fasteners": 23_600, "Bearings": 12_000, "Seals": 9_000, "Belts": 5_000},
    "S10": {"Power transmission": 15_000, "Pumps": 45_000},
    "S11": {"Power transmission": 15_000, "Pumps": 20_000},
    "S12": {"Seals": 95_000},
    "S13": {"Power transmission": 55_000},
    "S14": {"Bearings": 40_000},
    "S15": {"Bearings": 56_300},
    "S16": {"Power transmission": 60_000},
    "S17": {"Bearings": 18_000, "Hydraulics": 8_000},
    "S18": {"Pumps": 95_000},
    "S19": {"Hydraulics": 45_000},
    "S20": {"Electrical": 50_000},
    "S21": {"Belts": 22_000},
    "S22": {"Hydraulics": 30_000},
    "S23": {"Electrical": 45_000},
    "S24": {"Fasteners": 23_900},
    "S25": {"Seals": 17_000},
}
SPEND_TOTAL_TARGET = 2_436_800
YEAR1_SPEND_FACTOR = {"S07": 1.62}        # Kestrel was bigger last year (F19: 3rd after the merge)
JULY_SPEND_JUMP = 1.30                    # F13: July 2026 about 30% above the monthly average
MONTH_SPEND_WEIGHT = {12: 0.93, 1: 0.95, 2: 0.96, 3: 0.99, 4: 1.0, 5: 0.97, 6: 1.0, 7: 1.30,
                      8: 1.02, 9: 0.97, 10: 0.95, 11: 0.93}   # July 2026 jump after the June spike

# Received lines in the 12-month window and their delivery performance (F10)
# supplier: (received lines, late lines, short lines, late-and-short lines)
PERF_PLAN = {"S07": (96, 39, 8, 4), "S12": (67, 4, 10, 1), "S05": (44, 6, 1, 0), "S04": (55, 1, 0, 0),
             "S06": (33, 1, 0, 0), "S01": (75, 2, 1, 0)}
WINDOW_RECEIVED_LINES = 912
OTHER_FAILS = 35                          # spread over the other 19 suppliers -> overall OTIF 88.7% (89%)
YEAR1_LINES = 778
OPEN_NOT_DUE_LINES = 69

# Overdue lines on 30 Nov 2026 (F12): supplier -> list of days late; 'P' marks a partly received line
OVERDUE_PLAN = {
    "S07": [23, 21, 18, 16, 15, 14, 12, 10, 9, 8, "P7", 6, 4, 3],
    "S05": [18, 16, 15, 11, "P9", 2],
    "S10": [21, 19, 17, 15],
    "S12": ["P9", 8, "P5", 2],
    "S03": [12, 10, "P8", 5, 3],
    "S09": [13, 10, 6, 4, 1],
    "S04": [3],
    "S02": [5, 4, 2, 1],
    "S08": [6, 3, 1],
}
OVERDUE_OPEN_VALUE = 58_700

# Supplier price variance over the 12 months (F10): mean % change per SKU, first vs last price
PRICE_CHANGE = {"S07": 0.068, "S05": 0.041, "S01": 0.009, "S02": -0.012}
KESTREL_SKUS = ["HX-M10-050", "HX-M12-060", "BLT-M12x40", "WSH-M10", "NUT-M10", "SCR-M6-20", "FST-M12-80"]
KESTREL_LATE_SLOPE = 0.08                 # Kestrel gets worse through the year (F10 chart)
KESTREL_RECORD_SPLIT = {"V-1012": 0.40, "V-1027": 0.26, "V-1041": 0.20, "V-1058": 0.14}   # biggest = $214K
KESTREL_RAISED = 9                        # Kestrel raised prices on 9 of its 14 SKUs

# Named price facts (F13) - unit prices in the 12-month window
FIXED_PRICES = {
    ("BRG-6204", "S04"): 3.45, ("BRG-6204", "S01"): 3.62, ("BRG-6204", "S02"): 3.80, ("BRG-6204", "S09"): 4.25,
    ("GSK-DN50", "S12"): 2.90, ("GSK-DN50", "S02"): 3.55,
    ("MTR-075KW", "S08"): 212.00, ("MTR-075KW", "S02"): 248.50,
    ("WSH-M10", "S07"): 0.0505, ("WSH-M10", "S01"): 0.052, ("WSH-M10", "S02"): 4.80,   # Harbor: per pack of 100
    ("CBL-TIE-300", "S06"): 0.064, ("CBL-TIE-300", "S02"): 6.20,                       # Harbor: per bag of 100
    ("FLT-HY10", "S05"): 8.20, ("FLT-HY10", "S22"): 46.20,                             # Lakeview: box of 6?
    ("HX-M10-050", "S07"): 0.082, ("BRG-6205", "S04"): 3.95,
}
MULTI_SUPPLIER_SKUS = 64
SAVINGS_CEILING_TARGET = 112_400
PRICE_SPREAD = 1.95                        # how much dearer second sources are (tunes the F13 ceiling)

# Which supplier sells what (prefix rules)
SUPPLIER_SCOPE = {
    "S01": ("HX-", "NUT-", "WSH-", "SCR-", "ANC-", "STD-", "SWS-", "CHN-", "PUL-", "SPR-", "TBK-", "VBT-A", "BRG-6204"),
    "S02": ("HX-", "NUT-", "WSH-", "SWS-", "MTR-075KW", "CBL-TIE", "CON-", "MCB-", "BRG-6", "BRG-UCP", "HYD-FIT",
            "HYD-QC", "GSK-", "ORG-", "SEAL-"),
    "S03": ("STD-", "ANC-", "HX-M16", "HX-M20", "SHC-", "TBK-", "SPR-10B"),
    "S04": ("BRG-", "LUB-"),
    "S05": ("HYD-", "FLT-HY"),
    "S06": ("HYD-GAU", "HYD-QC", "PRX-", "CBL-TIE", "LMP-", "PB-", "TB-"),
    "S07": tuple(),                                   # fixed list of 14 SKUs
    "S08": ("MTR-", "VFD-", "CON-", "RLY-", "MCB-", "CBL-", "PRX-", "FUS-"),
    "S09": ("HX-", "NUT-", "SCR-", "WSH-", "BRG-6", "SEAL-", "ORG-", "VBT-", "BRG-6204"),
    "S10": ("PMP-IMP", "PMP-WR", "PMP-BRG", "PMP-CPLG", "PMP-FTV", "GBX-", "PUL-SPB"),
    "S11": ("PMP-IMP", "PMP-WR", "PMP-SHAFT", "GBX-", "PUL-SPA"),
    "S12": ("GSK-", "SEAL-", "ORG-", "VRG-"),
    "S13": ("CPL-", "PUL-", "SPR-", "SHC-", "TBK-"),
    "S14": ("BRG-222", "BRG-302", "BRG-63"),
    "S15": ("BRG-62", "BRG-60", "BRG-UCP", "BRG-302"),
    "S16": ("GBX-", "CPL-", "CHN-"),
    "S17": ("LUB-", "HYD-OIL"),
    "S18": ("PMP-",),
    "S19": ("HYD-HOSE", "HYD-FIT", "HYD-QC", "HYD-FER"),
    "S20": ("CON-", "RLY-", "MCB-", "CBL-", "LMP-", "PB-", "FUS-", "TB-"),
    "S21": ("VBT-", "TBT-", "PVB-"),
    "S22": ("FLT-",),
    "S23": ("MTR-", "VFD-"),
    "S24": ("HX-", "NUT-", "WSH-", "SCR-", "ANC-", "SWS-"),
    "S25": ("SEAL-", "ORG-", "VRG-"),
}
PRICE_LEVEL = {"S01": 0.97, "S02": 1.04, "S03": 0.99, "S04": 0.93, "S05": 0.98, "S06": 1.03, "S07": 0.95,
               "S08": 0.96, "S09": 1.09, "S10": 0.97, "S11": 1.0, "S12": 0.96, "S13": 0.99, "S14": 1.1,
               "S15": 1.0, "S16": 0.98, "S17": 1.0, "S18": 0.97, "S19": 1.0, "S20": 1.0, "S21": 0.98,
               "S22": 1.0, "S23": 1.02, "S24": 1.01, "S25": 1.0}

# F19: vendor master records (suppliers_messy.csv) behind each supplier, with share of PO lines
VENDOR_RECORDS = {   # supplier: [(record_id or None, messy name, share)]
    "S07": [("V-1012", "Kestrel Fasteners Ltd", 0.40), ("V-1027", "KESTREL FASTENERS LIMITED", 0.26),
            ("V-1041", "Kestrel Fastners Ltd.", 0.20), ("V-1058", "kestrel fasteners", 0.14)],
    "S03": [(None, "Ironvale Steel", 0.5), (None, "IRONVALE STEEL LTD", 0.3), (None, "Ironvale Stl.", 0.2)],
    "S01": [(None, "Northfield Steel Supply", 0.45), (None, "NORTHFIELD STEEL SUPPLY", 0.25),
            (None, "Northfield Steel Supplies", 0.15), (None, "Northfeild Steel Supply", 0.10),
            (None, "Northfield Stl Supply", 0.05)],
    "S04": [(None, "Brightline Bearings", 0.5), (None, "BRIGHTLINE BEARINGS PVT", 0.25),
            (None, "Brightline Brgs", 0.15), (None, "Bright Line Bearings Co.", 0.10)],
    "S12": [(None, "Delta Seals & Gaskets", 0.6), (None, "DELTA SEALS AND GASKETS", 0.3), (None, "Delta Seal Co", 0.1)],
    "S13": [(None, "Shree Ganesh Engineering Works", 0.55), (None, "SHREE GANESH ENGG. WORKS", 0.3),
            (None, "Sri Ganesh Engineering", 0.15)],
    "S10": [(None, "Northern Castings Pvt Ltd", 0.7), (None, "Northern Castings Pvt. Ltd.", 0.3)],
    "S11": [(None, "Northern Casting Works", 1.0)],
    "S14": [(None, "Polaris Bearings GmbH", 0.7), (None, "POLARIS BEARINGS GMBH", 0.3)],
    "S15": [(None, "Polaris Bearing India Pvt Ltd", 1.0)],
    "S02": [(None, "Harbor Industrial Supply", 0.5), (None, "HARBOR INDUSTRIAL SUPPLY", 0.2),
            (None, "Harbour Industrial Supply", 0.2), (None, "Harbor Ind. Supply", 0.1)],
    "S05": [(None, "Orion Hydraulics", 0.6), (None, "ORION HYDRAULICS", 0.25), (None, "Orion Hydraulic", 0.15)],
    "S08": [(None, "Meridian Electrical", 0.6), (None, "MERIDIAN ELECTRICALS", 0.25), (None, "Meridian Elec.", 0.15)],
    "S09": [(None, "Summit MRO Supply", 0.6), (None, "SUMMIT M.R.O. SUPPLY", 0.25), (None, "Summit MRO  Supply ", 0.15)],
    "S06": [(None, "Pinecrest Tools", 0.6), (None, "PINECREST TOOLS", 0.25), (None, "Pine Crest Tools", 0.15)],
    "S16": [(None, "Vulcan Drives & Gears", 0.6), (None, "VULCAN DRIVES AND GEARS", 0.25), (None, "Vulcan Drives+Gears", 0.15)],
    "S18": [(None, "Indus Pump Works", 0.6), (None, "INDUS PUMP WORKS", 0.25), (None, "Indus Pumpworks", 0.15)],
    "S19": [(None, "Tarang Hose & Fittings", 0.6), (None, "TARANG HOSE AND FITTINGS", 0.25), (None, "Tarang Hose & Fitting", 0.15)],
    "S17": [(None, "Marina Lubricants", 1.0)], "S20": [(None, "Saffron Cables & Switchgear", 1.0)],
    "S21": [(None, "Banyan Belts & Drives", 1.0)], "S22": [(None, "Lakeview Filtration", 1.0)],
    "S23": [(None, "Eastwind Electric Motors", 1.0)], "S24": [(None, "Granite Fastening Systems", 1.0)],
    "S25": [(None, "Kaveri Seals", 1.0)],
}


def assign_vendor_ids() -> dict:
    """Give the 60 messy vendor records their V-10xx ids (Kestrel's four are fixed by F19)."""
    rng = rng_for("vendor_ids")
    fixed = {r[0] for recs in VENDOR_RECORDS.values() for r in recs if r[0]}
    free_ids = [f"V-{n}" for n in range(1001, 1061) if f"V-{n}" not in fixed]
    free_ids = list(rng.permutation(free_ids))
    out = {}
    k = 0
    for sid in sorted(VENDOR_RECORDS):
        recs = []
        for rid, name, share in VENDOR_RECORDS[sid]:
            if rid is None:
                rid = free_ids[k]
                k += 1
            recs.append((rid, name, share))
        out[sid] = recs
    assert k == len(free_ids) == 56
    return out


def _eligible(sid, sku, p):
    if sid == "S07":
        return sku in p.attrs["kestrel_skus"]
    return any(sku.startswith(pre) or sku == pre for pre in SUPPLIER_SCOPE[sid])


def _workday(d: dt.date) -> dt.date:
    while d.weekday() == 6:
        d += dt.timedelta(days=1)
    return d


def build_purchase_orders(p: pd.DataFrame, inv: pd.DataFrame):
    rng = rng_for("po")
    vend = assign_vendor_ids()
    # Kestrel's 14 SKUs
    fast = [s for s in p.index if p.loc[s, "category"] == "Fasteners" and s not in KESTREL_SKUS
            and p.loc[s, "role"] in ("normal",) and not s.startswith(("ANC-", "STD-"))]
    extra = sorted(fast, key=lambda s: -p.loc[s, "acv"])[:7]
    p.attrs["kestrel_skus"] = KESTREL_SKUS + extra
    assert len(p.attrs["kestrel_skus"]) == 14

    buyable = [s for s in p.index if p.loc[s, "role"] in ("normal", "atrisk", "transfer") and s != "VBT-A42"]
    elig = {s: [sid for sid in SPEND_PLAN if p.loc[s, "category"] in SPEND_PLAN[sid] and _eligible(sid, s, p)]
            for s in buyable}
    # forced supplier sets for named SKUs
    forced = {"BRG-6204": ["S04", "S01", "S02", "S09"], "GSK-DN50": ["S12", "S02"], "MTR-075KW": ["S08", "S02"],
              "WSH-M10": ["S07", "S01", "S02"], "CBL-TIE-300": ["S06", "S02"], "FLT-HY10": ["S05", "S22"],
              "SEAL-3552": ["S12"], "HYD-FIT-0812": ["S05"], "CHN-08B": ["S01"], "CPL-L100": ["S01"],
              "PUL-SPA-160": ["S01"], "LUB-EP2-18": ["S04"], "BLT-M12x40": ["S07"], "HX-M10-050": ["S07"],
              "HX-M12-060": ["S07"], "BRG-6205": ["S04"], "BRG-22220": ["S04"], "GSK-NBR-50": ["S12"],
              "ORG-NBR-40": ["S12"], "HYD-HOSE-12": ["S19"], "HYD-PMP-G20": ["S05"]}
    for s in p.attrs["kestrel_skus"]:
        forced.setdefault(s, ["S07"])
    for s in buyable:
        if not elig[s] and s not in forced:
            raise AssertionError(("no supplier", s))
    # primary supplier per SKU (weighted by the supplier's spend in that category)
    primary = {}
    for s in buyable:
        if s in forced:
            primary[s] = forced[s][0]
            continue
        cands = [sid for sid in elig[s] if sid != "S07"]
        if not cands:
            cands = elig[s]
        w = np.array([SPEND_PLAN[sid][p.loc[s, "category"]] for sid in cands], float)
        primary[s] = cands[int(rng.choice(len(cands), p=w / w.sum()))]
    # ---- line counts per supplier ----------------------------------------
    others_sid = [sid for sid in SPEND_PLAN if sid not in PERF_PLAN]
    n_other = WINDOW_RECEIVED_LINES - sum(v[0] for v in PERF_PLAN.values())
    w = np.array([sum(SPEND_PLAN[sid].values()) ** 0.7 for sid in others_sid])
    n_rec = dict(zip(others_sid, _int_split(w, n_other)))
    n_rec.update({sid: v[0] for sid, v in PERF_PLAN.items()})
    n_nd = dict(zip(SPEND_PLAN, _int_split([n_rec[s] for s in SPEND_PLAN], OPEN_NOT_DUE_LINES)))
    # fails for the other suppliers: OTIF between 86% and 95%
    fails = {}
    raw = {sid: n_rec[sid] * rng.uniform(0.05, 0.12) for sid in others_sid}
    fl = _int_split(list(raw.values()), OTHER_FAILS)
    for sid, f in zip(others_sid, fl):
        lo = math.ceil(n_rec[sid] * (1 - 0.954))
        hi = math.floor(n_rec[sid] * 0.14)
        fails[sid] = int(min(max(f, lo), hi))
    diff = OTHER_FAILS - sum(fails.values())
    for sid in sorted(others_sid, key=lambda x: -n_rec[x]):
        if diff == 0:
            break
        step = 1 if diff > 0 else -1
        f = fails[sid] + step
        if math.ceil(n_rec[sid] * 0.046) <= f <= math.floor(n_rec[sid] * 0.14):
            fails[sid] = f
            diff -= step

    # capacity: received window lines per (supplier, category), so every second source really gets a line
    cap = {}
    for sid in SPEND_PLAN:
        cats_ = list(SPEND_PLAN[sid])
        for c_, n_ in zip(cats_, _int_split(np.array([SPEND_PLAN[sid][c] for c in cats_], float), n_rec[sid])):
            cap[(sid, c_)] = int(n_)
    used = {k_: 0 for k_ in cap}
    # multi-supplier SKUs in the window (64, incl. the named ones)
    multi = {s: list(v) for s, v in forced.items() if len(v) > 1}
    for s, v in multi.items():
        for sid in v:
            used[(sid, p.loc[s, "category"])] += 1
    pool = [s for s in buyable if s not in forced and len([x for x in elig[s] if x != "S07"]) >= 2]
    pool = sorted(pool, key=lambda s: -p.loc[s, "acv"] * rng.uniform(0.3, 1.0))
    for s in pool:
        if len(multi) >= MULTI_SUPPLIER_SKUS:
            break
        c_ = p.loc[s, "category"]
        others = [x for x in elig[s] if x not in ("S07", primary[s]) and used[(x, c_)] < cap[(x, c_)] - 1]
        if not others or used[(primary[s], c_)] >= cap[(primary[s], c_)]:
            continue
        k = 1 if rng.random() < 0.75 or len(others) < 2 else 2
        multi[s] = [primary[s]] + list(rng.choice(others, size=k, replace=False))
        for sid in multi[s]:
            used[(sid, c_)] += 1
    assert len(multi) == MULTI_SUPPLIER_SKUS, len(multi)
    # bucket SKU lists
    bucket = {(sid, c): [] for sid in SPEND_PLAN for c in SPEND_PLAN[sid]}
    for s in buyable:
        sups = multi.get(s, [primary[s]])
        for sid in sups:
            key = (sid, p.loc[s, "category"])
            if key in bucket:
                bucket[key].append(s)
    for k_, v in bucket.items():
        if not v:   # give an empty bucket one or two SKUs of its own
            sid, c = k_
            cands = [s for s in buyable if p.loc[s, "category"] == c and s not in forced and s not in multi
                     and _eligible(sid, s, p)]
            if not cands:
                cands = [s for s in buyable if p.loc[s, "category"] == c and s not in forced and s not in multi]
            for s in cands[:2]:
                old_key = (primary[s], c)
                if len(bucket[old_key]) > 2:
                    bucket[old_key].remove(s)
                    primary[s] = sid
                    v.append(s)
            assert v, ("empty bucket", k_)

    # ---- base prices per (sku, supplier) ---------------------------------
    def base_price(s, sid):
        if (s, sid) in FIXED_PRICES:
            return FIXED_PRICES[(s, sid)]
        v = p.loc[s, "unit_cost"] * PRICE_LEVEL[sid] * rng.uniform(0.97, 1.03)
        if s in multi and sid != multi[s][0]:
            v *= 1 + rng.uniform(0.04, 0.22) * PRICE_SPREAD
        return v

    lines = []

    def new_line(sid, sku, order_date, kind):
        lines.append(dict(supplier_id=sid, sku=sku, order_date=order_date, kind=kind, po=None,
                          qty=0, unit_price=0.0, promised_date=None, received_date=None, received_qty=None,
                          late=False, short=False, days_late=None))
        return lines[-1]

    # ---- window lines (Dec 2025 - Nov 2026) -------------------------------
    wmonths = list(Y2)
    mw = np.array([MONTH_SPEND_WEIGHT[m.month] for m in wmonths])
    for sid in SPEND_PLAN:
        lead = SUP[sid][7]
        # received lines: order dates spread so the promised date is before today
        n = n_rec[sid] - sum(1 for x in OVERDUE_PLAN.get(sid, []) if isinstance(x, str))
        cats = list(SPEND_PLAN[sid])
        cw = np.array([SPEND_PLAN[sid][c] for c in cats], float)
        cat_n = _int_split(cw, n)
        recv_lines = []
        for c, nc in zip(cats, cat_n):
            for _ in range(nc):
                m = wmonths[int(rng.choice(12, p=mw / mw.sum()))]
                d = month_days(m)[int(rng.integers(0, m.days_in_month))]
                if d > TODAY - dt.timedelta(days=lead + 12):
                    d = TODAY - dt.timedelta(days=int(lead + rng.integers(12, 40)))
                recv_lines.append(new_line(sid, c, _workday(d), "recv"))
        # overdue open lines
        for dl in OVERDUE_PLAN.get(sid, []):
            partial = isinstance(dl, str)
            days = int(dl[1:]) if partial else dl
            prom = TODAY - dt.timedelta(days=days)
            od = prom - dt.timedelta(days=lead)
            c = cats[int(rng.choice(len(cats), p=cw / cw.sum()))]
            ln = new_line(sid, c, od, "partial" if partial else "overdue")
            ln["promised_date"] = prom
            ln["days_late"] = days
        # open, not yet due
        for _ in range(n_nd[sid]):
            od = TODAY - dt.timedelta(days=int(rng.integers(0, max(2, lead - 1))))
            c = cats[int(rng.choice(len(cats), p=cw / cw.sum()))]
            ln = new_line(sid, c, _workday(od) if _workday(od) <= TODAY else od, "notdue")
    # ---- year-1 lines (Dec 2024 - Nov 2025), all received -----------------
    y1w = np.array([sum(v.values()) * YEAR1_SPEND_FACTOR.get(sid, 0.93) for sid, v in SPEND_PLAN.items()])
    n_y1 = dict(zip(SPEND_PLAN, _int_split(y1w ** 0.7, YEAR1_LINES)))
    for sid in SPEND_PLAN:
        cats = list(SPEND_PLAN[sid])
        cw = np.array([SPEND_PLAN[sid][c] for c in cats], float)
        for _ in range(n_y1[sid]):
            m = MONTHS[int(rng.integers(0, 12))]
            d = month_days(m)[int(rng.integers(0, m.days_in_month))]
            c = cats[int(rng.choice(len(cats), p=cw / cw.sum()))]
            d = _workday(d)
            if d >= WIN_START:
                d = WIN_START - dt.timedelta(days=2)      # Sunday 30 Nov 2025 -> Saturday 29 Nov
            new_line(sid, c, d, "y1")
    po = pd.DataFrame(lines)
    po["category"] = po.sku          # (we stored the category in 'sku' for now)
    po["sku"] = None
    return po, dict(vend=vend, multi=multi, primary=primary, bucket=bucket, n_rec=n_rec, fails=fails,
                    base_price=base_price)


def _exact_stats(n, mean, sd, rng, lo=1):
    """n integers with (almost exactly) the given mean and sample sd."""
    best = None
    for _ in range(4000):
        x = rng.normal(0, 1, n)
        x = (x - x.mean()) / x.std(ddof=1) * sd + mean
        xi = np.maximum(lo, np.round(x)).astype(int)
        err = abs(xi.mean() - mean) * 3 + abs(xi.std(ddof=1) - sd)
        if best is None or err < best[0]:
            best = (err, xi)
        if err < 0.02:
            break
    return best[1]


def fill_purchase_orders(po: pd.DataFrame, ctx: dict, p: pd.DataFrame) -> pd.DataFrame:
    rng = rng_for("po_fill")
    bucket, multi = ctx["bucket"], ctx["multi"]
    po = po.copy()
    po["story_po"] = None
    po["lead"] = [SUP[s][7] for s in po.supplier_id]
    win = po.kind != "y1"

    # ---- story lines (F10, F12) -------------------------------------------
    def first(mask):
        idx = po.index[mask & po.sku.isna()]
        return idx[0]
    i = first((po.supplier_id == "S07") & (po.kind == "recv"))
    po.loc[i, ["sku", "order_date", "story_po"]] = ["HX-M10-050", dt.date(2026, 8, 31), "PO-10482"]
    i = first((po.supplier_id == "S07") & (po.kind == "overdue") & (po.days_late == 23))
    po.loc[i, ["sku", "story_po", "qty"]] = ["HX-M12-060", "PO-10871", 2000]
    po.loc[i, "category"] = "Fasteners"
    i = first((po.supplier_id == "S12") & (po.kind == "partial") & (po.days_late == 9))
    po.loc[i, ["sku", "story_po", "qty", "received_qty"]] = ["GSK-DN50", "PO-10611", 500, 300]
    i = first((po.supplier_id == "S04") & (po.kind == "overdue") & (po.days_late == 3))
    po.loc[i, ["sku", "story_po", "qty"]] = ["BRG-6205", "PO-10655", 400]
    # Orion: two large orders in Q3 delivered late (3 lines each)
    orion = po.index[(po.supplier_id == "S05") & (po.kind == "recv") & po.sku.isna()][:6]
    po.loc[orion[:3], "order_date"] = dt.date(2026, 9, 8)
    po.loc[orion[3:], "order_date"] = dt.date(2026, 8, 18)
    po.loc[orion, "story_po"] = ["ORION-Q3-A"] * 3 + ["ORION-Q3-B"] * 3

    # ---- SKUs per line ------------------------------------------------------
    weight = {s: max(p.loc[s, "acv"], 50) ** 0.5 for s in p.index}
    for (sid, c), skus in bucket.items():
        for part, mask in (("win", win), ("y1", ~win)):
            idx = po.index[(po.supplier_id == sid) & (po.category == c) & mask & po.sku.isna()]
            if len(idx) == 0:
                continue
            idx = sorted(idx, key=lambda k: po.loc[k, "order_date"])
            named_ = {x for x, _ in FIXED_PRICES}
            req = sorted(skus, key=lambda s: (s not in named_, s not in multi, s not in KESTREL_SKUS, -weight[s]))
            assigned = {}
            if part == "win":
                # each SKU gets an early and a late line where possible (so price changes show up)
                early = [k for k in idx if po.loc[k, "order_date"] < dt.date(2026, 4, 1)]
                late = [k for k in idx if po.loc[k, "order_date"] >= dt.date(2026, 8, 1)]
                for s in req:
                    for grp in (early, late):
                        free = [k for k in grp if k not in assigned]
                        if free and (sid == "S07" or s in multi or rng.random() < 0.6):
                            assigned[free[int(rng.integers(len(free)))]] = s
            else:
                for k, s in zip(idx, req):
                    assigned[k] = s
            if part == "win":
                # every second source must really be used in the window (F13: 64 multi-supplier SKUs)
                for s in req:
                    if s in multi and s not in assigned.values():
                        free = [k for k in idx if k not in assigned]
                        if not free:
                            vals = list(assigned.values())
                            free = [k for k, v in assigned.items() if vals.count(v) > 1 and v not in multi] or \
                                   [k for k, v in assigned.items() if vals.count(v) > 1]
                        if free:
                            assigned[free[0]] = s
            w = np.array([weight[s] for s in skus])
            for k in idx:
                if k not in assigned:
                    assigned[k] = skus[int(rng.choice(len(skus), p=w / w.sum()))]
            for k, s in assigned.items():
                po.loc[k, "sku"] = s
    assert po.sku.notna().all()
    # BRG-6204 from Brightline: at least 5 received lines so the lead-time stats (10.2 / 1.5) can be exact (F08)
    have = po.index[(po.sku == "BRG-6204") & (po.supplier_id == "S04")]
    extra = [j for j in po.index[(po.supplier_id == "S04") & (po.category == "Bearings") & po.kind.isin(["recv", "y1"])
                                 & po.story_po.isna() & (po.sku != "BRG-6204")]]
    for j in [extra[int(x)] for x in np.linspace(0, len(extra) - 1, max(0, 5 - len(have)) + 2)[1:-1]]:
        po.loc[j, "sku"] = "BRG-6204"
    # the last supplier used must be the preferred one (F11 "preferred supplier")
    for s, pref in (("BRG-6204", "S04"), ("MTR-075KW", "S08"), ("FLT-HY10", "S05")):
        prefl = po.index[(po.supplier_id == pref) & win & (po.category == p.loc[s, "category"])
                         & (po.kind == "recv")]
        k = max(prefl, key=lambda j: po.loc[j, "order_date"])
        po.loc[k, "sku"] = s
        cutoff = po.loc[k, "order_date"]
        for j in po.index[(po.sku == s) & (po.supplier_id != pref) & (po.order_date >= cutoff)]:
            sid = po.loc[j, "supplier_id"]
            swap = [x for x in po.index[(po.supplier_id == sid) & (po.category == po.loc[j, "category"])
                                        & (po.order_date < cutoff) & (po.sku != s) & po.story_po.isna()
                                        & (po.kind == "recv")]]
            x = swap[-1]
            po.loc[j, "sku"], po.loc[x, "sku"] = po.loc[x, "sku"], s

    # ---- prices -----------------------------------------------------------
    kest = p.attrs["kestrel_skus"]
    raised = ["HX-M10-050", "HX-M12-060", "BLT-M12x40", "FST-M12-80", "NUT-M10"] + kest[7:11]
    assert len(raised) == KESTREL_RAISED
    kr = dict(zip(raised, np.linspace(0.08, 0.13, len(raised))))
    kdate = {s: dt.date(2026, 4, 1) if k % 2 == 0 else dt.date(2026, 8, 1) for k, s in enumerate(raised)}
    rate = {sid: PRICE_CHANGE.get(sid, float(rng.uniform(-0.012, 0.015))) for sid in SPEND_PLAN}
    base = {}
    for _, r in po[["sku", "supplier_id"]].drop_duplicates().iterrows():
        base[(r.sku, r.supplier_id)] = ctx["base_price"](r.sku, r.supplier_id)

    def compute_prices(scale):
        out = []
        for r in po.itertuples():
            b = base[(r.sku, r.supplier_id)]
            key = (r.sku, r.supplier_id)
            if r.kind == "y1":
                f = 1 / (1 + max(rate[r.supplier_id], 0) * 0.5) * 0.99
                if r.supplier_id == "S07" and r.sku in kr:
                    f = 1 / (1 + kr[r.sku] * scale["S07"]) * 0.99
                v = b * f if key not in FIXED_PRICES or r.sku == "HX-M10-050" else b
                if r.sku == "HX-M10-050":
                    v = b / (1 + kr[r.sku] * scale["S07"]) * 0.99
            elif r.supplier_id == "S07":
                if r.sku in kr:
                    after = r.order_date >= kdate[r.sku]
                    if r.sku == "HX-M10-050":     # the current price is $0.082 (F11)
                        v = b if after else b / (1 + kr[r.sku] * scale["S07"])
                    else:
                        v = b * (1 + kr[r.sku] * scale["S07"]) if after else b
                else:
                    v = b
            elif key in FIXED_PRICES:
                v = b
            else:
                after = r.order_date >= dt.date(2026, 6, 1)
                v = b * (1 + rate[r.supplier_id] * scale.get(r.supplier_id, 1)) if after else b
            out.append(round(v, 4) if v < 1 else round(v, 2))
        return out

    def realized(prices):
        d = po.assign(unit_price=prices)
        d = d[(d.kind != "y1")].sort_values("order_date", kind="stable")
        res = {}
        for sid, g in d.groupby("supplier_id"):
            ch = []
            for s, gg in g.groupby("sku"):
                if len(gg) >= 2:
                    ch.append(gg.unit_price.iloc[-1] / gg.unit_price.iloc[0] - 1)
            res[sid] = float(np.mean(ch)) if ch else 0.0
        return res

    scale = {sid: 1.0 for sid in SPEND_PLAN}
    for _ in range(25):
        pr = compute_prices(scale)
        rz = realized(pr)
        for sid, tgt in PRICE_CHANGE.items():
            if abs(rz[sid]) > 1e-9:
                scale[sid] *= (tgt / rz[sid]) ** 0.7
    po["unit_price"] = compute_prices(scale)

    # ---- quantities ---------------------------------------------------------
    def step_for(price):
        return 100 if price < 0.5 else (10 if price < 5 else 1)

    po["w"] = rng.lognormal(0, 0.6, len(po))
    po.loc[po.story_po.isin(["ORION-Q3-A", "ORION-Q3-B"]), "w"] *= 4
    po.loc[(po.sku == "BRG-6204") & (po.supplier_id != "S04"), "w"] *= 6     # F13 savings on BRG-6204
    po.loc[(po.sku == "GSK-DN50") & (po.supplier_id == "S02"), "w"] *= 3
    po.loc[(po.sku == "MTR-075KW") & (po.supplier_id == "S02"), "w"] *= 3
    # overdue/partial lines: open value $58,700
    od = po.kind.isin(["overdue", "partial"])
    fixed_q = po.qty > 0
    open_share = np.where(po.kind == "partial", 0.4, 1.0)
    fixed_open = ((po.qty - po.received_qty.fillna(0)) * po.unit_price)[od & fixed_q].sum()
    free_od = od & ~fixed_q
    val = po.w[free_od] * 900
    k = (OVERDUE_OPEN_VALUE - fixed_open) / (val * open_share[free_od]).sum()
    for _ in range(6):
        q = []
        for j in po.index[free_od]:
            pr = po.loc[j, "unit_price"]
            st = step_for(pr)
            mn_ = 3 * st if po.loc[j, "kind"] == "partial" else st
            q.append(max(mn_, round(po.loc[j, "w"] * 900 * k / pr / st) * st))
        po.loc[free_od, "qty"] = q
        rec = np.where(po.kind[free_od] == "partial",
                       (np.array(q) * 0.6 // np.array([step_for(x) for x in po.unit_price[free_od]]))
                       * np.array([step_for(x) for x in po.unit_price[free_od]]), np.nan)
        po.loc[free_od, "received_qty"] = rec
        cur = ((po.qty - po.received_qty.fillna(0)) * po.unit_price)[od].sum()
        k *= (OVERDUE_OPEN_VALUE - fixed_open) / (cur - fixed_open)
    po.loc[po.kind == "overdue", "received_qty"] = 0
    # exact open value: last nudge on the overdue lines (bulk, then the finest step)
    ovl = po.index[free_od & (po.kind == "overdue")]
    for j in sorted(ovl, key=lambda x: -po.loc[x, "qty"] * po.loc[x, "unit_price"])[:1] +             sorted(ovl, key=lambda x: po.loc[x, "unit_price"] * step_for(po.loc[x, "unit_price"])):
        dev = OVERDUE_OPEN_VALUE - ((po.qty - po.received_qty.fillna(0)) * po.unit_price)[od].sum()
        st = step_for(po.loc[j, "unit_price"])
        dq = int(round(dev / po.loc[j, "unit_price"] / st)) * st
        if dq == 0:
            continue
        po.loc[j, "qty"] = max(st, po.loc[j, "qty"] + dq)
    # everything else: hit the spend per supplier and category
    targets = []
    for sid, cats in SPEND_PLAN.items():
        for c, v in cats.items():
            targets.append((sid, c, True, v))
            targets.append((sid, c, False, v * YEAR1_SPEND_FACTOR.get(sid, 0.93)))
    for sid, c, is_win, tgt in targets:
        m = (po.supplier_id == sid) & (po.category == c) & (win if is_win else ~win)
        if not m.any():
            continue
        locked = m & (po.qty > 0)
        free = m & ~locked
        need = tgt - (po.qty * po.unit_price)[locked].sum()
        k = need / (po.w[free] * 1.0).sum()
        for _ in range(8):
            q = []
            for j in po.index[free]:
                pr = po.loc[j, "unit_price"]
                st = step_for(pr)
                if po.loc[j, "sku"] == "HX-M10-050":
                    st = 1000
                q.append(max(st, round(po.loc[j, "w"] * k / pr / st) * st))
            po.loc[free, "qty"] = q
            cur = (po.qty * po.unit_price)[free].sum()
            k *= need / cur
        # residual on the cheapest line
        res = need - (po.qty * po.unit_price)[free].sum()
        j = po.loc[free, "unit_price"].idxmin()
        po.loc[j, "qty"] = max(1, po.loc[j, "qty"] + int(round(res / po.loc[j, "unit_price"])))
    po["qty"] = po.qty.astype(int)

    # ---- dates and delivery performance ------------------------------------
    po["jitter"] = [0 if (s == "S07" or sk == "BRG-6204") else int(rng.integers(0, 4))
                    for s, sk in zip(po.supplier_id, po.sku)]
    po["promised_date"] = [pd_ if pd_ is not None and not (isinstance(pd_, float)) else od_ + dt.timedelta(days=int(l + j))
                           for pd_, od_, l, j in zip(po.promised_date, po.order_date, po.lead, po.jitter)]
    po.loc[po.story_po == "PO-10482", "promised_date"] = dt.date(2026, 9, 14)
    recv = po.kind.isin(["recv", "y1", "partial"])
    po["late_days"] = 0
    po["is_short"] = False
    # HX-M10-050 lead times: mean 18, sd 6 over all received Kestrel lines (F08)
    hx = po.index[(po.sku == "HX-M10-050") & recv & (po.supplier_id == "S07")]
    lt = list(_exact_stats(len(hx), 18.0, 6.0, rng, lo=8))
    k482 = po.index[po.story_po == "PO-10482"][0]
    if 25 in lt:
        lt.remove(25)
    else:
        lt.remove(min(lt, key=lambda x: abs(x - 25)))
    lt = list(rng.permutation(lt))
    hx_lead = {}
    for j in hx:
        hx_lead[j] = 25 if j == k482 else int(lt.pop())
    # no receipt after today: swap long lead times onto older orders
    for j in sorted(hx, key=lambda x: po.loc[x, "order_date"], reverse=True):
        if po.loc[j, "order_date"] + dt.timedelta(days=hx_lead[j]) >= TODAY and j != k482:
            older = [x for x in hx if x != k482 and hx_lead[x] < hx_lead[j]
                     and po.loc[x, "order_date"] + dt.timedelta(days=hx_lead[j]) < TODAY - dt.timedelta(days=1)]
            x = min(older, key=lambda y: po.loc[y, "order_date"])
            hx_lead[j], hx_lead[x] = hx_lead[x], hx_lead[j]
    # BRG-6204 from Brightline: lead mean 10.2, sd 1.5
    bl = po.index[(po.sku == "BRG-6204") & recv & (po.supplier_id == "S04")]
    bl_lead = dict(zip(bl, _exact_stats(len(bl), 10.2, 1.5, rng, lo=6)))

    def month_w(dates, sid):
        mi = np.array([(d.year - 2025) * 12 + d.month - 12 for d in dates], float)
        if sid == "S07":
            return 1 + KESTREL_LATE_SLOPE * mi
        if sid == "S12":
            return np.where(np.isin([d.month for d in dates], [7, 8]), 12.0, 1.0)
        return np.ones(len(dates))

    for sid in SPEND_PLAN:
        wr = po.index[(po.supplier_id == sid) & po.kind.isin(["recv", "partial"])]
        partial = [j for j in wr if po.loc[j, "kind"] == "partial"]
        if sid in PERF_PLAN:
            n, n_late, n_short, n_both = PERF_PLAN[sid]
        else:
            n = len(wr)
            f = ctx["fails"][sid]
            n_short = len(partial) + (1 if f >= 4 else 0)
            n_late, n_both = f - n_short, 0
        assert len(wr) == n, (sid, len(wr), n)
        late = set()
        if sid == "S07":
            late |= {j for j in wr if j in hx_lead and hx_lead[j] > 14}
        if sid == "S05":
            late |= set(po.index[po.story_po.isin(["ORION-Q3-A", "ORION-Q3-B"])])
        cand = [j for j in wr if j not in late and j not in partial and j not in hx_lead]
        wts = month_w([po.loc[j, "promised_date"] for j in cand], sid)
        need = n_late - len(late)
        assert need >= 0, (sid, need)
        if sid == "S07":
            prom = {j: po.loc[j, "promised_date"] for j in wr}
            early_ = [j for j in wr if prom[j] < dt.date(2026, 4, 1)]
            last_ = [j for j in wr if prom[j] >= dt.date(2026, 9, 1)]
            best = None
            for _ in range(300):
                pick = set(np.array(cand)[rng.choice(len(cand), size=need, replace=False, p=wts / wts.sum())].tolist())
                L = late | pick
                e = 1 - sum(j in L for j in early_) / len(early_)
                l3 = 1 - sum(j in L for j in last_) / len(last_)
                err = abs(e - 0.76) + abs(l3 - 0.50)
                if best is None or err < best[0]:
                    best = (err, pick)
            late |= best[1]
        else:
            late |= set(np.array(cand)[rng.choice(len(cand), size=need, replace=False, p=wts / wts.sum())].tolist())
        short = set(partial)
        both_c = [j for j in late if j not in hx_lead and j not in partial]
        short |= set(rng.choice(both_c, size=n_both, replace=False).tolist()) if n_both else set()
        rest_c = [j for j in wr if j not in late and j not in short and j not in hx_lead]
        wts = month_w([po.loc[j, "promised_date"] for j in rest_c], sid)
        more = n_short - len(short)
        if more > 0:
            short |= set(np.array(rest_c)[rng.choice(len(rest_c), size=more, replace=False, p=wts / wts.sum())].tolist())
        # late days
        if sid == "S07":
            fixed_sum = sum(hx_lead[j] - 14 for j in late if j in hx_lead)
            others = [j for j in late if j not in hx_lead]
            tot = round(7.4 * len(late)) - fixed_sum
            ds = _int_split(rng.gamma(2.0, 1.0, len(others)), max(tot - len(others), 0)) + 1
            for j, d_ in zip(others, ds):
                po.loc[j, "late_days"] = int(d_)
        else:
            for j in late:
                po.loc[j, "late_days"] = int(rng.integers(1, 9))
            for j in po.index[po.story_po == "ORION-Q3-A"]:
                po.loc[j, "late_days"] = 9
            for j in po.index[po.story_po == "ORION-Q3-B"]:
                po.loc[j, "late_days"] = 12
        for j in short:
            po.loc[j, "is_short"] = True
    for j, l in hx_lead.items():
        po.loc[j, "late_days"] = max(0, l - 14)
    # year-1 performance
    for sid in SPEND_PLAN:
        y = po.index[(po.supplier_id == sid) & (po.kind == "y1") & ~po.index.isin(list(hx_lead))]
        pl = 0.26 if sid == "S07" else (0.02 if sid in ("S04", "S06", "S01") else 0.07)
        for j in y:
            if rng.random() < pl:
                po.loc[j, "late_days"] = int(rng.integers(1, 12 if sid == "S07" else 7))
            if rng.random() < (0.03 if sid != "S12" else 0.08):
                po.loc[j, "is_short"] = True
    # received dates and quantities
    rd, rq = [], []
    for r in po.itertuples():
        if r.kind in ("overdue", "notdue"):
            rd.append(None)
            rq.append(0)
            continue
        if r.Index in hx_lead:
            d = r.order_date + dt.timedelta(days=hx_lead[r.Index])
        elif r.Index in bl_lead:
            d = r.order_date + dt.timedelta(days=int(bl_lead[r.Index]))
        elif r.late_days > 0:
            d = r.promised_date + dt.timedelta(days=int(r.late_days))
        else:
            early = int(rng.integers(0, 4))
            d = max(r.order_date + dt.timedelta(days=3), r.promised_date - dt.timedelta(days=early))
        if r.kind == "partial":
            d = min(r.promised_date - dt.timedelta(days=1), TODAY - dt.timedelta(days=int(r.days_late) + 1))
        d = min(d, TODAY)
        rd.append(d)
        if r.kind == "partial":
            rq.append(int(r.received_qty))
        elif r.is_short:
            st = step_for(r.unit_price)
            rq.append(int(max(st, (r.qty * rng.uniform(0.6, 0.93)) // st * st)))
        else:
            rq.append(int(r.qty))
    po["received_date"] = rd
    po["received_qty"] = rq
    # July 2026 about 30% above the monthly average (F13): move value into July inside the biggest buckets
    named = {s for s, _ in FIXED_PRICES} | set(p.attrs["kestrel_skus"]) | {"BRG-6204", "GSK-DN50", "MTR-075KW"}
    mon_ = pd.to_datetime(po.order_date).dt.month

    def july_gap():
        sp_ = (po.qty * po.unit_price)[win]
        return JULY_SPEND_JUMP * sp_.sum() / 12 - sp_[mon_[win] == 7].sum()

    big_b = sorted(((sid, c) for sid, cs in SPEND_PLAN.items() for c in cs), key=lambda k_: -SPEND_PLAN[k_[0]][k_[1]])
    for sid, c in big_b[:12]:
        G = july_gap()
        if abs(G) < 300:
            break
        okb = (po.supplier_id == sid) & (po.category == c) & win & po.story_po.isna() & (po.kind == "recv")             & (po.received_qty == po.qty) & ~po.sku.isin(named)
        jl, ol = po[okb & (mon_ == 7)], po[okb & (mon_ != 7)]
        if jl.empty or ol.empty:
            continue
        j = (jl.qty * jl.unit_price).idxmax()
        o = (ol.qty * ol.unit_price).idxmax()
        src = o if G > 0 else j
        amt = np.sign(G) * min(abs(G), 0.7 * po.loc[src, "qty"] * po.loc[src, "unit_price"])
        po.loc[j, "qty"] = max(1, int(po.loc[j, "qty"] + round(amt / po.loc[j, "unit_price"])))
        po.loc[o, "qty"] = max(1, int(po.loc[o, "qty"] - round(amt / po.loc[o, "unit_price"])))
        po.loc[[j, o], "received_qty"] = po.loc[[j, o], "qty"]
    # exact window spend per supplier and category (F13); adjust ordinary closed, full lines only
    named = {s for s, _ in FIXED_PRICES} | set(p.attrs["kestrel_skus"]) | {"BRG-6204", "GSK-DN50", "MTR-075KW"}
    for sid, cats in SPEND_PLAN.items():
        for c, tgt in cats.items():
            m = (po.supplier_id == sid) & (po.category == c) & win
            ok = m & po.story_po.isna() & (po.kind == "recv") & (po.received_qty == po.qty) & ~po.sku.isin(named)
            if not ok.any():
                continue
            for pick in ("big", "fine", "fine2"):
                dev = tgt - (po.qty * po.unit_price)[m].sum()
                cand = po[ok & (mon_ != 7)] if (ok & (mon_ != 7)).any() and pick != "fine2" else po[ok]
                j = (cand.qty * cand.unit_price).idxmax() if pick == "big" else cand.unit_price.idxmin()
                dq = int(round(dev / po.loc[j, "unit_price"]))
                nq = max(1, int(po.loc[j, "qty"]) + dq)
                po.loc[j, "qty"] = nq
                po.loc[j, "received_qty"] = nq
    po["status"] = np.where(po.kind.isin(["overdue", "notdue"]), "Open",
                            np.where(po.kind == "partial", "Partially received", "Closed"))
    return po


def finalize_purchase_orders(po: pd.DataFrame, ctx: dict) -> pd.DataFrame:
    rng = rng_for("po_numbers")
    po = po.copy()
    fixed_nums = {"PO-10482", "PO-10611", "PO-10655", "PO-10871"}
    po["key"] = [sp if sp in fixed_nums else (sp if sp else f"{s}|{d}")
                 for sp, s, d in zip(po.story_po.fillna(""), po.supplier_id, po.order_date)]
    keys = po.groupby("key").agg(d=("order_date", "min"), s=("supplier_id", "first")).reset_index()
    keys = keys.sort_values(["d", "s", "key"]).reset_index(drop=True)
    generic = keys[~keys.key.isin(fixed_nums)]
    n_before = int((generic.d < dt.date(2026, 8, 31)).sum())
    num = 10482 - n_before
    mapping = {k: k for k in fixed_nums}
    for k in generic.key:
        while f"PO-{num}" in fixed_nums or num == 10482:
            num += 1
        mapping[k] = f"PO-{num:05d}"
        num += 1
    po["po_number"] = po.key.map(mapping)
    # vendor master record behind each line (F19)
    vend = ctx["vend"]
    vids = []
    for sid in po.supplier_id:
        recs = vend[sid]
        sh = np.array([r[2] for r in recs])
        vids.append(recs[int(rng.choice(len(recs), p=sh / sh.sum()))][0])
    po["vendor_record_id"] = vids
    # Kestrel's spend split across its 4 records so the biggest one ranks 9th before the merge (F19)
    kl = po.index[po.supplier_id == "S07"]
    val = (po.qty * po.unit_price)[kl].sort_values(ascending=False)
    goal = {rid: sh * val.sum() for rid, sh in KESTREL_RECORD_SPLIT.items()}
    got = {rid: 0.0 for rid in goal}
    for j, v_ in val.items():
        rid = max(goal, key=lambda r_: goal[r_] - got[r_])
        po.loc[j, "vendor_record_id"] = rid
        got[rid] += v_
    out = po[["po_number", "supplier_id", "vendor_record_id", "sku", "qty", "unit_price", "order_date",
              "promised_date", "received_date", "received_qty", "status"]].copy()
    out = out.sort_values(["po_number", "sku"]).reset_index(drop=True)
    return out


def build_suppliers() -> pd.DataFrame:
    return pd.DataFrame([dict(supplier_id=s[0], name=s[1], country=s[4], contact_name=s[5],
                              contact_email=email_for(s[0]), payment_terms=s[6], lead_time_days=s[7])
                         for s in SUPPLIERS])


def build_supplier_items(p: pd.DataFrame, po: pd.DataFrame, ctx: dict, n_rows=900) -> pd.DataFrame:
    rng = rng_for("supplier_items")
    last = po.sort_values("order_date").groupby(["supplier_id", "sku"]).unit_price.last()
    pairs = list(last.index)
    have = set(pairs)
    have.add(("S01", "VBT-A42"))
    pairs.append(("S01", "VBT-A42"))
    covered = {s for _, s in have}
    # every SKU gets at least one supplier
    for s in p.index:
        if s in covered:
            continue
        el = [sid for sid in SPEND_PLAN if _eligible(sid, s, p) and sid != "S07"]
        if not el:
            el = [sid for sid in SPEND_PLAN if p.loc[s, "category"] in SPEND_PLAN[sid] and sid != "S07"]
        sid = el[int(rng.integers(len(el)))]
        pairs.append((sid, s))
        have.add((sid, s))
    # extra catalogue breadth up to 900 rows (never a second source for VBT-A42 or Kestrel's list)
    cands = [(sid, s) for s in p.index for sid in SPEND_PLAN
             if (sid, s) not in have and sid != "S07" and s != "VBT-A42" and _eligible(sid, s, p)]
    cands = [cands[i] for i in rng.permutation(len(cands))]
    pairs += cands[: n_rows - len(pairs)]
    assert len(pairs) == n_rows, len(pairs)
    rows = []
    fixed_moq = {("HX-M10-050", "S07"): 5000, ("BRG-6204", "S04"): 100, ("GSK-DN50", "S12"): 500,
                 ("HX-M12-060", "S07"): 2500}
    fixed_lt = {("HX-M10-050", "S07"): 14, ("BRG-6204", "S04"): 10, ("GSK-DN50", "S12"): 12}
    for sid, s in pairs:
        cost = p.loc[s, "unit_cost"]
        if (sid, s) in last.index:
            price = float(last[(sid, s)])
        else:
            price = cost * PRICE_LEVEL[sid] * rng.uniform(0.98, 1.12)
            price = round(price, 4) if price < 1 else round(price, 2)
        if (s, sid) in fixed_moq:
            moq = fixed_moq[(s, sid)]
        elif price < 0.5:
            moq = int(rng.choice([500, 1000, 2000, 2500]))
        elif price < 5:
            moq = int(rng.choice([50, 100, 200, 250]))
        elif price < 50:
            moq = int(rng.choice([5, 10, 20, 25]))
        else:
            moq = int(rng.choice([1, 1, 2, 5]))
        lt = fixed_lt.get((s, sid), SUP[sid][7] + int(rng.integers(-2, 4)))
        rows.append(dict(supplier_id=sid, sku=s, moq=moq, price=price, lead_time_days=int(max(3, lt))))
    df = pd.DataFrame(rows).sort_values(["supplier_id", "sku"]).reset_index(drop=True)
    return df


# ---------------------------------------------------------------------------
# 10. shipments.csv (900 rows, 12 months, Indian lanes) - F17, F18
# ---------------------------------------------------------------------------
LANES = {"CP": ("Chennai", "Pune", 4), "MD": ("Mumbai", "Delhi", 4), "CB": ("Chennai", "Bengaluru", 2),
         "MP": ("Mumbai", "Pune", 1), "DJ": ("Delhi", "Jaipur", 1), "PM": ("Pune", "Mumbai", 1)}
CARRIERS = {"MF": "Meridian Freight", "CO": "Coastline Cargo", "TI": "TransIndus Logistics", "SH": "SwiftHaul"}
# (lane, carrier): delivered, delivered late, cost per kg
SHIP_CELLS = {
    ("CP", "SH"): (81, 26, 0.62), ("CB", "SH"): (62, 16, 0.35), ("PM", "SH"): (30, 6, 0.27),
    ("CP", "MF"): (56, 5, 0.31), ("DJ", "MF"): (50, 3, 0.27), ("CB", "MF"): (70, 3, 0.30),
    ("MP", "MF"): (54, 3, 0.27), ("PM", "MF"): (60, 5, 0.25),
    ("MD", "TI"): (100, 24, 0.41), ("CB", "TI"): (30, 2, 0.31), ("MP", "TI"): (38, 1, 0.28),
    ("MD", "CO"): (31, 9, 0.33), ("DJ", "CO"): (58, 5, 0.36), ("MP", "CO"): (70, 5, 0.26), ("PM", "CO"): (46, 5, 0.24),
}
# in-transit rows: (lane, carrier, kind, eta)  kind: overdue / atrisk / later
OVERDUE_ETAS = {("CP", "SH"): [24, 25, 25, 26, 27, 27, 28, 29, 29], ("MD", "TI"): [25, 27, 28, 29],
                ("DJ", "CO"): [27], ("MP", "CO"): [28], ("PM", "CO"): [29], ("CB", "MF"): [28]}
ATRISK_ETAS = {("CP", "SH"): [1, 1, 1, 2, 2, 2], ("MD", "TI"): [1, 2, 2]}       # December
LATER_TRANSIT = {("CP", "MF"): 15, ("CB", "MF"): 3, ("MP", "MF"): 3, ("PM", "MF"): 2,
                 ("DJ", "CO"): 3, ("MP", "CO"): 3, ("PM", "CO"): 2, ("CB", "TI"): 3, ("MP", "TI"): 4}
CELL_TOTALS = {("CP", "SH"): (58_400, 36_200), ("CP", "MF"): (41_900, 13_000)}   # kg, cost (all rows)
CO_MD_AVG_KG = 1250
CO_DJ_KG = 22_000
ATRISK_KG = 7_860
OLDEST_OVERDUE = ("SHP-10734", 1240)
LATE_AVG_DAYS = 2.6


def build_shipments() -> pd.DataFrame:
    rng = rng_for("shipments")
    rows = []
    span = (TODAY - SHIP_START).days
    for (lane, car), (n_del, n_late, rate) in SHIP_CELLS.items():
        o, d, tt = LANES[lane]
        late_idx = set(rng.choice(n_del, size=n_late, replace=False).tolist())
        for i in range(n_del):
            ship = SHIP_START + dt.timedelta(days=int(rng.integers(0, span - tt - 8)))
            eta = ship + dt.timedelta(days=tt + int(rng.integers(0, 2)))
            if i in late_idx:
                ld = int(rng.choice([1, 1, 2, 2, 2, 3, 3, 4, 5, 6]))
                dlv = eta + dt.timedelta(days=ld)
            else:
                dlv = eta - dt.timedelta(days=int(rng.choice([0, 0, 0, 1])))
                dlv = max(dlv, ship + dt.timedelta(days=1))
            rows.append(dict(lane=lane, car=car, ship=ship, eta=eta, dlv=dlv, kind="delivered", rate=rate))
    def transit(lane, car, eta, kind):
        tt = LANES[lane][2] + (int(rng.integers(1, 4)) if kind == "later" else 0)
        ship = min(eta - dt.timedelta(days=tt), TODAY)
        rows.append(dict(lane=lane, car=car, ship=ship, eta=eta, dlv=None, kind=kind,
                         rate=SHIP_CELLS[(lane, car)][2]))
    for key, days in OVERDUE_ETAS.items():
        for dd in days:
            transit(*key, dt.date(2026, 11, dd), "overdue")
    for key, days in ATRISK_ETAS.items():
        for dd in days:
            transit(*key, dt.date(2026, 12, dd), "atrisk")
    for key, n in LATER_TRANSIT.items():
        lo = 3 if key[0] in ("CP", "MD") else 1
        for _ in range(n):
            transit(*key, dt.date(2026, 12, int(rng.integers(lo, 7))), "later")
    df = pd.DataFrame(rows)
    # late deliveries average exactly LATE_AVG_DAYS (F17)
    lr = [i for i in df.index if df.loc[i, "kind"] == "delivered" and df.loc[i, "dlv"] > df.loc[i, "eta"]]
    want = round(LATE_AVG_DAYS * len(lr))
    k = 0
    while True:
        tot = sum((df.loc[i, "dlv"] - df.loc[i, "eta"]).days for i in lr)
        if tot == want:
            break
        i = lr[k % len(lr)]
        cur = (df.loc[i, "dlv"] - df.loc[i, "eta"]).days
        if tot > want and cur > 1:
            df.loc[i, "dlv"] = df.loc[i, "dlv"] - dt.timedelta(days=1)
        elif tot < want and cur < 7 and df.loc[i, "dlv"] < TODAY:
            df.loc[i, "dlv"] = df.loc[i, "dlv"] + dt.timedelta(days=1)
        k += 1
    df.loc[df.index[-1], "ship"] = TODAY        # something left the dock today
    # weights
    df["kg"] = np.round(rng.lognormal(math.log(520), 0.45, len(df)), -1)
    m = (df.lane == "MD") & (df.car == "CO")
    df.loc[m, "kg"] = np.round(rng.lognormal(math.log(CO_MD_AVG_KG), 0.25, m.sum()), -1)
    df.loc[m, "kg"] *= CO_MD_AVG_KG * m.sum() / df.loc[m, "kg"].sum()
    m = (df.lane == "DJ") & (df.car == "CO")
    df.loc[m, "kg"] *= CO_DJ_KG / df.loc[m, "kg"].sum()
    for key, (kg, _) in CELL_TOTALS.items():
        m = (df.lane == key[0]) & (df.car == key[1])
        df.loc[m, "kg"] *= kg / df.loc[m, "kg"].sum()
    # oldest overdue and the at-risk total weight
    ov = df.index[(df.kind == "overdue") & (df.eta == dt.date(2026, 11, 24))][0]
    df.loc[ov, "kg"] = OLDEST_OVERDUE[1]
    ar = df.kind == "atrisk"
    df.loc[ar, "kg"] *= ATRISK_KG / df.loc[ar, "kg"].sum()
    df["kg"] = df.kg.round().astype(int)
    # keep exact cell totals after rounding / the fixed rows
    for key, (kg, _) in CELL_TOTALS.items():
        m = (df.lane == key[0]) & (df.car == key[1]) & (df.kind == "delivered")
        allm = (df.lane == key[0]) & (df.car == key[1])
        df.loc[df.index[m][0], "kg"] += kg - df.loc[allm, "kg"].sum()
    for mask, tot in (((df.lane == "DJ") & (df.car == "CO") & (df.kind == "delivered"), CO_DJ_KG),
                      (ar, ATRISK_KG)):
        allm = ((df.lane == "DJ") & (df.car == "CO")) if tot == CO_DJ_KG else ar
        df.loc[df.index[mask][0], "kg"] += tot - df.loc[allm, "kg"].sum()
    m = (df.lane == "MD") & (df.car == "CO")
    df.loc[df.index[m][0], "kg"] += CO_MD_AVG_KG * m.sum() - df.loc[m, "kg"].sum()
    # cost = kg x lane/carrier rate with a little noise, exact on the named cells
    df["cost"] = np.round(df.kg * df.rate * rng.uniform(0.93, 1.07, len(df)), 2)
    for key, (_, cost) in CELL_TOTALS.items():
        m = (df.lane == key[0]) & (df.car == key[1])
        df.loc[m, "cost"] = np.round(df.loc[m, "cost"] * cost / df.loc[m, "cost"].sum(), 2)
        df.loc[df.index[m][0], "cost"] = round(df.loc[df.index[m][0], "cost"] + cost - df.loc[m, "cost"].sum(), 2)
    for lane, car in [("DJ", "CO"), ("MD", "CO"), ("DJ", "MF")]:
        m = (df.lane == lane) & (df.car == car)
        r = SHIP_CELLS[(lane, car)][2]
        df.loc[m, "cost"] = np.round(df.loc[m, "cost"] * r * df.loc[m, "kg"].sum() / df.loc[m, "cost"].sum(), 2)
    # ids in ship-date order; the oldest overdue SwiftHaul shipment is SHP-10734
    df = df.sort_values(["ship", "lane", "car", "eta"], kind="stable").reset_index(drop=True)
    pos = int(df.index[(df.kind == "overdue") & (df.eta == dt.date(2026, 11, 24))][0])
    start = int(OLDEST_OVERDUE[0].split("-")[1]) - pos
    df["shipment_id"] = [f"SHP-{start + i:05d}" for i in range(len(df))]
    out = pd.DataFrame(dict(shipment_id=df.shipment_id, carrier=df.car.map(CARRIERS),
                            origin=df.lane.map(lambda x: LANES[x][0]), destination=df.lane.map(lambda x: LANES[x][1]),
                            ship_date=df.ship, eta=df.eta, delivered_date=df.dlv, cost=df.cost, weight_kg=df.kg))
    return out


# ---------------------------------------------------------------------------
# 11. quotes/ (F09): same 12 items, three suppliers, three formats
# ---------------------------------------------------------------------------
# sku: (description, requested qty, Kestrel price, Northfield price, Harbor price) - all per piece
QUOTE_ITEMS = {
    "HX-M10-050":  ("Hex bolt M10x50 8.8 zinc", 3000, 0.074, 0.086, 0.095),
    "HX-M12-060":  ("Hex bolt M12x60 8.8 zinc", 2000, 0.118, 0.130, 0.139),
    "WSH-M10":     ("Flat washer M10 zinc", 20000, 0.041, 0.052, 0.048),
    "NUT-M10":     ("Hex nut M10 class 8 zinc", 20000, 0.036, 0.050, 0.052),
    "SCR-M6-20":   ("Socket cap screw M6x20 12.9", 5000, 0.061, 0.085, 0.090),
    "BRG-6204":    ("Ball bearing 6204-2RS", 5000, 3.31, 3.95, 4.36),
    "BRG-6205":    ("Ball bearing 6205-2RS", 100, None, None, None),       # solved: sets each total
    "GSK-DN50":    ("Gasket DN50 PN16 EPDM", 3000, 2.78, 3.25, 2.95),
    "ORG-NBR-40":  ("O-ring NBR 40 x 3 mm", 5000, 0.125, 0.135, 0.115),
    "CBL-TIE-300": ("Cable tie 300 x 4.8 mm, black", 10000, 0.066, 0.058, 0.063),
    "CHN-08B":     ("Roller chain 08B-1, 5 m box", 600, 16.90, 16.10, 18.90),
    "PUL-SPA-160": ("V-belt pulley SPA 160-2", 200, 25.40, 24.90, 27.90),
}
QUOTE_TOTALS = {"Kestrel": 44_180, "Northfield": 48_920, "Harbor": 52_310}
QUOTE_SPLIT_TOTAL = 46_350
QUOTE_MOQ = {"Kestrel": {"HX-M10-050": 5000, "HX-M12-060": 2500, "WSH-M10": 10000, "NUT-M10": 10000,
                         "SCR-M6-20": 2000, "BRG-6204": 500, "BRG-6205": 100, "GSK-DN50": 500,
                         "ORG-NBR-40": 2000, "CBL-TIE-300": 5000, "CHN-08B": 50, "PUL-SPA-160": 20},
             "Northfield": {"HX-M10-050": 1000, "HX-M12-060": 1000, "WSH-M10": 5000, "NUT-M10": 5000,
                            "SCR-M6-20": 1000, "BRG-6204": 200, "BRG-6205": 50, "GSK-DN50": 250,
                            "ORG-NBR-40": 1000, "CBL-TIE-300": 1000, "CHN-08B": 20, "PUL-SPA-160": 10},
             "Harbor": {"HX-M10-050": 500, "HX-M12-060": 500, "WSH-M10": 1000, "NUT-M10": 1000,
                        "SCR-M6-20": 500, "BRG-6204": 100, "BRG-6205": 20, "GSK-DN50": 100,
                        "ORG-NBR-40": 500, "CBL-TIE-300": 1000, "CHN-08B": 10, "PUL-SPA-160": 5}}
SPLIT = {"Northfield": ["HX-M10-050", "HX-M12-060", "CBL-TIE-300", "CHN-08B", "PUL-SPA-160"],
         "Harbor": ["GSK-DN50", "ORG-NBR-40"],
         "Kestrel": ["WSH-M10", "NUT-M10", "SCR-M6-20", "BRG-6204", "BRG-6205"]}


def solve_quotes() -> dict:
    """Fill the free prices so totals and the recommended split land exactly on the F09 numbers."""
    q = {s: v[1] for s, v in QUOTE_ITEMS.items()}
    pr = {sup: {s: v[2 + i] for s, v in QUOTE_ITEMS.items()} for i, sup in enumerate(["Kestrel", "Northfield", "Harbor"])}
    tot = lambda sup: sum(q[s] * pr[sup][s] for s in q if pr[sup][s] is not None)
    # 1) Kestrel BRG-6205 sets the Kestrel total
    pr["Kestrel"]["BRG-6205"] = round((QUOTE_TOTALS["Kestrel"] - tot("Kestrel")) / q["BRG-6205"], 2)
    def split_total():
        return sum(q[s] * pr[sup][s] for sup, ss in SPLIT.items() for s in ss)
    # 3) Northfield and Harbor BRG-6205 set their totals
    pr["Northfield"]["BRG-6205"] = round((QUOTE_TOTALS["Northfield"] - tot("Northfield")) / q["BRG-6205"], 2)
    pr["Harbor"]["BRG-6205"] = round((QUOTE_TOTALS["Harbor"] - tot("Harbor")) / q["BRG-6205"], 2)
    # sanity: who is cheapest
    cheapest = {s: min(pr, key=lambda sup: pr[sup][s]) for s in q}
    counts = {sup: sum(1 for v in cheapest.values() if v == sup) for sup in pr}
    assert counts == {"Kestrel": 8, "Northfield": 3, "Harbor": 1}, (counts, pr)
    assert abs(pr["Northfield"]["HX-M10-050"] - pr["Kestrel"]["HX-M10-050"] - 0.012) < 1e-9
    return dict(q=q, pr=pr, cheapest=cheapest, totals={k: round(tot(k), 2) for k in pr},
                split=round(split_total(), 2))


# ---------------------------------------------------------------------------
# 12. PDF helpers (reportlab, pinned metadata so files are identical on re-run)
# ---------------------------------------------------------------------------
def _pdf_canvas(path: Path, title: str):
    from reportlab import rl_config
    rl_config.invariant = 1
    from reportlab.lib.pagesizes import A4
    from reportlab.pdfgen import canvas
    path.parent.mkdir(parents=True, exist_ok=True)
    c = canvas.Canvas(str(path), pagesize=A4, invariant=1)
    c.setTitle(title)
    c.setAuthor("Ridgeline Industrial Supply sample data")
    return c, A4


def _pdf_table(c, x, y, cols, widths, rows, aligns, size=9, row_h=15):
    c.setFont("Helvetica-Bold", size)
    xx = x
    for col, w, al in zip(cols, widths, aligns):
        (c.drawRightString(xx + w - 4, y, col) if al == "R" else c.drawString(xx + 2, y, col))
        xx += w
    c.line(x, y - 4, x + sum(widths), y - 4)
    c.setFont("Helvetica", size)
    for r in rows:
        y -= row_h
        xx = x
        for v, w, al in zip(r, widths, aligns):
            (c.drawRightString(xx + w - 4, y, str(v)) if al == "R" else c.drawString(xx + 2, y, str(v)))
            xx += w
    c.line(x, y - 5, x + sum(widths), y - 5)
    return y - 5


def fmt_money(v, dec=2):
    return f"${v:,.{dec}f}"


def write_quotes(qd: dict, folder: Path):
    folder.mkdir(parents=True, exist_ok=True)
    q, pr = qd["q"], qd["pr"]
    desc = {s: v[0] for s, v in QUOTE_ITEMS.items()}
    # --- Northfield: PDF quotation Q-4471 ---------------------------------
    c, (W, H) = _pdf_canvas(folder / "Northfield_Steel_Q-4471.pdf", "Quotation Q-4471")
    c.setFont("Helvetica-Bold", 16)
    c.drawString(40, H - 50, "NORTHFIELD STEEL SUPPLY")
    c.setFont("Helvetica", 9)
    c.drawString(40, H - 64, SUP["S01"][3] + ", " + SUP["S01"][2] + ", India")
    c.drawString(40, H - 76, f"Contact: {SUP['S01'][5]}  |  {email_for('S01')}")
    c.setFont("Helvetica-Bold", 13)
    c.drawRightString(W - 40, H - 50, "QUOTATION")
    c.setFont("Helvetica", 9)
    for i, t in enumerate(["Quote no: Q-4471", "Date: 24 Nov 2026", "Valid until: 24 Dec 2026",
                           "Your ref: RFQ-RIS-2611-07"]):
        c.drawRightString(W - 40, H - 66 - 12 * i, t)
    c.drawString(40, H - 120, "To: Ridgeline Industrial Supply Pvt. Ltd., Purchasing Department")
    rows = []
    for s in QUOTE_ITEMS:
        p_ = pr["Northfield"][s]
        if s == "CBL-TIE-300":
            unit, price, per, line = "bag", p_ * 100, "per bag of 100", q[s] / 100 * p_ * 100
            qty_txt = f"{q[s] // 100:,} bags"
        else:
            unit, price, per, line = "pc", p_, "per pc", q[s] * p_
            qty_txt = f"{q[s]:,} pcs"
        rows.append([s, desc[s][:34], qty_txt, f"{price:,.3f}" if price < 1 else f"{price:,.2f}", per,
                     f"{QUOTE_MOQ['Northfield'][s]:,}", f"{line:,.2f}"])
    y = _pdf_table(c, 40, H - 150, ["Item", "Description", "Qty", "Unit price", "Price unit", "MOQ", "Amount USD"],
                   [72, 160, 62, 55, 75, 42, 64], rows, ["L", "L", "R", "R", "L", "R", "R"], size=8)
    c.setFont("Helvetica-Bold", 10)
    c.drawRightString(W - 40, y - 18, f"Total USD {qd['totals']['Northfield']:,.2f}")
    c.setFont("Helvetica", 9)
    for i, t in enumerate(["Delivery: 10 working days from receipt of PO, ex-works Chennai.",
                           "Payment terms: Net 60 days from invoice date.",
                           "Prices in USD, excluding taxes and freight. Cable ties are sold in bags of 100.",
                           "MOQ per item as shown. Thank you for the opportunity to quote."]):
        c.drawString(40, y - 50 - 13 * i, t)
    c.showPage()
    c.save()
    # --- Harbor: Excel quote ----------------------------------------------------
    rows = []
    for s in QUOTE_ITEMS:
        p_ = pr["Harbor"][s]
        if s in ("WSH-M10", "CBL-TIE-300"):
            price, per = round(p_ * 100, 2), "100"
            ext = q[s] / 100 * price
        else:
            price, per = p_, "1"
            ext = q[s] * p_
        rows.append({"Part No": s, "Description": desc[s], "Qty req.": q[s], "UOM": "PC",
                     "Price": price, "Per": per, "MOQ": QUOTE_MOQ["Harbor"][s], "Ext. price": round(ext, 2)})
    df = pd.DataFrame(rows)
    path = folder / "Harbor_Industrial_Quote.xlsx"
    with pd.ExcelWriter(path, engine="xlsxwriter") as xw:
        wb = xw.book
        wb.set_properties({"title": "Harbor quote", "author": "Harbor Industrial Supply", "created": FIXED_TS})
        ws = wb.add_worksheet("Quotation")
        b = wb.add_format({"bold": True, "font_size": 14})
        hdr = wb.add_format({"bold": True, "bg_color": "#DCE6F1", "border": 1})
        money = wb.add_format({"num_format": "#,##0.00"})
        money3 = wb.add_format({"num_format": "#,##0.000"})
        ws.write(0, 0, "Harbor Industrial Supply", b)
        ws.write(1, 0, SUP["S02"][3] + ", Mumbai")
        ws.write(3, 0, "Quotation no.")
        ws.write(3, 1, "HIS-Q-26-1187")
        ws.write(4, 0, "Date")
        ws.write(4, 1, "25-Nov-2026")
        ws.write(5, 0, "Customer")
        ws.write(5, 1, "Ridgeline Industrial Supply")
        ws.write(6, 0, "LT")
        ws.write(6, 1, "7d")
        ws.write(7, 0, "Terms")
        ws.write(7, 1, "45 days net")
        for j, col in enumerate(df.columns):
            ws.write(9, j, col, hdr)
        for i, r in enumerate(df.itertuples(index=False)):
            for j, v in enumerate(r):
                fmt = (money3 if isinstance(v, float) and v < 1 else money) if df.columns[j] in ("Price", "Ext. price") else None
                ws.write(10 + i, j, v, fmt) if fmt else ws.write(10 + i, j, v)
        tr = 10 + len(df)
        ws.write(tr, 6, "TOTAL", hdr)
        ws.write_formula(tr, 7, f"=SUM(H11:H{tr})", money, qd["totals"]["Harbor"])
        ws.write(tr + 2, 0, "Washers and cable ties priced per pack/bag of 100 (see 'Per'). Prices USD ex-works Mumbai.")
        for j, w in enumerate([14, 34, 10, 6, 10, 6, 8, 12]):
            ws.set_column(j, j, w)
    # --- Kestrel: e-mail text ------------------------------------------------
    lines = []
    for s in QUOTE_ITEMS:
        p_ = pr["Kestrel"][s]
        ptxt = f"USD {p_:.3f}/pc" if p_ < 1 else f"USD {p_:.2f}/pc"
        lines.append(f"  {s:<12} {desc[s]:<34} qty {q[s]:>6,}  {ptxt:<16} MOQ {QUOTE_MOQ['Kestrel'][s]:,}")
    body = f"""From: Mark Ellison <{email_for('S07')}>
To: purchasing@ridgeline-demo.com
Date: Wed, 25 Nov 2026 16:42:10 +0530
Subject: RE: RFQ-RIS-2611-07 - 12 items

Hi team,

Thanks for the RFQ. Please find our best prices below for the quantities you asked for.

{chr(10).join(lines)}

Delivery: approx. 3 weeks from PO.
Payment: 30 days net from invoice.
Prices in USD, ex-works Bengaluru, valid till end of December. Please note our MOQs - on the
M10 hex bolts we can only run 5,000 pcs minimum.

Total for your quantities: USD {qd['totals']['Kestrel']:,.2f}

Best regards,
Mark Ellison
Key Accounts, Kestrel Fasteners Ltd
{SUP['S07'][3]}, Bengaluru
"""
    (folder / "Kestrel_Fasteners_quote_email.txt").write_text(body, encoding="utf-8")


# ---------------------------------------------------------------------------
# 13. invoices/ (F23): 6 text PDFs, 2 with deliberate mismatches
# ---------------------------------------------------------------------------
INVOICE_SUPPLIERS = ["S04", "S08", "S01", "S12", "S05", "S13"]   # price error on S08, qty error on S01


def pick_invoices(po: pd.DataFrame, p: pd.DataFrame) -> list[dict]:
    rng = rng_for("invoices")
    out = []
    recent = po[(po.status == "Closed") & (po.received_date.notna())]
    recent = recent[pd.to_datetime(recent.received_date) >= "2026-10-01"]
    for k, sid in enumerate(INVOICE_SUPPLIERS):
        g = recent[recent.supplier_id == sid]
        sizes = g.groupby("po_number").size()
        if sid == "S01":     # needs a short-received line
            shorts = g[g.received_qty < g.qty].po_number.unique()
            if len(shorts) == 0:
                shorts = po[(po.supplier_id == sid) & (po.received_qty < po.qty) & (po.status == "Closed")].po_number.unique()[-1:]
            pon = shorts[-1]
        else:
            full = [x for x in sizes.index if (g[g.po_number == x].received_qty == g[g.po_number == x].qty).all()]
            full = sorted(full, key=lambda x: (-sizes[x], x))
            pon = full[0]
        lines = po[po.po_number == pon].copy()
        recv_date = pd.to_datetime(lines.received_date).max().date()
        inv_lines = []
        for r in lines.itertuples():
            qty = int(r.received_qty)
            price = r.unit_price
            if sid == "S01" and r.received_qty < r.qty:
                qty = int(r.qty)                     # billed full ordered qty, only part received
            inv_lines.append(dict(sku=r.sku, description=p.loc[r.sku, "description"], qty=qty, unit_price=price))
        if sid == "S08":                             # one line 6.0% above PO price
            ok = [k for k, l in enumerate(inv_lines) if abs(round(l["unit_price"] * 1.06, 2) / l["unit_price"] - 1.06) < 0.0004]
            j = max(ok or range(len(inv_lines)), key=lambda k: inv_lines[k]["unit_price"])
            inv_lines[j]["unit_price"] = round(inv_lines[j]["unit_price"] * 1.06, 2)
        prefix = {"S04": "BLB/26-27/", "S08": "ME-INV-", "S01": "NSS-", "S12": "DSG/2026/", "S05": "OH-", "S13": "SGEW/"}[sid]
        num = f"{prefix}{int(rng.integers(1100, 9800))}"
        out.append(dict(supplier_id=sid, invoice_number=num, po_number=pon,
                        invoice_date=recv_date + dt.timedelta(days=int(rng.integers(1, 5))), lines=inv_lines))
    return out


def write_invoices(invs: list[dict], folder: Path):
    folder.mkdir(parents=True, exist_ok=True)
    for inv in invs:
        sid = inv["supplier_id"]
        name = SUP[sid][1]
        fname = f"{name.replace(' & ', '_').replace(' ', '_').replace('.', '')}_{inv['invoice_number'].replace('/', '-')}.pdf"
        c, (W, H) = _pdf_canvas(folder / fname, f"Invoice {inv['invoice_number']}")
        c.setFont("Helvetica-Bold", 15)
        c.drawString(40, H - 50, name.upper())
        c.setFont("Helvetica", 9)
        c.drawString(40, H - 64, f"{SUP[sid][3]}, {SUP[sid][2]}, {SUP[sid][4]}")
        c.drawString(40, H - 76, f"Accounts: {email_for(sid).replace(email_for(sid).split('@')[0], 'accounts')}")
        c.setFont("Helvetica-Bold", 14)
        c.drawRightString(W - 40, H - 50, "TAX INVOICE")
        c.setFont("Helvetica", 9)
        due_days = int(SUP[sid][6].split()[1])
        for i, t in enumerate([f"Invoice no: {inv['invoice_number']}",
                               f"Invoice date: {inv['invoice_date']:%d %b %Y}",
                               f"Your PO: {inv['po_number']}",
                               f"Payment terms: {SUP[sid][6]} (due {inv['invoice_date'] + dt.timedelta(days=due_days):%d %b %Y})"]):
            c.drawRightString(W - 40, H - 66 - 12 * i, t)
        c.drawString(40, H - 125, "Bill to: Ridgeline Industrial Supply Pvt. Ltd.")
        c.drawString(40, H - 137, "Accounts Payable, Plot 22, Sector 7, Chakan Industrial Area, Pune 410501, India")
        rows = []
        total = 0.0
        for k, l in enumerate(inv["lines"], 1):
            amt = round(l["qty"] * l["unit_price"], 2)
            total += amt
            up = f"{l['unit_price']:,.4f}" if l["unit_price"] < 1 else f"{l['unit_price']:,.2f}"
            rows.append([k, l["sku"], l["description"][:36], f"{l['qty']:,}", up, f"{amt:,.2f}"])
        y = _pdf_table(c, 40, H - 170, ["#", "Item", "Description", "Qty", "Unit price", "Amount USD"],
                       [22, 82, 200, 55, 70, 86], rows, ["L", "L", "L", "R", "R", "R"])
        c.setFont("Helvetica-Bold", 10)
        c.drawRightString(W - 40, y - 18, f"Total due USD {total:,.2f}")
        c.setFont("Helvetica", 8)
        c.drawString(40, y - 50, "Amounts in USD. Goods supplied against the purchase order quoted above.")
        c.drawString(40, y - 62, "Please quote the invoice number with your payment.")
        c.showPage()
        c.save()
        inv["file"] = fname
        inv["total"] = round(total, 2)


# ---------------------------------------------------------------------------
# 14. inventory_last_week.xlsx (F20 week-over-week story)
# ---------------------------------------------------------------------------
WOW_VALUE_DROP = 0.018            # stock value fell 1.8% this week, mostly warehouse A
WOW_A_SHARE = 0.75


def build_inventory_last_week(inv: pd.DataFrame, sales: pd.DataFrame) -> pd.DataFrame:
    rng = rng_for("last_week")
    lw = inv.copy()
    wk = sales[(pd.to_datetime(sales.date) > pd.Timestamp(LAST_WEEK))].groupby("sku").qty.sum()
    # week sales go back to the row that sells the item
    sell_row = {}
    for i, r in lw.iterrows():
        if r.avg_daily_usage > 0 and (r.sku not in sell_row or r.avg_daily_usage > lw.loc[sell_row[r.sku], "avg_daily_usage"]):
            sell_row[r.sku] = i
    lw["week_sales"] = 0
    for s, q in wk.items():
        if s in sell_row:
            lw.loc[sell_row[s], "week_sales"] = int(q)
    value = (inv.on_hand * inv.unit_cost).sum()
    drop = value / (1 - WOW_VALUE_DROP) - value
    target_delta = {"A": drop * WOW_A_SHARE, "B": drop * (1 - WOW_A_SHARE) * 0.6, "C": drop * (1 - WOW_A_SHARE) * 0.4}
    lw["receipt"] = 0
    for wh, dlt in target_delta.items():
        m = (lw.warehouse == wh) & (lw.week_sales > 0) & (lw.kind == "normal")
        sales_val = (lw.week_sales * lw.unit_cost)[lw.warehouse == wh].sum()
        need = sales_val - dlt                       # value received this week
        idx = list(rng.permutation(lw.index[m]))
        for i in idx:
            if need <= 0:
                break
            cap = lw.loc[i, "on_hand"] * 0.7
            qty = int(min(cap, need / lw.loc[i, "unit_cost"]))
            if qty <= 0:
                continue
            lw.loc[i, "receipt"] = qty
            need -= qty * lw.loc[i, "unit_cost"]
    lw["on_hand"] = lw.on_hand + lw.week_sales - lw.receipt
    # last week only BRG-6204 was below minimum (F20: "rose from 1 to 3")
    for i, r in lw.iterrows():
        if r.sku == "BRG-6204":
            continue
        if r.on_hand < r.min_qty:
            lw.loc[i, "on_hand"] = int(r.min_qty + max(2, r.min_qty * 0.1))
    # the fix above added value: take it back from big warehouse-A rows so the change stays -1.8%
    target = value / (1 - WOW_VALUE_DROP)
    for i in lw[(lw.warehouse == "A") & (lw.kind == "normal")].assign(v=lw.on_hand * lw.unit_cost).sort_values("v", ascending=False).index:
        diff = (lw.on_hand * lw.unit_cost).sum() - target
        if abs(diff) < lw.loc[i, "unit_cost"]:
            continue
        room = int(lw.loc[i, "on_hand"] - lw.loc[i, "min_qty"] - 5) if diff > 0 else 10 ** 6
        dq = int(np.sign(diff)) * min(abs(int(diff / lw.loc[i, "unit_cost"])), max(room, 0))
        lw.loc[i, "on_hand"] -= dq
    lw["last_movement_date"] = [min(d, LAST_WEEK - dt.timedelta(days=int(rng.integers(0, 4))))
                                if d > LAST_WEEK else d for d in lw.last_movement_date]
    return lw.drop(columns=["week_sales", "receipt"])


# ---------------------------------------------------------------------------
# 15. suppliers_messy.csv (60 records, F19) and item_master_messy.xlsx (600 rows, F02)
# ---------------------------------------------------------------------------
def _messy_address(addr: str, rng, style: int) -> str:
    a = addr
    if style == 1:
        a = a.upper()
    elif style == 2:
        a = a.replace("Road", "Rd").replace("Industrial", "Indl.").replace("Estate", "Est.")
    elif style == 3:
        a = "  " + a.replace(", ", ",  ") + " "
    elif style == 4:
        a = a.replace(",", "").replace("No. ", "#")
    return a


CITY_VARIANTS = {"Bengaluru": ["Bengaluru", "Bangalore", "BANGALORE"], "Mumbai": ["Mumbai", "Bombay", "MUMBAI"],
                 "Chennai": ["Chennai", "CHENNAI", "Chennai "], "Pune": ["Pune", "PUNE", "Poona"],
                 "Stuttgart": ["Stuttgart", "STUTTGART"]}
COUNTRY_VARIANTS = {"India": ["India", "INDIA", "IN", "india ", "Ind"], "Germany": ["Germany", "DE", "Deutschland"]}
PAIR_RECORDS = {   # the five low-confidence look-alikes (F19)
    "Bright Line Bearings Co.": ("18 Guindy Industrial Estate, Unit 9", "Chennai"),
    "Delta Seal Co": ("Plot 4, GIDC Odhav", "Ahmedabad"),
    "Sri Ganesh Engineering": ("Survey 87, Aji GIDC", "Rajkot"),
}


def build_suppliers_messy(vend: dict) -> pd.DataFrame:
    rng = rng_for("suppliers_messy")
    rows = []
    for sid, recs in vend.items():
        _, name, city, addr, country, *_ = SUP[sid]
        for k, (rid, mname, _) in enumerate(recs):
            if mname in PAIR_RECORDS:
                a, cty = PAIR_RECORDS[mname]
            else:
                a = addr if k == 0 else _messy_address(addr, rng, int(rng.integers(1, 5)))
                cty = city if k == 0 else str(rng.choice(CITY_VARIANTS.get(city, [city, city.upper()])))
            ctry = country if k == 0 else str(rng.choice(COUNTRY_VARIANTS[country]))
            rows.append(dict(record_id=rid, name=mname, address=a, city=cty, country=ctry))
    df = pd.DataFrame(rows).sort_values("record_id").reset_index(drop=True)
    assert len(df) == 60
    return df


TYPOS = {"Bearing": "Bearnig", "Hydraulic": "Hydralic", "Gasket": "Gaskit", "coupling": "coupleing",
         "Coupling": "Coupleing", "Sprocket": "Sprocet", "washer": "washr", "pulley": "pullley",
         "Contactor": "Contacter", "Motor": "Moter", "Filter": "Fliter", "chain": "chian", "seal": "seel",
         "bolt": "blot", "Pump": "Pmup"}
UOM_MESSY = {"EA": ["pcs", "PC", "Each", "ea.", "Nos", "pc"], "KG": ["KGS", "kg", "Kilo"], "M": ["mtr", "meter", "MTR", "Mtr"]}


def _uom_for(sku, desc):
    if sku.startswith(("HYD-HOSE", "CBL-1", "CBL-2", "CBL-4")) or "per m" in desc:
        return "M"
    if sku.startswith(("LUB-", "HYD-OIL")):
        return "KG"
    return "EA"


def build_item_master_messy(p: pd.DataFrame) -> pd.DataFrame:
    rng = rng_for("item_master")
    base = [dict(sku=s, description=p.loc[s, "description"], category=p.loc[s, "category"],
                 uom=_uom_for(s, p.loc[s, "description"]), unit_cost=float(p.loc[s, "unit_cost"])) for s in p.index]
    # 160 items in the master that Ridgeline does not stock (old or quoted-only items)
    have = set(p.index)
    extra = []
    for cat in CAT_COUNTS:
        for sku, desc, cost in _pool(cat, rng):
            if sku not in have and len(extra) < 160:
                extra.append(dict(sku=sku, description=desc, category=cat, uom=_uom_for(sku, desc),
                                  unit_cost=round(float(cost), 3 if cost < 1 else 2)))
                have.add(sku)
    k = 0
    while len(extra) < 160:
        k += 1
        for m in (8, 10, 12, 16):
            if len(extra) < 160:
                L = 100 + 10 * k
                extra.append(dict(sku=f"HX-M{m}-{L:03d}", description=f"Hex bolt M{m}x{L} 8.8 zinc",
                                  category="Fasteners", uom="EA", unit_cost=round(0.01 * m * (1 + L / 60), 3)))
    items = base + extra                         # 554 unique items
    assert len(items) == 554, len(items)
    df = pd.DataFrame(items)
    df["weight_kg"] = np.round(np.minimum(np.maximum(df.unit_cost * rng.uniform(0.01, 0.05, len(df)), 0.001), 250), 3)
    df["last_updated"] = [dt.date(2019, 1, 1) + dt.timedelta(days=int(x)) for x in rng.integers(0, 2500, len(df))]
    df["flag"] = ""
    # --- duplicates: 38 groups, 84 rows (30 pairs + 8 triples) -------------
    dup_src = ["BRG-6204"] + [s for s in rng.permutation(df.sku[df.sku != "BRG-6204"].tolist())[:37]]
    dups = []
    same_sku = set(range(8, 8 + 6))          # 6 duplicate rows repeat the SKU exactly (57 SKU fixes in F02)
    for gi, s in enumerate(dup_src):
        n_extra = 2 if gi < 8 else 1
        r0 = df[df.sku == s].iloc[0].to_dict()
        for e in range(n_extra):
            r = dict(r0)
            if s == "BRG-6204":
                r["sku"] = ["BRG 6204", "brg 6204 "][e]
                if e == 0:
                    r["unit_cost"] = 3.85
            else:
                style = 3 if gi in same_sku else int(rng.integers(0, 3))
                r["sku"] = [s.replace("-", " "), s.lower(), s + " ", s][style]
                if style == 3:
                    r["description"] = r["description"].upper()
            if 0 < gi <= 5 and e == 0:             # 6 groups with a cost conflict
                r["unit_cost"] = round(r["unit_cost"] * float(rng.choice([1.02, 1.05, 0.97])), 3)
            r["flag"] = "dup"
            dups.append(r)
    df = pd.concat([df, pd.DataFrame(dups)], ignore_index=True)
    assert len(df) == 600
    df = df.iloc[rng.permutation(len(df))].reset_index(drop=True)
    # pin the three rows F02 spot-checks (Excel rows 214, 377, 488 = index 212, 375, 486)
    def move(idx_from, idx_to):
        order = list(range(len(df)))
        order[idx_from], order[idx_to] = order[idx_to], order[idx_from]
        return df.iloc[order].reset_index(drop=True)
    df = move(int(df.index[df.sku == "brg 6204 "][0]), 212)
    kg_rows = [i for i in df.index if df.loc[i, "uom"] == "KG" and df.loc[i, "flag"] == "" and i not in (212,)]
    df = move(kg_rows[0], 375)
    cand = [i for i in df.index if df.loc[i, "flag"] == "" and i not in (212, 375)]
    df = move(cand[5], 486)
    protected = {212, 375, 486}
    # --- SKU formatting problems on 17 non-duplicate rows (57 incl. duplicate variants)
    clean = [i for i in df.index if df.loc[i, "flag"] == "" and i not in protected]
    clean = list(rng.permutation(clean))
    for i in clean[:17]:
        s = df.loc[i, "sku"]
        df.loc[i, "sku"] = [s.lower(), " " + s, s + "  ", s.lower() + " "][int(rng.integers(0, 4))]
    # --- units: 187 non-standard spellings + 10 BOX/ROLL ---------------------
    pool_u = [i for i in df.index if i not in protected]
    pool_u = list(rng.permutation(pool_u))
    df.loc[375, "uom"] = "Kilo"
    nonstd = 1
    rr = {}
    for i in pool_u:
        if nonstd >= 187:
            break
        u = df.loc[i, "uom"]
        rr[u] = rr.get(u, -1) + 1
        df.loc[i, "uom"] = UOM_MESSY[u][rr[u] % len(UOM_MESSY[u])]
        nonstd += 1
    rest = [i for i in pool_u if df.loc[i, "uom"] in ("EA", "KG", "M") and df.loc[i, "category"] in ("Fasteners", "Electrical", "Seals")]
    for i in rest[:10]:
        df.loc[i, "uom"] = "BOX" if df.loc[i, "category"] != "Electrical" or "Cable tie" in df.loc[i, "description"] else "ROLL"
    # --- typos in 46 descriptions -----------------------------------------------
    n = 0
    for i in rng.permutation(df.index):
        if n >= 46 or i in protected:
            continue
        d = df.loc[i, "description"]
        for good, bad in TYPOS.items():
            if good in d:
                df.loc[i, "description"] = d.replace(good, bad, 1)
                n += 1
                break
    # --- 21 missing costs (incl. Excel row 488), 9 missing categories --------------
    df["unit_cost"] = df.unit_cost.astype(object)
    miss = [486] + [i for i in rng.permutation(df.index) if i not in protected][:20]
    df.loc[miss, "unit_cost"] = None
    miss_c = [i for i in rng.permutation(df.index) if i not in protected and i not in miss][:9]
    df.loc[miss_c, "category"] = None
    return df.drop(columns=["flag"])


# ---------------------------------------------------------------------------
# 16. erp_exports/ - the same data laid out like SAP, Oracle, Dynamics 365 BC, NetSuite
# ---------------------------------------------------------------------------
SAP_SLOC = {"A": ("0001", "WH-A Main store"), "B": ("0002", "WH-B Fast movers"), "C": ("0003", "WH-C Overflow")}


def write_erp_exports(inv: pd.DataFrame, po: pd.DataFrame, p: pd.DataFrame, folder: Path):
    rng = rng_for("erp")
    folder.mkdir(parents=True, exist_ok=True)
    vend_no = {sid: f"3000{int(sid[1:]):02d}" for sid in SUP}
    # SAP MB52 - warehouse stocks of material
    mb52 = pd.DataFrame({
        "Material": inv.sku, "Material Description": inv.description, "Plant": "1000",
        "Name 1": "Ridgeline Pune DC", "Storage Location": inv.warehouse.map(lambda w: SAP_SLOC[w][0]),
        "Descr. of Storage Loc.": inv.warehouse.map(lambda w: SAP_SLOC[w][1]), "Material Type": "HAWA",
        "Base Unit of Measure": [_uom_for(s, d).replace("EA", "PC") for s, d in zip(inv.sku, inv.description)],
        "Unrestricted": inv.on_hand, "Currency": "USD",
        "Value Unrestricted": np.round(inv.on_hand * inv.unit_cost, 2),
        "Transit and Transfer": 0, "In Quality Insp.": 0, "Blocked": 0})
    qi = rng.choice(len(mb52), 9, replace=False)
    mb52.loc[qi, "In Quality Insp."] = [int(max(1, x)) for x in mb52.loc[qi, "Unrestricted"] * 0.05]
    mb52 = mb52.sort_values(["Material", "Storage Location"]).reset_index(drop=True)
    write_xlsx(folder / "sap_mb52.xlsx", {"Sheet1": mb52})
    # SAP ME2N - purchase orders by PO number
    po2 = po.copy()
    po2["item"] = po2.groupby("po_number").cumcount() * 10 + 10
    open_q = np.where(po2.status == "Closed", 0, po2.qty - po2.received_qty)
    me2n = pd.DataFrame({
        "Purchasing Document": po2.po_number.str.replace("PO-", "45000", regex=False),
        "Item": po2["item"], "Purchasing Doc. Type": "NB", "Purch. Organization": "1000", "Purchasing Group": "P01",
        "Document Date": po2.order_date,
        "Supplier/Supplying Plant": [f"{vend_no[s]} {SUP[s][1]}" for s in po2.supplier_id],
        "Material": po2.sku, "Short Text": po2.sku.map(p.description), "Plant": "1000",
        "Order Quantity": po2.qty, "Order Unit": "PC", "Net Price": po2.unit_price, "Currency": "USD", "Per": 1,
        "Delivery Date": po2.promised_date, "Still to be delivered (qty)": open_q,
        "Still to be delivered (value)": np.round(open_q * po2.unit_price, 2),
        "Deletion Indicator": "", "Delivery Completed": np.where(po2.status == "Closed", "X", "")})
    write_xlsx(folder / "sap_me2n.xlsx", {"Sheet1": me2n}, date_cols=("Document Date", "Delivery Date"))
    # Oracle Fusion OTBI-style reports
    org = {"A": "RIS_WH_A", "B": "RIS_WH_B", "C": "RIS_WH_C"}
    oh = pd.DataFrame({"Organization Code": inv.warehouse.map(org), "Item Number": inv.sku,
                       "Item Description": inv.description, "Item Category": inv.category, "Subinventory": "STORES",
                       "Primary UOM": "Each", "On-hand Quantity": inv.on_hand, "Item Cost": inv.unit_cost,
                       "Extended Value": np.round(inv.on_hand * inv.unit_cost, 2), "Currency Code": "USD",
                       "Last Transaction Date": inv.last_movement_date})
    write_xlsx(folder / "oracle_otbi_onhand_quantity.xlsx", {"On-hand Quantity Report": oh},
               date_cols=("Last Transaction Date",))
    ostat = {"Closed": "Closed for Receiving", "Open": "Open", "Partially received": "Open"}
    opo = pd.DataFrame({"Procurement BU": "Ridgeline BU", "Order": po2.po_number.str.replace("PO-", "RIS-PO-", regex=False),
                        "Line": po2["item"] // 10, "Schedule": 1, "Supplier": po2.supplier_id.map(lambda s: SUP[s][1]),
                        "Supplier Number": po2.supplier_id.map(lambda s: f"SUP-{int(s[1:]):04d}"),
                        "Supplier Site": po2.supplier_id.map(lambda s: SUP[s][2].upper()),
                        "Item": po2.sku, "Item Description": po2.sku.map(p.description),
                        "Ordered Quantity": po2.qty, "Received Quantity": po2.received_qty, "Price": po2.unit_price,
                        "Currency": "USD", "Ordered Date": po2.order_date, "Promised Delivery Date": po2.promised_date,
                        "Last Receipt Date": po2.received_date, "Schedule Status": po2.status.map(ostat)})
    write_xlsx(folder / "oracle_otbi_purchase_order_schedules.xlsx", {"PO Schedules": opo},
               date_cols=("Ordered Date", "Promised Delivery Date", "Last Receipt Date"))
    # Dynamics 365 Business Central "Open in Excel" exports
    bcv = {sid: f"V{int(sid[1:]) * 10 + 10000}" for sid in SUP}
    last_sup = po.sort_values("order_date").groupby("sku").supplier_id.last()
    g = inv.groupby("sku").agg(Description=("description", "first"), Inventory=("on_hand", "sum"),
                               unit_cost=("unit_cost", "first"), rp=("min_qty", "sum"), mx=("max_qty", "sum"),
                               lt=("lead_time_days", "max")).reset_index()
    bci = pd.DataFrame({"No.": g.sku, "Description": g.Description, "Type": "Inventory", "Inventory": g.Inventory,
                        "Base Unit of Measure": "PCS", "Unit Cost": g.unit_cost,
                        "Vendor No.": g.sku.map(lambda s: bcv.get(last_sup.get(s, ""), "")),
                        "Reorder Point": g.rp, "Maximum Inventory": g.mx, "Lead Time Calculation": g["lt"].map(lambda x: f"{x}D"),
                        "Replenishment System": "Purchase"})
    write_xlsx(folder / "dynamics_bc_items.xlsx", {"Items": bci})
    op = po2[po2.status != "Closed"]
    bcl = pd.DataFrame({"Document Type": "Order", "Document No.": op.po_number.str.replace("PO-", "PO1", regex=False),
                        "Line No.": op["item"] * 1000, "Buy-from Vendor No.": op.supplier_id.map(bcv), "Type": "Item",
                        "No.": op.sku, "Location Code": "PUNE", "Description": op.sku.map(p.description),
                        "Quantity": op.qty, "Outstanding Quantity": op.qty - op.received_qty,
                        "Unit of Measure Code": "PCS", "Direct Unit Cost Excl. VAT": op.unit_price,
                        "Line Amount Excl. VAT": np.round(op.qty * op.unit_price, 2),
                        "Expected Receipt Date": op.promised_date})
    write_xlsx(folder / "dynamics_bc_purchase_lines.xlsx", {"Purchase Lines": bcl}, date_cols=("Expected Receipt Date",))
    # NetSuite saved searches (CSV)
    loc = {"A": "Ridgeline : Warehouse A", "B": "Ridgeline : Warehouse B", "C": "Ridgeline : Warehouse C"}
    ids = {s: 1000 + i for i, s in enumerate(sorted(inv.sku.unique()))}
    nsi = pd.DataFrame({"Internal ID": inv.sku.map(ids), "Name": inv.sku, "Display Name": inv.description,
                        "Type": "Inventory Item", "Location": inv.warehouse.map(loc), "Location On Hand": inv.on_hand,
                        "Location Average Cost": inv.unit_cost, "Location Reorder Point": inv.min_qty,
                        "Location Preferred Stock Level": inv.max_qty, "Location Lead Time": inv.lead_time_days,
                        "Preferred Vendor": inv.sku.map(lambda s: SUP[last_sup[s]][1] if s in last_sup else "")})
    nsi.to_csv(folder / "netsuite_inventory_saved_search.csv", index=False)
    nstat = {"Closed": "Fully Billed", "Open": "Pending Receipt", "Partially received": "Partially Received"}
    nsp = pd.DataFrame({"Date": pd.to_datetime(po2.order_date).dt.strftime("%m/%d/%Y"),
                        "Document Number": po2.po_number.str.replace("PO-", "PO", regex=False),
                        "Vendor": po2.supplier_id.map(lambda s: SUP[s][1]), "Item": po2.sku,
                        "Quantity": po2.qty, "Quantity Fulfilled/Received": po2.received_qty, "Item Rate": po2.unit_price,
                        "Amount": np.round(po2.qty * po2.unit_price, 2),
                        "Expected Receipt Date": pd.to_datetime(po2.promised_date).dt.strftime("%m/%d/%Y"),
                        "Status": po2.status.map(nstat)})
    nsp.to_csv(folder / "netsuite_purchase_orders_saved_search.csv", index=False)


# ---------------------------------------------------------------------------
# 17. Props for the "why it matters" scenes (F16 old_sop_pack, F20 Monday report) - fictional
# ---------------------------------------------------------------------------
def _write_min_pptx(path: Path, slides: list[list[tuple[str, int, bool]]]):
    """Tiny valid .pptx without python-pptx: each slide = list of (text, font size pt, bold)."""
    A = 'xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"'
    R = 'xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"'
    P = 'xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"'
    hdr = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n'
    rel = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'
    ct = 'application/vnd.openxmlformats-officedocument.presentationml'
    empty_tree = ('<p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>'
                  '<p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/>'
                  '<a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>')
    colors = "".join(f'<a:{n}><a:srgbClr val="{v}"/></a:{n}>' for n, v in
                     [("dk2", "44546A"), ("lt2", "E7E6E6"), ("accent1", "C8641E"), ("accent2", "ED7D31"),
                      ("accent3", "A5A5A5"), ("accent4", "FFC000"), ("accent5", "5B9BD5"), ("accent6", "70AD47"),
                      ("hlink", "0563C1"), ("folHlink", "954F72")])
    solid = '<a:solidFill><a:schemeClr val="phClr"/></a:solidFill>'
    theme = (hdr + f'<a:theme {A} name="Plain"><a:themeElements><a:clrScheme name="Plain">'
             '<a:dk1><a:srgbClr val="000000"/></a:dk1><a:lt1><a:srgbClr val="FFFFFF"/></a:lt1>' + colors +
             '</a:clrScheme><a:fontScheme name="Plain"><a:majorFont><a:latin typeface="Calibri"/><a:ea typeface=""/>'
             '<a:cs typeface=""/></a:majorFont><a:minorFont><a:latin typeface="Calibri"/><a:ea typeface=""/>'
             '<a:cs typeface=""/></a:minorFont></a:fontScheme><a:fmtScheme name="Plain"><a:fillStyleLst>' + solid * 3 +
             '</a:fillStyleLst><a:lnStyleLst>' + ('<a:ln w="6350">' + solid + '</a:ln>') * 3 +
             '</a:lnStyleLst><a:effectStyleLst>' + '<a:effectStyle><a:effectLst/></a:effectStyle>' * 3 +
             '</a:effectStyleLst><a:bgFillStyleLst>' + solid * 3 + '</a:bgFillStyleLst></a:fmtScheme>'
             '</a:themeElements></a:theme>')
    master = (hdr + f'<p:sldMaster {A} {R} {P}><p:cSld><p:spTree>{empty_tree}</p:spTree></p:cSld>'
              '<p:clrMap bg1="lt1" tx1="dk1" bg2="lt2" tx2="dk2" accent1="accent1" accent2="accent2" accent3="accent3" '
              'accent4="accent4" accent5="accent5" accent6="accent6" hlink="hlink" folHlink="folHlink"/>'
              '<p:sldLayoutIdLst><p:sldLayoutId id="2147483649" r:id="rId1"/></p:sldLayoutIdLst></p:sldMaster>')
    layout = (hdr + f'<p:sldLayout {A} {R} {P} type="blank" preserve="1"><p:cSld name="Blank"><p:spTree>{empty_tree}'
              '</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sldLayout>')

    def esc(t):
        return t.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")

    def slide_xml(items):
        shapes, y = "", 500000
        for k, (txt, sz, b) in enumerate(items):
            h = int(sz * 12700 * 1.9)
            shapes += (f'<p:sp><p:nvSpPr><p:cNvPr id="{k + 2}" name="TextBox {k + 1}"/><p:cNvSpPr txBox="1"/><p:nvPr/>'
                       f'</p:nvSpPr><p:spPr><a:xfrm><a:off x="600000" y="{y}"/><a:ext cx="10900000" cy="{h}"/></a:xfrm>'
                       '<a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr><p:txBody><a:bodyPr wrap="square"/>'
                       f'<a:lstStyle/><a:p><a:r><a:rPr lang="en-US" sz="{sz * 100}" b="{1 if b else 0}"/>'
                       f'<a:t>{esc(txt)}</a:t></a:r></a:p></p:txBody></p:sp>')
            y += h + 150000
        return (hdr + f'<p:sld {A} {R} {P}><p:cSld><p:spTree>{empty_tree}{shapes}</p:spTree></p:cSld>'
                '<p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>')

    n = len(slides)
    files = {
        "[Content_Types].xml": hdr + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
        '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
        '<Default Extension="xml" ContentType="application/xml"/>'
        f'<Override PartName="/ppt/presentation.xml" ContentType="{ct}.presentation.main+xml"/>'
        f'<Override PartName="/ppt/slideMasters/slideMaster1.xml" ContentType="{ct}.slideMaster+xml"/>'
        f'<Override PartName="/ppt/slideLayouts/slideLayout1.xml" ContentType="{ct}.slideLayout+xml"/>'
        '<Override PartName="/ppt/theme/theme1.xml" ContentType="application/vnd.openxmlformats-officedocument.theme+xml"/>'
        + "".join(f'<Override PartName="/ppt/slides/slide{i}.xml" ContentType="{ct}.slide+xml"/>' for i in range(1, n + 1))
        + '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>'
        '</Types>',
        "_rels/.rels": hdr + f'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
        f'<Relationship Id="rId1" Type="{rel}/officeDocument" Target="ppt/presentation.xml"/>'
        '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" '
        'Target="docProps/core.xml"/></Relationships>',
        "docProps/core.xml": hdr + '<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" '
        'xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" '
        'xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>S&amp;OP November draft</dc:title>'
        '<dc:creator>Ridgeline Planning</dc:creator><dcterms:created xsi:type="dcterms:W3CDTF">2026-11-18T09:00:00Z'
        '</dcterms:created></cp:coreProperties>',
        "ppt/presentation.xml": hdr + f'<p:presentation {A} {R} {P}><p:sldMasterIdLst><p:sldMasterId id="2147483648" r:id="rId1"/>'
        '</p:sldMasterIdLst><p:sldIdLst>' + "".join(f'<p:sldId id="{255 + i}" r:id="rId{i + 2}"/>' for i in range(1, n + 1))
        + '</p:sldIdLst><p:sldSz cx="12192000" cy="6858000"/><p:notesSz cx="6858000" cy="9144000"/></p:presentation>',
        "ppt/_rels/presentation.xml.rels": hdr + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
        f'<Relationship Id="rId1" Type="{rel}/slideMaster" Target="slideMasters/slideMaster1.xml"/>'
        f'<Relationship Id="rId2" Type="{rel}/theme" Target="theme/theme1.xml"/>'
        + "".join(f'<Relationship Id="rId{i + 2}" Type="{rel}/slide" Target="slides/slide{i}.xml"/>' for i in range(1, n + 1))
        + '</Relationships>',
        "ppt/slideMasters/slideMaster1.xml": master,
        "ppt/slideMasters/_rels/slideMaster1.xml.rels": hdr + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
        f'<Relationship Id="rId1" Type="{rel}/slideLayout" Target="../slideLayouts/slideLayout1.xml"/>'
        f'<Relationship Id="rId2" Type="{rel}/theme" Target="../theme/theme1.xml"/></Relationships>',
        "ppt/slideLayouts/slideLayout1.xml": layout,
        "ppt/slideLayouts/_rels/slideLayout1.xml.rels": hdr + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
        f'<Relationship Id="rId1" Type="{rel}/slideMaster" Target="../slideMasters/slideMaster1.xml"/></Relationships>',
        "ppt/theme/theme1.xml": theme,
    }
    for i, items in enumerate(slides, 1):
        files[f"ppt/slides/slide{i}.xml"] = slide_xml(items)
        files[f"ppt/slides/_rels/slide{i}.xml.rels"] = (hdr + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
            f'<Relationship Id="rId1" Type="{rel}/slideLayout" Target="../slideLayouts/slideLayout1.xml"/></Relationships>')
    path.parent.mkdir(parents=True, exist_ok=True)
    with zipfile.ZipFile(path, "w", zipfile.ZIP_DEFLATED) as z:
        for name, data in files.items():
            zi = zipfile.ZipInfo(name, date_time=FIXED_TS.timetuple()[:6])
            zi.compress_type = zipfile.ZIP_DEFLATED
            z.writestr(zi, data.encode("utf-8"))


def write_props(inv, sales, po, ship):
    folder = PROPS / "old_sop_pack"
    folder.mkdir(parents=True, exist_ok=True)
    s = sales.copy()
    s["month"] = pd.to_datetime(s.date).dt.to_period("M").astype(str)
    s = s.merge(inv.drop_duplicates("sku")[["sku", "category"]], on="sku")
    dem = s[s.month >= "2026-06"].pivot_table(index="category", columns="month", values="qty", aggfunc="sum").reset_index()
    dem.columns = [str(c) for c in dem.columns]
    dem["Comment"] = ["check w/ sales", "", "June = Northline project??", "", "v2 numbers", "", "", "TBC"]
    write_xlsx(folder / "demand_v3_final.xlsx", {"demand": dem, "old_v2": dem.iloc[:5]})
    sc = inv[inv.warehouse == "A"].head(60)[["sku", "description", "on_hand", "min_qty"]].copy()
    sc["checked?"] = ["Y", "", "y", "N", ""] * 12
    sc["JM notes"] = ["", "", "recount", "", "ask Ravi"] * 12
    write_xlsx(folder / "stock_check_JM.xlsx", {"Sheet1": sc, "Sheet2": sc.head(10)})
    late = po[po.status != "Closed"].head(40)[["po_number", "supplier_id", "sku", "qty", "promised_date"]].copy()
    late["issue"] = ["late", "late", "short", "chased 2x", ""] * 8
    write_xlsx(folder / "supplier_issues_copy.xlsx", {"issues": late})
    fa = dem.iloc[:, :4].copy()
    fa["forecast (old)"] = (fa.iloc[:, 1] * 0.93).round()
    write_xlsx(folder / "forecast_vs_actual_OLD.xlsx", {"Sheet1": fa})
    ih = inv.groupby(["warehouse", "category"]).apply(lambda g: (g.on_hand * g.unit_cost).sum(), include_groups=False).reset_index(name="value $")
    write_xlsx(folder / "inventory_health_v2 (1).xlsx", {"by wh": ih})
    dt_ = pd.DataFrame({"Decision": ["Clear warehouse C?", "Second source for bolts", "Raise hose forecast", ""],
                        "Owner": ["Ops", "Purchasing", "Planning", ""], "Status": ["open", "open", "?", ""]})
    write_xlsx(folder / "decisions_tracker_Nov.xlsx", {"Nov": dt_})
    _write_min_pptx(folder / "SOP_Nov_draft2.pptx", [
        [("Ridgeline Industrial Supply", 36, True), ("S&OP review - November 2026 (DRAFT 2)", 24, False)],
        [("1. Demand review", 28, True), ("[paste chart from demand_v3_final.xlsx]", 18, False), ("TBC - waiting for sales", 18, False)],
        [("2. Supply risks", 28, True), ("Kestrel late again? check with purchasing", 18, False), ("[table]", 18, False)],
        [("3. Inventory health", 28, True), ("", 18, False)],
    ])
    # F20: the Monday report prop
    folder = PROPS / "monday_report"
    folder.mkdir(parents=True, exist_ok=True)
    stock = inv.assign(cover=np.round(inv.on_hand / inv.avg_daily_usage.replace(0, np.nan), 1)).sort_values("cover").head(25)
    pos = po[po.status != "Closed"].head(30)
    shp = ship[ship.delivered_date.isna()].head(30)
    kpi = pd.DataFrame({"KPI": ["Stock value", "Items below min", "Late PO lines", "Shipments overdue", "On-time %"],
                        "This week": ["", "", "", "", ""], "Last week": ["$2.89M", "1", "41", "15", "86%"]})
    notes = pd.DataFrame({"Notes": ["copy stock from MB52 export", "refresh PO tab from ME2N", "carrier portal x4!!",
                                    "don't forget to update the chart", "send by 11am"]})
    write_xlsx(folder / "Monday_report_wk48.xlsx", {"Stock": stock[["sku", "description", "warehouse", "on_hand", "min_qty", "cover"]],
                                                    "POs": pos[["po_number", "supplier_id", "sku", "qty", "promised_date"]],
                                                    "Shipments": shp[["shipment_id", "carrier", "origin", "destination", "eta"]],
                                                    "KPIs": kpi, "Notes": notes})
    (folder / "monday_email_draft.txt").write_text(
        "To: ops-team@ridgeline-demo.com\nSubject: Weekly supply chain update - w/c 30 Nov\n\nHi all,\n\n"
        "Quick update for this week. Stock value is around $___ , which is (up/down?) vs last week.\n"
        "Items below minimum: \n\nLate POs - mainly Kestrel again, I'll send the list \n\nShipments: \n\n"
        "[TODO: paste chart]\n", encoding="utf-8")


# ---------------------------------------------------------------------------
# 18. Main
# ---------------------------------------------------------------------------
def _csv(df: pd.DataFrame, path: Path):
    path.parent.mkdir(parents=True, exist_ok=True)
    df.to_csv(path, index=False, date_format="%Y-%m-%d", lineterminator="\n")


def main():
    if OUT.exists():
        shutil.rmtree(OUT)
    if PROPS.exists():
        shutil.rmtree(PROPS)
    OUT.mkdir(parents=True)
    cat = build_catalogue()
    p = plan_skus(cat)
    p = assign_volumes(p)
    monthly, _ = build_monthly(p)
    sales = build_sales(p, monthly)
    inv = build_inventory(p, sales)
    # dead items: no sales after their last movement date
    dead_last = inv[inv.kind == "dead"].groupby("sku").last_movement_date.max()
    dead_last = dead_last[dead_last.index.isin(p.index[p.role == "dead"])]
    keep = ~sales.sku.isin(dead_last.index) | (sales.date <= sales.sku.map(dead_last).fillna(TODAY))
    sales = sales[keep].reset_index(drop=True)
    lw = build_inventory_last_week(inv, sales)
    po_raw, ctx = build_purchase_orders(p, inv)
    po = finalize_purchase_orders(fill_purchase_orders(po_raw, ctx, p), ctx)
    si = build_supplier_items(p, po, ctx)
    sup = build_suppliers()
    ship = build_shipments()
    qd = solve_quotes()
    invs = pick_invoices(po, p)
    cols = ["sku", "description", "category", "warehouse", "on_hand", "unit_cost", "avg_daily_usage",
            "lead_time_days", "min_qty", "max_qty", "last_movement_date"]
    write_xlsx(OUT / "inventory.xlsx", {"inventory": inv[cols]}, date_cols=("last_movement_date",))
    write_xlsx(OUT / "inventory_last_week.xlsx", {"inventory": lw[cols]}, date_cols=("last_movement_date",))
    _csv(sales, OUT / "sales_history.csv")
    _csv(po, OUT / "purchase_orders.csv")
    _csv(sup, OUT / "suppliers.csv")
    _csv(si, OUT / "supplier_items.csv")
    _csv(build_suppliers_messy(ctx["vend"]), OUT / "suppliers_messy.csv")
    write_xlsx(OUT / "item_master_messy.xlsx", {"items": build_item_master_messy(p)}, date_cols=("last_updated",))
    _csv(ship, OUT / "shipments.csv")
    write_quotes(qd, OUT / "quotes")
    write_invoices(invs, OUT / "invoices")
    write_erp_exports(inv, po, p, OUT / "erp_exports")
    write_props(inv, sales, po, ship)
    # answer key used by check_ridgeline.py (kept outside the shared zip)
    import json
    key = dict(invoices=[{k: (str(v) if isinstance(v, dt.date) else v) for k, v in i.items()} for i in invs],
               quotes=dict(totals=qd["totals"], split=qd["split"], cheapest=qd["cheapest"]),
               kestrel_skus=p.attrs["kestrel_skus"], multi_supplier=sorted(ctx["multi"]),
               spike_skus=sorted(monthly.attrs["spike_factors"]))
    (HERE / "answer_key.json").write_text(json.dumps(key, indent=1, default=str), encoding="utf-8")
    # zip (pinned timestamps -> identical bytes on re-run)
    zpath = HERE / "ridgeline_sample_data.zip"
    with zipfile.ZipFile(zpath, "w", zipfile.ZIP_DEFLATED) as z:
        for f in sorted(OUT.rglob("*")):
            if f.is_file():
                zi = zipfile.ZipInfo(str(Path("ridgeline_sample_data") / f.relative_to(OUT)).replace("\\", "/"),
                                     date_time=FIXED_TS.timetuple()[:6])
                zi.compress_type = zipfile.ZIP_DEFLATED
                z.writestr(zi, f.read_bytes())
    print(f"Wrote {OUT} and {zpath.name}")


if __name__ == "__main__":
    main()
