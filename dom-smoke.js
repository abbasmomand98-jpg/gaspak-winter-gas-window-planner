// GasPak DOM smoke test — run with: node dom-smoke.js
// Executes data.js + logic.js + app.js in a tiny fake DOM (vm sandbox)
// and asserts the page renders the canonical figures.
// The live gas status is pinned to 7:12 AM (432 minutes) via
// window.__GASPAK_NOW_MINUTES so the status is deterministic.
var fs = require("fs");
var vm = require("vm");
var assert = require("assert");

function FakeEl(tag) {
  this.tagName = (tag || "div").toUpperCase();
  this.children = [];
  this._html = "";
  this.textContent = "";
  this.value = "";
  this.checked = false;
  this.disabled = false;
  this.className = "";
  this.style = {};
  this.listeners = {};
  this.attributes = {};
  this.type = "";
}
FakeEl.prototype.addEventListener = function (ev, fn) {
  (this.listeners[ev] = this.listeners[ev] || []).push(fn);
};
FakeEl.prototype.appendChild = function (child) { this.children.push(child); return child; };
FakeEl.prototype.setAttribute = function (k, v) { this.attributes[k] = v; };
FakeEl.prototype.getAttribute = function (k) { return this.attributes[k]; };
Object.defineProperty(FakeEl.prototype, "innerHTML", {
  get: function () { return this._html; },
  set: function (v) { this._html = String(v); this.children = []; }
});

var byId = {};
function el(id) {
  if (!byId[id]) byId[id] = new FakeEl("div");
  return byId[id];
}
var documentStub = {
  getElementById: el,
  createElement: function (tag) { return new FakeEl(tag); }
};
var store = {};
var localStorageStub = {
  getItem: function (k) { return store[k] || null; },
  setItem: function (k, v) { store[k] = String(v); }
};
function fire(id, ev, arg) {
  (byId[id].listeners[ev] || []).forEach(function (fn) { fn(arg || {}); });
}
function fireEl(node, ev, arg) {
  (node.listeners[ev] || []).forEach(function (fn) { fn(arg || {}); });
}

var sandbox = { document: documentStub, localStorage: localStorageStub, console: console,
  Date: Date, Math: Math, setInterval: function () { return 0; }, clearInterval: function () {} };
sandbox.window = sandbox;
// Pin the live clock to 7:12 AM — gas ON in the morning window.
sandbox.__GASPAK_NOW_MINUTES = 432;
vm.createContext(sandbox);
// Pre-seed the fake DOM with the defaults index.html declares in markup
// (the fake DOM does not parse value/selected/checked attributes).
el("plan-meal").value = "2";
el("plan-start").value = "18:30";
el("check-price").value = "6000";
el("est-size").value = "6";
el("est-price").value = "6000";
["data.js", "logic.js", "app.js"].forEach(function (f) {
  vm.runInContext(fs.readFileSync(f, "utf8"), sandbox, { filename: f });
});

var n = 0;
function eq(a, b, msg) { assert.strictEqual(a, b, msg); n++; }
function ok(v, msg) { assert.ok(v, msg); n++; }

// 1. Live gas status is active on load; at 7:12 AM gas is ON.
eq(el("section-status").style.display, "block", "status section shows on load");
ok(el("status-now").innerHTML.indexOf("GAS ON") !== -1, "at 7:12 AM the gas is ON");
ok(el("status-now").innerHTML.indexOf("7:12 AM") !== -1, "the status names 7:12 AM");
ok(el("status-now").innerHTML.indexOf("1h 48m") !== -1, "1h 48m left in the morning window");
ok(el("status-countdown").innerHTML.indexOf("9:00 AM") !== -1, "the next change is 9:00 AM");
ok(el("status-countdown").innerHTML.indexOf("1h 48m") !== -1, "the countdown is 1h 48m");
eq(el("status-windows").children.length, 3, "the windows list renders 3 windows");
ok(el("status-windows").children[0].innerHTML.indexOf("6:30") !== -1, "window 1 is 6:30–9:00 AM");
ok(el("status-windows").children[0].innerHTML.indexOf("ON NOW") !== -1, "the morning window is ON NOW");
ok(el("status-windows").children[1].innerHTML.indexOf("12:00") !== -1, "window 2 is 12:00–2:30 PM");
ok(el("status-windows").children[2].innerHTML.indexOf("6:00") !== -1, "window 3 is 6:00–9:00 PM");
ok(el("status-note").textContent.indexOf("8 hours on, 16 hours off") !== -1, "the note names 8 hours on, 16 hours off");
ok(el("status-note").textContent.indexOf("56 hours") !== -1, "the note names 56 hours a week");
// 10:00 AM: gas is OFF, back at 12:00 PM.
sandbox.__GASPAK_NOW_MINUTES = 600;
fire("reset-demo", "click");
ok(el("status-now").innerHTML.indexOf("GAS OFF") !== -1, "at 10:00 AM the gas is OFF");
ok(el("status-now").innerHTML.indexOf("12:00 PM") !== -1, "at 10:00 AM gas comes back at 12:00 PM");
ok(el("status-countdown").innerHTML.indexOf("2h") !== -1, "at 10:00 AM the countdown is 2h");
sandbox.__GASPAK_NOW_MINUTES = 432;
fire("reset-demo", "click");
ok(el("status-now").innerHTML.indexOf("GAS ON") !== -1, "back at 7:12 AM the gas is ON again");

