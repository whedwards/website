/* Flip full-size detail postcards; prepare the reverse after the front has loaded. */
document.querySelectorAll(".ephemera-card").forEach(card => {
  const inner = card.querySelector(".ephemera-inner");
  let flipAngle = 0;
  const front = card.querySelector(".ephemera-front");
  const back = card.querySelector(".ephemera-back");
  const frontImage = front.querySelector("img");
  const backImage = back.querySelector("img");
  const status = card.querySelector(".ephemera-status");
  let pending = null;
  let loaded = false;
  let busy = false;
  let hoverTimer = null;

  function ensureReverse(priority = "auto") {
    if (loaded) return Promise.resolve(true);
    if (priority === "high" || !pending) backImage.fetchPriority = priority;
    if (pending) return pending;
    backImage.src = backImage.dataset.src;
    pending = backImage.decode().then(() => {
      loaded = true;
      return true;
    }, () => {
      backImage.removeAttribute("src");
      return false;
    }).finally(() => { pending = null; });
    return pending;
  }

  function setFlipped(flipped, direction) {
    flipAngle += direction * 180;
    inner.style.transform = `rotateY(${flipAngle}deg)`;
    card.classList.toggle("is-flipped", flipped);
    card.setAttribute("aria-pressed", String(flipped));
    front.setAttribute("aria-hidden", String(flipped));
    back.setAttribute("aria-hidden", String(!flipped));
  }

  // Only detail pages have flip controls. Fetch their reverse at low priority
  // after the front has loaded, without competing with the visible image.
  const preloadReverse = () => {
    const run = () => { if (!document.hidden) ensureReverse("low"); };
    if ("requestIdleCallback" in window) window.requestIdleCallback(run, { timeout: 1200 });
    else window.setTimeout(run, 250);
  };
  if (frontImage.complete && frontImage.naturalWidth > 0) preloadReverse();
  else frontImage.addEventListener("load", preloadReverse, { once: true });

  // Hover and focus can prepare the reverse sooner.
  card.addEventListener("pointerenter", event => {
    if (event.pointerType !== "mouse" || loaded) return;
    hoverTimer = window.setTimeout(() => { hoverTimer = null; ensureReverse(); }, 140);
  });
  card.addEventListener("pointerleave", () => {
    if (hoverTimer !== null) window.clearTimeout(hoverTimer);
    hoverTimer = null;
  });
  card.addEventListener("focus", () => { ensureReverse("high"); });

  card.addEventListener("click", async event => {
    if (busy) return;
    // Keyboard activation has no click position; use the default direction.
    const { left, width } = card.getBoundingClientRect();
    const direction = event.detail === 0 || event.clientX < left + width / 2 ? 1 : -1;
    if (card.classList.contains("is-flipped")) {
      setFlipped(false, direction);
      return;
    }
    if (loaded) {
      setFlipped(true, direction);
      return;
    }
    busy = true;
    card.setAttribute("aria-busy", "true");
    status.hidden = false;
    status.textContent = "Loading reverse…";
    const ready = await ensureReverse("high");
    busy = false;
    card.setAttribute("aria-busy", "false");
    if (ready) {
      status.hidden = true;
      status.textContent = "";
      setFlipped(true, direction);
    } else {
      status.textContent = "Unable to load reverse. Try again.";
    }
  });
});
