(() => {
  const VALID_VIEWS = ["home", "treino", "dieta", "perfil"];
  const views = document.querySelectorAll(".view[data-view]");
  const navTabs = document.querySelectorAll(".nav-tab[data-target]");

  function renderCalendar() {
    const grid = document.getElementById("calendar-grid");
    if (!grid) return;
    const fragment = document.createDocumentFragment();
    for (let day = 1; day <= 31; day += 1) {
      const cell = document.createElement("div");
      cell.className = "calendar-day";
      cell.setAttribute("role", "gridcell");
      cell.textContent = String(day);
      fragment.appendChild(cell);
    }
    grid.replaceChildren(fragment);
  }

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

  window.addEventListener("hashchange", syncFromHash);

  renderCalendar();
  syncFromHash();

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("sw.js").catch(() => {});
    });
  }
})();