// 2. Cook planner: 3 meals, dinner fits at 6:30 PM, not at 8:15 PM.
fire("tab-planner", "click");
eq(el("section-planner").style.display, "block", "planner section shows on tab click");
eq(el("section-status").style.display, "none", "status section hides on tab click");
eq(el("plan-meals").children.length, 3, "the cook plan renders 3 meals");
ok(el("plan-meals").children[0].innerHTML.indexOf("7:00") !== -1, "breakfast is 7:00–7:45 AM");
ok(el("plan-meals").children[1].innerHTML.indexOf("12:30") !== -1, "lunch is 12:30–1:45 PM");
ok(el("plan-meals").children[2].innerHTML.indexOf("6:30") !== -1, "dinner is 6:30–8:15 PM");
ok(el("plan-meals").children[2].innerHTML.indexOf("FITS") !== -1, "dinner at 6:30 PM fits");
ok(el("plan-meals").children[2].innerHTML.indexOf("7:00 PM") !== -1, "dinner carries the 7:00 PM roti reminder");
ok(el("plan-result").innerHTML.indexOf("IT FITS") !== -1, "dinner at 6:30 PM fits in the planner");
ok(el("plan-result").innerHTML.indexOf("8:15 PM") !== -1, "dinner at 6:30 PM ends at 8:15 PM");
// Start dinner at 8:15 PM: gas cuts at 9:00 PM mid-cook.
el("plan-start").value = "20:15";
fire("plan-start", "change");
ok(el("plan-result").innerHTML.indexOf("IT OVERRUNS") !== -1, "dinner at 8:15 PM overruns");
ok(el("plan-result").innerHTML.indexOf("9:00 PM") !== -1, "the overrun warning names the 9:00 PM cut");
ok(el("plan-result").innerHTML.indexOf("7:15 PM") !== -1, "the warning says start by 7:15 PM");
// Breakfast at 7:00 AM fits.
el("plan-meal").value = "0";
fire("plan-meal", "change");
ok(el("plan-result").innerHTML.indexOf("IT FITS") !== -1, "breakfast at 7:00 AM fits");
ok(el("plan-result").innerHTML.indexOf("7:45 AM") !== -1, "breakfast at 7:00 AM ends at 7:45 AM");
el("plan-meal").value = "2";
fire("plan-meal", "change");
ok(el("plan-result").innerHTML.indexOf("IT FITS") !== -1, "back to dinner at 6:30 PM fits");

