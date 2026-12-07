// Borgersiden: skiftende app-skærme og fade-in af de fire trin i "Sådan får du adgang til SelfBack"

// Tid mellem automatisk skift af app-skærm (ms)
const BORGER_APPSKIFT_INTERVAL = 2500;

// Skifter automatisk app-skærm hvert 2,5 sekund, og lader brugeren vælge med klik, prikker og tastatur
function startBorgerAppskift() {
  const appskift = document.querySelector(".borger-appskift");

  if (!appskift) {
    return;
  }

  // Henter skærme, prikker og kontrol; stopper hvis markup ikke passer (3 skærme og 3 prikker)
  const skaerme = Array.from(appskift.querySelectorAll(".borger-appskift-skaerm"));
  const prikker = Array.from(appskift.querySelectorAll(".borger-appskift-prik"));
  const kontrol = appskift.querySelector(".borger-appskift-kontrol");
  const placeringer = ["midte", "hoejre", "venstre"];

  if (!kontrol || skaerme.length !== placeringer.length || prikker.length !== skaerme.length) {
    return;
  }

  // Tilstand: aktiv skærm, om sektionen er synlig, og timer til autoskift
  const antal = skaerme.length;
  const kanObservere = "IntersectionObserver" in window;
  const reduceretBevaegelse = window.matchMedia("(prefers-reduced-motion: reduce)");
  const startindeks = skaerme.findIndex(
    skaerm => skaerm.getAttribute("aria-pressed") === "true"
  );

  let aktiv = Math.max(0, startindeks);
  let synlig = !kanObservere;
  let timer;

  // Sætter placering (midte/højre/venstre) og aria-pressed ud fra den aktive skærm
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

  // Starter/stopper autoskift: kun når sektionen er synlig, fanen er aktiv og bevægelse er tilladt
  function opdaterLoop() {
    window.clearInterval(timer);

    if (synlig && !document.hidden && !reduceretBevaegelse.matches) {
      timer = window.setInterval(() => {
        visSkaerm((aktiv + 1) % antal);
      }, BORGER_APPSKIFT_INTERVAL);
    }
  }

  // Brugervalg af skærm: viser den og genstarter timeren
  function vaelgSkaerm(indeks) {
    visSkaerm(indeks);
    opdaterLoop();
  }

  // Klik på skærm eller prik vælger skærmen
  skaerme.forEach((skaerm, indeks) => {
    skaerm.addEventListener("click", () => vaelgSkaerm(indeks));
    prikker[indeks].addEventListener("click", () => vaelgSkaerm(indeks));
  });

  // Tastaturstyring: pile skifter, Home/End går til første/sidste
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

    // Flytter fokus til den valgte knap (prik eller skærm)
    const knapper = prikker.includes(event.target) ? prikker : skaerme;
    knapper[indeks].focus();
  });

  // Pauser autoskift, når under 25 % af sektionen er synlig
  if (kanObservere) {
    const synligGraense = 0.25;

    const observer = new IntersectionObserver(([entry]) => {
      synlig = entry.intersectionRatio >= synligGraense;
      opdaterLoop();
    }, { threshold: synligGraense });

    observer.observe(appskift);
  }

  // Pauser også ved skjult fane eller ændret bevægelsesindstilling
  document.addEventListener("visibilitychange", opdaterLoop);
  reduceretBevaegelse.addEventListener("change", opdaterLoop);

  // Viser kontrollen (skjult uden JS) og starter
  kontrol.hidden = false;
  visSkaerm(aktiv);
  opdaterLoop();
}

// Får trinene til at fade ind ét ad gangen, når de kommer ind i synsfeltet
function startBorgerTrinAnimation() {
  const trinliste = document.querySelector(".borger-steps");

  // Stopper, hvis listen mangler, IntersectionObserver ikke findes, eller bevægelse er slået fra
  if (
    !trinliste ||
    !("IntersectionObserver" in window) ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    return;
  }

  // Hvert trin får klassen er-synligt, når 30 % er i syne, med 520 ms mellem trinene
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

  // Skjuler trinene (via CSS) og observerer hvert trin
  trinliste.classList.add("har-indfading");
  trin.forEach(element => observer.observe(element));
}

// Starter borgersidens effekter
startBorgerAppskift();
startBorgerTrinAnimation();
