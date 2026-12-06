// GasPak — Winter Gas Window Planner & LPG Price Spotter (UX Concept).
// IMPORTANT: every person, value, receipt and date below is
// SAMPLE data invented for this UX concept demo, EXCEPT the
// gas windows, the LPG prices and the 1199 helpline, which
// are stated as verified real facts, 6 Dec 2026. Always
// check the live figures with SNGPL / SSGC / OGRA before
// you act on them.

// PERSONA: Ayesha Bibi, 42, Lahore — cooks for a family of
// 6. Illustrative proto-persona — a design hypothesis, not
// an interviewed participant.
var PERSONA = { name: "Ayesha Bibi", age: 42, city: "Lahore",
  household: 6, utility: "SNGPL", area: "Mozang",
  story: "Cooks for a family of 6 in Lahore — the gas went off mid-roti. Again.",
  caption: "Illustrative proto-persona — a design hypothesis, not an interviewed participant." };

// WINDOWS — verified real facts. Winter 2026-27 gas schedule,
// in force since 4 Nov 2026, SNGPL (Punjab, KP, Islamabad)
// and SSGC (Sindh, Balochistan) — homes get gas in THREE
// windows only: morning 6:30-9:00 AM (2h 30m, breakfast),
// midday 12:00-2:30 PM (2h 30m, lunch), evening 6:00-9:00
// PM (3h, dinner). Total 8 hours a day; 16 hours off. No
// end date announced. Complaint helpline 1199 for both
// utilities. Some areas worse (Mansehra 4-5 unannounced
// cuts a day; Islamabad/Rawalpindi cut to 6 hours in
// October). SNGPL winter demand roughly doubles, ~550 to
// ~1,100 mmcfd. Last winter (Dec 2025) windows were
// different (5:30-8:30am, 11:30am-1:30pm, 5:30-8:30pm) —
// do not use old timings.
var WINDOWS = [
  { id: "morning", name: "Morning", start: 390, end: 540,
    label: "6:30\u20139:00 AM", hours: "2h 30m", meal: "breakfast" },
  { id: "midday", name: "Midday", start: 720, end: 870,
    label: "12:00\u20132:30 PM", hours: "2h 30m", meal: "lunch" },
  { id: "evening", name: "Evening", start: 1080, end: 1260,
    label: "6:00\u20139:00 PM", hours: "3h", meal: "dinner" }
];
var SCHEDULE = { since: "4 Nov 2026", helpline: "1199",
  onHoursPerDay: 8, offHoursPerDay: 16, onHoursPerWeek: 56,
  demandNote: "SNGPL winter demand roughly doubles, ~550 to ~1,100 mmcfd.",
  areasNote: "Some areas are worse — Mansehra sees 4\u20135 unannounced cuts a day; Islamabad/Rawalpindi were cut to 6 hours in October.",
  oldWindowsNote: "Last winter (Dec 2025) the windows were different (5:30\u20138:30am, 11:30am\u20131:30pm, 5:30\u20138:30pm) — do not use old timings." };

// LPG — verified real facts. OGRA's last notified consumer
// maximum (Nov 2026) was Rs 294.08/kg, 11.8 kg domestic
// cylinder Rs 3,470.09 (up Rs 174 from Rs 3,296). From
// 1 Dec 2026 OGRA notifies ONLY a producer price —
// Rs 211,964.15 per tonne = Rs 211.96/kg — and there is NO
// official consumer price or ceiling for December 2026
// (deregulated; PSO/SSGC to set consumer prices,
// unconfirmed). Ground reality: shops sell loose LPG at
// Rs 500-650/kg and 11.8 kg cylinders at Rs 5,500-6,500,
// up to Rs 7,000 in shortage zones.
var LPG = { cylinderKg: 11.8,
  officialPerKg: 294.08, officialCylinder: 3470.09,
  officialCylinderRounded: 3470, prevCylinder: 3296,
  prevIncrease: 174, producerPerKg: 211.96,
  producerPerTonne: 211964.15,
  shopPerKgRange: "Rs 500\u2013650/kg",
  shopCylinderRange: "Rs 5,500\u20136,500",
  shopCylinderMax: 7000,
  decemberNote: "From 1 Dec 2026 OGRA notifies the producer price only — Rs 211.96/kg. There is NO official consumer price or ceiling for December 2026." };

// PURCHASE — Ayesha's SAMPLE LPG purchase. Her shop in
// Mozang, Lahore charged Rs 6,000 for an 11.8 kg cylinder
// = Rs 508/kg. Vs last official maximum Rs 3,470 ->
// overpaid Rs 2,530, i.e. ~73% over (2,530 / 3,470 =
// 72.9%). Vs producer price the gas itself cost ~Rs 2,501
// (11.8 x 211.96) before levy/taxes/margins — label this
// clearly as producer price, NOT the retail price.
var PURCHASE = { shop: "Mozang, Lahore", price: 6000,
  perKg: 508, overpaid: 2530, pctOver: 72.9,
  producerCost: 2501,
  note: "The gas itself cost ~Rs 2,501 at the producer price (11.8 kg x Rs 211.96) — before levy, taxes and margins. That is the producer price, NOT the retail price." };

