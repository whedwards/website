/* Load each reverse on demand, keeping the initial collection lightweight. */
document.querySelectorAll(".ephemera-card").forEach(card => {
  const front = card.querySelector(".ephemera-front");
  const back = card.querySelector(".ephemera-back");
  const backImage = back.querySelector("img");
  const status = card.querySelector(".ephemera-status");
  let pending = null;
  let loaded = false;
  let busy = false;
  let hoverTimer = null;

  function ensureReverse() {
    if (loaded) return Promise.resolve(true);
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

  function setFlipped(flipped) {
    card.classList.toggle("is-flipped", flipped);
    card.setAttribute("aria-pressed", String(flipped));
    front.setAttribute("aria-hidden", String(flipped));
    back.setAttribute("aria-hidden", String(!flipped));
  }

  // Prefetch only the reverse a visitor is likely to turn over.
  card.addEventListener("pointerenter", event => {
    if (event.pointerType !== "mouse" || loaded) return;
    hoverTimer = window.setTimeout(() => { hoverTimer = null; ensureReverse(); }, 140);
  });
  card.addEventListener("pointerleave", () => {
    if (hoverTimer !== null) window.clearTimeout(hoverTimer);
    hoverTimer = null;
  });
  card.addEventListener("focus", () => { ensureReverse(); });

  card.addEventListener("click", async () => {
    if (busy) return;
    if (card.classList.contains("is-flipped")) {
      setFlipped(false);
      return;
    }
    if (loaded) {
      setFlipped(true);
      return;
    }
    busy = true;
    card.setAttribute("aria-busy", "true");
    status.hidden = false;
    status.textContent = "Loading reverse…";
    const ready = await ensureReverse();
    busy = false;
    card.setAttribute("aria-busy", "false");
    if (ready) {
      status.hidden = true;
      status.textContent = "";
      setFlipped(true);
    } else {
      status.textContent = "Unable to load reverse. Try again.";
    }
  });
});
