(() => {
  const fonts = {
    charter: '"Charter", "Times New Roman", Times, serif',
    literata: '"Literata", "Times New Roman", Times, serif',
    "source-serif": '"Source Serif 4", "Times New Roman", Times, serif',
    stix: '"STIX Two Text", "Times New Roman", Times, serif',
    georgia: 'Georgia, "Times New Roman", Times, serif',
    times: '"Times New Roman", Times, serif',
    newsreader: '"Newsreader", "Times New Roman", Times, serif',
    garamond: '"EB Garamond", "Times New Roman", Times, serif',
    caslon: '"Libre Caslon Text", "Times New Roman", Times, serif',
    baskerville: '"Libre Baskerville", "Times New Roman", Times, serif'
  };
  const views = ["home", "gear", "keyboard"];
  const qs = new URLSearchParams(location.search);
  let font = Object.hasOwn(fonts, qs.get("font")) ? qs.get("font") : "georgia";
  let view = views.includes(qs.get("view")) ? qs.get("view") : "home";
  const weights = ["400", "500", "600", "700"];
  let weight = weights.includes(qs.get("weight")) ? qs.get("weight") : "600";
  let previous = null;
  const preview = document.getElementById("preview-site");
  const select = document.getElementById("font-choice");
  const weightSelect = document.getElementById("weight-choice");
  const previousButton = document.getElementById("previous-font");
  const landing = document.getElementById("preview-landing");
  const content = document.getElementById("preview-content");
  function syncUrl() {
    const next = new URLSearchParams({font, view, weight});
    history.replaceState(null, "", "?" + next.toString());
  }
  function applyFont(next, remember = true) {
    if (!Object.hasOwn(fonts, next)) return;
    if (remember && font !== next) previous = font;
    font = next;
    preview.style.setProperty("--preview-font", fonts[font]);
    select.value = font;
    previousButton.disabled = !previous || previous === font;
    syncUrl();
  }
  function applyWeight(next) {
    if (!weights.includes(next)) return;
    weight = next;
    weightSelect.value = weight;
    preview.style.setProperty("--preview-heading-weight", weight);
    syncUrl();
  }
  function applyView(next, scroll = true) {
    if (!views.includes(next)) return;
    view = next;
    for (const name of views) document.getElementById(name + "-panel").hidden = name !== view;
    landing.classList.toggle("home-landing", view === "home");
    content.classList.toggle("interior-page", view !== "home");
    document.querySelectorAll(".view-controls button").forEach(button => {
      button.setAttribute("aria-pressed", String(button.dataset.previewView === view));
    });
    document.querySelectorAll(".site-header [data-preview-view]").forEach(link => {
      const current = link.dataset.previewView === view || (view === "keyboard" && link.dataset.previewView === "gear");
      if (current) link.setAttribute("aria-current", "page"); else link.removeAttribute("aria-current");
    });
    syncUrl();
    if (scroll) scrollTo({top:0, behavior:"instant"});
  }
  select.addEventListener("change", () => applyFont(select.value));
  weightSelect.addEventListener("change", () => applyWeight(weightSelect.value));
  previousButton.addEventListener("click", () => { if (previous) applyFont(previous); });
  document.querySelectorAll("[data-preview-view]").forEach(el => el.addEventListener("click", event => {
    event.preventDefault();
    applyView(el.dataset.previewView);
  }));
  const city = document.getElementById("preview-city");
  const clock = document.getElementById("preview-clock");
  let stanford = false;
  function tick() {
    const timezone = stanford ? "America/Los_Angeles" : "America/Chicago";
    const now = new Date();
    const fields = Object.fromEntries(new Intl.DateTimeFormat("en-US", {timeZone:timezone,year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(now).map(({type,value}) => [type,value]));
    const time = new Intl.DateTimeFormat("en-US", {timeZone:timezone,hour:"numeric",minute:"2-digit",second:"2-digit",hour12:true}).format(now).replace(/AM|PM/g, text => text === "AM" ? "a.m." : "p.m.");
    clock.textContent = fields.year + "-" + fields.month + "-" + fields.day + ", " + time;
  }
  city.addEventListener("click", () => {
    stanford = !stanford;
    city.textContent = stanford ? "Stanford" : "Galesburg";
    city.setAttribute("aria-label", stanford ? "Stanford — switch to Galesburg" : "Galesburg — switch to Stanford");
    tick();
  });
  applyFont(font, false);
  applyWeight(weight);
  applyView(view, false);
  tick();
  setInterval(tick, 1000);
})();