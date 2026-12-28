document.querySelectorAll(".id-card").forEach((card) => {
  const front = card.querySelector(".id-card-front");
  const back = card.querySelector(".id-card-back");

  card.addEventListener("click", () => {
    const flipped = card.classList.toggle("is-flipped");
    card.setAttribute("aria-pressed", String(flipped));
    front.setAttribute("aria-hidden", String(flipped));
    back.setAttribute("aria-hidden", String(!flipped));
  });
});
