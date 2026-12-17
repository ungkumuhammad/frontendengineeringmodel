# NH₃ Storage Design module

Module: [`public/modules/nh3-storage-design.html`](../public/modules/nh3-storage-design.html)
(slug `nh3-storage-design`, registered in `lib/modules.ts`).

A self-contained calculator for a refrigerated ammonia import terminal. Every input
is editable and every output recalculates live. The default project is the
HAROPA Port, Le Havre case: 40 kt net tank, validated against TEPSA's Scenario D
datasheet. All registered figures are indicative and non-binding.

## Scope — receiving (import) terminal only

This calculator models an **import / receiving terminal**: ships arrive, discharge into the
tank, and the tank is drawn down by **downstream demand** (send-out to the consumer, e.g. the
cracker). Buffer days, send-out rate, ship interval and the low-alarm margin are all driven
by demand.

**Not yet built: an export terminal** fed by a **production plant**. There the tank fills
continuously at the plant's production rate and empties in batches when ships load, so the
sizing logic inverts: buffer for plant output while no ship is alongside (ship late, port
closure), loading rate instead of unloading rate, the level rise driven by production and the
fall by ship loading, and the plant — not the consumer — as the outage case. Build it as a
separate module (or a terminal-type switch) rather than reusing the demand-driven formulas.

## Tabs

| Tab | What it does |
|---|---|
| Tank sizing | Required net from parcel + buffer rule, gross storage size rounded up or down, tank diameter/volumes, max fill vs loadable volume section to scale, throughput sensitivity of storage size (± 5 × 100 ktpa), nominal inventory cycle, shipping and jetty checks. Every panel folds from its header |
| PGS 12 tank & levels | Section through a full-containment tank with the liquid levels to scale, level schedule per tank, live PGS 12 check of the design, open items and sources |
| Storage level DD | Tests one fixed tank (default TEPSA T-101, Taurus) against its level ladder LLLL / LLL / NWL / HLL / HHLL / CHL / rim: checks L1–L12 with PASS / FAIL / GAP / INFO, CHL and LLL–LLLL scenarios, the drawing-height map, counterparty data request and gap list. Method: [`storage-level-dd-basis.md`](./storage-level-dd-basis.md). Does not drive the sizing tabs |
| CAPEX & tariff | CAPEX from the reference cost curve, break-even storage tariff, throughput sensitivity of CAPEX and tariff (± 5 × 100 ktpa), market check against registered offers |
| Optimum size | Repeats the sizing for MGC / LGC / VLAC / Other and picks the lowest storage + utilities + freight cost per tonne |
| Economics register | Vopak Singapore fee (USD), Vopak tariffs, TEPSA quote, Project Titan benchmark, open questions, decision log — all editable, derived values live |

## Sizing method

```
daily send-out  q = throughput ÷ 365          (or ÷ operating days)
density         = PGS 12:2025 Tabel 7 at the storage temperature (681.6 kg/m³ at −33.0 °C), or manual
parcel          = ship capacity m³ × fill % × density
required net    = parcel + buffer days × q
                  buffer days = safety stock (late ship + port closure + strategic)
                              + ullage reserve (rest of the rule's days: outage, early ship) — ullage can be excluded
required area   = area whose working range holds the required net (see level basis below)
required gross  = required area × inner shell height × density   (net + top margin + bottom heel + freeboard)
design gross    = required gross rounded down or up to the step (user's choice; 0 = no rounding)
design area     = design gross ÷ (inner shell height × density)
net capacity    = design area × (max working level − min working level) × density
nominal volume  = design area × inner shell height
```

Rounding the gross size (not the net) means the step applies to the tank that gets built. Rounding
down can leave the net below the required net; the module then flags the shortfall and the buffer
days actually covered. The TEPSA check case uses no rounding, because TEPSA quotes 40,000 t net.

### Liquid levels

Two level bases, selectable under **Tank geometry & levels**.

**PGS 12 level stack (default).** From the top of the inner shell down:

