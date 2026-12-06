// GasPak tests — run with: node test.js
// Every canonical figure used in the demo is asserted here.
var assert = require("assert");
var fs = require("fs");
var data = require("./data.js");
var L = require("./logic.js");

var n = 0;

function eq(a, b, msg) { assert.strictEqual(a, b, msg); n++; }
function ok(v, msg) { assert.ok(v, msg); n++; }

// 1. Data shape: persona, windows, schedule, LPG, purchase,
//    usage, meals, 3 households, 6 checklist steps, 8 quiz
//    statements, 8 traps, 5 facts.
eq(data.PERSONA.name, "Ayesha Bibi", "the persona is Ayesha Bibi");
eq(data.PERSONA.age, 42, "Ayesha is 42");
eq(data.PERSONA.city, "Lahore", "Ayesha is from Lahore");
eq(data.PERSONA.household, 6, "Ayesha cooks for a family of 6");
eq(data.PERSONA.utility, "SNGPL", "Ayesha is on SNGPL");
eq(data.PERSONA.caption, "Illustrative proto-persona — a design hypothesis, not an interviewed participant.", "the honesty caption is exact");
eq(data.WINDOWS.length, 3, "there are 3 gas windows");
eq(data.WINDOWS[0].start, 390, "the morning window starts at 6:30 AM (390)");
eq(data.WINDOWS[0].end, 540, "the morning window ends at 9:00 AM (540)");
eq(data.WINDOWS[0].label, "6:30\u20139:00 AM", "the morning label is 6:30–9:00 AM");
eq(data.WINDOWS[0].hours, "2h 30m", "the morning window is 2h 30m");
eq(data.WINDOWS[1].start, 720, "the midday window starts at 12:00 PM (720)");
eq(data.WINDOWS[1].end, 870, "the midday window ends at 2:30 PM (870)");
eq(data.WINDOWS[1].label, "12:00\u20132:30 PM", "the midday label is 12:00–2:30 PM");
eq(data.WINDOWS[2].start, 1080, "the evening window starts at 6:00 PM (1080)");
eq(data.WINDOWS[2].end, 1260, "the evening window ends at 9:00 PM (1260)");
eq(data.WINDOWS[2].label, "6:00\u20139:00 PM", "the evening label is 6:00–9:00 PM");
eq(data.WINDOWS[2].hours, "3h", "the evening window is 3h");
eq(data.SCHEDULE.since, "4 Nov 2026", "the schedule is in force since 4 Nov 2026");
eq(data.SCHEDULE.helpline, "1199", "the complaint helpline is 1199");
eq(data.SCHEDULE.onHoursPerDay, 8, "gas is on 8 hours a day");
eq(data.SCHEDULE.offHoursPerDay, 16, "gas is off 16 hours a day");
eq(data.SCHEDULE.onHoursPerWeek, 56, "gas is on 56 hours a week");
ok(data.SCHEDULE.demandNote.indexOf("1,100 mmcfd") !== -1, "the demand note names ~1,100 mmcfd");
ok(data.SCHEDULE.areasNote.indexOf("Mansehra") !== -1, "the areas note names Mansehra");
ok(data.SCHEDULE.oldWindowsNote.indexOf("5:30") !== -1, "the old-windows note names the Dec 2025 timings");
eq(data.LPG.cylinderKg, 11.8, "the domestic cylinder is 11.8 kg");
eq(data.LPG.officialPerKg, 294.08, "the last official max is Rs 294.08/kg");
eq(data.LPG.officialCylinder, 3470.09, "the last official cylinder max is Rs 3,470.09");
eq(data.LPG.officialCylinderRounded, 3470, "the rounded official cylinder max is Rs 3,470");
eq(data.LPG.prevCylinder, 3296, "the previous cylinder price was Rs 3,296");
eq(data.LPG.prevIncrease, 174, "the Nov 2026 rise was Rs 174");
eq(data.LPG.producerPerKg, 211.96, "the producer price is Rs 211.96/kg");
eq(data.LPG.producerPerTonne, 211964.15, "the producer price is Rs 211,964.15 per tonne");
ok(data.LPG.decemberNote.indexOf("NO official consumer price") !== -1, "the December note says there is no official consumer price");
eq(data.PURCHASE.price, 6000, "Ayesha's shop charged Rs 6,000");
eq(data.PURCHASE.perKg, 508, "Rs 6,000 for 11.8 kg is Rs 508/kg");
eq(data.PURCHASE.overpaid, 2530, "Ayesha overpaid Rs 2,530");
eq(data.PURCHASE.pctOver, 72.9, "Rs 2,530 over Rs 3,470 is 72.9%");
eq(data.PURCHASE.producerCost, 2501, "the gas itself cost ~Rs 2,501 at producer price");
eq(data.USAGE.dailyKgPerFamilyOf6, 0.55, "a family of 6 uses ~0.55 kg/day");
eq(data.USAGE.daysPerCylinder, 21, "11.8 kg lasts ~21 days");
eq(data.USAGE.cylindersPerMonth, 1.43, "~1.43 cylinders a month");
eq(data.USAGE.monthlyShop, 8571, "Rs 8,571/month at the shop rate");
eq(data.USAGE.monthlyOfficial, 4957, "Rs 4,957/month at the last official max");
eq(data.USAGE.extraMonthly, 3614, "Rs 3,614 extra a month");
eq(data.USAGE.extraYearly, 43400, "~Rs 43,400 extra a year");
eq(data.MEALS.length, 3, "there are 3 sample meals");
eq(data.MEALS[0].name, "Breakfast", "meal 1 is breakfast");
eq(data.MEALS[0].durationMin, 45, "breakfast needs 45 minutes");
eq(data.MEALS[0].startMin, 420, "breakfast starts at 7:00 AM (420)");
eq(data.MEALS[1].name, "Lunch", "meal 2 is lunch");
eq(data.MEALS[1].durationMin, 75, "lunch needs 1h 15m");
eq(data.MEALS[1].startMin, 750, "lunch starts at 12:30 PM (750)");
eq(data.MEALS[2].name, "Dinner", "meal 3 is dinner");
eq(data.MEALS[2].durationMin, 105, "dinner needs 1h 45m");
eq(data.MEALS[2].startMin, 1110, "dinner starts at 6:30 PM (1110)");
eq(data.MEALS[2].reminder, "7:00 PM \u2014 start the roti", "dinner has the 7:00 PM roti reminder");
eq(data.HOUSEHOLDS.length, 3, "there are 3 sample households");
eq(data.HOUSEHOLDS[0].name, "Ayesha Bibi", "household 1 is Ayesha Bibi");
eq(data.HOUSEHOLDS[0].daysPerCylinder, 21, "Ayesha's cylinder lasts ~21 days");
eq(data.HOUSEHOLDS[1].name, "Bilal", "household 2 is Bilal");
eq(data.HOUSEHOLDS[1].age, 28, "Bilal is 28");
eq(data.HOUSEHOLDS[1].city, "Rawalpindi", "Bilal is from Rawalpindi");
eq(data.HOUSEHOLDS[1].daysPerCylinder, 25, "Bilal's cylinder lasts ~25 days");
eq(data.HOUSEHOLDS[2].city, "Karachi", "household 3 is in Karachi");
eq(data.HOUSEHOLDS[2].utility, "SSGC", "the Karachi household is on SSGC");
eq(data.HOUSEHOLDS[2].daysPerCylinder, 32, "the Karachi cylinder lasts ~32 days");
eq(data.CHECKLIST.length, 6, "there are 6 before-you-pay checks");
eq(data.QUIZ.length, 8, "there are 8 quiz statements");
eq(data.RED_FLAGS.length, 8, "there are 8 traps");
eq(data.FACTS.length, 5, "there are 5 facts");
eq(data.TODAY, "2026-12-06", "today is pinned to 2026-12-06");
eq(data.TODAY_LABEL, "6 Dec 2026", "today's label is 6 Dec 2026");