// 3. LPG checker: Rs 6,000 is OVERCHARGED Rs 2,530, 73% over.
fire("tab-checker", "click");
eq(el("section-checker").style.display, "block", "checker section shows on tab click");
ok(el("check-result").innerHTML.indexOf("OVERCHARGED") !== -1, "Rs 6,000 is OVERCHARGED");
ok(el("check-result").innerHTML.indexOf("RS 2,530") !== -1, "the overcharge is Rs 2,530");
ok(el("check-result").innerHTML.indexOf("72.9%") !== -1, "the overcharge is 72.9%");
ok(el("check-result").innerHTML.indexOf("Rs 508") !== -1, "Rs 6,000 is Rs 508/kg");
ok(el("check-result").innerHTML.indexOf("Rs 3,470") !== -1, "the last official max is Rs 3,470");
ok(el("check-result").innerHTML.indexOf("Rs 2,501") !== -1, "the producer cost is ~Rs 2,501");
ok(el("check-result").innerHTML.indexOf("211.96") !== -1, "the producer price is Rs 211.96/kg");
ok(el("check-summary").textContent.indexOf("Rs 500") !== -1, "the summary names Rs 500–650/kg shops");
// Rs 3,470 is exactly the last official maximum.
el("check-price").value = "3470";
fire("check-price", "input");
ok(el("check-result").innerHTML.indexOf("AT THE LAST OFFICIAL MAXIMUM") !== -1, "Rs 3,470 is at the last official maximum");
el("check-price").value = "6000";
fire("check-price", "input");
ok(el("check-result").innerHTML.indexOf("OVERCHARGED") !== -1, "back to Rs 6,000 is OVERCHARGED again");
// Estimator: family of 6, Rs 8,571/month, ~Rs 43,400 a year.
ok(el("est-result").innerHTML.indexOf("Rs 8,571") !== -1, "a family of 6 pays Rs 8,571/month at the shop rate");
ok(el("est-result").innerHTML.indexOf("Rs 4,957") !== -1, "a family of 6 pays Rs 4,957/month at the official max");
ok(el("est-result").innerHTML.indexOf("Rs 3,614") !== -1, "a family of 6 pays Rs 3,614 extra a month");
ok(el("est-result").innerHTML.indexOf("Rs 43,400") !== -1, "a family of 6 pays ~Rs 43,400 extra a year");
ok(el("est-result").innerHTML.indexOf("~21 days") !== -1, "a family of 6: a cylinder lasts ~21 days");
// Family of 4: Rs 5,625/month.
el("est-size").value = "4";
fire("est-size", "input");
ok(el("est-result").innerHTML.indexOf("Rs 5,625") !== -1, "a family of 4 pays Rs 5,625/month at the shop rate");
ok(el("est-result").innerHTML.indexOf("~32 days") !== -1, "a family of 4: a cylinder lasts ~32 days");
el("est-size").value = "6";
fire("est-size", "input");
ok(el("est-result").innerHTML.indexOf("Rs 8,571") !== -1, "back to a family of 6 restores Rs 8,571");
// Three sample households.
eq(el("households-list").children.length, 3, "the households list renders 3 households");
ok(el("households-list").children[0].innerHTML.indexOf("Ayesha Bibi") !== -1, "household 1 is Ayesha Bibi");
ok(el("households-list").children[0].innerHTML.indexOf("Rs 8,571") !== -1, "Ayesha pays Rs 8,571/month");
ok(el("households-list").children[1].innerHTML.indexOf("Bilal") !== -1, "household 2 is Bilal");
ok(el("households-list").children[1].innerHTML.indexOf("Rs 7,200") !== -1, "Bilal pays Rs 7,200/month");
ok(el("households-list").children[2].innerHTML.indexOf("Karachi") !== -1, "household 3 is the Karachi household");
ok(el("households-list").children[2].innerHTML.indexOf("Rs 5,625") !== -1, "the Karachi household pays Rs 5,625/month");
ok(el("households-list").children[2].innerHTML.indexOf("SSGC") !== -1, "the Karachi household is on SSGC");

