(() => {

  /*
    ========================================
    POSTCARD COLLECTIONS
    ========================================
  */

  function card(city, slug, title) {
    const base = `/assets/postcards/${city}/${slug}`;
    return {
      title,
      front: `${base}-front.webp?v=web1440`,
      back: `${base}-back.webp?v=web1440`
    };
  }

  const places = {
    galesburg: {
      name: "Galesburg, Illinois",
      shortName: "Galesburg",
      tz: "America/Chicago",
      lat: 40.9478,
      lon: -90.3712,
      cards: [
        card("galesburg", "courthouse", "Knox County Courthouse"),
        card("galesburg", "east-main", "East Main Street"),
        card("galesburg", "lake-storey", "Lake Storey"),
        card("galesburg", "train", "Denver Zephyr at the C. B. & Q. station"),
        card("galesburg", "old-main", "Old Main, Knox College")
      ]
    },
    stanford: {
      name: "Stanford, California",
      shortName: "Stanford",
      tz: "America/Los_Angeles",
      lat: 37.4275,
      lon: -122.1697,
      cards: [
        card("stanford", "library", "Stanford University Library"),
        card("stanford", "old-union", "Stanford Union"),
        card("stanford", "arcade", "Memorial Church through the arcade"),
        card("stanford", "memorial-church", "Memorial Church"),
        card("stanford", "arches", "Arches in Memorial Court")
      ]
    }
  };


  /*
    ========================================
    STATE
    ========================================
  */

  let activePlace = "galesburg";


  /*
    A postcard is chosen only once per city
    during the current page load.

    Therefore:

      Galesburg → Stanford → Galesburg

    returns to the SAME Galesburg postcard.

    Reloading the page advances the deck.
  */

  const sessionCards = {
    galesburg: null,
    stanford: null
  };


  /*
    ========================================
    ELEMENTS
    ========================================
  */

  const postcard =
    document.getElementById("postcard");

  const frontImage =
    document.getElementById("front-image");

  const backImage =
    document.getElementById("back-image");

  const frontFace = frontImage.closest(".postcard-face");
  const backFace = backImage.closest(".postcard-face");

  const postcardInner = postcard.querySelector(".postcard-inner");
  let flipAngle = 0;
  let renderNumber = 0;

  const clock =
    document.getElementById("clock");

  const placeToggle =
    document.getElementById("place-toggle");

  let userSelectedPlace = false;


  /*
    ========================================
    SHUFFLE
    ========================================
  */

  function shuffle(array) {

    const copy = [...array];

    for (
      let i = copy.length - 1;
      i > 0;
      i--
    ) {

      const j =
        Math.floor(
          Math.random() * (i + 1)
        );

      [
        copy[i],
        copy[j]
      ] = [
        copy[j],
        copy[i]
      ];

    }

    return copy;

  }


  /*
    ========================================
    DRAW NEXT POSTCARD
    ========================================

    Each city has its own deck stored in the
    visitor's browser.

    Example with five cards:

      4, 1, 5, 2, 3

    A card is removed each time the page is
    loaded.

    Only after the entire deck is exhausted
    is a new random order generated.

    Thus no card repeats before every other
    card in that city has appeared.
  */

  function drawNextCard(placeKey) {

    const place =
      places[placeKey];

    const cards =
      place.cards;


    /*
      If only one postcard currently exists,
      just use it.
    */

    if (cards.length === 1) {
      return cards[0];
    }


    const deckKey =
      `whe-postcard-deck-v1-${placeKey}`;

    const lastKey =
      `whe-postcard-last-v1-${placeKey}`;


    /*
      Signature lets the site notice when
      you've changed the postcard list.

      If you later add/remove cards, an old
      stored deck won't cause problems.
    */

    const signature =
      cards
        .map(card => card.front.split("?")[0])
        .join("|");


    let deckData = null;


    try {

      deckData =
        JSON.parse(
          localStorage.getItem(deckKey)
        );

    } catch {

      deckData = null;

    }


    const deckIsInvalid =
      !deckData ||
      deckData.signature !== signature ||
      !Array.isArray(deckData.order) ||
      deckData.order.length === 0 ||
      deckData.order.some(index => !Number.isInteger(index) || index < 0 || index >= cards.length) ||
      new Set(deckData.order).size !== deckData.order.length;


    /*
      Build a fresh shuffled deck.
    */

    if (deckIsInvalid) {

      let order =
        shuffle(
          cards.map(
            (_, index) => index
          )
        );


      /*
        Also avoid showing the exact same
        postcard twice in a row across the
        boundary between two shuffle cycles.

        Not strictly required, but nicer.
      */

      let previousCard = null;
      try {
        const saved = localStorage.getItem(lastKey);
        if (saved !== null) previousCard = Number(saved);
      } catch {
        // The in-memory session still works when browser storage is unavailable.
      }


      if (
        order.length > 1 &&
        Number.isInteger(previousCard) &&
        order[0] === previousCard
      ) {

        [
          order[0],
          order[1]
        ] = [
          order[1],
          order[0]
        ];

      }


      deckData = {
        signature,
        order
      };

    }


    const cardIndex =
      deckData.order.shift();


    try {
      localStorage.setItem(deckKey, JSON.stringify(deckData));
      localStorage.setItem(lastKey, String(cardIndex));
    } catch {
      // Without browser storage, select a fresh card on the next page load.
    }


    return cards[cardIndex];

  }


  /*
    ========================================
    GET THIS SESSION'S CARD
    ========================================
  */

  function getCardForSession(placeKey) {

    if (!sessionCards[placeKey]) {

      sessionCards[placeKey] =
        drawNextCard(placeKey);

    }

    return sessionCards[placeKey];

  }


  /*
    ========================================
    LIVE CLOCK
    ========================================

    Example:

    Galesburg:: 2026-09-08, 8:41:17 p.m.
  */

  function tick() {

    const place =
      places[activePlace];

    const now =
      new Date();


    const parts =
      new Intl.DateTimeFormat(
        "en-US",
        {

          timeZone:
            place.tz,

          year:
            "numeric",

          month:
            "2-digit",

          day:
            "2-digit",

          hour:
            "numeric",

          minute:
            "2-digit",

          second:
            "2-digit",

          hour12:
            true

        }
      ).formatToParts(now);


    const getPart =
      type =>
        parts.find(
          part =>
            part.type === type
        )?.value || "";


    const year =
      getPart("year");

    const month =
      getPart("month");

    const day =
      getPart("day");

    const hour =
      getPart("hour");

    const minute =
      getPart("minute");

    const second =
      getPart("second");


    const period =
      getPart("dayPeriod") === "AM"
        ? "a.m."
        : "p.m.";


    clock.textContent =
      `${year}-${month}-${day}, ` +
      `${hour}:${minute}:${second} ` +
      `${period}`;

  }


  /*
    ========================================
    LOCATION SWITCH APPEARANCE
    ========================================
  */

  function updatePlaceSwitch() {

    const otherPlace = activePlace === "galesburg" ? "stanford" : "galesburg";
    const currentName = places[activePlace].shortName;
    const otherName = places[otherPlace].shortName;

    placeToggle.textContent = currentName;
    placeToggle.setAttribute("aria-label", `${currentName} — switch to ${otherName}`);

  }


  /*
    ========================================
    RENDER ACTIVE CITY
    ========================================
  */

  function setFlipped(flipped, direction = 0) {
    flipAngle = direction ? flipAngle + direction * 180 : 0;
    postcardInner.style.transform = `rotateY(${flipAngle}deg)`;
    postcard.classList.toggle("is-flipped", flipped);
    postcard.setAttribute("aria-pressed", String(flipped));
    frontFace.setAttribute("aria-hidden", String(flipped));
    backFace.setAttribute("aria-hidden", String(!flipped));
  }

  async function renderPlace() {
    const render = ++renderNumber;
    const place = places[activePlace];
    const selected = getCardForSession(activePlace);

    // Show a new pair only after its image has decoded, and prevent flipping
    // until both faces are ready. Only this city's chosen pair is requested.
    postcard.disabled = true;
    postcard.setAttribute("aria-busy", "true");
    setFlipped(false);
    postcard.setAttribute("aria-label", `Turn ${selected.title} postcard over`);

    frontImage.src = selected.front;
    frontImage.alt = `${selected.title}, vintage linen postcard from ${place.name}`;
    backImage.src = selected.back;
    backImage.alt = `Mailed back of ${selected.title} postcard`;

    updatePlaceSwitch();
    tick();

    const frontReady = frontImage.decode().then(() => true, () => false);
    const backReady = backImage.decode().then(() => true, () => false);

    const frontLoaded = await frontReady;
    if (render !== renderNumber) return;

    if (frontLoaded) postcard.classList.add("has-front");
    else postcard.classList.remove("has-front");

    const backLoaded = await backReady;
    if (render !== renderNumber) return;
    postcard.setAttribute("aria-busy", "false");
    postcard.disabled = !(frontLoaded && backLoaded);
  }


  /*
    ========================================
    SET CITY
    ========================================
  */

  function setPlace(placeKey) {

    if (!places[placeKey]) {
      return;
    }

    activePlace = placeKey;
    postcard.classList.remove("has-front");
    renderPlace();

  }


  /*
    ========================================
    FLIP
    ========================================
  */

  postcard.addEventListener(
    "click",
    event => {
      if (!postcard.disabled) {
        // Keyboard activation has no click position; use the default direction.
        const { left, width } = postcard.getBoundingClientRect();
        const direction = event.detail === 0 || event.clientX < left + width / 2 ? 1 : -1;
        setFlipped(!postcard.classList.contains("is-flipped"), direction);
      }
    }
  );


  /*
    ========================================
    CLOCK LOCATION SELECTOR
    ========================================
  */

  placeToggle.addEventListener("click", () => {
    userSelectedPlace = true;
    setPlace(activePlace === "galesburg" ? "stanford" : "galesburg");
  });


  /*
    ========================================
    DISTANCE
    ========================================
  */

  function distanceKm(
    lat1,
    lon1,
    lat2,
    lon2
  ) {

    const toRad =
      degrees =>
        degrees *
        Math.PI /
        180;


    const R =
      6371;


    const dLat =
      toRad(
        lat2 - lat1
      );


    const dLon =
      toRad(
        lon2 - lon1
      );


    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) ** 2;


    return (
      2 *
      R *
      Math.asin(
        Math.sqrt(a)
      )
    );

  }


  /*
    ========================================
    INITIAL CITY FROM IP
    ========================================

    No browser geolocation permission.

    If the IP lookup fails, Galesburg is the
    quiet fallback.
  */

  // Cache only the selected city, not the visitor's coordinates or IP address.
  const locationCacheKey = "whe-city-lookup-v1";
  const readCachedPlace = () => {
    try {
      const cached = JSON.parse(localStorage.getItem(locationCacheKey));
      if (cached && cached.expires > Date.now() && Object.prototype.hasOwnProperty.call(places, cached.place)) {
        return cached.place;
      }
    } catch { /* Storage may be unavailable in private browsers. */ }
    return null;
  };
  const cachePlace = (place, minutes) => {
    try {
      localStorage.setItem(locationCacheKey, JSON.stringify({ place, expires: Date.now() + minutes * 60000 }));
    } catch { /* The location still works without local storage. */ }
    return place;
  };

  async function determineInitialPlace() {
    const cachedPlace = readCachedPlace();
    if (cachedPlace) return cachedPlace;

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 1800);

    try {

      const response =
        await fetch(
          "https://ipwho.is/",
          { signal: controller.signal }
        );


      if (!response.ok) {
        throw new Error();
      }


      const data =
        await response.json();


      if (
        !data ||
        data.success === false ||
        typeof data.latitude !== "number" ||
        typeof data.longitude !== "number"
      ) {

        return cachePlace("galesburg", 2);

      }


      const galesburg =
        places.galesburg;

      const stanford =
        places.stanford;


      const distanceToGalesburg =
        distanceKm(
          data.latitude,
          data.longitude,
          galesburg.lat,
          galesburg.lon
        );


      const distanceToStanford =
        distanceKm(
          data.latitude,
          data.longitude,
          stanford.lat,
          stanford.lon
        );


      return cachePlace(distanceToStanford < distanceToGalesburg ? "stanford" : "galesburg", 30);


    } catch {

      return cachePlace("galesburg", 2);

    } finally {
      clearTimeout(timeout);
    }

  }


  /*
    ========================================
    START
    ========================================
  */


  async function initialize() {

    // Display a clock immediately, even while the IP lookup runs.
    tick();
    setInterval(tick, 1000);

    // Links from the other pages can open Home at a specific location.
    const requestedPlace = new URLSearchParams(window.location.search).get("place");

    if (requestedPlace && Object.prototype.hasOwnProperty.call(places, requestedPlace)) {
      setPlace(requestedPlace);
      return;
    }

    const initialPlace = await determineInitialPlace();

    // Never override an explicit selection made during the IP lookup.
    if (!userSelectedPlace) {
      setPlace(initialPlace);
    }

  }


  initialize();

})();