// 2. Clock helpers — minutes, clock labels, durations.
eq(L.minutesOfDay(6, 30), 390, "6:30 AM is 390 minutes");
eq(L.minutesOfDay(21, 0), 1260, "9:00 PM is 1260 minutes");
eq(L.minutesOfDay(0, 0), 0, "midnight is 0 minutes");
eq(L.minutesOfDay(12, 30), 750, "12:30 PM is 750 minutes");
eq(L.minutesOfDay(24, 0), null, "hour 24 is not a time");
eq(L.minutesOfDay(12, 60), null, "minute 60 is not a time");
eq(L.formatClock(390), "6:30 AM", "390 formats as 6:30 AM");
eq(L.formatClock(540), "9:00 AM", "540 formats as 9:00 AM");
eq(L.formatClock(720), "12:00 PM", "720 formats as 12:00 PM");
eq(L.formatClock(870), "2:30 PM", "870 formats as 2:30 PM");
eq(L.formatClock(1080), "6:00 PM", "1080 formats as 6:00 PM");
eq(L.formatClock(1260), "9:00 PM", "1260 formats as 9:00 PM");
eq(L.formatClock(0), "12:00 AM", "0 formats as 12:00 AM");
eq(L.formatClock(30), "12:30 AM", "30 formats as 12:30 AM");
eq(L.formatClock(1439), "11:59 PM", "1439 formats as 11:59 PM");
eq(L.formatClock(1440), null, "1440 is not a time of day");
eq(L.formatClock(-1), null, "-1 is not a time of day");
eq(L.formatDuration(0), "0m", "0 minutes is 0m");
eq(L.formatDuration(45), "45m", "45 minutes is 45m");
eq(L.formatDuration(60), "1h", "60 minutes is 1h");
eq(L.formatDuration(105), "1h 45m", "105 minutes is 1h 45m");
eq(L.formatDuration(108), "1h 48m", "108 minutes is 1h 48m");
eq(L.formatDuration(150), "2h 30m", "150 minutes is 2h 30m");
eq(L.formatDuration(180), "3h", "180 minutes is 3h");
eq(L.formatDuration(480), "8h", "480 minutes is 8h");
eq(L.formatDuration(-1), null, "-1 minute is not a duration");

