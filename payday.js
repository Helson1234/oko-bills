/* =========================================================
   payday.js — fixed bottom bar counting down to next payday.
   Recurring schedule: every Wednesday at 7:00 PM. Computed
   live from the clock, so it keeps rolling week to week with
   no stored dates. Self-mounting, independent of app.js.
   ========================================================= */
(function () {
  "use strict";

  const PAY_WEEKDAY = 3;  // Wednesday (Sun=0 ... Sat=6)
  const PAY_HOUR = 19;    // 7:00 PM
  const PAY_MINUTE = 0;

  function nextPayday(from) {
    const d = new Date(from);
    d.setSeconds(0, 0);
    d.setHours(PAY_HOUR, PAY_MINUTE, 0, 0);
    let diff = (PAY_WEEKDAY - from.getDay() + 7) % 7;
    if (diff === 0 && d <= from) diff = 7;
    d.setDate(d.getDate() + diff);
    return d;
  }

  function fmtCountdown(ms) {
    if (ms <= 0) return "Today!";
    const totalMin = Math.floor(ms / 60000);
    const days = Math.floor(totalMin / (60 * 24));
    const hours = Math.floor((totalMin % (60 * 24)) / 60);
    const mins = totalMin % 60;
    const parts = [];
    if (days) parts.push(days + "d");
    if (days || hours) parts.push(hours + "h");
    parts.push(mins + "m");
    return parts.join(" ");
  }

  const ICON = '<svg viewBox="0 0 24 24" fill="none"><rect x="2" y="6" width="20" height="12" rx="2.5" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="1.6"/><circle cx="5.5" cy="9" r="0.9" fill="currentColor"/><circle cx="18.5" cy="15" r="0.9" fill="currentColor"/></svg>';

  function build() {
    const bar = document.createElement("div");
    bar.className = "payday-bar";
    bar.innerHTML =
      '<div class="payday-fill"></div>' +
      '<div class="payday-content">' +
      '<div class="payday-icon-badge">' + ICON + "</div>" +
      '<div class="payday-text">' +
      '<div class="payday-label">Next payday</div>' +
      '<div class="payday-count"></div>' +
      "</div>" +
      '<div class="payday-date"></div>' +
      "</div>";
    document.body.appendChild(bar);
    return bar;
  }

  function tick(bar) {
    const now = new Date();
    const next = nextPayday(now);
    const prev = new Date(next);
    prev.setDate(prev.getDate() - 7);
    const pct = Math.min(100, Math.max(0, ((now - prev) / (next - prev)) * 100));

    bar.querySelector(".payday-count").textContent = fmtCountdown(next - now);
    bar.querySelector(".payday-date").textContent =
      next.toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" }) + " · 7:00 PM";
    bar.querySelector(".payday-fill").style.width = pct + "%";
  }

  function init() {
    const bar = build();
    tick(bar);
    setInterval(() => tick(bar), 30000);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