| Level | Set as | Source |
|---|---|---|
| MDLL — max design liquid level | shell top − freeboard (≥ 0.5 m) − extra freeboard | PGS 12 (1999) §6.4.1.6; not restated in 2025, NEN-EN 14620 governs (not held) |
| LAHH — independent overfill trip | MDLL − unloading rise rate × trip-to-shut time | PGS 12:2025 M18; 1999 §6.5.4.1 |
| LAH — high-level alarm = max working level | LAHH − rise rate × operator response time | PGS 12:2025 M17; 1999 §6.5.4.1 |
| LAL — low-level alarm = min working level | LALL + send-out fall rate × response time | operating margin, not PGS 12 |
| LALL — pump trip, heel | input | in-tank pumps (M10), no connections below liquid level (M30) — pump vendor |

The time-based margins depend on the tank area, which depends on the margins, so the
area is solved in one step:

```
A × (H − freeboard − extra − LALL) = V_net + Q_in × (t_trip + t_alarm) + Q_out × t_low
Q_in  = unloading rate ÷ density   (full rate into one tank)
Q_out = send-out ÷ 24 ÷ density    (full send-out from one tank)
```

Response times and the heel are **placeholders**: PGS 12 requires the functions but sets
no values. Take them from the HAZOP / SIL study and the pump vendor.

**Lumped margins.** Area = net m³ ÷ (H − heel − top margin). Heel 1.5 m + top margin 3.1 m
reproduce TEPSA's 84.3 % net/nominal ratio; the split is a calibration, not a disclosed
level schedule. **Load TEPSA check case** switches to this basis and to 682 kg/m³.

### Plot area

```
plot required (ha) = reference plot × design net capacity ÷ reference tank size
reference          = 3.7 ha for a 60 kt tank, including the jetty; jetty 500 m from the tank
units              = ha, m², sq ft (1 ft = 0.3048 m), acres (1 acre = 4,046.8564224 m²)
```

Shown on the Tank sizing tab (KPI + plot table), the PGS 12 tab and the Optimum size tab,
and exported to Excel. The scaling is linear by instruction, so it also scales the jetty and
the 500 m jetty-to-tank corridor, which do not grow with tank size. Whether the 60 kt
reference is net or gross is not stated.

### PGS 12 checks

Evaluated live on the PGS 12 tab and exported to Excel: construction form (M10/M12), design
code (M9), capacity per tank against the ≈60–70 kt practical ceiling (§1 Opmerking 2), an
illustrative bottom-course plate thickness against 40 mm, freeboard, fill degree (Tabel 9's
80 vol% is pressurized-only, M109), overfill protection (M17/M18), level measurement (M16),
pump heel (M10/M30), density (Tabel 7), incoming temperature −33.0 to −32.0 °C, design
pressure 100–500 mbar (≈250 practical), minimum size, tank spacing (1999 §6.2.4), design life
and in-service inspection (M116), low-cycle fatigue, BOG (M27/M28), O₂/N₂ (M88/M89) and
setbacks (M6/M8). The optimum-size search excludes any tank above ≈70 kt.

Source files are in the `taurusgentari` repository under `PGS-12/` (PGS 12:2025 v1.1 raw
text, the 1999/2005 edition, and the PGS 12 Tank Anatomy sheet the section drawing is
adapted from).

Buffer rules (selectable):

| Rule | Buffer days |
|---|---|
| Recommended — outage + one ship-timing event | no send-out + max(early, late + port closure) + strategic |
| Conservative — all events at once | no send-out + early + late + port closure + strategic |
| Lean — largest single event | max(no send-out, early, late + port closure) + strategic |

TEPSA check (lumped level basis, 682 kg/m³): 30,000 t + (5 + 2) d × 1,425 t/d = 39,975 → 40,000 t; Ø55.0 m × 29.3 m;
69,574 m³ nominal (datasheet 69,557 m³).

## Storage level DD (TEPSA T-101)

Tab **Storage level DD**. A due-diligence check of a tank that already has a counterparty level schedule, not a sizing
method: the other tabs size a tank from demand, this one rebuilds every stated capacity, buffer and day-count from the
ladder and tests it against the contract and the safeguards. Full method, check list and rules:
[`storage-level-dd-basis.md`](./storage-level-dd-basis.md).