// 3. Live gas status — the three windows and every boundary.
eq(L.totalOnMinutes(data.WINDOWS), 480, "the windows total 480 minutes — 8 hours");
eq(L.hoursOnPerWeek(data.WINDOWS), 56, "56 hours of gas a week");
var s712 = L.gasStatusAt(432, data.WINDOWS);
eq(s712.on, true, "7:12 AM is ON");
eq(s712.windowIndex, 0, "7:12 AM is in the morning window");
eq(s712.nextChange, 540, "the next change after 7:12 AM is 9:00 AM");
eq(s712.minutesToChange, 108, "7:12 AM leaves 108 minutes — 1h 48m");
ok(s712.text.indexOf("1h 48m") !== -1, "the 7:12 AM text names 1h 48m");
eq(L.gasStatusAt(389, data.WINDOWS).on, false, "6:29 AM is OFF");
eq(L.gasStatusAt(390, data.WINDOWS).on, true, "6:30 AM is ON — the window starts");
eq(L.gasStatusAt(390, data.WINDOWS).minutesToChange, 150, "6:30 AM leaves 150 minutes");
eq(L.gasStatusAt(539, data.WINDOWS).on, true, "8:59 AM is still ON");
eq(L.gasStatusAt(539, data.WINDOWS).minutesToChange, 1, "8:59 AM leaves 1 minute");
eq(L.gasStatusAt(540, data.WINDOWS).on, false, "9:00 AM is OFF — the window ends");
eq(L.gasStatusAt(540, data.WINDOWS).nextChange, 720, "after 9:00 AM the next change is 12:00 PM");
eq(L.gasStatusAt(540, data.WINDOWS).minutesToChange, 180, "9:00 AM to 12:00 PM is 180 minutes");
eq(L.gasStatusAt(719, data.WINDOWS).on, false, "11:59 AM is OFF");
eq(L.gasStatusAt(720, data.WINDOWS).on, true, "12:00 PM is ON — the midday window starts");
eq(L.gasStatusAt(869, data.WINDOWS).on, true, "2:29 PM is still ON");
eq(L.gasStatusAt(870, data.WINDOWS).on, false, "2:30 PM is OFF — the midday window ends");
eq(L.gasStatusAt(1079, data.WINDOWS).on, false, "5:59 PM is OFF");
eq(L.gasStatusAt(1080, data.WINDOWS).on, true, "6:00 PM is ON — the evening window starts");
eq(L.gasStatusAt(1259, data.WINDOWS).on, true, "8:59 PM is still ON");
eq(L.gasStatusAt(1259, data.WINDOWS).minutesToChange, 1, "8:59 PM leaves 1 minute");
eq(L.gasStatusAt(1260, data.WINDOWS).on, false, "9:00 PM is OFF — no night window");
eq(L.gasStatusAt(1260, data.WINDOWS).nextChange, 390, "after 9:00 PM the next change is tomorrow 6:30 AM");
eq(L.gasStatusAt(1260, data.WINDOWS).minutesToChange, 570, "9:00 PM to tomorrow 6:30 AM is 570 minutes");
eq(L.gasStatusAt(0, data.WINDOWS).on, false, "midnight is OFF");
eq(L.gasStatusAt(0, data.WINDOWS).nextChange, 390, "at midnight the next change is 6:30 AM");
eq(L.gasStatusAt(0, data.WINDOWS).minutesToChange, 390, "midnight to 6:30 AM is 390 minutes");
eq(L.gasStatusAt(1320, data.WINDOWS).minutesToChange, 510, "10:00 PM to tomorrow 6:30 AM is 510 minutes");
eq(L.gasStatusAt(1439, data.WINDOWS).on, false, "11:59 PM is OFF");
eq(L.gasStatusAt(1440, data.WINDOWS), null, "1440 is not a time of day");
eq(L.gasStatusAt(-5, data.WINDOWS), null, "-5 is not a time of day");
eq(L.gasStatusAt(432, null), null, "no windows give no status");

