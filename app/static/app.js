(() => {
  const VALID_VIEWS = ["home", "treino", "dieta", "perfil"];
  const views = document.querySelectorAll(".view[data-view]");
  const navTabs = document.querySelectorAll(".nav-tab[data-target]");

  // Local preview state (will be hydrated by GET /api/summary/daily later)
  const state = {
    workoutDays: new Set([1, 3, 5, 8, 10, 12, 15]),
    kcalTarget: 2600,
    kcalConsumed: 1150,
    waterTargetMl: 3000,
    waterConsumedMl: 1500,
    macros: {
      protein: { grams: 115, target: 180 },
      carbs: { grams: 140, target: 280 },
      fat: { grams: 45, target: 75 }
    }
  };

  function formatPtNumber(value) {
    return Math.round(value).toLocaleString("pt-BR");
  }

  function setCircleProgress(el, radius, ratio) {
    if (!el) return;
    const circumference = 2 * Math.PI * radius;
    const clamped = Math.max(0, Math.min(1, ratio));
    el.style.strokeDasharray = `${circumference}`;
    el.style.strokeDashoffset = `${circumference * (1 - clamped)}`;
  }

  function renderCalendar() {
    const grid = document.getElementById("calendar-grid");
    if (!grid) return;
    const fragment = document.createDocumentFragment();
    for (let day = 1; day <= 31; day += 1) {
      const cell = document.createElement("div");
      const hasStar = state.workoutDays.has(day);
      cell.className = hasStar ? "calendar-day has-star" : "calendar-day";
      cell.setAttribute("role", "gridcell");

      if (hasStar) {
        cell.setAttribute("aria-label", `Dia ${day}: treino registrado`);
        const img = document.createElement("img");
        img.src = "assets/calendar-star.png";
        img.alt = `Dia ${day} concluído`;
        img.className = "calendar-star-icon";
        cell.appendChild(img);
      } else {
        cell.textContent = String(day);
      }

      fragment.appendChild(cell);
    }
    grid.replaceChildren(fragment);
  }

  function renderMetrics() {
    const kcalRatio = state.kcalConsumed / state.kcalTarget;
    const waterRatio = state.waterConsumedMl / state.waterTargetMl;
    const kcalRemaining = Math.max(0, state.kcalTarget - state.kcalConsumed);
    const metaPct = Math.round(Math.min(1, (kcalRatio + waterRatio) / 2) * 100);

    // Home metrics
    const homeKcalVal = document.getElementById("home-kcal-value");
    const homeWaterVal = document.getElementById("home-water-value");
    const homeMetaFill = document.getElementById("home-meta-fill");
    if (homeKcalVal) homeKcalVal.textContent = String(state.kcalConsumed);
    if (homeWaterVal) homeWaterVal.textContent = String(state.waterConsumedMl);
    if (homeMetaFill) homeMetaFill.style.height = `${metaPct}%`;

    setCircleProgress(document.getElementById("home-kcal-ring"), 42, kcalRatio);
    setCircleProgress(document.getElementById("home-water-ring"), 42, waterRatio);

    // Diet metrics
    const dietRemaining = document.getElementById("diet-remaining-value");
    const dietTarget = document.getElementById("diet-target-value");
    const dietConsumed = document.getElementById("diet-consumed-value");
    if (dietRemaining) dietRemaining.textContent = formatPtNumber(kcalRemaining);
    if (dietTarget) dietTarget.textContent = `${formatPtNumber(state.kcalTarget)} kcal`;
    if (dietConsumed) dietConsumed.textContent = `${formatPtNumber(state.kcalConsumed)} kcal`;

    setCircleProgress(document.getElementById("diet-kcal-ring"), 42, kcalRatio);

    // Macro rings & percentages
    const totalMacroG =
      state.macros.protein.grams +
      state.macros.carbs.grams +
      state.macros.fat.grams || 1;

    const proPct = Math.round((state.macros.protein.grams / totalMacroG) * 100);
    const carbPct = Math.round((state.macros.carbs.grams / totalMacroG) * 100);
    const fatPct = Math.max(0, 100 - proPct - carbPct);

    const proText = document.getElementById("macro-pro-text");
    const carbText = document.getElementById("macro-carb-text");
    const fatText = document.getElementById("macro-fat-text");
    if (proText) proText.textContent = `${state.macros.protein.grams}g (${proPct}%)`;
    if (carbText) carbText.textContent = `${state.macros.carbs.grams}g (${carbPct}%)`;
    if (fatText) fatText.textContent = `${state.macros.fat.grams}g (${fatPct}%)`;

    setCircleProgress(
      document.getElementById("macro-pro-ring"),
      18,
      state.macros.protein.grams / state.macros.protein.target
    );
    setCircleProgress(
      document.getElementById("macro-carb-ring"),
      18,
      state.macros.carbs.grams / state.macros.carbs.target
    );
    setCircleProgress(
      document.getElementById("macro-fat-ring"),
      18,
      state.macros.fat.grams / state.macros.fat.target
    );
  }

  function estimateMealMacrosFromText(text) {
    // Temporary local preview estimator until POST /api/meals (AI) is wired up
    const lower = text.toLowerCase();
    let kcal = 380;
    let protein = 28;
    let carbs = 40;
    let fat = 12;

    if (lower.includes("ovo") || lower.includes("frango") || lower.includes("carne") || lower.includes("whey")) {
      kcal += 120;
      protein += 16;
      fat += 4;
    }
    if (lower.includes("arroz") || lower.includes("pão") || lower.includes("aveia") || lower.includes("banana")) {
      kcal += 110;
      carbs += 22;
    }

    return { kcal, protein, carbs, fat };
  }

  const openBtn = document.getElementById("open-quick-log");

  function setActiveView(target) {
    const viewName = VALID_VIEWS.includes(target) ? target : "home";

    views.forEach((view) => {
      const isMatch = view.dataset.view === viewName;
      view.hidden = !isMatch;
      view.classList.toggle("is-active", isMatch);
    });

    navTabs.forEach((tab) => {
      const isMatch = tab.dataset.target === viewName;
      tab.classList.toggle("is-active", isMatch);
      if (isMatch) {
        tab.setAttribute("aria-current", "page");
      } else {
        tab.removeAttribute("aria-current");
      }

      const icon = tab.querySelector(".nav-icon");
      if (icon) {
        icon.src = isMatch
          ? icon.dataset.iconActive
          : icon.dataset.iconDefault;
      }
    });

    if (openBtn) {
      openBtn.hidden = viewName === "perfil";
    }

    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function syncFromHash() {
    const hashView = window.location.hash.replace(/^#/, "").toLowerCase();
    setActiveView(VALID_VIEWS.includes(hashView) ? hashView : "home");
  }

  navTabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.dataset.target;
      if (window.location.hash !== `#${target}`) {
        window.location.hash = target;
      } else {
        setActiveView(target);
      }
    });
  });

  // Quick-log bottom sheet
  const modal = document.getElementById("quick-log-modal");
  const closeBtn = document.getElementById("close-quick-log");
  const logTabs = document.querySelectorAll("[data-log-tab]");
  const logPanels = document.querySelectorAll("[data-log-panel]");

  function setLogTab(tabName) {
    logTabs.forEach((btn) => {
      const active = btn.dataset.logTab === tabName;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-selected", String(active));
    });
    logPanels.forEach((panel) => {
      panel.hidden = panel.dataset.logPanel !== tabName;
    });
  }

  function openModal(defaultTab) {
    if (!modal) return;
    if (defaultTab) setLogTab(defaultTab);
    modal.hidden = false;
  }

  function closeModal() {
    if (!modal) return;
    modal.hidden = true;
  }

  if (openBtn) {
    openBtn.addEventListener("click", () => {
      const current = window.location.hash.replace(/^#/, "").toLowerCase();
      openModal(current === "dieta" ? "dieta" : "treino");
    });
  }

  if (closeBtn) closeBtn.addEventListener("click", closeModal);
  if (modal) {
    modal.addEventListener("click", (event) => {
      if (event.target === modal) closeModal();
    });
  }

  logTabs.forEach((btn) => {
    btn.addEventListener("click", () => setLogTab(btn.dataset.logTab));
  });

  const formTreino = document.getElementById("form-log-treino");
  if (formTreino) {
    formTreino.addEventListener("submit", (event) => {
      event.preventDefault();
      const today = new Date().getDate();
      state.workoutDays.add(today);
      renderCalendar();
      closeModal();
      window.location.hash = "home";
    });
  }

  const formDieta = document.getElementById("form-log-dieta");
  if (formDieta) {
    formDieta.addEventListener("submit", (event) => {
      event.preventDefault();
      const mealInput = document.getElementById("input-meal-text");
      const text = mealInput?.value.trim() || "";
      if (!text) return;

      const estimate = estimateMealMacrosFromText(text);
      state.kcalConsumed += estimate.kcal;
      state.macros.protein.grams += estimate.protein;
      state.macros.carbs.grams += estimate.carbs;
      state.macros.fat.grams += estimate.fat;

      if (mealInput) mealInput.value = "";
      renderMetrics();
      closeModal();
    });
  }

  document.querySelectorAll("[data-water-add]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const ml = Number(btn.dataset.waterAdd || 0);
      state.waterConsumedMl += Math.max(0, ml);
      renderMetrics();
      closeModal();
    });
  });

  window.addEventListener("hashchange", syncFromHash);

  renderCalendar();
  renderMetrics();
  syncFromHash();

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("sw.js").catch(() => {});
    });
  }
})();
