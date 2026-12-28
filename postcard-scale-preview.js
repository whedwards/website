/* Temporary, opt-in homepage size tester. Normal visitors see no controls. */
(() => {
  const url = new URL(window.location.href);
  if (!url.searchParams.has("scale")) return;
  const postcard = document.getElementById("postcard");
  if (!postcard) return;

  const defaultWidth = 620;
  const minWidth = 200;
  const maxWidth = 880;
  const raw = url.searchParams.get("scale");
  const requested = raw.trim() ? Number(raw) : defaultWidth;
  const startingWidth = Number.isFinite(requested)
    ? Math.max(minWidth, Math.min(maxWidth, Math.round(requested / 10) * 10))
    : defaultWidth;

  const style = document.createElement("style");
  style.textContent = `
    #postcard-scale-panel {
      position: fixed;
      z-index: 20;
      bottom: 16px;
      left: 16px;
      width: min(330px, calc(100% - 32px));
      padding: 12px 16px;
      background: var(--paper);
      color: var(--green);
      border: 1px solid var(--line);
      box-shadow: 0 4px 16px rgba(20, 32, 25, .08);
      font: inherit;
      font-size: 15px;
    }
    #postcard-scale-panel label, #postcard-scale-panel .scale-actions {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 12px;
    }
    #postcard-scale-panel label { font-weight: 600; }
    #postcard-scale-panel output { font-variant-numeric: tabular-nums; text-align: right; }
    #postcard-scale-panel input {
      display: block;
      width: 100%;
      margin: 8px 0;
      accent-color: var(--green);
      cursor: pointer;
    }
    #postcard-scale-panel button {
      font: inherit;
      color: inherit;
      background: none;
      border: 0;
      padding: 0;
      text-decoration: underline;
      text-underline-offset: 3px;
      cursor: pointer;
    }
    #postcard-scale-panel a { color: inherit; }
    #postcard-scale-panel :focus-visible {
      outline: 1px solid var(--green);
      outline-offset: 3px;
    }
  `;
  document.head.append(style);

  const panel = document.createElement("aside");
  panel.id = "postcard-scale-panel";
  panel.setAttribute("aria-label", "Postcard scale preview");
  panel.innerHTML = `
    <label for="postcard-width">Postcard width <output id="postcard-width-value" for="postcard-width"></output></label>
    <input type="range" id="postcard-width" min="${minWidth}" max="${maxWidth}" step="10">
    <div class="scale-actions">
      <button type="button" id="postcard-width-reset">Reset to 620 px</button>
      <a id="postcard-width-exit" href="/">Exit preview</a>
    </div>
  `;
  document.body.append(panel);
  const slider = panel.querySelector("#postcard-width");
  const output = panel.querySelector("#postcard-width-value");
  const exit = panel.querySelector("#postcard-width-exit");
  const normalUrl = new URL(url);
  normalUrl.searchParams.delete("scale");
  exit.href = normalUrl.pathname + normalUrl.search + normalUrl.hash;

  const showWidth = () => {
    const actual = Math.round(postcard.getBoundingClientRect().width);
    output.textContent = actual === Number(slider.value)
      ? `${slider.value} px`
      : `${actual} px (max ${slider.value})`;
  };

  const applyWidth = (width) => {
    slider.value = String(width);
    postcard.style.width = `min(${width}px, 100%)`;
    postcard.style.maxWidth = "100%";
    url.searchParams.set("scale", String(width));
    window.history.replaceState(window.history.state, "", url);
    showWidth();
  };

  slider.addEventListener("input", () => applyWidth(Number(slider.value)));
  panel.querySelector("#postcard-width-reset").addEventListener("click", () => applyWidth(defaultWidth));
  if ("ResizeObserver" in window) {
    const observer = new ResizeObserver(showWidth);
    observer.observe(postcard);
  } else {
    window.addEventListener("resize", showWidth);
  }
  applyWidth(startingWidth);
})();