// 4. The LPG maths — Rs 6,000 is Rs 508/kg, Rs 2,530 over.
eq(Math.round(6000 / 11.8), 508, "Rs 6,000 / 11.8 kg rounds to Rs 508/kg");
eq(6000 - 3470, 2530, "Rs 6,000 minus Rs 3,470 is Rs 2,530");
eq(Math.round(2530 / 3470 * 1000) / 10, 72.9, "Rs 2,530 over Rs 3,470 is 72.9%");
eq(Math.round(11.8 * 211.96), 2501, "11.8 kg at Rs 211.96/kg is ~Rs 2,501");
var c6 = L.lpgCheck(6000, data.LPG);
eq(c6.perKg, 508, "the checker says Rs 508/kg");
eq(c6.officialMax, 3470, "the official max is Rs 3,470");
eq(c6.officialPerKg, 294.08, "the official per-kg is Rs 294.08");
eq(c6.overcharge, 2530, "the overcharge is Rs 2,530");
eq(c6.pctOver, 72.9, "the overcharge is 72.9%");
eq(c6.producerCost, 2501, "the producer cost is ~Rs 2,501");
eq(c6.verdict, "OVERCHARGED", "Rs 6,000 is OVERCHARGED");
var cAt = L.lpgCheck(3470, data.LPG);
eq(cAt.overcharge, 0, "Rs 3,470 is exactly the max — Rs 0 over");
eq(cAt.pctOver, 0, "Rs 3,470 is 0% over");
eq(cAt.verdict, "AT THE LAST OFFICIAL MAXIMUM", "Rs 3,470 is at the maximum");
var cLow = L.lpgCheck(3000, data.LPG);
eq(cLow.overcharge, -470, "Rs 3,000 is Rs 470 under the max");
eq(cLow.verdict, "BELOW THE LAST OFFICIAL MAXIMUM", "Rs 3,000 is below the maximum");
var c65 = L.lpgCheck(6500, data.LPG);
eq(c65.perKg, 551, "Rs 6,500 is Rs 551/kg");
eq(c65.overcharge, 3030, "Rs 6,500 is Rs 3,030 over");
eq(c65.pctOver, 87.3, "Rs 6,500 is 87.3% over");
var c55 = L.lpgCheck(5500, data.LPG);
eq(c55.perKg, 466, "Rs 5,500 is Rs 466/kg");
eq(c55.overcharge, 2030, "Rs 5,500 is Rs 2,030 over");
eq(c55.pctOver, 58.5, "Rs 5,500 is 58.5% over");
var c70 = L.lpgCheck(7000, data.LPG);
eq(c70.perKg, 593, "Rs 7,000 is Rs 593/kg");
eq(c70.overcharge, 3530, "Rs 7,000 is Rs 3,530 over");
eq(L.lpgCheck(0, data.LPG), null, "Rs 0 gives no check");
eq(L.lpgCheck(-100, data.LPG), null, "a negative price gives no check");
eq(L.lpgCheck(6000, null), null, "no LPG data gives no check");

