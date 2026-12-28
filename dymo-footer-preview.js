/* Optional preview of the original embossed Dymo labels. */
(() => {
  if (new URLSearchParams(window.location.search).get("footer") !== "dymo") return;
  const footer = document.querySelector(".home-contact");
  if (!footer) return;

  const style = document.createElement("style");
  style.textContent = `
    .home-contact.dymo-preview {
      width: 100%;
      height: auto;
      min-height: 64px;
      display: grid;
      grid-template-columns: 1fr minmax(0, 390px) 1fr;
      align-items: end;
      gap: 12px;
      padding: 14px 16px;
    }
    .dymo-preview .dymo-labels {
      grid-column: 2;
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 4px;
      min-width: 0;
    }
    .dymo-preview .dymo-labels img {
      display: block;
      width: auto;
      height: 13.9px;
    }
    .dymo-preview .dymo-contact-links {
      grid-column: 3;
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 3px;
    }
    @media (max-width: 960px) {
      .home-contact.dymo-preview {
        grid-template-columns: minmax(0, 1fr);
        gap: 10px;
      }
      .dymo-preview .dymo-contact-links {
        grid-column: 1;
        grid-row: 1;
      }
      .dymo-preview .dymo-labels {
        grid-column: 1;
        grid-row: 2;
      }
    }
    @media (max-width: 425px) {
      .dymo-preview .dymo-labels {
        flex-direction: column;
        gap: 4px;
      }
      .dymo-preview .dymo-labels img {
        height: 13.9px;
        max-width: 100%;
        object-fit: contain;
      }
    }
  `;
  document.head.append(style);

  const links = document.createElement("div");
  links.className = "dymo-contact-links";
  links.setAttribute("aria-label", "Contact");
  for (const link of Array.from(footer.children)) links.append(link);

  const labels = document.createElement("div");
  labels.className = "dymo-labels";
  labels.innerHTML = `
    <img src="/assets/dymo/copyright.webp" alt="Copr. 2027 W. H. Edwards" width="1200" height="81">
    <img src="/assets/dymo/all-rights-reserved.webp" alt="All rights reserved" width="1049" height="81">
  `;
  footer.setAttribute("aria-label", "Copyright and contact");
  footer.classList.add("dymo-preview");
  footer.append(labels, links);
})();
