(() => {
  const disclosure = document.querySelector(".nav-gear");
  if (!disclosure) return;
  const summary = disclosure.querySelector("summary");
  const grid = document.querySelector(".gear-grid");

  document.addEventListener("pointerdown", (event) => {
    if (!grid && disclosure.open && !disclosure.contains(event.target)) {
      disclosure.open = false;
    }
  });

  disclosure.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && disclosure.open) {
      event.preventDefault();
      disclosure.open = false;
      summary.focus();
    }
  });

  disclosure.addEventListener("focusout", (event) => {
    if (!grid && event.relatedTarget && !disclosure.contains(event.relatedTarget)) {
      disclosure.open = false;
    }
  });

  disclosure.querySelectorAll(".nav-dropdown a").forEach((link) => {
    link.addEventListener("click", () => {
      if (!grid) disclosure.open = false;
    });
  });

  // The collection itself remains at /gear/. Category links select a view.
  if (!grid) return;

  const category = new URLSearchParams(window.location.search).get("category");
  const selected = category === "keyboards" || category === "keypads"
    ? category
    : "all";
  const heading = document.getElementById("gear-title");
  const titles = { all: "Gear", keyboards: "Keyboards", keypads: "Keypads" };

  grid.querySelectorAll(".gear-item").forEach((item) => {
    item.hidden = selected !== "all" && item.dataset.category !== selected;
  });
  if (heading) heading.textContent = titles[selected];

  const active = disclosure.querySelector(`[data-gear-view="${selected}"]`);
  if (active) active.setAttribute("aria-current", "page");
})();