- **Inputs** are layer thicknesses between adjacent level lines (rim → CHL, CHL → HHLL, HHLL → HLL, HLL → NWL, early buffer, parcel zone,
  late buffer, LLL → LLLL, heel), the tank diameter and shell height, export rate, parcel, arrival tolerances and the contractual usable
  mass. Density comes from **Product** (PGS 12:2025 Tabel 7). Defaults are the T-101 user basis, FEED-unconfirmed (Ø63 m, 28 m, 72.6 t/h,
  28 kt parcel, 6 d + 6 d, 55 kt).
- **GAP, never a plausible value:** average export rate, design receiving rate and alarm-to-stop response left blank or 0 print GAP in
  every check that needs them.
- **DD rules:** (1) a capacity with no level schedule behind it is a GAP; (2) CHL is a design limit, not an operating level, so the normal
  maximum is NWL (L10a); (3) LLLL is a protective limit, so the LLL–LLLL band is a disclosed reserve, not usable capacity (L10b).
- **Worked example** (T-101): useful LLL → NWL 49,740 t vs 55,000 t contractual, **FAIL**, short by 5,260 t (3,986 t even up to CHL, 3,136 t with
  the LLL–LLLL band). The buffer layers (5.12 m) hold 6.24 d at 72.6 t/h, or exactly 6 d at ≈75.5 t/h: the drawing was probably sized on a
  different rate. The geometry conflicts with KBR 59999-KBR-P-LST-001 Rev 0 (Ø57.6 m, 28.20 m, 73,500 m³ = the full shell volume): reported
  as L2b, never averaged.
- **Not the Scenario D check case.** *Load TEPSA check case* (Ø55.0 × 29.3 m, 40,000 t, Le Havre, lumped levels) is unchanged and unrelated
  to T-101.
- **Excel:** the full workbook has a **Level DD** sheet; every calculated cell is a formula on the Inputs sheet (CLAUDE.md convention).

## Voyage & fleet

The round trip of one vessel is entered directly, in days, all-in (sea legs, load port, discharge,
canal and waiting). Distance, speed and sea margin are no longer inputs. Off-hire, hire, fuel,
port costs, bunker price and FX are unchanged.

```
round trip      = input (days)
vessels         = chartered fleet (default) or, in "size from demand" mode,
                  cargoes per year ÷ ((365 − off-hire) ÷ round trip), rounded up
freight €/t     = voyage share:   (hire × round trip + fuel + port costs) ÷ parcel ÷ FX
                  dedicated fleet: (vessels × hire × 365 + fuel & port per voyage × cargoes) ÷ delivered tonnes ÷ FX
fuel split      = port days = load port + discharge (one berth stay at each end); sea days = round trip − port days
```

### Fleet basis: chartered fleet (default) or size from demand

`Fleet` under Voyage & fleet has two modes. **Number of ships chartered** (default) makes the
fleet an input, so vessel size, round trip and fleet together set the loadable volume:

```
calls per year  = ships chartered × (365 − off-hire) ÷ round trip
arrival interval = 365 ÷ calls per year
parcel per call = min( full cargo , average send-out × arrival interval )
required net    = parcel per call + buffer days × send-out          (buffer rule unchanged)
deliverable     = calls per year × full cargo   (flagged if below throughput)
```

More ships or a shorter round trip → shorter interval → smaller parcel per call → smaller tank and
CAPEX, at the cost of more hire. Too few ships → the fleet cannot deliver the throughput (error
shown; storage is then sized on a full cargo every interval). Applies to the selected ship class
only; the Optimum size tab uses the same round trip but sizes every class from demand.
**Size from demand** makes the number of vessels an output: parcel ÷ send-out sets the arrival
interval and the round trip sets how many vessels keep that rhythm. The TEPSA check case switches
to this mode. The buffer days (ship late, port closure) are still inputs and are not derived from
the round trip. Default round trip (33 d) and hire, fuel and port costs are placeholders.

## Economics method

- **CAPEX** = tanks × reference storage CAPEX × (loadable volume per tank ÷ reference loadable
  volume)^exponent × location factor + (jetty/marine + ship-class adder + other) × location factor.
  Loadable volume is the working range between the low and high alarms, in the gross tank size
  chosen (rounded up or down) under Required storage.
  Default reference: TEPSA €185M storage + €20M jetty for its 40,000 t loadable tank
  (58,651 m³ × 682 kg/m³; 69,557 m³ nominal).