// 4. Spotter: 8 quiz statements, 8 traps, 5 facts, quiz scoring.
fire("tab-spotter", "click");
eq(el("section-spotter").style.display, "block", "spotter section shows on tab click");
eq(el("quiz-list").children.length, 8, "quiz renders 8 statements");
eq(el("flags-list").children.length, 8, "flags list renders 8 traps");
eq(el("facts-strip").children.length, 5, "facts strip renders 5 facts");
ok(el("flags-list").children[0].innerHTML.indexOf("Rs 500") !== -1, "trap 1 names Rs 500–650/kg");
ok(el("flags-list").children[1].innerHTML.indexOf("December official rate") !== -1, "trap 2 names the December official rate");
ok(el("flags-list").children[2].innerHTML.indexOf("Underweight") !== -1, "trap 3 names the underweight cylinder");
ok(el("flags-list").children[3].innerHTML.indexOf("Refilled") !== -1, "trap 4 names the refilled cylinder");
ok(el("flags-list").children[4].innerHTML.indexOf("night") !== -1, "trap 5 names the night window");
ok(el("flags-list").children[5].innerHTML.indexOf("agent fee") !== -1, "trap 6 names the agent fee");
ok(el("flags-list").children[6].innerHTML.indexOf("heater") !== -1, "trap 7 names the heater");
ok(el("flags-list").children[7].innerHTML.indexOf("rubber pipe") !== -1, "trap 8 names the rubber pipe");
ok(el("facts-strip").children[0].innerHTML.indexOf("8 hours a day") !== -1, "fact 1 names 8 hours a day");
ok(el("facts-strip").children[2].innerHTML.indexOf("Rs 294.08") !== -1, "fact 3 names Rs 294.08/kg");
ok(el("facts-strip").children[4].innerHTML.indexOf("1199") !== -1, "fact 5 names 1199");
// children of each question: [text, True button, False button, reason]
function answerQuiz(i, choice) {
  var q = el("quiz-list").children[i];
  fireEl(q.children[choice === "true" ? 1 : 2], "click");
}
answerQuiz(0, "false"); answerQuiz(1, "false"); answerQuiz(2, "false");
answerQuiz(3, "false"); answerQuiz(4, "false"); answerQuiz(5, "false");
answerQuiz(6, "false"); answerQuiz(7, "true");
fire("quiz-btn", "click");
ok(el("quiz-result").innerHTML.indexOf("8 OF 8 RIGHT") !== -1, "all eight quiz answers right scores 8 of 8");
ok((store["gaspak-quiz"] || "").indexOf("night-window") !== -1, "quiz answers persist in localStorage");

// 5. Before-you-pay checklist: 6 checks, localStorage ticks.
eq(el("checklist-list").children.length, 6, "checklist renders 6 checks");
ok(el("checklist-list").children[0].children[1].textContent.indexOf("window") !== -1, "check 1 is the window");
ok(el("checklist-list").children[1].children[1].textContent.indexOf("Planned the meal") !== -1, "check 2 is the meal plan");
ok(el("checklist-list").children[2].children[1].textContent.indexOf("per-kg") !== -1, "check 3 is the per-kg price");
ok(el("checklist-list").children[3].children[1].textContent.indexOf("Rs 294.08") !== -1, "check 4 is the Rs 294.08/kg comparison");
ok(el("checklist-list").children[4].children[1].textContent.indexOf("Weighed") !== -1, "check 5 is weighing the cylinder");
ok(el("checklist-list").children[5].children[1].textContent.indexOf("1199") !== -1, "check 6 is the receipt and 1199");
ok(el("checklist-progress").textContent.indexOf("0 of 6 checked") !== -1, "the checklist starts at 0 of 6 checked");
// Tick two, then all six.
function tickCheck(i) {
  var item = el("checklist-list").children[i];
  item.children[0].checked = true;
  fireEl(item.children[0], "change");
}
tickCheck(0); tickCheck(4);
ok(el("checklist-progress").textContent.indexOf("2 of 6 checked") !== -1, "two checks ticked is 2 of 6 checked");
ok((store["gaspak-checklist"] || "").indexOf("check-window") !== -1, "checklist ticks persist in localStorage");
tickCheck(1); tickCheck(2); tickCheck(3); tickCheck(5);
ok(el("checklist-progress").textContent.indexOf("6 of 6 checked") !== -1, "six checks ticked is 6 of 6 checked");
ok(el("checklist-progress").textContent.indexOf("all six checks done") !== -1, "all six checks done shows the pay line");

// 6. Reset restores the canonical defaults.
fire("reset-demo", "click");
eq(el("section-status").style.display, "block", "reset returns to the status tab");
ok(el("status-now").innerHTML.indexOf("GAS ON") !== -1, "reset restores GAS ON at 7:12 AM");
eq(el("check-price").value, "6000", "reset restores Rs 6,000");
eq(el("est-size").value, "6", "reset restores a household of 6");
eq(el("plan-meal").value, "2", "reset restores dinner");
eq(el("plan-start").value, "18:30", "reset restores 6:30 PM");
ok(el("check-result").innerHTML.indexOf("OVERCHARGED") !== -1, "reset restores OVERCHARGED Rs 2,530");
ok(el("checklist-progress").textContent.indexOf("0 of 6 checked") !== -1, "reset restores 0 of 6 checked");

console.log("\n" + n + " DOM assertions passed.");