// USAGE — family of 6 uses ~0.55 kg/day -> 11.8 kg lasts
// ~21 days -> ~1.43 cylinders/month. At shop rate
// Rs 6,000: ~Rs 8,571/month; at the last official max
// Rs 3,470: ~Rs 4,957/month; extra ~Rs 3,614/month,
// ~Rs 43,400/year. (0.55 kg/day assumption stated here
// and in the demo.)
var USAGE = { dailyKgPerFamilyOf6: 0.55, cylinderKg: 11.8,
  daysPerCylinder: 21, cylindersPerMonth: 1.43,
  monthlyShop: 8571, monthlyOfficial: 4957,
  extraMonthly: 3614, extraYearly: 43400,
  note: "Assumes a family of 6 uses ~0.55 kg of LPG a day. Your own cooking pattern may differ — adjust the household size in the estimator." };

// MEALS — the cook-plan sample. Dinner (salan + roti)
// needs 1h 45m; evening window 6:00-9:00 PM; planner
// slots it 6:30-8:15 PM with a 7:00 PM "start the roti"
// reminder. Starting at 8:15 PM means gas cuts at 9:00 PM
// mid-cook — the planner warns.
var MEALS = [
  { id: "breakfast", name: "Breakfast", dish: "Chai + paratha",
    durationMin: 45, windowIndex: 0, startMin: 420,
    label: "7:00\u20137:45 AM", reminder: null },
  { id: "lunch", name: "Lunch", dish: "Daal + chawal",
    durationMin: 75, windowIndex: 1, startMin: 750,
    label: "12:30\u20131:45 PM", reminder: null },
  { id: "dinner", name: "Dinner", dish: "Salan + roti",
    durationMin: 105, windowIndex: 2, startMin: 1110,
    label: "6:30\u20138:15 PM", reminder: "7:00 PM \u2014 start the roti" }
];

// HOUSEHOLDS — the three SAMPLE households. Days per
// cylinder and monthly costs are computed from the same
// estimator the demo uses (30 days / days x price).
//   Ayesha, Lahore (SNGPL), family of 6: ~21 days a
//   cylinder — Rs 8,571/month at the shop rate, Rs 4,957
//   at the last official max, Rs 3,614 extra.
//   Bilal, 28, Rawalpindi (SNGPL), single, LPG-only
//   cooking: a cylinder lasts ~25 days — Rs 7,200/month
//   at the shop rate, Rs 4,164 at the official max,
//   Rs 3,036 extra.
//   Karachi household (SSGC), family of 4: ~32 days a
//   cylinder — Rs 5,625/month at the shop rate, Rs 3,253
//   at the official max, Rs 2,372 extra. Same three
//   windows as SNGPL areas.
var HOUSEHOLDS = [
  { name: "Ayesha Bibi", age: 42, city: "Lahore", utility: "SNGPL",
    household: 6, daysPerCylinder: 21, shopPrice: 6000,
    note: "Family of 6 — three meals a day. A cylinder lasts ~21 days." },
  { name: "Bilal", age: 28, city: "Rawalpindi", utility: "SNGPL",
    household: 1, daysPerCylinder: 25, shopPrice: 6000,
    note: "Single, LPG-only cooking — no pipeline connection. A cylinder lasts ~25 days." },
  { name: "Karachi household", age: null, city: "Karachi", utility: "SSGC",
    household: 4, daysPerCylinder: 32, shopPrice: 6000,
    note: "Family of 4, SSGC — same three windows as SNGPL areas. A cylinder lasts ~32 days." }
];

// BEFORE-YOU-PAY CHECKLIST — the 6 checks before you pay,
// saved in localStorage.
var CHECKLIST = [
  { id: "check-window", text: "Checked the window — is gas on now?", note: "the three windows are 6:30\u20139:00 AM, 12:00\u20132:30 PM and 6:00\u20139:00 PM" },
  { id: "plan-meal", text: "Planned the meal inside a window", note: "dinner (salan + roti) needs 1h 45m — slot it 6:30\u20138:15 PM, before the 9:00 PM cut" },
  { id: "ask-per-kg", text: "Asked the shop's per-kg price before refilling", note: "shops charge Rs 500\u2013650/kg — ask first, pay after" },
  { id: "compare-max", text: "Compared with Rs 294.08/kg — the last official max", note: "Rs 3,470 for an 11.8 kg cylinder (Nov 2026) — December 2026 has no official ceiling" },
  { id: "weigh-cylinder", text: "Weighed the cylinder — 11.8 kg", note: "underweight cylinders are a real trap — weigh before paying" },
  { id: "keep-receipt", text: "Kept the receipt — report overcharging on 1199", note: "call 1199, the SNGPL and SSGC complaint helpline" }
];