// 5. The estimator — family of 6, Rs 8,571/month, Rs 43,400/year.
eq(11.8 / 0.55, 21.454545454545453, "11.8 kg at 0.55 kg/day is 21.45 days");
eq(Math.round(30 / 21 * 6000), 8571, "30/21 x Rs 6,000 is Rs 8,571/month");
eq(Math.round(30 / 21 * 3470), 4957, "30/21 x Rs 3,470 is Rs 4,957/month");
eq(8571 - 4957, 3614, "Rs 8,571 minus Rs 4,957 is Rs 3,614");
eq(Math.round(3614 * 12 / 100) * 100, 43400, "Rs 3,614 x 12 rounds to ~Rs 43,400 a year");
var e6 = L.estimateCylinder(6, 6000, 3470, data.USAGE);
eq(e6.dailyUse, 0.55, "a family of 6 uses 0.55 kg/day");
eq(e6.daysExact, 21.45, "a family of 6: 21.45 days a cylinder");
eq(e6.days, 21, "a family of 6: ~21 days a cylinder");
eq(e6.cylindersPerMonth, 1.43, "a family of 6: ~1.43 cylinders a month");
eq(e6.monthlyShop, 8571, "a family of 6: Rs 8,571/month at the shop rate");
eq(e6.monthlyOfficial, 4957, "a family of 6: Rs 4,957/month at the last official max");
eq(e6.extraMonthly, 3614, "a family of 6: Rs 3,614 extra a month");
eq(e6.extraYearly, 43400, "a family of 6: ~Rs 43,400 extra a year");
eq(e6.monthlyShop, data.USAGE.monthlyShop, "the estimate matches the stored Rs 8,571");
eq(e6.extraYearly, data.USAGE.extraYearly, "the estimate matches the stored ~Rs 43,400");
var e4 = L.estimateCylinder(4, 6000, 3470, data.USAGE);
eq(e4.days, 32, "a family of 4: ~32 days a cylinder");
eq(e4.monthlyShop, 5625, "a family of 4: Rs 5,625/month at the shop rate");
eq(e4.monthlyOfficial, 3253, "a family of 4: Rs 3,253/month at the last official max");
eq(e4.extraMonthly, 2372, "a family of 4: Rs 2,372 extra a month");
eq(e4.extraYearly, 28500, "a family of 4: ~Rs 28,500 extra a year");
var e1 = L.estimateCylinder(1, 6000, 3470, data.USAGE);
eq(e1.days, 129, "one person: ~129 days a cylinder");
eq(e1.monthlyShop, 1395, "one person: Rs 1,395/month at the shop rate");
eq(e1.extraYearly, 7100, "one person: ~Rs 7,100 extra a year");
eq(L.estimateCylinder(0, 6000, 3470, data.USAGE), null, "a household of 0 gives no estimate");
eq(L.estimateCylinder(6, 0, 3470, data.USAGE), null, "a Rs 0 cylinder gives no estimate");
eq(L.estimateCylinder(6, 6000, 3470, null), null, "no usage data gives no estimate");