- **Cost database** (CAPEX basis, also on the CAPEX & tariff tab): *TEPSA* uses the quoted €185M + €20M
  above; *Vopak Singapore* uses CAPEX back-calculated from its fee (next section). Both scale on loadable
  volume per tank with the same exponent and location factor.
- **Currency**: CAPEX, tariffs, revenue and the Optimum tab can be shown in **EUR or USD for either
  database**. Quotes are converted with one editable FX (USD per EUR, default 1.10, the Voyage & fleet
  field). Picking a database sets its own currency (TEPSA → EUR, Vopak SG → USD); the Currency field
  overrides that. Inputs stay in their own units (€ power price, € freight and marine adder are
  converted for display).
- **Break-even tariff**: post-tax NPV = 0 at the operator return over the contract term;
  CPI-indexed revenue and fixed OPEX, straight-line tax depreciation, optional residual value;
  CAPEX capitalised to start of operations over the build spend profile.
- **Vopak** implied CAPEX and **TEPSA** implied return use the same model.

## Vopak Singapore cost database

Source: Vopak email (received 2026-10-14), a very preliminary, non-binding estimate for a **new tank**:
S$75.00 per MT, annual escalation (CPI for the fee, CPI & WI for opex); cost accuracy ±50 %; 60,000 m³
tank; 500 kTPA terminal throughput including Gentari's 60 kTPA (Vopak is marketing the rest); 15-year
contract; 15 kT parcels; delivery −30 °C / 15 barg; no heating; export piping 3" × 3 km.

The quote is a fee, not a CAPEX. The model back-calculates the CAPEX the way it does for every other offer:

```
fee (US$/t)       = S$75.00 × 0.77 US$/S$ = 57.75        (exchange rate is a placeholder, editable)
reference CAPEX   = overnight CAPEX that the fee × 500 ktpa funds at the Financial assumptions
                    (9 % post-tax return, 15 yr, 2.5 % CPI, 2.5 % fixed OPEX, 30/40/30 build)  → US$166.7M
reference tank    = 60,000 m³ net (loadable, per Vopak) × density = 40,896 t loadable
tank CAPEX        = reference CAPEX × (loadable per tank ÷ 34,475)^exponent × location factor
terminal CAPEX    = tank CAPEX + jetty / marine + dredging, pipeline, other   (added, not scaled)
```

The fee funds the tank only. The terminal scope around it is **duplicated from the TEPSA assumptions**: jetty /
marine €20M × 1.10 = US$22M, dredging / pipeline / other €0M. Both are editable (CAPEX basis → Vopak
Singapore fields, or the register panel). At the default design this gives US$173.5M tank + US$22M jetty =
US$195.5M before financing.

Assumptions to confirm with Vopak (also in the register's open questions): the S$/US$ rate, whether the fee covers energy and the export
piping, and whether a jetty is needed, and the CPI / WI split. The 3" × 3 km export piping is assumed to sit inside the fee. The
back-calculated CAPEX moves with the Financial assumptions (term, return, tax, OPEX), so it is a
cross-check, not a quoted number.

## Excel export

**⬇ Excel** offers *Results only* or *Full workbook*. It writes a styled workbook with ExcelJS (cdnjs), in the module's colours (purple
`#7030A0` headings, blue `#0070C0` key values), Arial throughout, gridlines off, frozen table headers and landscape/portrait print setup.

The workbook is a **live model**, not a dump of values. Every calculated figure is an Excel formula that traces back to the **Inputs** sheet,
so changing an input in Excel recalculates everything (the file asks Excel to recalculate on open).

- **Blue cells (Inputs sheet)** are the numbers to change. Text choices (rule, level basis, database, currency, ship class, ...) have drop-downs.
- **Yellow cells** are formulas: they change when an input changes. Keep this convention for any new Excel output.
- Sizing, voyage, CAPEX and tariff maths are replicated in formulas (verified against the module for all ship classes, both cost databases, both
  currencies, lumped and PGS 12 level bases, auto and chartered fleet, rounding up/down, dedicated and manual freight).

