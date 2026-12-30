// Use the visitor’s current calendar year for the shared footer.
document.querySelectorAll(".site-copyright-year").forEach(year => {
  year.textContent = String(new Date().getFullYear());
});

(() => {
  const disclosure = document.querySelector(".nav-gear");
  if (!disclosure) return;
  const summary = disclosure.querySelector("summary");
  const grid = document.querySelector(".gear-grid");

  const hoverCapable = window.matchMedia("(hover: hover) and (pointer: fine)");
  const dropdown = disclosure.querySelector(".nav-dropdown");
  let closeTimer = null;

  const cancelClose = () => {
    if (closeTimer !== null) window.clearTimeout(closeTimer);
    closeTimer = null;
  };
  const closeMenu = () => {
    cancelClose();
    disclosure.open = false;
  };

  disclosure.addEventListener("pointerenter", (event) => {
    if (!hoverCapable.matches || event.pointerType !== "mouse") return;
    cancelClose();
    disclosure.open = true;
  });

  disclosure.addEventListener("pointerleave", (event) => {
    if (grid || !hoverCapable.matches || event.pointerType !== "mouse") return;
    cancelClose();
    closeTimer = window.setTimeout(() => {
      closeTimer = null;
      // Keep the panel accessible while navigating its links by keyboard.
      if (!disclosure.matches(":hover") && !dropdown.contains(document.activeElement)) {
        disclosure.open = false;
      }
    }, 120);
  });

  // A pointer click on an already-hovered trigger should not close the panel.
  // Native activation remains available on touchscreens and with a keyboard.
  summary.addEventListener("click", (event) => {
    if (!grid && hoverCapable.matches && event.detail > 0 && summary.matches(":hover")) {
      event.preventDefault();
      cancelClose();
      disclosure.open = true;
    }
  });

  document.addEventListener("pointerdown", (event) => {
    if (!grid && disclosure.open && !disclosure.contains(event.target)) {
      closeMenu();
    }
  });

  disclosure.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && disclosure.open) {
      event.preventDefault();
      closeMenu();
      summary.focus();
    }
  });

  disclosure.addEventListener("focusout", (event) => {
    if (!grid && event.relatedTarget && !disclosure.contains(event.relatedTarget)) {
      closeMenu();
    }
  });

  disclosure.querySelectorAll(".nav-dropdown a").forEach((link) => {
    link.addEventListener("click", () => {
      if (!grid) closeMenu();
    });
  });

  // The collection itself remains at /collections/. Category links select a view.
  if (!grid) return;

  const category = new URLSearchParams(window.location.search).get("category");
  const normalized = category === "ephemera" ? "postcards" : category;
  const selected = ["keyboards", "keypads", "postcards"].includes(normalized) ? normalized : "all";
  const heading = document.getElementById("gear-title");
  const titles = { all: "Collections", keyboards: "Keyboards", keypads: "Keypads", postcards: "Ephemera" };

  grid.querySelectorAll(".gear-item").forEach((item) => {
    item.hidden = selected !== "all" && item.dataset.category !== selected;
  });
  if (heading) heading.textContent = titles[selected];

  const active = disclosure.querySelector(`[data-gear-view="${selected}"]`);
  if (active) active.setAttribute("aria-current", "page");
})();
