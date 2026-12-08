// BORGERSIDEN: skiftende app-skærme og fade-in af trin

// Tid mellem automatisk skift af app-skærm (ms)
const BORGER_APPSKIFT_INTERVAL = 2500;

// APP-SKÆRME: skifter automatisk og kan styres med klik, prikker og tastatur
function startBorgerAppskift() {
  const appskift = document.querySelector(".borger-appskift");

  if (!appskift) {
    return;
  }

  // Elementer og placeringer
  const skaerme = Array.from(appskift.querySelectorAll(".borger-appskift-skaerm"));
  const prikker = Array.from(appskift.querySelectorAll(".borger-appskift-prik"));
  const kontrol = appskift.querySelector(".borger-appskift-kontrol");
  const placeringer = ["midte", "hoejre", "venstre"];

  if (!kontrol || skaerme.length !== placeringer.length || prikker.length !== skaerme.length) {
    return;
  }

  // Tilstand: aktiv skærm, synlighed og timer
  const antal = skaerme.length;
  const kanObservere = "IntersectionObserver" in window;
  const reduceretBevaegelse = window.matchMedia("(prefers-reduced-motion: reduce)");
  const startindeks = skaerme.findIndex(
    skaerm => skaerm.getAttribute("aria-pressed") === "true"
  );

  let aktiv = Math.max(0, startindeks);
  let synlig = !kanObservere;
  let timer;

  // Viser en skærm og opdaterer placering og aria-pressed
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

  // Starter eller stopper automatisk skift
  function opdaterLoop() {
    window.clearInterval(timer);

    if (synlig && !document.hidden && !reduceretBevaegelse.matches) {
      timer = window.setInterval(() => {
        visSkaerm((aktiv + 1) % antal);
      }, BORGER_APPSKIFT_INTERVAL);
    }
  }

  // Brugervalg af skærm
  function vaelgSkaerm(indeks) {
    visSkaerm(indeks);
    opdaterLoop();
  }

  // Klik på skærme og prikker
  skaerme.forEach((skaerm, indeks) => {
    skaerm.addEventListener("click", () => vaelgSkaerm(indeks));
    prikker[indeks].addEventListener("click", () => vaelgSkaerm(indeks));
  });

  // Tastaturstyring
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

  // Pause når sektionen ikke er synlig
  if (kanObservere) {
    const synligGraense = 0.25;

    const observer = new IntersectionObserver(([entry]) => {
      synlig = entry.intersectionRatio >= synligGraense;
      opdaterLoop();
    }, { threshold: synligGraense });

    observer.observe(appskift);
  }

  // Pause ved skjult fane eller ændret bevægelsesindstilling
  document.addEventListener("visibilitychange", opdaterLoop);
  reduceretBevaegelse.addEventListener("change", opdaterLoop);

  // Opstart
  kontrol.hidden = false;
  visSkaerm(aktiv);
  opdaterLoop();
}

// TRIN: de fire adgangstrin fader ind ét ad gangen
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

  // Viser hvert trin, når det er synligt, med pause mellem trinene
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

// OPSTART
startBorgerAppskift();
startBorgerTrinAnimation();
