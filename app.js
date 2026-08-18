/* =========================================================
   app.js — state, rendering, and interactions for OKO Bills.
   State is persisted to localStorage so the demo survives
   reloads. Structure is intentionally small and modular:
     Store   -> load/save/mutate the bill list + theme
     render  -> paint the board from state
     wiring  -> DOM event handlers
   ========================================================= */
(function () {
  "use strict";

  const STORAGE_KEY = "oko.bills.v2";
  const THEME_KEY = "oko.theme.v1";

  /* ----------------------------- Store ----------------------------- */
  const Store = {
    bills: [],
    load() {
      const raw = localStorage.getItem(STORAGE_KEY);
      try {
        this.bills = raw ? JSON.parse(raw) : seed();
      } catch {
        this.bills = seed();
      }
      if (!raw) this.save(); // first run: persist the seed
    },
    save() {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(this.bills));
    },
    add(bill) {
      this.bills.push(bill);
      this.save();
    },
    remove(id) {
      this.bills = this.bills.filter((b) => b.id !== id);
      this.save();
    },
    update(id, patch) {
      const b = this.bills.find((x) => x.id === id);
      if (b) Object.assign(b, patch);
      this.save();
    },
    get(id) {
      return this.bills.find((x) => x.id === id);
    },
  };

  function uid() {
    return "b_" + Math.random().toString(36).slice(2, 9);
  }

  function seed() {
    return [
      // Generic example bills for the public/shared build. Your own phone keeps
      // your real bills in its browser storage — these placeholders only show on
      // a brand-new device. Edit/add/delete freely; changes save locally.
      { id: uid(), name: "Rent", due: "1st", dueDay: 1, amount: 1200, paid: false, category: "rent" },
      { id: uid(), name: "Car Payment", due: "by the 7th", dueDay: 7, amount: 350, paid: false, category: "car" },
      { id: uid(), name: "Car Insurance", due: "15th", dueDay: 15, amount: 400, paid: false, category: "insurance" },
      { id: uid(), name: "Phone", due: "by the 10th", dueDay: 10, amount: 60, paid: false, category: "phone" },
      { id: uid(), name: "iCloud", due: "6th", dueDay: 6, amount: 2.99, paid: false, category: "icloud" },
      { id: uid(), name: "Spotify", due: "3rd", dueDay: 3, amount: 12, paid: false, category: "spotify" },
      { id: uid(), name: "Streaming", due: "13th", dueDay: 13, amount: 20, paid: false, category: "chatgpt" },
      { id: uid(), name: "Subscription", due: "around the 10th", dueDay: 10, amount: 20, paid: false, category: "claude" },
      { id: uid(), name: "Internet", due: "17th", dueDay: 17, amount: 50, paid: false, category: "internet" },
      { id: uid(), name: "Gym", due: "17th", dueDay: 17, amount: 15, paid: false, category: "gym" },
    ];
  }

  /* ------------------------- due-date urgency ------------------------- */
  // Days from today to the next occurrence of dueDay (1-31), rolling into
  // next month once this month's date has passed. Returns 0 if due today.
  function daysUntilDue(dueDay) {
    if (typeof dueDay !== "number") return null;
    const now = new Date();
    const today = now.getDate();
    const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
    const clamped = Math.min(dueDay, daysInMonth);
    let diff = clamped - today;
    if (diff < 0) {
      const daysInNextMonth = new Date(now.getFullYear(), now.getMonth() + 2, 0).getDate();
      const nextClamped = Math.min(dueDay, daysInNextMonth);
      diff = (daysInMonth - today) + nextClamped;
    }
    return diff;
  }

  /* ------------------------- bill category icons ------------------------- */
  // Hand-authored, simplified glyphs (not exact trademark reproductions) —
  // color + motion (see styles.css) carry the identity, not pixel-perfect logos.
  const ICONS = {
    rent: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3 3 10.5h2.5V20a1 1 0 0 0 1 1H9v-6h6v6h2.5a1 1 0 0 0 1-1v-9.5H21L12 3Z"/></svg>',
    car: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M5 16.5V18a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-1h8v1a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-1.5c.6-.3 1-1 1-1.7v-3c0-.6-.3-1.1-.8-1.4L18 9.6l-1.2-2.7A2 2 0 0 0 15 5.7H9a2 2 0 0 0-1.8 1.2L6 9.6l-2.2 1.3A1.6 1.6 0 0 0 3 12.3v2.5c0 .7.4 1.4 1 1.7Zm2-6.5 1.1-2.5A1 1 0 0 1 9 7h6a1 1 0 0 1 .9.5L17 10H7Zm-.5 2.5A1.25 1.25 0 1 1 6.5 15a1.25 1.25 0 0 1 0-2.5Zm11 0A1.25 1.25 0 1 1 17.5 15a1.25 1.25 0 0 1 0-2.5Z"/></svg>',
    insurance: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2 4 5v6c0 5 3.4 9 8 11 4.6-2 8-6 8-11V5l-8-3Zm0 2.2 6 2.3v4.3c0 3.9-2.5 7.1-6 8.8-3.5-1.7-6-4.9-6-8.8V6.5l6-2.3Zm-1.1 10.6 5-5-1.4-1.4-3.6 3.6-1.5-1.5-1.4 1.4 2.9 2.9Z"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="currentColor"><rect x="7" y="2" width="10" height="20" rx="2.5" ry="2.5" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="19" r="1.1"/><circle cx="9.3" cy="4.3" r="0.7"/></svg>',
    icloud: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M7.5 18a4.5 4.5 0 0 1-.4-8.98A5.5 5.5 0 0 1 17.9 9a4 4 0 0 1-1.4 7.9H7.5Z"/></svg>',
    spotify: '<svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="9.5" stroke="currentColor" stroke-width="1.5"/><path class="wifi-arc" d="M7 10c3-1 7-1 10 1" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/><path class="wifi-arc" d="M7.5 13c2.5-.8 6-.8 8.5.8" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/><path class="wifi-arc" d="M8 16c2-.6 4.5-.6 6.5.6" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/></svg>',
    chatgpt: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3 13.8 9 20 12l-6.2 3-1.8 6-1.8-6L4 12l6.2-3L12 3Z"/></svg>',
    claude: '<svg viewBox="0 0 24 24" fill="none"><g stroke="currentColor" stroke-width="2" stroke-linecap="round"><line x1="12" y1="3" x2="12" y2="21"/><line x1="4.5" y1="7.5" x2="19.5" y2="16.5"/><line x1="19.5" y1="7.5" x2="4.5" y2="16.5"/></g></svg>',
    internet: '<svg viewBox="0 0 24 24" fill="currentColor"><circle cx="12" cy="18" r="1.4"/><path class="wifi-arc" d="M8.5 15a5 5 0 0 1 7 0" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path class="wifi-arc" d="M5.5 11.8a9.2 9.2 0 0 1 13 0" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><path class="wifi-arc" d="M2.5 8.6a13.5 13.5 0 0 1 19 0" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    gym: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 10h2v4H4a1 1 0 0 1-1-1v-2a1 1 0 0 1 1-1Zm16 0a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1h-2v-4h2ZM7 8a1 1 0 0 1 1 1v6a1 1 0 0 1-2 0V9a1 1 0 0 1 1-1Zm10 0a1 1 0 0 1 1 1v6a1 1 0 0 1-2 0V9a1 1 0 0 1 1-1ZM9 11h6v2H9Z"/></svg>',
    default: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 2h12v20l-2-1.2L14 22l-2-1.2L10 22l-2-1.2L6 22V2Zm2 5h8V5.5H8V7Zm0 3.5h8V9H8v1.5Zm0 3.5h5V12.5H8V14Z"/></svg>',
  };

  /* ----------------------------- render ----------------------------- */
  const board = document.getElementById("board");
  const template = document.getElementById("cardTemplate");
  const summaryEl = document.getElementById("summary");

  function render() {
    board.innerHTML = "";

    if (Store.bills.length === 0) {
      const empty = document.createElement("div");
      empty.className = "empty";
      empty.textContent = "No bills yet — click “+ Add bill” to start.";
      board.appendChild(empty);
    }

    for (const bill of Store.bills) {
      board.appendChild(buildCard(bill));
    }
    renderSummary();
  }

  function renderSummary() {
    const total = Store.bills.reduce((s, b) => s + (Number(b.amount) || 0), 0);
    const paid = Store.bills
      .filter((b) => b.paid)
      .reduce((s, b) => s + (Number(b.amount) || 0), 0);
    summaryEl.textContent = `${fmt(paid)} of ${fmt(total)} paid`;
  }

  function fmt(n) {
    return "$" + Math.round(n).toLocaleString("en-US");
  }

  function buildCard(bill) {
    const node = template.content.firstElementChild.cloneNode(true);
    node.dataset.id = bill.id;
    node.classList.toggle("paid", bill.paid);

    const iconEl = node.querySelector(".card-icon");
    const nameEl = node.querySelector(".card-name");
    const dueEl = node.querySelector(".card-due");
    const amtEl = node.querySelector(".card-amount");
    const toggle = node.querySelector(".toggle");

    const category = bill.category || "default";
    iconEl.className = "card-icon icon-" + category;
    iconEl.innerHTML = ICONS[category] || ICONS.default;

    nameEl.textContent = bill.name;
    dueEl.textContent = "Due " + bill.due;
    amtEl.textContent = bill.amount ? fmt(bill.amount) : "";
    toggle.setAttribute("aria-checked", String(bill.paid));

    if (!bill.paid) {
      const days = daysUntilDue(bill.dueDay);
      if (days !== null) {
        if (days <= 2) node.classList.add("due-urgent");
        else if (days <= 6) node.classList.add("due-soon");
      }
    }

    return node;
  }

  /* ----------------------------- actions ----------------------------- */
  function setPaid(id, paid, { silent } = {}) {
    Store.update(id, { paid });
    const card = board.querySelector(`.card[data-id="${id}"]`);
    if (!card) return;
    const bill = Store.get(id);
    card.classList.toggle("paid", paid);
    card.querySelector(".toggle").setAttribute("aria-checked", String(paid));

    card.classList.remove("due-urgent", "due-soon");
    if (!paid) {
      const days = daysUntilDue(bill && bill.dueDay);
      if (days !== null) {
        if (days <= 2) card.classList.add("due-urgent");
        else if (days <= 6) card.classList.add("due-soon");
      }
    }

    if (paid) {
      card.classList.add("just-paid");
      card.addEventListener(
        "animationend",
        () => card.classList.remove("just-paid"),
        { once: true }
      );
      if (!silent) {
        window.OKOAudio.playBillSound(bill && bill.category);
        if (window.OKOConfetti) window.OKOConfetti.burst(card.querySelector(".toggle"));
      }
    }
    renderSummary();
  }

  function togglePaid(id) {
    const bill = Store.get(id);
    if (bill) setPaid(id, !bill.paid);
  }

  function startRename(nameEl, id) {
    nameEl.setAttribute("contenteditable", "true");
    nameEl.focus();
    // select all text
    const range = document.createRange();
    range.selectNodeContents(nameEl);
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);

    const finish = () => {
      nameEl.removeAttribute("contenteditable");
      const value = nameEl.textContent.trim() || "Untitled bill";
      nameEl.textContent = value;
      Store.update(id, { name: value });
    };
    nameEl.addEventListener("blur", finish, { once: true });
    nameEl.addEventListener("keydown", (e) => {
      if (e.key === "Enter") { e.preventDefault(); nameEl.blur(); }
      if (e.key === "Escape") {
        nameEl.textContent = Store.get(id).name;
        nameEl.blur();
      }
    });
  }

  /* ----------------------------- wiring ----------------------------- */
  board.addEventListener("click", (e) => {
    const card = e.target.closest(".card");
    if (!card) return;
    const id = card.dataset.id;

    if (e.target.closest(".toggle")) return togglePaid(id);
    if (e.target.closest(".rewind")) return setPaid(id, false);
    if (e.target.closest(".card-remove")) {
      Store.remove(id);
      card.remove();
      if (Store.bills.length === 0) render();
      renderSummary();
      return;
    }
  });

  board.addEventListener("dblclick", (e) => {
    const nameEl = e.target.closest(".card-name");
    if (!nameEl) return;
    const id = e.target.closest(".card").dataset.id;
    startRename(nameEl, id);
  });

  // keyboard: Space/Enter on a focused card toggles paid
  board.addEventListener("keydown", (e) => {
    const card = e.target.closest(".card");
    if (!card || card !== e.target) return;
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      togglePaid(card.dataset.id);
    }
  });

  document.getElementById("addBtn").addEventListener("click", () => {
    const name = prompt("Bill name?", "New bill");
    if (name === null) return;
    const due = prompt("Due date? (e.g. 1st, 15th, Aug 20)", "1st") || "—";
    const amountRaw = prompt("Amount? (numbers only, optional)", "");
    const amount = Number((amountRaw || "").replace(/[^0-9.]/g, "")) || 0;
    const bill = { id: uid(), name: name.trim() || "Untitled bill", due, amount, paid: false };
    Store.add(bill);
    render();
  });

  /* ----------------------------- theme ----------------------------- */
  const themeSelect = document.getElementById("themeSelect");

  function applyTheme(name) {
    document.documentElement.setAttribute("data-theme", name);
    themeSelect.value = name;
    localStorage.setItem(THEME_KEY, name);
  }

  themeSelect.addEventListener("change", () => applyTheme(themeSelect.value));

  /* ----------------------------- init ----------------------------- */
  Store.load();
  applyTheme(localStorage.getItem(THEME_KEY) || "light");
  render();
})();