// 6. Monthly cost from days — the three sample households.
var mA = L.monthlyCostFromDays(6000, 3470, 21);
eq(mA.monthlyShop, 8571, "Ayesha (21 days): Rs 8,571/month");
eq(mA.monthlyOfficial, 4957, "Ayesha (21 days): Rs 4,957/month official");
eq(mA.extraMonthly, 3614, "Ayesha (21 days): Rs 3,614 extra");
eq(mA.extraYearly, 43400, "Ayesha (21 days): ~Rs 43,400 extra a year");
var mB = L.monthlyCostFromDays(6000, 3470, 25);
eq(mB.monthlyShop, 7200, "Bilal (25 days): Rs 7,200/month");
eq(mB.monthlyOfficial, 4164, "Bilal (25 days): Rs 4,164/month official");
eq(mB.extraMonthly, 3036, "Bilal (25 days): Rs 3,036 extra");
eq(mB.extraYearly, 36400, "Bilal (25 days): ~Rs 36,400 extra a year");
var mK = L.monthlyCostFromDays(6000, 3470, 32);
eq(mK.monthlyShop, 5625, "Karachi (32 days): Rs 5,625/month");
eq(mK.monthlyOfficial, 3253, "Karachi (32 days): Rs 3,253/month official");
eq(mK.extraMonthly, 2372, "Karachi (32 days): Rs 2,372 extra");
eq(mK.extraYearly, 28500, "Karachi (32 days): ~Rs 28,500 extra a year");
eq(L.monthlyCostFromDays(6000, 3470, 0), null, "0 days gives no monthly cost");

// 7. The cook planner — dinner fits at 6:30 PM, not at 8:15 PM.
var pD = L.planMeal(data.MEALS[2], 1110, data.WINDOWS);
eq(pD.fits, true, "dinner at 6:30 PM fits");
eq(pD.endMin, 1215, "dinner at 6:30 PM ends at 8:15 PM (1215)");
eq(pD.latestStart, 1155, "the latest dinner start is 7:15 PM (1155)");
ok(pD.text.indexOf("45m to spare") !== -1, "dinner at 6:30 PM has 45m to spare");
var pLate = L.planMeal(data.MEALS[2], 1215, data.WINDOWS);
eq(pLate.fits, false, "dinner at 8:15 PM does NOT fit");
eq(pLate.endMin, 1320, "dinner at 8:15 PM ends at 10:00 PM (1320)");
eq(pLate.overrunMin, 60, "dinner at 8:15 PM overruns by 60 minutes");
ok(pLate.text.indexOf("9:00 PM") !== -1, "the late-dinner warning names the 9:00 PM cut");
var pEdge = L.planMeal(data.MEALS[2], 1155, data.WINDOWS);
eq(pEdge.fits, true, "dinner at 7:15 PM exactly fits — it ends at 9:00 PM");
eq(pEdge.endMin, 1260, "dinner at 7:15 PM ends at 9:00 PM (1260)");
var pEdge2 = L.planMeal(data.MEALS[2], 1156, data.WINDOWS);
eq(pEdge2.fits, false, "dinner at 7:16 PM overruns by 1 minute");
eq(pEdge2.overrunMin, 1, "dinner at 7:16 PM overruns by 1 minute");
var pB = L.planMeal(data.MEALS[0], 420, data.WINDOWS);
eq(pB.fits, true, "breakfast at 7:00 AM fits");
eq(pB.endMin, 465, "breakfast at 7:00 AM ends at 7:45 AM (465)");
var pL = L.planMeal(data.MEALS[1], 750, data.WINDOWS);
eq(pL.fits, true, "lunch at 12:30 PM fits");
eq(pL.endMin, 825, "lunch at 12:30 PM ends at 1:45 PM (825)");
eq(L.planMeal(data.MEALS[2], 1440, data.WINDOWS), null, "a 24:00 start gives no plan");
eq(L.planMeal(null, 1110, data.WINDOWS), null, "no meal gives no plan");

