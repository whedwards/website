document.querySelectorAll(".id-card").forEach((card) => {
  const inner = card.querySelector(".id-card-inner");
  let flipAngle = 0;
  const front = card.querySelector(".id-card-front");
  const back = card.querySelector(".id-card-back");

  card.addEventListener("click", event => {
    // Keyboard activation has no click position; use the default direction.
    const { left, width } = card.getBoundingClientRect();
    const direction = event.detail === 0 || event.clientX < left + width / 2 ? 1 : -1;
    flipAngle += direction * 180;
    inner.style.transform = `rotateY(${flipAngle}deg)`;
    const flipped = card.classList.toggle("is-flipped");
    card.setAttribute("aria-pressed", String(flipped));
    front.setAttribute("aria-hidden", String(flipped));
    back.setAttribute("aria-hidden", String(!flipped));
  });
});
