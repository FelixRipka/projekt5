const BORGER_APPSKIFT_INTERVAL = 2500;

/* Appskærme: automatisk skift, knapper og tastaturstyring. */
function startBorgerAppskift() {
  const appskift = document.querySelector(".borger-appskift");

  if (!appskift) {
    return;
  }

  const skaerme = Array.from(appskift.querySelectorAll(".borger-appskift-skaerm"));
  const prikker = Array.from(appskift.querySelectorAll(".borger-appskift-prik"));
  const kontrol = appskift.querySelector(".borger-appskift-kontrol");
  const placeringer = ["midte", "hoejre", "venstre"];

  if (!kontrol || skaerme.length !== placeringer.length || prikker.length !== skaerme.length) {
    return;
  }

  const antal = skaerme.length;
  const kanObservere = "IntersectionObserver" in window;
  const reduceretBevaegelse = window.matchMedia("(prefers-reduced-motion: reduce)");
  const startindeks = skaerme.findIndex(
    skaerm => skaerm.getAttribute("aria-pressed") === "true"
  );

  let aktiv = Math.max(0, startindeks);
  let synlig = !kanObservere;
  let timer;

  function visSkaerm(indeks) {
    aktiv = indeks;

    for (let i = 0; i < antal; i += 1) {
      const placering = (i - aktiv + antal) % antal;
      const erAktiv = String(i === aktiv);

      skaerme[i].dataset.placering = placeringer[placering];
      skaerme[i].setAttribute("aria-pressed", erAktiv);
      prikker[i].setAttribute("aria-pressed", erAktiv);
    }
  }

  function opdaterLoop() {
    window.clearInterval(timer);

    if (synlig && !document.hidden && !reduceretBevaegelse.matches) {
      timer = window.setInterval(() => {
        visSkaerm((aktiv + 1) % antal);
      }, BORGER_APPSKIFT_INTERVAL);
    }
  }

  function vaelgSkaerm(indeks) {
    visSkaerm(indeks);
    opdaterLoop();
  }

  skaerme.forEach((skaerm, indeks) => {
    skaerm.addEventListener("click", () => vaelgSkaerm(indeks));
    prikker[indeks].addEventListener("click", () => vaelgSkaerm(indeks));
  });

  appskift.addEventListener("keydown", event => {
    let indeks;

    switch (event.key) {
      case "ArrowLeft":
        indeks = (aktiv - 1 + antal) % antal;
        break;
      case "ArrowRight":
        indeks = (aktiv + 1) % antal;
        break;
      case "Home":
        indeks = 0;
        break;
      case "End":
        indeks = antal - 1;
        break;
      default:
        return;
    }

    event.preventDefault();
    vaelgSkaerm(indeks);

    const knapper = prikker.includes(event.target) ? prikker : skaerme;
    knapper[indeks].focus();
  });

  if (kanObservere) {
    const synligGraense = 0.25;

    const observer = new IntersectionObserver(([entry]) => {
      synlig = entry.intersectionRatio >= synligGraense;
      opdaterLoop();
    }, { threshold: synligGraense });

    observer.observe(appskift);
  }

  document.addEventListener("visibilitychange", opdaterLoop);
  reduceretBevaegelse.addEventListener("change", opdaterLoop);

  kontrol.hidden = false;
  visSkaerm(aktiv);
  opdaterLoop();
}

/* Trin: fade ind i rækkefølge, når de kommer ind i synsfeltet. */
function startBorgerTrinAnimation() {
  const trinliste = document.querySelector(".borger-steps");

  if (
    !trinliste ||
    !("IntersectionObserver" in window) ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    return;
  }

  const trin = Array.from(trinliste.children);
  const synligGraense = 0.3;
  const tidMellemTrin = 520;
  let naesteStart = 0;

  const observer = new IntersectionObserver((entries) => {
    const synligeTrin = entries
      .filter(entry => entry.intersectionRatio >= synligGraense)
      .sort((a, b) => trin.indexOf(a.target) - trin.indexOf(b.target));

    synligeTrin.forEach(({ target }) => {
      observer.unobserve(target);

      const nu = performance.now();
      const start = Math.max(nu, naesteStart);
      naesteStart = start + tidMellemTrin;

      window.setTimeout(() => {
        target.classList.add("er-synligt");
      }, start - nu);
    });
  }, { threshold: synligGraense });

  trinliste.classList.add("har-indfading");
  trin.forEach(element => observer.observe(element));
}

/* Start borgersidens effekter. */
startBorgerAppskift();
startBorgerTrinAnimation();