// 8. Pakistani rupee grouping — never the Western grouping.
eq(L.formatRs(2530), "Rs 2,530", "Rs 2,530 formats with commas");
eq(L.formatRs(8571), "Rs 8,571", "Rs 8,571 formats with commas");
eq(L.formatRs(43400), "Rs 43,400", "Rs 43,400 formats with commas");
eq(L.formatRs(6000), "Rs 6,000", "Rs 6,000 formats with commas");
eq(L.formatRs(0), "Rs 0", "Rs 0 formats as Rs 0");
eq(L.formatRsDec(294.08), "Rs 294.08", "Rs 294.08 formats with two decimals");
eq(L.formatRsDec(211.96), "Rs 211.96", "Rs 211.96 formats with two decimals");
eq(L.formatRsDec(3470.09), "Rs 3470.09", "Rs 3470.09 formats with two decimals");

// 9. Spotter quiz scoring — 7 false traps, 1 true fact.
var allRight = { "night-window": "false", "december-rate": "false",
  "always-full": "false", "agent-fee": "false", "heater-sleep": "false",
  "matchstick": "false", "shop-rate": "false", "three-windows": "true" };
var s1 = L.quizScore(data.QUIZ, allRight);
eq(s1.correct, 8, "all eight answers right scores 8");
eq(s1.text, "8 of 8 right", "the score text is '8 of 8 right'");
ok(s1.allRight, "all right is true when all eight are right");
var s2 = L.quizScore(data.QUIZ, { "night-window": "false", "three-windows": "false" });
eq(s2.correct, 1, "one right answer scores 1");
eq(s2.answered, 2, "two answers were given");
ok(!s2.allRight, "all right is false with answers missing");
var s3 = L.quizScore(data.QUIZ, {});
eq(s3.correct, 0, "no answers scores 0");
eq(s3.answered, 0, "no answers were given");
var falses = data.QUIZ.filter(function (q) { return q.answer === "false"; });
eq(falses.length, 7, "7 quiz statements are false traps");
var trues = data.QUIZ.filter(function (q) { return q.answer === "true"; });
eq(trues.length, 1, "1 quiz statement is a true fact");
eq(data.QUIZ[7].answer, "true", "the three-windows fact is the true one");
ok(data.QUIZ[7].text.indexOf("6:30") !== -1, "quiz statement 8 names 6:30");
ok(data.QUIZ[7].why.indexOf("TRUE") !== -1, "quiz reason 8 says TRUE");
ok(data.QUIZ[0].why.indexOf("FALSE") !== -1, "quiz reason 1 says FALSE");
ok(data.QUIZ[1].why.indexOf("211.96") !== -1, "quiz reason 2 names Rs 211.96");