| Sheet | Content | Live? |
|---|---|---|
| Results | Headline, storage, levels, shipping, economics, optimum ship class | formulas |
| Sensitivity | Storage size, CAPEX and break-even tariff at the base throughput ± 5 steps (step is an input). No charts: images cannot follow formulas | formulas |
| Inputs | Every input, ship-class table, build-year spend weights, selected ship class | inputs |
| Sizing | One column per ship class, the selected class and each sensitivity point: capacity build-up, levels, tank, plot, voyage, freight, CAPEX, tariff | formulas |
| Finance | Finance engine (return, CPI, tax, depreciation, term), cash-flow schedule (up to 60 yrs), currency, utility fee, Vopak SG back-calculation | formulas |
| PGS 12 Levels *(full)* | Level schedule per tank | formulas |
| Level DD *(full)* | Storage level DD: ladder, derived quantities F3–F10, scenarios, checks L1–L12, height map | formulas |
| CAPEX & Tariff *(full)* | CAPEX, tariff build-up, financial assumptions | formulas |
| Ship Options *(full)* | All ship classes, lowest valid landed cost flagged | formulas |
| PGS 12 Check *(full)* | Pass/fail checks | values at export, does not recalculate |
| Register *(full)* | Vopak, TEPSA, Titan, open questions, decision log | values at export |

Limits: the financing build period takes up to 6 build years; the market-check table is not in the workbook.

## Reusing for a new project

1. Copy `nh3-storage-design.html` into the new repo (it has no dependencies beyond the
   SheetJS CDN used for Excel export).
2. Click **Export project** here to save a `.storage.json` file, or start from defaults.
3. In the new repo, open the module, **Import project**, and edit inputs and the register.

## Decision log

| Date | Decision |
|---|---|
| 2026-09-27 | Base assumptions: 9 % return, 2.5 % CPI, 25 % tax / 20-yr SL, 2.5 % OPEX, 15-yr full recovery |
| 2026-09-27 | Reference tank 40 kt net; reference throughputs 300 and 550 ktpa |
| 2026-09-27 | Vopak utilities = TEPSA basis: €1.7/t (pass-through, +10 % admin, €150/MWh) |
| 2026-09-27 | Project Titan USD 87M is full-terminal scope; FX 1.10 USD/EUR |
| 2026-09-27 | Plot required scales linearly from 3.7 ha at 60 kt (incl. jetty, jetty 500 m from tank), shown in ha, m², sq ft and acres |
| 2026-09-27 | Tank levels follow PGS 12 (freeboard ≥ 0.5 m, overfill trip, alarms, pump heel); density from PGS 12:2025 Tabel 7 |
| 2026-09-27 | Buffer rule default: outage + one ship-timing event (reproduces TEPSA 40,000 t) |
| 2026-09-27 | Freight calculated from voyage; fleet sized from round trip vs arrival interval |
| 2026-09-30 | Fleet basis switch: number of chartered ships can be an input; interval = round trip ÷ ships sets the parcel and loadable volume (selected ship class only) |
| 2026-10-14 | Cost database switch (TEPSA / Vopak Singapore) and a Euro / USD currency choice with editable FX. Vopak SG CAPEX is back-calculated from the S$75/MT fee (US$166.7M for 60,000 m³ at 500 ktpa, ±50 %) |
| 2026-10-15 | Vopak SG: jetty / marine (TEPSA €20M = US$22M at 1.10) and other terminal scope added on top of the fee-funded tank CAPEX, duplicated from the TEPSA assumptions |
| 2026-10-15 | Vopak SG 60,000 m³ is net (loadable) volume per Vopak, so the loadable ratio is 100 % (reference tank 40,896 t), not the TEPSA 84.3 % |
| 2026-12-17 | Storage level & capacity DD basis adopted as the tab *Storage level DD* and the Excel sheet *Level DD*: TEPSA T-101 as the worked example (55 kt contractual vs 49,740 t LLL → NWL = FAIL). Separate from the Scenario D check case |
| 2026-12-17 | DD rule 2 (CHL is a design limit, normal maximum = NWL) and rule 3 as default (LLLL protective, LLL–LLLL band a disclosed reserve). Counterparty-supplied inputs left blank are GAP |
