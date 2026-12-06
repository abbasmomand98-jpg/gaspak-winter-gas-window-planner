// GasPak — pure logic, no DOM here, so it can be unit-tested in Node.
(function (root) {
  // ---- Formatting ----
  function formatRs(n) {
    // Pakistani grouping: Rs 2,530, Rs 8,571, Rs 45,00,000.
    return "Rs " + Number(n).toLocaleString("en-IN");
  }
  function formatRsDec(n, dp) {
    // For per-kg prices with decimals: Rs 294.08, Rs 211.96.
    return "Rs " + Number(n).toFixed(dp === undefined ? 2 : dp);
  }

  // ---- Clock helpers ----
  // Minutes since midnight. 6:30 AM is 390, 9:00 PM is 1260.
  function minutesOfDay(hour, minute) {
    var h = Number(hour), m = Number(minute);
    if (isNaN(h) || isNaN(m) || h < 0 || h > 23 || m < 0 || m > 59) return null;
    return h * 60 + m;
  }
  // "6:30 AM", "12:00 PM", "9:00 PM", "12:30 AM".
  function formatClock(minutes) {
    var t = Number(minutes);
    if (isNaN(t) || t < 0 || t >= 1440) return null;
    var h = Math.floor(t / 60), m = t % 60;
    var ampm = h < 12 ? "AM" : "PM";
    var h12 = h % 12;
    if (h12 === 0) h12 = 12;
    return h12 + ":" + (m < 10 ? "0" : "") + m + " " + ampm;
  }
  // "45m", "1h 48m", "2h 30m", "3h".
  function formatDuration(mins) {
    var t = Number(mins);
    if (isNaN(t) || t < 0) return null;
    if (t === 0) return "0m";
    var h = Math.floor(t / 60), m = t % 60;
    if (h === 0) return m + "m";
    if (m === 0) return h + "h";
    return h + "h " + m + "m";
  }

  // ---- Live gas status ----
  // windows is a list of { start, end } in minutes since
  // midnight. A window is ON from its start minute up to
  // (but not including) its end minute: 6:30 is ON, 9:00
  // is OFF. After the last window ends, the next change is
  // tomorrow's first window.
  //   Canonical: 7:12 AM (432) is ON in the morning window
  //   with 108 minutes (1h 48m) to 9:00 AM. 6:29 AM is OFF,
  //   6:30 AM is ON, 9:00 AM is OFF. Midnight is OFF.
  function gasStatusAt(minutes, windows) {
    var t = Number(minutes);
    if (isNaN(t) || t < 0 || t >= 1440 || !windows || !windows.length) return null;
    var sorted = windows.slice().sort(function (a, b) { return a.start - b.start; });
    for (var i = 0; i < sorted.length; i++) {
      var w = sorted[i];
      if (t >= w.start && t < w.end) {
        return { on: true, windowIndex: i, window: w,
                 nextChange: w.end, minutesToChange: w.end - t,
                 text: "GAS ON \u2014 " + formatDuration(w.end - t) +
                   " left until " + formatClock(w.end) };
      }
      if (t < w.start) {
        return { on: false, windowIndex: null, window: w,
                 nextChange: w.start, minutesToChange: w.start - t,
                 text: "GAS OFF \u2014 back at " + formatClock(w.start) +
                   " in " + formatDuration(w.start - t) };
      }
    }
    // After the last window: the next change is tomorrow's
    // first window.
    var first = sorted[0];
    var until = (1440 - t) + first.start;
    return { on: false, windowIndex: null, window: first,
             nextChange: first.start, minutesToChange: until,
             text: "GAS OFF \u2014 back tomorrow at " + formatClock(first.start) +
               " in " + formatDuration(until) };
  }
  // Total minutes the gas is on in a day, and hours a week.
  //   Canonical: 150 + 150 + 180 = 480 minutes = 8 hours a
  //   day, 56 hours a week.
  function totalOnMinutes(windows) {
    if (!windows) return null;
    var total = 0;
    windows.forEach(function (w) { total += w.end - w.start; });
    return total;
  }
  function hoursOnPerWeek(windows) {
    var mins = totalOnMinutes(windows);
    if (mins === null) return null;
    return mins * 7 / 60;
  }

  // ---- LPG price checker ----
  //   Canonical: a shop price of Rs 6,000 for an 11.8 kg
  //   cylinder is Rs 508/kg. Vs the last official maximum
  //   Rs 3,470 (Rs 294.08/kg) that is Rs 2,530 over — 72.9%
  //   over. Vs the producer price the gas itself cost
  //   ~Rs 2,501 (11.8 x Rs 211.96) before levy, taxes and
  //   margins.
  function lpgCheck(price, lpg) {
    var p = Number(price);
    if (isNaN(p) || p <= 0 || !lpg) return null;
    var perKg = Math.round(p / lpg.cylinderKg);
    var overcharge = Math.round(p - lpg.officialCylinderRounded);
    var pctOver = Math.round((p - lpg.officialCylinderRounded) /
      lpg.officialCylinderRounded * 1000) / 10;
    var producerCost = Math.round(lpg.cylinderKg * lpg.producerPerKg);
    var verdict = overcharge > 0 ? "OVERCHARGED"
      : (overcharge === 0 ? "AT THE LAST OFFICIAL MAXIMUM"
                          : "BELOW THE LAST OFFICIAL MAXIMUM");
    return { price: p, perKg: perKg,
             officialMax: lpg.officialCylinderRounded,
             officialPerKg: lpg.officialPerKg,
             overcharge: overcharge, pctOver: pctOver,
             producerCost: producerCost, verdict: verdict,
             text: verdict + " \u2014 " + formatRs(Math.abs(overcharge)) +
               (overcharge > 0 ? " over" : overcharge < 0 ? " under" : " at") +
               " the last official maximum " + formatRs(lpg.officialCylinderRounded) +
               " (" + pctOver + "% over)" };
  }

  // ---- Cylinder-days estimator ----
  // A family of 6 uses ~0.55 kg/day, so daily use scales by
  // household size: dailyUse = size x 0.55 / 6. Days per
  // cylinder = 11.8 / dailyUse, rounded to whole days —
  // the monthly math uses the rounded days, so the
  // canonical figures come out exact.
  //   Canonical, family of 6 at Rs 6,000 a cylinder:
  //   11.8 / 0.55 = 21.45 days -> ~21 days -> 30 / 21 =
  //   1.43 cylinders a month -> Rs 8,571/month at the shop
  //   rate, Rs 4,957 at the last official max, Rs 3,614
  //   extra a month, ~Rs 43,400 extra a year.
  function estimateCylinder(householdSize, pricePerCylinder, officialPrice, usage) {
    var size = Number(householdSize), price = Number(pricePerCylinder),
        off = Number(officialPrice);
    if (isNaN(size) || isNaN(price) || isNaN(off) ||
        size <= 0 || price <= 0 || off <= 0 || !usage) return null;
    var dailyUse = size * usage.dailyKgPerFamilyOf6 / 6;
    var daysExact = usage.cylinderKg / dailyUse;
    var days = Math.round(daysExact);
    if (days <= 0) return null;
    var cylindersPerMonth = Math.round(30 / days * 100) / 100;
    var monthlyShop = Math.round(30 / days * price);
    var monthlyOfficial = Math.round(30 / days * off);
    var extraMonthly = monthlyShop - monthlyOfficial;
    // Yearly extra, rounded to the nearest Rs 100.
    var extraYearly = Math.round(extraMonthly * 12 / 100) * 100;
    return { householdSize: size, dailyUse: Math.round(dailyUse * 1000) / 1000,
             daysExact: Math.round(daysExact * 100) / 100, days: days,
             cylindersPerMonth: cylindersPerMonth,
             monthlyShop: monthlyShop, monthlyOfficial: monthlyOfficial,
             extraMonthly: extraMonthly, extraYearly: extraYearly,
             text: "A " + formatRs(price) + " cylinder lasts ~" + days +
               " days \u2014 " + formatRs(monthlyShop) + "/month at the shop rate vs " +
               formatRs(monthlyOfficial) + "/month at the last official max, " +
               formatRs(extraMonthly) + " extra a month" };
  }
  // Monthly cost for a household with a known days-per-
  // cylinder figure (the three sample households).
  //   Canonical, Bilal (25 days): 30/25 x Rs 6,000 =
  //   Rs 7,200/month shop, Rs 4,164 official, Rs 3,036 extra.
  //   Canonical, Karachi household (32 days): Rs 5,625 shop,
  //   Rs 3,253 official, Rs 2,372 extra.
  function monthlyCostFromDays(price, officialPrice, days) {
    var p = Number(price), o = Number(officialPrice), d = Number(days);
    if (isNaN(p) || isNaN(o) || isNaN(d) || p <= 0 || o <= 0 || d <= 0) return null;
    var monthlyShop = Math.round(30 / d * p);
    var monthlyOfficial = Math.round(30 / d * o);
    var extraMonthly = monthlyShop - monthlyOfficial;
    return { days: d, monthlyShop: monthlyShop,
             monthlyOfficial: monthlyOfficial, extraMonthly: extraMonthly,
             extraYearly: Math.round(extraMonthly * 12 / 100) * 100,
             text: formatRs(monthlyShop) + "/month at the shop rate vs " +
               formatRs(monthlyOfficial) + "/month at the last official max" };
  }

  // ---- Cook planner ----
  // A meal fits if it ends at or before its window ends.
  //   Canonical: dinner (salan + roti) needs 1h 45m; the
  //   evening window is 6:00-9:00 PM; slotted 6:30-8:15 PM
  //   it fits with 45 minutes to spare. Starting at 8:15 PM
  //   it ends at 10:00 PM — 60 minutes past the 9:00 PM cut.
  function planMeal(meal, startMin, windows) {
    if (!meal || !windows) return null;
    var s = Number(startMin), dur = Number(meal.durationMin);
    if (isNaN(s) || isNaN(dur) || s < 0 || s >= 1440 || dur <= 0) return null;
    var w = windows[meal.windowIndex];
    if (!w) return null;
    var end = s + dur;
    var fits = end <= w.end;
    var overrun = fits ? 0 : end - w.end;
    var latestStart = w.end - dur;
    return { meal: meal, startMin: s, durationMin: dur,
             endMin: end, window: w, fits: fits,
             overrunMin: overrun, latestStart: latestStart,
             text: fits
               ? meal.name + " " + formatClock(s) + "\u2013" + formatClock(end) +
                 " fits inside the " + w.name.toLowerCase() + " window (" +
                 w.label + ") with " + formatDuration(w.end - end) + " to spare"
               : meal.name + " starting at " + formatClock(s) + " ends at " +
                 formatClock(end) + " \u2014 gas cuts at " + formatClock(w.end) +
                 " mid-cook. Start by " + formatClock(latestStart) + " at the latest" };
  }

  // ---- Spotter quiz ----
  function quizScore(quiz, answers) {
    var correct = 0, answered = 0;
    quiz.forEach(function (q) {
      var a = answers[q.id];
      if (a === "true" || a === "false") {
        answered++;
        if (a === q.answer) correct++;
      }
    });
    return { correct: correct, answered: answered, total: quiz.length,
             text: correct + " of " + quiz.length + " right",
             allRight: correct === quiz.length && answered === quiz.length };
  }

  // ---- Before-you-pay checklist ----
  function checklistProgress(steps, checked) {
    var done = 0;
    (steps || []).forEach(function (s) { if (checked && checked[s.id]) done++; });
    return { done: done, total: (steps || []).length,
             text: done + " of " + (steps || []).length + " checked",
             allDone: done === (steps || []).length && (steps || []).length > 0 };
  }

  var api = { formatRs: formatRs,
              formatRsDec: formatRsDec,
              minutesOfDay: minutesOfDay,
              formatClock: formatClock,
              formatDuration: formatDuration,
              gasStatusAt: gasStatusAt,
              totalOnMinutes: totalOnMinutes,
              hoursOnPerWeek: hoursOnPerWeek,
              lpgCheck: lpgCheck,
              estimateCylinder: estimateCylinder,
              monthlyCostFromDays: monthlyCostFromDays,
              planMeal: planMeal,
              quizScore: quizScore,
              checklistProgress: checklistProgress };
  if (typeof module !== "undefined") { module.exports = api; }
  else { root.GasPakLogic = api; }
})(typeof window !== "undefined" ? window : globalThis);