// 10. The eight traps, word for word.
ok(data.RED_FLAGS[0].title.indexOf("Rs 500") !== -1, "trap 1 names Rs 500–650/kg");
ok(data.RED_FLAGS[0].detail.indexOf("Rs 294.08") !== -1, "trap 1 names Rs 294.08/kg");
ok(data.RED_FLAGS[1].title.indexOf("December official rate") !== -1, "trap 2 names the December official rate");
ok(data.RED_FLAGS[1].detail.indexOf("producer price only") !== -1, "trap 2 names the producer price only");
ok(data.RED_FLAGS[2].title.indexOf("Underweight") !== -1, "trap 3 names the underweight cylinder");
ok(data.RED_FLAGS[2].detail.indexOf("11.8 kg") !== -1, "trap 3 names 11.8 kg");
ok(data.RED_FLAGS[3].title.indexOf("Refilled") !== -1, "trap 4 names the refilled cylinder");
ok(data.RED_FLAGS[4].title.indexOf("night") !== -1, "trap 5 names the night window");
ok(data.RED_FLAGS[4].detail.indexOf("9:00 PM") !== -1, "trap 5 names 9:00 PM");
ok(data.RED_FLAGS[5].title.indexOf("agent fee") !== -1, "trap 6 names the agent fee");
ok(data.RED_FLAGS[6].title.indexOf("heater") !== -1, "trap 7 names the heater");
ok(data.RED_FLAGS[6].detail.indexOf("carbon-monoxide") !== -1, "trap 7 names carbon monoxide");
ok(data.RED_FLAGS[7].title.indexOf("rubber pipe") !== -1, "trap 8 names the rubber pipe");
ok(data.RED_FLAGS[7].detail.indexOf("soapy water") !== -1, "trap 8 names soapy water");
ok(data.FACTS[0].indexOf("8 hours a day") !== -1, "fact 1 names 8 hours a day");
ok(data.FACTS[1].indexOf("9:00 PM") !== -1, "fact 2 names 9:00 PM");
ok(data.FACTS[2].indexOf("Rs 294.08") !== -1, "fact 3 names Rs 294.08/kg");
ok(data.FACTS[3].indexOf("NO official consumer") !== -1, "fact 4 names no official consumer price");
ok(data.FACTS[4].indexOf("1199") !== -1, "fact 5 names 1199");

// 11. The before-you-pay checklist, word for word.
eq(data.CHECKLIST[0].text, "Checked the window — is gas on now?", "check 1 is the window");
eq(data.CHECKLIST[1].text, "Planned the meal inside a window", "check 2 is the meal plan");
eq(data.CHECKLIST[2].text, "Asked the shop's per-kg price before refilling", "check 3 is the per-kg price");
eq(data.CHECKLIST[3].text, "Compared with Rs 294.08/kg — the last official max", "check 4 is the comparison");
eq(data.CHECKLIST[4].text, "Weighed the cylinder — 11.8 kg", "check 5 is weighing the cylinder");
eq(data.CHECKLIST[5].text, "Kept the receipt — report overcharging on 1199", "check 6 is the receipt and 1199");
ok(data.CHECKLIST[3].note.indexOf("Rs 3,470") !== -1, "check 4 names Rs 3,470");
ok(data.CHECKLIST[5].note.indexOf("1199") !== -1, "check 6 names 1199");
var k0 = L.checklistProgress(data.CHECKLIST, {});
eq(k0.done, 0, "no checks ticked is 0 of 6");
eq(k0.text, "0 of 6 checked", "the checklist text is '0 of 6 checked'");
ok(!k0.allDone, "0 of 6 is not all done");
var k2 = L.checklistProgress(data.CHECKLIST, { "check-window": true, "weigh-cylinder": true });
eq(k2.done, 2, "two checks ticked is 2 of 6");
var k6 = L.checklistProgress(data.CHECKLIST, { "check-window": true, "plan-meal": true, "ask-per-kg": true, "compare-max": true, "weigh-cylinder": true, "keep-receipt": true });
eq(k6.done, 6, "six checks ticked is 6 of 6");
ok(k6.allDone, "6 of 6 is all done");

// 12. The demo's source files all exist.
["index.html", "style.css", "data.js", "logic.js", "app.js"].forEach(function (f) {
  ok(fs.existsSync(f), f + " exists");
});

console.log("\n" + n + " unit assertions passed.");
