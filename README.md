# GasPak — Winter Gas Window Planner & LPG Price Spotter (UX Concept)

A working demo of the GasPak concept: see whether the gas is on right
now, plan a family's cooking around winter's three gas windows, check
what an LPG shop really charged, and spot the 8 traps before paying.

## How it works

Open `index.html` in a browser. Four tabs:

1. **Live Gas** — reads your clock against the three winter windows
   (6:30–9:00 AM, 12:00–2:30 PM, 6:00–9:00 PM) and counts down to the
   next change. 8 hours on, 16 hours off — 56 hours a week. No night
   window: the last window ends at 9:00 PM. Gas complaints go to 1199.
2. **Cook Planner** — breakfast 7:00–7:45 AM, lunch 12:30–1:45 PM,
   dinner 6:30–8:15 PM, every meal slotted inside a window, with a
   7:00 PM reminder to start the roti. Pick any meal and start time:
   dinner needs 1h 45m, so starting at 8:15 PM means the gas cuts at
   9:00 PM mid-cook — the planner warns.
3. **LPG Checker** — enter what your shop charged for an 11.8 kg
   cylinder. Ayesha's shop in Mozang charged Rs 6,000 — Rs 508/kg
   against the last official maximum of Rs 3,470 (Rs 294.08/kg, Nov
   2026): Rs 2,530 over, 72.9% over. December 2026 has no official
   consumer price or ceiling — OGRA notifies the producer price only
   (Rs 211.96/kg). The estimator works out how long a cylinder lasts
   your household: a family of 6 uses ~0.55 kg/day, so 11.8 kg lasts
   ~21 days — ~Rs 8,571/month at the shop rate vs ~Rs 4,957/month at
   the last official max, Rs 3,614 extra a month, ~Rs 43,400 a year.
   Three sample households are listed: Ayesha (Lahore, SNGPL), Bilal
   (Rawalpindi, single, LPG-only, ~25 days a cylinder) and a Karachi
   household (SSGC, same three windows).
4. **Spotter** — an 8-statement true-or-false quiz, the 8 traps,
   heater safety, 5 facts to know, and a 6-check before-you-pay
   checklist (saved in localStorage).

The sample story: Ayesha Bibi, 42, Lahore — cooks for a family of 6.
Her shop in Mozang charged Rs 6,000 for an 11.8 kg cylinder: Rs 508/kg,
Rs 2,530 — 73% — over the last official maximum of Rs 3,470. At the
producer price the gas itself cost ~Rs 2,501 (11.8 kg × Rs 211.96).

## What you can learn from this project

- **Time windows as data, not if-else soup.** The three windows live
  in `data.js` as start/end minutes since midnight; `logic.js` walks
  them to answer "is the gas on?" and "when does it change?" — the
  same pattern fits load-shedding schedules, shop hours or any
  opening-hours logic.
- **Boundary minutes matter.** A window is ON from its start minute
  up to (but not including) its end minute: 6:30 AM is ON, 9:00 AM is
  OFF. The tests assert every boundary — 6:29/6:30, 8:59/9:00,
  midnight, 9:00 PM — because an off-by-one here means dinner goes
  cold.
- **Money maths with one rounding rule.** The estimator rounds days
  per cylinder to whole days first, then does the monthly maths from
  the rounded figure — so the canonical Rs 8,571 / Rs 4,957 / Rs 3,614
  / ~Rs 43,400 come out exact in the demo, the mockups, the slides
  and the copy.
- **Pure logic, tested logic.** Every rule in `logic.js` is a plain
  function with no DOM in it, so `test.js` can assert the canonical
  figures in Node (Rs 2,530, 72.9%, Rs 8,571, 6:30–8:15 PM...)
  without a browser. `dom-smoke.js` then runs the real `app.js` in a
  tiny fake DOM — with the clock pinned to 7:12 AM — and checks the
  page renders those same figures.
- **localStorage as a tiny database.** Quiz answers and checklist
  ticks are saved under `gaspak-*` keys, so a refresh keeps your
  progress. The reset button clears both stores at once.
- **Sample data, stated honestly.** Every person, value and date here
  is invented for the concept; the windows, the LPG prices and the
  1199 helpline are verified real facts (6 Dec 2026). The demo says
  so on the page — a habit worth copying in any project that mixes
  real rules with made-up examples.

## Fork it and make it yours

Fork this repo and adapt the pattern to your own local problem: a
different city's gas schedule, a load-shedding planner, a water-tanker
price checker — swap the tables in `data.js`, keep the live status,
planner, checker and spotter, and the demo still works. The windows
and the prices are real (6 Dec 2026); check the live schedule with
SNGPL or SSGC before you rely on them.

## Run the tests

```bash
node --check data.js && node --check logic.js && node --check app.js && node --check test.js && node --check dom-smoke.js
node test.js       # unit assertions
node dom-smoke.js  # DOM smoke test (fake DOM, no browser needed)
```

## Honesty note

All people, values and dates are sample data invented for this UX
concept demo — not real payments. The three gas windows (6:30–9:00 AM,
12:00–2:30 PM, 6:00–9:00 PM, in force since 4 Nov 2026), the LPG
prices (last official consumer maximum Rs 294.08/kg, Rs 3,470.09 for
an 11.8 kg cylinder, Nov 2026; producer price Rs 211.96/kg from
1 Dec 2026, with no official consumer price or ceiling for December
2026) and the 1199 helpline are verified real facts, 6 Dec 2026.
GasPak is an unofficial UX concept by Muhammad Abbas Khan — not SNGPL,
SSGC or OGRA, and not affiliated with any utility named here.
