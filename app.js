// GasPak — page wiring. All rules live in logic.js; this file only renders.
// "Today" is pinned to 2026-12-06 so the sample figures (Rs 6,000,
// Rs 2,530 over, Rs 8,571/month, 6:30-8:15 PM dinner) stay stable
// no matter when you open it. The live gas status reads the
// visitor's own clock — or window.__GASPAK_NOW_MINUTES when a
// test pins it (minutes since midnight).
(function () {
  var L = window.GasPakLogic;
  var TODAY = "2026-12-06";
  var TODAY_LABEL = "6 Dec 2026";
  var STORE_QUIZ = "gaspak-quiz";
  var STORE_CHECKLIST = "gaspak-checklist";

  function el(id) { return document.getElementById(id); }

  function loadJSON(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key) || "null") || fallback; }
    catch (e) { return fallback; }
  }
  function saveJSON(key, val) {
    try { localStorage.setItem(key, JSON.stringify(val)); } catch (e) {}
  }
  var quizAnswers = loadJSON(STORE_QUIZ, {});
  var checklistChecked = loadJSON(STORE_CHECKLIST, {});

  function nowMinutes() {
    if (typeof window !== "undefined" && typeof window.__GASPAK_NOW_MINUTES === "number") {
      return window.__GASPAK_NOW_MINUTES;
    }
    var d = new Date();
    return d.getHours() * 60 + d.getMinutes();
  }

  // ---- Tabs ----
  var TABS = ["status", "planner", "checker", "spotter"];
  function showTab(name) {
    TABS.forEach(function (t) {
      el("section-" + t).style.display = (t === name) ? "block" : "none";
      el("tab-" + t).className = "tab-btn" + (t === name ? " active" : "");
    });
  }
  TABS.forEach(function (t) {
    el("tab-" + t).addEventListener("click", function () { showTab(t); });
  });
  showTab("status");

  // ---- Live gas status ----
  function renderStatus() {
    var now = nowMinutes();
    var st = L.gasStatusAt(now, WINDOWS);
    var onMins = L.totalOnMinutes(WINDOWS);
    el("status-now").innerHTML = '<div class="alert ' + (st.on ? "ok" : "risk") + '"><strong>' +
      (st.on ? "GAS ON" : "GAS OFF") + " \u00b7 " + L.formatClock(now).toUpperCase() + "</strong><p>" +
      (st.on
        ? "Gas is ON in the " + st.window.name.toLowerCase() + " window (" + st.window.label +
          ", " + st.window.hours + " for " + st.window.meal + "). " + st.text + "."
        : "Gas is OFF. " + st.text + ". The windows are 6:30\u20139:00 AM, 12:00\u20132:30 PM and 6:00\u20139:00 PM.") +
      "</p></div>";
    el("status-countdown").innerHTML = '<div class="alert warn"><strong>' +
      (st.on ? "NEXT CHANGE \u2014 GAS GOES OFF AT " : "NEXT CHANGE \u2014 GAS COMES BACK AT ") +
      L.formatClock(st.nextChange).toUpperCase() + "</strong><p>" +
      L.formatDuration(st.minutesToChange) + " to go. " +
      (st.on
        ? "Finish cooking before " + L.formatClock(st.nextChange) + " — after that, no gas until the next window."
        : "Plan around it: the next window is " + st.window.label + " (" + st.window.hours + ", " + st.window.meal + ").") +
      "</p></div>";
    var box = el("status-windows");
    box.innerHTML = "";
    WINDOWS.forEach(function (w, i) {
      var isOn = st.on && st.windowIndex === i;
      var div = document.createElement("div");
      div.className = "bundle" + (isOn ? " best" : "");
      div.innerHTML = "<div><h3>" + w.name + " — " + w.label + "</h3><p>" +
        w.hours + " \u00b7 " + w.meal + " window</p></div>" +
        '<div class="recv">' + (isOn ? '<span class="badge-ok">\u2713 ON NOW</span>'
                                      : '<span class="badge-best">' + w.hours.toUpperCase() + "</span>") +
        "</div>";
      box.appendChild(div);
    });
    el("status-note").textContent = "8 hours on, 16 hours off today — " +
      L.hoursOnPerWeek(WINDOWS) + " hours on a week. In force since " +
      SCHEDULE.since + ", SNGPL (Punjab, KP, Islamabad) and SSGC (Sindh, Balochistan). " +
      "Last winter the windows were different (5:30\u20138:30am, 11:30am\u20131:30pm, 5:30\u20138:30pm) — do not use old timings. " +
      "Total on today: " + L.formatDuration(onMins) + ".";
  }
  renderStatus();
  if (typeof setInterval === "function") {
    setInterval(renderStatus, 60000);
  }

  // ---- Cook planner ----
  function renderMeals() {
    var box = el("plan-meals");
    box.innerHTML = "";
    MEALS.forEach(function (m) {
      var plan = L.planMeal(m, m.startMin, WINDOWS);
      var div = document.createElement("div");
      div.className = "bundle" + (plan.fits ? " best" : "");
      div.innerHTML = "<div><h3>" + m.name + " \u2014 " + m.dish + "</h3><p>" +
        m.label + " \u00b7 " + L.formatDuration(m.durationMin) + " \u00b7 inside the " +
        WINDOWS[m.windowIndex].name.toLowerCase() + " window (" + WINDOWS[m.windowIndex].label + ")" +
        (m.reminder ? " \u00b7 reminder: " + m.reminder : "") + "</p></div>" +
        '<div class="recv">' + (plan.fits ? '<span class="badge-ok">\u2713 FITS</span>'
                                           : '<span class="badge-risk">OVERRUNS</span>') +
        "</div>";
      box.appendChild(div);
    });
    el("plan-note").textContent = "Dinner needs 1h 45m. Slotted 6:30\u20138:15 PM it finishes 45 minutes before the 9:00 PM cut — with a 7:00 PM reminder to start the roti.";
  }
  renderMeals();
  function planChosen() {
    var idx = Number(el("plan-meal").value);
    var meal = MEALS[idx];
    var startVal = el("plan-start").value || "18:30";
    var parts = startVal.split(":");
    var startMin = L.minutesOfDay(parts[0], parts[1]);
    var box = el("plan-result");
    if (startMin === null) {
      box.innerHTML = '<div class="alert warn"><strong>CHECK THE START TIME</strong>' +
        "<p>The start time needs to be a real time of day (HH:MM).</p></div>";
      return;
    }
    var plan = L.planMeal(meal, startMin, WINDOWS);
    box.innerHTML = '<div class="alert ' + (plan.fits ? "ok" : "risk") + '"><strong>' +
      (plan.fits ? "IT FITS \u2014 " : "IT OVERRUNS \u2014 ") +
      meal.name.toUpperCase() + " " + L.formatClock(plan.startMin).toUpperCase() + "\u2013" +
      L.formatClock(plan.endMin).toUpperCase() + "</strong><p>" + plan.text + ".</p></div>";
  }
  el("plan-btn").addEventListener("click", planChosen);
  el("plan-meal").addEventListener("change", function () {
    var idx = Number(el("plan-meal").value);
    var m = MEALS[idx];
    el("plan-start").value = ("0" + Math.floor(m.startMin / 60)).slice(-2) + ":" +
      ("0" + (m.startMin % 60)).slice(-2);
    planChosen();
  });
  el("plan-start").addEventListener("change", planChosen);
  planChosen();

  // ---- LPG checker ----
  function renderChecker() {
    var price = el("check-price").value;
    var res = L.lpgCheck(price, LPG);
    var box = el("check-result");
    if (!res) {
      box.innerHTML = '<div class="alert warn"><strong>CHECK THE PRICE</strong>' +
        "<p>The cylinder price needs to be above Rs 0.</p></div>";
      el("check-summary").textContent = "";
      return;
    }
    var alertClass = res.overcharge > 0 ? "risk" : (res.overcharge === 0 ? "warn" : "ok");
    box.innerHTML = '<div class="alert ' + alertClass + '"><strong>' + res.verdict +
      " \u2014 " + L.formatRs(Math.abs(res.overcharge)).toUpperCase() +
      (res.overcharge > 0 ? " OVER" : res.overcharge < 0 ? " UNDER" : " AT") +
      " THE LAST OFFICIAL MAXIMUM</strong><p>" +
      L.formatRs(res.price) + " for an 11.8 kg cylinder is " +
      L.formatRsDec(res.perKg) + "/kg. The last official maximum was " +
      L.formatRs(res.officialMax) + " (" + L.formatRsDec(res.officialPerKg) +
      "/kg, Nov 2026) — so this price is " + res.pctOver + "% over. " +
      "At the producer price the gas itself cost ~" + L.formatRs(res.producerCost) +
      " (11.8 kg x Rs 211.96) — before levy, taxes and margins. " +
      LPG.decemberNote + "</p></div>";
    el("check-summary").textContent = "Shops sell loose LPG at " + LPG.shopPerKgRange +
      " and 11.8 kg cylinders at " + LPG.shopCylinderRange + ", up to Rs 7,000 in shortage zones. " +
      "The last official maximum (Nov 2026) was Rs 3,470.09 — up Rs 174 from Rs 3,296. " +
      "Report overcharging on 1199.";
  }
  renderChecker();
  el("check-btn").addEventListener("click", renderChecker);
  el("check-price").addEventListener("input", renderChecker);

  // ---- Cylinder-days estimator ----
  function renderEstimate() {
    var size = el("est-size").value;
    var price = el("est-price").value;
    var est = L.estimateCylinder(size, price, LPG.officialCylinderRounded, USAGE);
    var box = el("est-result");
    if (!est) {
      box.innerHTML = '<div class="alert warn"><strong>CHECK THE NUMBERS</strong>' +
        "<p>Household size needs to be 1 or more, and the cylinder price above Rs 0.</p></div>";
      return;
    }
    box.innerHTML = '<div class="alert ok"><strong>A ' + L.formatRs(price) +
      " CYLINDER LASTS ~" + est.days + " DAYS \u2014 " +
      L.formatRs(est.monthlyShop).toUpperCase() + "/MONTH AT THE SHOP RATE</strong><p>" +
      "A household of " + est.householdSize + " uses ~" + est.dailyUse +
      " kg a day (assumes ~0.55 kg/day for a family of 6), so an 11.8 kg cylinder lasts ~" +
      est.days + " days — " + est.cylindersPerMonth + " cylinders a month. At the shop rate that is " +
      L.formatRs(est.monthlyShop) + "/month; at the last official max of " +
      L.formatRs(LPG.officialCylinderRounded) + " it is " + L.formatRs(est.monthlyOfficial) +
      "/month. Extra: " + L.formatRs(est.extraMonthly) + " a month, ~" +
      L.formatRs(est.extraYearly) + " a year.</p></div>";
  }
  renderEstimate();
  el("est-btn").addEventListener("click", renderEstimate);
  el("est-size").addEventListener("input", renderEstimate);
  el("est-price").addEventListener("input", renderEstimate);

  // ---- Sample households ----
  function renderHouseholds() {
    var box = el("households-list");
    box.innerHTML = "";
    HOUSEHOLDS.forEach(function (h) {
      var cost = L.monthlyCostFromDays(h.shopPrice, LPG.officialCylinderRounded, h.daysPerCylinder);
      var div = document.createElement("div");
      div.className = "bundle";
      div.innerHTML = "<div><h3>" + h.name + (h.age ? ", " + h.age : "") +
        " \u2014 " + h.city + " (" + h.utility + ")</h3><p>" + h.note + "</p><p>" +
        "A cylinder lasts ~" + h.daysPerCylinder + " days \u2014 " + cost.text +
        ", " + L.formatRs(cost.extraMonthly) + " extra a month (~" +
        L.formatRs(cost.extraYearly) + " a year).</p></div>" +
        '<div class="recv">' + L.formatRs(cost.monthlyShop) +
        "<span>/month at the shop rate</span></div>";
      box.appendChild(div);
    });
  }
  renderHouseholds();

  // ---- Before-you-pay checklist (localStorage) ----
  function renderChecklist() {
    var box = el("checklist-list");
    box.innerHTML = "";
    CHECKLIST.forEach(function (s) {
      var div = document.createElement("div");
      div.className = "checklist-item" + (checklistChecked[s.id] ? " done" : "");
      var input = document.createElement("input");
      input.type = "checkbox";
      input.checked = !!checklistChecked[s.id];
      input.addEventListener("change", function () {
        checklistChecked[s.id] = input.checked;
        saveJSON(STORE_CHECKLIST, checklistChecked);
        renderChecklist();
      });
      var label = document.createElement("label");
      label.textContent = s.text + " — " + s.note;
      div.appendChild(input);
      div.appendChild(label);
      box.appendChild(div);
    });
    var prog = L.checklistProgress(CHECKLIST, checklistChecked);
    el("checklist-progress").textContent = prog.text +
      (prog.allDone
        ? " — all six checks done. Weigh the cylinder, keep the receipt, and report overcharging on 1199."
        : " — tick each check off before you pay. Checking the window comes first.");
  }
  renderChecklist();

  // ---- Spotter quiz ----
  function renderQuiz() {
    var box = el("quiz-list");
    box.innerHTML = "";
    QUIZ.forEach(function (q) {
      var div = document.createElement("div");
      div.className = "spotter-q";
      var p = document.createElement("p");
      p.textContent = q.text;
      div.appendChild(p);
      ["true", "false"].forEach(function (choice) {
        var btn = document.createElement("button");
        btn.className = "flag-btn" + (quizAnswers[q.id] === choice ? " chosen" : "");
        btn.textContent = choice === "true" ? "True" : "False";
        btn.addEventListener("click", function () {
          quizAnswers[q.id] = choice;
          saveJSON(STORE_QUIZ, quizAnswers);
          renderQuiz();
        });
        div.appendChild(btn);
      });
      var why = document.createElement("p");
      why.className = "hint";
      why.textContent = quizAnswers[q.id]
        ? (quizAnswers[q.id] === q.answer ? "\u2713 Right. " : "\u2717 Not quite. ") + q.why
        : "Tap True or False to see why.";
      div.appendChild(why);
      box.appendChild(div);
    });
  }
  renderQuiz();
  el("quiz-btn").addEventListener("click", function () {
    var score = L.quizScore(QUIZ, quizAnswers);
    el("quiz-result").innerHTML = '<div class="alert ' + (score.allRight ? "ok" : "warn") +
      '"><strong>' + score.text.toUpperCase() + "</strong><p>" +
      (score.allRight
        ? "All eight right \u2014 you know the traps before you pay a rupee of LPG wrong. The traps are: the shop charging Rs 500\u2013650/kg, the \u201cDecember official rate\u201d claim, the underweight cylinder, the refilled cylinder sold as new, the \u201cgas will come at night\u201d line, the \u201cagent fee\u201d to restore gas, the heater left on overnight, and the old rubber pipe. The real fact is the three windows: 6:30\u20139:00 AM, 12:00\u20132:30 PM and 6:00\u20139:00 PM."
        : "You answered " + score.answered + " of " + score.total +
          ". Read the reason under each statement, then try again \u2014 one missed trap can cost you Rs 2,530 of overcharge on a single cylinder.") +
      "</p></div>";
  });

  // ---- All 8 traps + facts strip ----
  function renderFlags() {
    var box = el("flags-list");
    box.innerHTML = "";
    RED_FLAGS.forEach(function (flag, i) {
      var div = document.createElement("div");
      div.className = "bundle";
      div.innerHTML = "<div><h3>" + (i + 1) + ". " + flag.title + "</h3><p>" +
        flag.detail + "</p></div>" +
        '<div class="recv"><span class="badge-risk">TRAP</span></div>';
      box.appendChild(div);
    });
    var facts = el("facts-strip");
    facts.innerHTML = "";
    FACTS.forEach(function (f) {
      var div = document.createElement("div");
      div.className = "bundle";
      div.innerHTML = "<div><h3>" + f + "</h3></div>" +
        '<div class="recv"><span class="badge-ok">\u2713 KNOW THIS</span></div>';
      facts.appendChild(div);
    });
  }
  renderFlags();

  el("reset-demo").addEventListener("click", function () {
    quizAnswers = {};
    checklistChecked = {};
    saveJSON(STORE_QUIZ, quizAnswers);
    saveJSON(STORE_CHECKLIST, checklistChecked);
    el("check-price").value = "6000";
    el("est-size").value = "6";
    el("est-price").value = "6000";
    el("plan-meal").value = "2";
    el("plan-start").value = "18:30";
    el("quiz-result").innerHTML = "";
    showTab("status");
    renderStatus();
    renderMeals();
    planChosen();
    renderChecker();
    renderEstimate();
    renderHouseholds();
    renderQuiz();
    renderChecklist();
  });
})();