// SPOTTER QUIZ — eight statements. The user calls each one
// true or false. Seven are traps that are false; one is a
// real fact that is true.
var QUIZ = [
  { id: "night-window", text: "Gas comes at night too \u2014 there is a night window.",
    answer: "false", why: "FALSE \u2014 there is no night window. The last window ends at 9:00 PM." },
  { id: "december-rate", text: "December 2026 has an official LPG consumer price.",
    answer: "false", why: "FALSE \u2014 from 1 Dec 2026 OGRA notifies the producer price only (Rs 211.96/kg). There is no official consumer price or ceiling for December 2026." },
  { id: "always-full", text: "An 11.8 kg cylinder always holds 11.8 kg of gas.",
    answer: "false", why: "FALSE \u2014 underweight cylinders are a real trap. Weigh the cylinder (11.8 kg) before you pay." },
  { id: "agent-fee", text: "An agent can restore your gas supply if you pay a fee.",
    answer: "false", why: "FALSE \u2014 supply is utility-controlled. No agent can restore it — anyone asking for an \u201cagent fee\u201d is scamming you." },
  { id: "heater-sleep", text: "It is safe to sleep with a gas heater on indoors.",
    answer: "false", why: "FALSE \u2014 an unvented gas heater indoors overnight is a carbon-monoxide risk. Never sleep with it on." },
  { id: "matchstick", text: "You can check a gas leak with a matchstick.",
    answer: "false", why: "FALSE \u2014 leak-check with soapy water: bubbles show the leak. Never use a matchstick." },
  { id: "shop-rate", text: "Loose LPG at Rs 500\u2013650/kg is the official rate.",
    answer: "false", why: "FALSE \u2014 the last official maximum was Rs 294.08/kg (Nov 2026). Shops charging Rs 500\u2013650/kg are overcharging." },
  { id: "three-windows", text: "Homes get gas in three windows: 6:30\u20139:00 AM, 12:00\u20132:30 PM and 6:00\u20139:00 PM.",
    answer: "true", why: "TRUE \u2014 three windows, 8 hours a day in total, in force since 4 Nov 2026." }
];

// SPOTTER TRAPS — the eight traps every gas user should know.
var RED_FLAGS = [
  { title: "Shop charging Rs 500\u2013650/kg", detail: "the last official max was Rs 294.08/kg" },
  { title: "\u201cDecember official rate\u201d claims", detail: "no consumer ceiling for Dec 2026 \u2014 OGRA notifies producer price only" },
  { title: "Underweight cylinder", detail: "an 11.8 kg cylinder weighed less \u2014 weigh before paying" },
  { title: "Refilled / expired cylinder sold as new branded", detail: "check the seal and the date before you pay" },
  { title: "\u201cGas will come at night\u201d", detail: "no night window \u2014 the last window ends 9:00 PM" },
  { title: "Paying an \u201cagent fee\u201d to restore gas supply", detail: "supply is utility-controlled \u2014 no agent can restore it" },
  { title: "Unvented gas heater indoors overnight", detail: "carbon-monoxide risk \u2014 never sleep with it on" },
  { title: "Old rubber pipe / loose regulator", detail: "leak-check with soapy water, never a matchstick" }
];

// FACTS — the strip every gas user should know.
var FACTS = [
  "Gas is ON 8 hours a day \u2014 6:30\u20139:00 AM, 12:00\u20132:30 PM, 6:00\u20139:00 PM",
  "No night window \u2014 the last window ends at 9:00 PM",
  "Last official LPG max: Rs 294.08/kg \u2014 Rs 3,470 for an 11.8 kg cylinder (Nov 2026)",
  "December 2026 has NO official consumer LPG price \u2014 OGRA notifies the producer price only",
  "Gas complaints: call 1199 \u2014 SNGPL and SSGC"
];

var TODAY = "2026-12-06";
var TODAY_LABEL = "6 Dec 2026";

if (typeof module !== "undefined") {
  module.exports = { PERSONA: PERSONA, WINDOWS: WINDOWS,
    SCHEDULE: SCHEDULE, LPG: LPG, PURCHASE: PURCHASE,
    USAGE: USAGE, MEALS: MEALS, HOUSEHOLDS: HOUSEHOLDS,
    CHECKLIST: CHECKLIST, QUIZ: QUIZ, RED_FLAGS: RED_FLAGS,
    FACTS: FACTS, TODAY: TODAY, TODAY_LABEL: TODAY_LABEL };
}
