const APPSKIFT_INTERVAL = 2500;

function startEffektTaellere() {
  const talgruppe = document.querySelector(".laege-effekt-tal");

  if (
    !talgruppe ||
    !("IntersectionObserver" in window) ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    return;
  }

  const taellere = Array.from(
    talgruppe.querySelectorAll("[data-effekt-tal]"),
    element => ({
      element,
      slutvaerdi: Number(element.textContent)
    })
  );

  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) {
      return;
    }

    observer.disconnect();

    taellere.forEach(({ element }) => {
      element.textContent = "0";
    });

    const varighed = 2200;
    const starttid = performance.now();

    function opdaterTal(nu) {
      const fremdrift = Math.min((nu - starttid) / varighed, 1);

      taellere.forEach(({ element, slutvaerdi }) => {
        element.textContent = String(Math.round(slutvaerdi * fremdrift));
      });

      if (fremdrift < 1) {
        requestAnimationFrame(opdaterTal);
      }
    }

    requestAnimationFrame(opdaterTal);
  }, { threshold: 0.25 });

  observer.observe(talgruppe);
}

function startHenvisningsAnimation() {
  const trinliste = document.querySelector(".laege-henvisning-trin");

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

function startFaqAnimation() {
  const spoergsmaal = document.querySelectorAll(".laege-faq-punkt");
  const reduceretBevaegelse = window.matchMedia("(prefers-reduced-motion: reduce)");

  spoergsmaal.forEach(punkt => {
    const overskrift = punkt.querySelector("summary");
    let animation;
    let lukker = false;

    overskrift.addEventListener("click", event => {
      if (typeof punkt.animate !== "function") {
        return;
      }

      event.preventDefault();

      const skalAabne = lukker || !punkt.open;
      const starthoejde = punkt.getBoundingClientRect().height;

      animation?.cancel();
      punkt.open = skalAabne;

      if (reduceretBevaegelse.matches) {
        lukker = false;
        punkt.classList.remove("animerer");
        return;
      }

      // Mål den højde, punktet skal ende på.
      const sluthoejde = punkt.getBoundingClientRect().height;

      // Hold svaret synligt, mens højden animeres ned ved lukning.
      punkt.open = true;
      lukker = !skalAabne;
      punkt.classList.add("animerer");

      animation = punkt.animate(
        [
          { height: `${starthoejde}px` },
          { height: `${sluthoejde}px` }
        ],
        {
          duration: 350,
          easing: "ease-in-out"
        }
      );

      animation.onfinish = () => {
        punkt.open = skalAabne;
        punkt.classList.remove("animerer");
        lukker = false;
        animation = undefined;
      };
    });
  });
}

function startAppskift() {
  const appskift = document.querySelector(".laege-appskift");

  if (!appskift) {
    return;
  }

  const skaerme = Array.from(appskift.querySelectorAll(".laege-appskift-skaerm"));
  const prikker = Array.from(appskift.querySelectorAll(".laege-appskift-prik"));
  const kontrol = appskift.querySelector(".laege-appskift-kontrol");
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
      }, APPSKIFT_INTERVAL);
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

startEffektTaellere();
startHenvisningsAnimation();
startFaqAnimation();
startAppskift();