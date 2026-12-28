/* Optional preview; the standard homepage spacing remains unchanged. */
(() => {
  const url = new URL(window.location.href);
  if (!url.searchParams.has("spacing")) return;
  const title = document.querySelector(".home-title");
  const clock = document.querySelector(".clock-line");
  if (!title || !clock) return;
  const defaults = {
    above: Math.round(parseFloat(getComputedStyle(title).marginBottom)),
    below: Math.round(parseFloat(getComputedStyle(clock).marginTop))
  };
  const min = -8;
  const max = 40;
  const initial = name => {
    const raw = url.searchParams.get(name);
    const n = raw && raw.trim() ? Number(raw) : defaults[name];
    return Number.isFinite(n) ? Math.max(min, Math.min(max, Math.round(n))) : defaults[name];
  };

  const style = document.createElement("style");
  style.textContent = `
    #spacing-preview-panel {
      position: fixed; z-index: 25; bottom: 16px; left: 16px;
      width: min(290px, calc(100% - 32px)); padding: 10px 14px 12px;
      background: var(--paper); color: var(--green); border: 1px solid var(--line);
      box-shadow: 0 4px 16px rgba(20, 32, 25, .08); font-size: 14px;
    }
    #spacing-preview-panel summary { cursor: pointer; font-weight: 600; }
    #spacing-preview-panel label {
      display: flex; justify-content: space-between; gap: 8px; margin-top: 8px;
    }
    #spacing-preview-panel input {
      display: block; width: 100%; margin: 4px 0 8px; accent-color: var(--green); cursor: pointer;
    }
    #spacing-preview-panel output { font-variant-numeric: tabular-nums; }
    #spacing-preview-panel .spacing-actions {
      display: flex; justify-content: space-between; gap: 12px;
    }
    #spacing-preview-panel button, #spacing-preview-panel a {
      color: inherit; font: inherit; cursor: pointer; border: 0; padding: 0; background: none;
      text-decoration: underline; text-underline-offset: 3px;
    }
    #spacing-preview-panel :focus-visible { outline: 1px solid var(--green); outline-offset: 3px; }
    @media (max-width: 650px) {
      #spacing-preview-panel { bottom: 8px; left: 8px; width: min(270px, calc(100% - 16px)); }
    }
  `;
  document.head.append(style);
  const panel = document.createElement("details");
  panel.id = "spacing-preview-panel";
  panel.open = true;
  panel.innerHTML = `
    <summary>Spacing preview</summary>
    <label for="spacing-above">Name to postcard <output id="spacing-above-value"></output></label>
    <input type="range" id="spacing-above" min="${min}" max="${max}" step="1">
    <label for="spacing-below">Postcard to clock <output id="spacing-below-value"></output></label>
    <input type="range" id="spacing-below" min="${min}" max="${max}" step="1">
    <div class="spacing-actions">
      <button type="button" id="spacing-reset">Reset</button>
      <a id="spacing-exit" href="/">Exit preview</a>
    </div>
  `;
  document.body.append(panel);
  const above = panel.querySelector("#spacing-above");
  const below = panel.querySelector("#spacing-below");
  const aboveValue = panel.querySelector("#spacing-above-value");
  const belowValue = panel.querySelector("#spacing-below-value");
  const normal = new URL(url);
  for (const key of ["spacing", "above", "below"]) normal.searchParams.delete(key);
  panel.querySelector("#spacing-exit").href = normal.pathname + normal.search + normal.hash;

  function update() {
    title.style.marginBottom = above.value + "px";
    clock.style.marginTop = below.value + "px";
    aboveValue.textContent = above.value + " px";
    belowValue.textContent = below.value + " px";
    url.searchParams.set("above", above.value);
    url.searchParams.set("below", below.value);
    window.history.replaceState(window.history.state, "", url);
  }

  above.value = String(initial("above"));
  below.value = String(initial("below"));
  above.addEventListener("input", update);
  below.addEventListener("input", update);
  panel.querySelector("#spacing-reset").addEventListener("click", () => {
    above.value = String(defaults.above);
    below.value = String(defaults.below);
    update();
  });
  update();
})();
