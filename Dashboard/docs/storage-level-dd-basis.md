# Storage Level & Capacity — Due-Diligence Design Basis

**Status: ADOPTED 2026-12-17** (was DRAFT v0.1). Implemented in the NH₃ Storage Design module, tab **Storage level DD** (`public/modules/nh3-storage-design.html`), with a live-formula **Level DD** sheet in the full Excel export. See "Implementation in the module" at the end of this file.
**Applies to:** every ammonia storage tank on which Gentari conducts due diligence (Taurus: TEPSA T-101 and the Vopak option; any later storage).
**Excel version:** `Storage_Level_DD_Workbook.xlsx` (same content as live formulas: design basis, inputs, level ladder, the new `Height_Map` sheet on the snapshot's left-hand heights, DD checks, scenarios, request list, gaps). Generator: `build_dd_xlsx.py`.
**Method files:** `calc.py` (reproducible checks), `taurus_t101_user_basis.json` (worked-example inputs).
**Tags (CLAUDE.md §4):** CONFIRMED · CALCULATED · RESEARCHED · GAP · RISK. Verdicts: PASS / FAIL / GAP / INFO.

---

## 1. Purpose and the principle

A storage tank's "capacity" is not one number. It is a **level schedule** (a ladder of set-points) plus the geometry and the product density that turn each level into volume and tonnes. Contractual terms ("55 kT usable"), buffer days, parcel acceptance and the overfill safeguards all hang on that ladder.

**DD rule 1.** For every storage, obtain the level schedule, rebuild every stated capacity, buffer and day-count from it, and test the result against the contractual requirement and the safeguards. A counterparty "capacity" figure with no level schedule behind it is a **GAP**, not a number to carry.

**DD rule 2.** The design liquid level (CHL on the Taurus drawing) is a **design limit, not an operating level**. Normal operation must sit at or below the normal maximum operating level (NWL). The reasons are in §6.

**DD rule 3 (proposed, for your review).** LLLL, the minimum pump running level, is a protective limit, not an operating level: normal operation stays at or above LLL. The 1.00 m band between LLL and LLLL is pumpable, but it is the pump-protection margin; count it as a disclosed reserve, not as usable capacity. See §6b.

## 2. The level ladder (terms)

Terms are those on the Taurus level diagram (user email, "as discussed last Monday"). **Working definitions below are the DD reading of the diagram labels; the counterparty's own definitions are a GAP and must be obtained in the level set-point schedule.**

| Level | Diagram label | DD working definition (to be confirmed by counterparty) |
|---|---|---|
| Tank rim | Tank Rim (Top of Tank) | Top of the inner-tank shell. |
| CHL | Design Liquid Level (CHL) | Highest liquid level the inner tank is designed for. The expansion of "CHL" is not given on the drawing (GAP). |
| HHLL | High High Liquid Level | Upper trip / emergency level. Function (alarm vs trip, SIL) is a GAP. |
| HLL | High Liquid Level | High alarm level. |
| NWL | Normal Max. Operating Level | Top of the normal operating window. |
| LLL | Normal Min. Operating Level | Bottom of the normal operating window. |
| LLLL | Min. Pump Running Level | Lowest level at which the in-tank pumps may run; set by pump vendor (NPSH / submergence): GAP. |

Layers between NWL and LLL (Taurus): **early-arrival buffer** (top), **parcel zone** (the largest vessel parcel), **late-arrival buffer** (bottom). The useful volume is LLL to NWL.

## 3. Inputs required for each storage

| ID | Input | Unit | Source required | Taurus value (user basis) |
|---|---|---|---|---|
| I1 | Inner-tank diameter D | m | Tank datasheet / GA | 63 m (user). **Conflicts with I-KBR below.** |
| I2 | Shell height | m | Tank datasheet / GA | 28 m (user); drawing total 28.02 m |
| I3 | Level ladder (each set-point as height above tank bottom) | m | Counterparty level set-point schedule | Drawing increments, §8 |
| I4 | Density at storage temperature | t/m³ | Published table | 0.6816 — PGS 12:2025 Tabel 7, −33.0 °C = 681.6 kg/m³ (`PGS12_2025_raw.md` l.2487). CONFIRMED |
| I5 | Maximum export rate | t/h | Offtaker spec | 72.6 t/h (user; AL spec Rev 1.2 §5 per TEPSA issues list) |
| I6 | Largest parcel | t | Vessel basis | 28,000 t (user) |
| I7 | Arrival tolerance, early and late | days | Contract / shipping plan | 6 d and 6 d (user) |
| I8 | Contractual usable capacity | t | HoT / TSA | 55,000 t — TEPSA HoT draft App. 2 |
| I9 | Design receiving rate per vessel class | t/h | Counterparty (HoT leaves it to the Nomination Procedure) | **GAP** |
| I10 | Alarm-to-trip response time | min | LOPA | **GAP** (LOPA not yet done) |
| I11 | Heel / minimum pump level basis | m | Pump vendor | **GAP** |
| I12 | Level instrumentation architecture | — | P&ID, SIL study | **GAP** (no P&IDs in repo) |
| I13 | Declared normal maximum operating level | — | Operating philosophy | NWL (drawing) |

A null input makes every dependent check print **GAP**. Nothing is filled with a plausible value.

## 4. Calculation method

| Ref | Formula | Meaning |
|---|---|---|
| F1 | A = π/4 · D² | Cross-section (m²) |
| F2 | t per m = A · ρ | Tonnes per metre of level |
| F3 | m³ or t of any layer = h · A (· ρ) | Volume or mass of a layer of height h |
| F4 | h_parcel = M_parcel ÷ (A · ρ) | Level height a parcel needs |
| F5 | days = M_buffer ÷ (Q_max · 24) | Buffer days **at the stated export rate** (state which rate) |
| F6 | useful = (NWL − LLL) · A · ρ | Useful mass |
| F7 | h_pre,max = NWL − h_parcel | Highest level at which a full parcel can still be received |
| F8 | h_req = M_contract ÷ (A · ρ) | Column needed for the contractual usable mass |
| F9 | t_step = (0.20 m · A · ρ) ÷ Q_receive | Time to traverse one set-point step while receiving |
| F10 | days to export a parcel = M_parcel ÷ (Q_max · 24) | Recovery time if the tank is full |

## 5. Acceptance checks (applied to every storage)

Criteria are relational, or tied to a named source. No numeric tolerance is invented. The only tolerance used is the counterparty drawing's own printed resolution (L3).

| ID | Check | Criterion | Basis for the criterion |
|---|---|---|---|
| L1 | Ladder order | LLLL < LLL < NWL < HLL < HHLL < CHL < rim, strictly | Logical consistency |
| L2 | Geometry reconciliation | Sum of segments = drawing total = stated shell height; and equals every other document's geometry. Differences are reported, never averaged | CLAUDE.md §6 |
| L3 | Parcel layer | Layer height × A × ρ ≥ stated parcel, within the drawing's resolution | F4 |
| L4 | Buffer days | Computed days ≥ stated days, at the stated rate; also report days at average rate | F5 |
| L5 | Useful capacity | Reproduces the stated useful figure; report difference | F6 |
| L6 | Contract fit | Useful (NWL basis) ≥ contractual usable | F8, HoT / TSA |
| L7 | Parcel headroom | Normal pre-arrival level ≤ h_pre,max; report | F7 |
| L8 | Alarm-step time | t_step > operator response + valve closure + ship pump stop | F9; inputs I9, I10 from LOPA. **GAP until supplied** |
| L9 | Rim clearance | Report CHL-to-rim distance against PGS 12 clearance rule | PGS 12:1999 §6.4.1.6 (≥ 500 mm below top of cylindrical shell; **superseded edition**, repo translation). 2025 body not in repo = GAP |
| L10a | Normal maximum | Declared normal maximum ≤ NWL | DD rule 2; §6 |
| L10b | Normal minimum | Declared normal minimum ≥ LLL (proposed) | DD rule 3; §6b |
| L11 | Level safeguards | Dual independent level measurement, high-level protection and SIL-classified instrumented safeguards exist as separate layers | PGS 12:2025 M16, M17, M18. Primary text has the measure titles (`PGS12_2025_raw.md` l.1266–1278) and the change table (l.2614–2616). Measure bodies are **not** in the repo (GAP). The English translation (`PGS12_2025_v1.1_en.md` l.253, 260) is provisional. |
| L12 | Operating-level control | Level, pressure, temperature continuously monitored with documented response to deviations | PGS 12:2025 M86 (title in primary; body GAP) |

**Not applicable here:** PGS 12:2025 Tabel 9 (fill degree 80.0 vol % at −33 °C) belongs to **pressurised** storage (M109, "Inhoud en vullingsgraad bij drukopslag"). It must not be applied to refrigerated atmospheric tanks. Pressurised storage needs its own basis (§9, question 5).

Verdicts: **FAIL** = the criterion is not met on the evidence. **GAP** = a required input is missing. **PASS** = met on cited evidence. **INFO** = reported, no criterion exists.

## 6. Why CHL is not an operating level (DD rule 2)

All on the Taurus user basis (§8); F-refs from §4.

1. **Small gain.** NWL to CHL is 0.60 m = 1,870 m³ = 1,275 t, i.e. +0.73 d at 72.6 t/h. CALCULATED.
2. **It consumes the alarm chain.** HLL and HHLL lie below CHL, so both are exceeded in normal operation: standing alarms or trips, or the set-points are moved or defeated. L11 requires them as separate layers.
3. **No margin to the design limit.** One 0.20 m step is 623 m³ = 425 t. The time to traverse it is F9. The receiving rate and response times are GAPs, so the margin cannot be shown to be adequate. CALCULATED / GAP.
4. **Incompatible with receiving.** A 28 kt parcel needs 13.17 m. The pre-arrival level must be ≤ 12.24 m (NWL basis; 12.84 m on a CHL basis). A tank held at CHL cannot receive a ship until about 28 kt has been exported, which is 16.1 d at 72.6 t/h (F10). CALCULATED.
5. **Every cycle loads the shell to the design head and cuts the vapour space by 1,870 m³.** Whether the tank design cycles, relief and BOG cases cover that is a **GAP** (KBR PFD-002 note 3: relief "indicative only").
6. **It does not fix the contract gap** (§8, L6).

## 6b. Can the band from LLL to LLLL be used? (added 17-Dec-2026, your question)

All CALCULATED on the user basis; live figures on the `Scenarios` sheet.

1. **Physically yes.** The diagram labels LLLL "Min. Pump Running Level", so the 1.00 m between LLL and LLLL is pumpable: 3,117 m³ = 2,125 t = 1.22 d (29.3 h) at 72.6 t/h.
2. **It does not close the contract gap.** 49,740 t + 2,125 t = 51,864 t against 55,000 t: short by 3,136 t. Using CHL as well gives 53,139 t: short by 1,861 t. Even with both bands the tank does not reach 55 kt usable.
3. **It removes the pump-protection margin.** Operating at LLLL leaves nothing before the in-tank pumps trip, so a late vessel or any slip interrupts feed to ALFI. The HoT draft carries a 0 % interruption KPI (via `Terminal-Storage-Cracker-Briefing-Pack/basis.md`).
4. **As an emergency reserve it is different.** 1.22 d on top of the 6.24 d late-arrival cover is 7.46 d. Disclose it as a reserve; do not count it as usable capacity in the contract.
5. **Time margin is not the issue on the low side.** Export (72.6 t/h) is slow compared with receiving. Loss of pump suction and of feed is the issue.
6. **GAPs:** whether a low-level alarm sits at LLL and a trip at LLLL (functions are not stated on the drawing); the pump vendor's run-down / NPSH basis; no PGS 12 low-level criterion was found in the repo.

## 7. Counterparty data request (standard for any storage)

Send with the first technical request. This extends item 1 of `Technical DD/TEPSA/TEPSA_HoT_Technical_Issues_to_Raise.md` ("level set-point schedule").

1. Level set-point schedule with heights above tank bottom and a definition of each level (including what CHL stands for).
2. Gross, working, usable and heel volumes and tonnes, with the geometry and density used.
3. Which levels are alarms, which are trips (high and low, including LLL and LLLL), and the SIL target of each loop (M17, M18).
4. LOPA / HAZOP results for overfill; alarm-to-trip time, valve closure time and ship-pump stop time.
5. Design receiving rate per vessel class (liquid and vapour return).
6. Pump vendor minimum pump-running level, NPSH / submergence basis and run-down behaviour between LLL and LLLL.
7. Design cycles for the shell and bottom at the design liquid level; relief and BOG cases at high fill.
8. Confirmation of tank diameter and shell height, with the controlling document and revision.
9. Basis of the left-hand heights in the level calculation: the export rate and density that sized the buffers, the basis of the 0.20 / 1.00 / 2.00 m allowances, and the unrounded source Excel (§8b).

**Desk-resolvable:** all of §4–§5 once I1–I8 are in. **Counterparty-resolvable:** I1–I3 confirmation, I9–I12, the CHL definition, the cycle and relief questions.

## 8. Worked example: Taurus T-101, user basis (all CALCULATED unless stated)

Run: `python3 calc.py` in this folder.

**Basis (user-supplied, FEED-unconfirmed):** D 63 m, shell 28 m, 72.6 t/h, 28 kt parcel, 6 d + 6 d buffers, "≈ 50 kt" useful. ρ = 681.6 kg/m³ (PGS 12:2025 Tabel 7). A = π/4 × 63² = 3,117.2 m²; 2,124.7 t per m.

| Level | m above bottom | | Layer | Height | Mass |
|---|---|---|---|---|---|
| LLLL | 1.00 | | Late-arrival buffer | 5.12 m | 10,879 t = 6.24 d |
| LLL | 2.00 | | Parcel zone | 13.17 m | 27,982 t |
| Parcel bottom | 7.12 | | Early-arrival buffer | 5.12 m | 10,879 t = 6.24 d |
| Parcel top | 20.29 | | Useful LLL→NWL | 23.41 m | 49,740 t |
| NWL | 25.41 | | NWL→CHL | 0.60 m | 1,275 t |
| HLL | 25.61 | | One 0.20 m step | 0.20 m | 425 t (623 m³) |
| HHLL | 25.81 | | | | |
| CHL | 26.01 | | | | |
| Rim | 28.01 | | | | |

| Check | Verdict | Result |
|---|---|---|
| L1 ladder order | PASS | strictly ascending |
| L2 geometry | INFO | segments sum 28.01 m vs drawing 28.02 m vs stated shell 28 m (0.01 m, rounding). **Conflict with KBR Rev 0 below** |
| L3 parcel | PASS | 27,982 t vs 28,000 t (−18 t, inside the 0.01 m = 21 t drawing resolution; exact height 13.178 m) |
| L4 buffers | PASS | 6.24 d each at 72.6 t/h vs 6 d stated. Days at average rate: GAP (average rate not supplied) |
| L5 useful | INFO | 49,740 t (LLL→NWL) vs "≈ 50 kt" stated; 51,014 t if taken to CHL |
| L6 contract fit | **FAIL** | 49,740 t vs 55,000 t: short by 5,260 t (3,986 t even at CHL). Needs 25.89 m column vs 23.41 m (+2.48 m) |
| L7 parcel headroom | INFO | pre-arrival level ≤ 12.24 m (21,757 t above LLL) |
| L8 alarm-step time | **GAP** | 425 t per step; receiving rate and response times not supplied |
| L9 rim clearance | INFO | 2.00 m vs 0.50 m (1999, superseded) |
| L10a normal maximum | PASS as drawn (NWL); **FAIL** if CHL is declared (HLL, HHLL, CHL consumed) | |
| L10b normal minimum | PASS as drawn (LLL); **FAIL** if LLLL is declared (no margin before pump trip) | |
| L11 safeguards | GAP | no P&IDs; M16–M18 bodies not in repo |
| L12 monitoring | GAP | as above |

**Geometry conflict (CLAUDE.md §6, not averaged):** KBR 59999-KBR-P-LST-001 Rev 0 (30-Jan-2026) T-101 is D 57.6 m, shell 28.20 m, working capacity 73,500 m³ (`Technical DD/TEPSA/T-101_Tank_Volume_Calculation.md` §1). Against the user's basis: D 63 m, shell 28 m. KBR's 73,500 m³ equals the full shell volume (73,482.5 m³ calculated, same note §2.1), so it leaves no level freeboard and cannot be a true usable figure. One of the two bases is superseded; which is a counterparty question (§7 item 8).

## 8b. What the left-hand heights in the Excel snapshot are (sheet `Height_Map`)

The green cells are **layer thicknesses between adjacent level lines**, read top to bottom, and the last cell is the total inner-tank height.

| Snapshot cell | Layer | Class | Reproduces? |
|---|---|---|---|
| 2.00 | CHL to rim | Dedicated allowance | n/a; basis GAP (only the superseded 1999 0.5 m reference) |
| 0.20 ×3 | NWL→HLL, HLL→HHLL, HHLL→CHL | Dedicated allowance | n/a; basis GAP. Each = 425 t |
| 5.12 | Early-arrival buffer | **Calculated** (days × rate) | **No** at 6 d and 72.6 t/h: gives 4.92 m. 5.12 m holds 6.24 d at 72.6 t/h, or exactly 6.00 d at ≈ 75.6 t/h |
| 13.17 | Parcel zone | **Calculated** (28 kt) | **Yes**: exact at 682 kg/m³ (13.1705 m, projectdetails l.59); 13.178 m at PGS 12 Tabel 7 (681.6), within resolution |
| 5.12 | Late-arrival buffer | **Calculated** | as the early buffer |
| 1.00 | LLL to LLLL (pump-running band) | Dedicated allowance | n/a; pump vendor basis GAP |
| 1.00 | LLLL to bottom (heel) | Dedicated allowance | n/a; heel definition GAP |
| 28.02 | Total height inner tank | Sum | 28.01 m by addition (rounding); KBR Rev 0 is 28.20 m (conflict) |

Dedicated allowances total 4.60 m (16.4 % of height); calculated layers 23.41 m (83.6 %).

**Finding (hypothesis, unconfirmed):** the parcel layer reproduces from 682 kg/m³, and the 5.12 m buffers reproduce exactly from 6 d only at **75.6 t/h**, not the 72.6 t/h in the email (a 3.0 t/h or 4.1 % difference). 75.6 t/h was not found anywhere in the repo. Either the email rate is a typo, or the buffers were sized on a different rate, or they carry an allowance. At 72.6 t/h the buffers hold 6.24 d (conservative direction), but if they were exactly 6.00 d the useful mass would be 48,891 t, widening the 55 kt shortfall. Ask the author (Request 9).

## 9. Judgement calls for your review

1. **Working definitions of the levels (§2).** I read them from the diagram labels only. Do you have the counterparty's definitions, in particular CHL?
2. **Set-point order.** The drawing has HLL below HHLL. PGS 12:1999 §6.5.5 (repo translation) words it as a "pre-alarm (high-high level indication) at a level below the high-level alarm". The 2025 body is not in the repo. Is the drawing's order the intended one? I have not made it a check; it would need the primary M17 / M18 text.
3. **Buffer days at maximum rate.** The diagram quotes days at 72.6 t/h. At a lower average rate the days are longer. Do you want L4 to require both?
4. **Rim clearance (L9).** Kept as INFO because the only numeric source is the superseded 1999 edition. Do you want it to carry a verdict anyway?
5. **Scope.** This basis covers refrigerated atmospheric tanks. Pressurised storage (Tabel 9, M109) and floating storage (FSU) are not covered. Extend now or on demand?
6. **DD rule 3 (proposed).** Treat LLLL as a protective limit and the LLL–LLLL band as a disclosed reserve, not usable capacity (L10b)? Default: yes.
7. **Snapshot heights.** Confirm that the left-hand cells are layer thicknesses, which of the 0.20 / 1.00 / 2.00 m cells are dedicated allowances and who set them, and whether the buffers were sized on 75.6 t/h.
8. **Where to plug in after approval (not done).** (a) New rows in `PGS12_Terminal_Storage_DD_Checklist.xlsx`; (b) a level-schedule request in `TEPSA_Technical_Questions_PGS12.xlsx` and the Vopak question list; (c) a RISK entry for the 55 kt shortfall and one for the geometry conflict in the risk register (IDs to be assigned); (d) a Vopak run: its 60 kt option has no level schedule (GAP).

## 10. Gap list carried

CHL definition and expansion · level set-point schedule and basis · LOPA times and SIL targets · design receiving rate · pump vendor minimum level · design cycles at high fill · relief / BOG case at high fill · which geometry is current (63 m vs 57.6 m) · average export rate for L4 · PGS 12:2025 bodies of M16, M17, M18, M86 · P&IDs (G1) · low-level protection criteria and the function of LLL / LLLL · basis of the snapshot heights (rate 72.6 vs ≈ 75.6 t/h; 0.20 / 1.00 / 2.00 m allowances; unrounded Excel).

---

## 11. Implementation in the module (2026-12-17)

| Basis item | Where it is in the module |
|---|---|
| §3 inputs I1–I13 | Tab **Storage level DD**, panel *Inputs* (`P.dd`, saved with the project file). Density I4 is not re-entered: it is the module's **Product** density (PGS 12:2025 Tabel 7). Blank or 0 in a counterparty-supplied field (average export rate, design receiving rate, alarm-to-stop response) = **GAP** |
| §2 level ladder | *Level ladder* table, heights built up from the layer thicknesses on the drawing |
| §4 formulas F1–F10, §5 checks L1–L12 | *Acceptance checks* table, plus *Derived quantities* in Excel. One extra row, **L2b**, compares the geometry with a second document (KBR Rev 0) and reports a conflict as RISK |
| §6, §6b | *Why CHL is not an operating level* table and notes |
| §8b | *What the drawing's left-hand heights are* (height map) |
| §7, §10 | *Counterparty data request* and *Gap list carried*; request items 1–9 are also in the Economics register's open questions |
| Excel | Full workbook, sheet **Level DD**: every calculated cell is a formula on the **Inputs** sheet (blue inputs, yellow formulas) |

Decisions taken on adoption (the open points of §9), all reversible in one place:

- **DD rule 3 adopted** (default yes): LLLL is a protective limit; the LLL–LLLL band is a disclosed reserve. L10b FAILs if LLLL is declared as the normal minimum.
- **L4** reports days at the stated maximum rate, and at the average rate when one is entered (GAP otherwise); only the stated-rate days carry the verdict.
- **L9** stays INFO (the only numeric source is the superseded 1999 edition).
- **L7 uses the exact parcel height of F4** (13.178 m), so the highest pre-arrival level reads 12.23 m (NWL basis) and 12.83 m (CHL basis), 21,740 t above LLL. §6 and §8 above quote 12.24 m, 12.84 m and 21,757 t, which used the drawn 13.17 m. The difference is 0.01 m, inside the drawing's resolution, and the exact figure is the conservative one.
- The tab tests **one fixed tank**; it does not drive the sizing tabs and is separate from the *Load TEPSA check case* button (Scenario D: Ø55.0 × 29.3 m, 40,000 t, Le Havre). T-101 (Ø63 m, 28 m, 55 kt contractual) is a different tank basis.

Not done here: the DD checklist, risk register and counterparty question workbooks named in §9 item 8 are in the `taurusgentari` repository, not this one.
