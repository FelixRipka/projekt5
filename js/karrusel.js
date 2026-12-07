// Lægesiden: kortlisten "fordele" bliver en uendelig karrusel på mobil (træk med mus, piletaster, kloner af kortene)
(() => {
  // Finder listen; stopper på sider uden den
  const liste = document.querySelector("#laege-fordele-kortliste");
  if (!liste) return;

  // Tilstand: kort (inkl. kloner), mobilvisning, musetræk, loop-timer og målinger af cyklussen
  const originaleKort = Array.from(liste.children);
  const mobil = window.matchMedia("(max-width: 640px)");
  const mindreBevaegelse = window.matchMedia("(prefers-reduced-motion: reduce)");
  let kort = originaleKort;
  let traek = null;
  let loopTimer;
  let originalStart = 0;
  let cyklusLaengde = 0;

  // Kortets placering i listen i forhold til første kort
  function kortposition(element) {
    return element.offsetLeft - kort[0].offsetLeft;
  }

  // Finder det kort, der ligger tættest på den aktuelle scrollposition
  function aktivtKort() {
    return kort.reduce((naermeste, element, indeks) => {
      const afstand = Math.abs(kortposition(element) - liste.scrollLeft);
      return afstand < naermeste.afstand ? { indeks, afstand } : naermeste;
    }, { indeks: 0, afstand: Infinity }).indeks;
  }

  // Scroller til et bestemt kort (blødt, medmindre bevægelse er slået fra)
  function gaaTilKort(indeks) {
    const gyldigtIndeks = Math.max(0, Math.min(indeks, kort.length - 1));
    liste.scrollTo({
      left: kortposition(kort[gyldigtIndeks]),
      behavior: mindreBevaegelse.matches ? "auto" : "smooth"
    });
  }

  // Laver en skjult, ikke-fokuserbar kopi af et kort til det uendelige loop
  function lavKlon(element) {
    const klon = element.cloneNode(true);
    klon.setAttribute("aria-hidden", "true");
    klon.setAttribute("inert", "");
    klon.dataset.karruselKlon = "";
    return klon;
  }

  // Bygger karrusellen op: fjerner gamle kloner og tilføjer kloner før og efter kortene på mobil
  function opdaterKarrusel() {
    window.clearTimeout(loopTimer);
    liste.querySelectorAll("[data-karrusel-klon]").forEach(klon => klon.remove());
    liste.scrollLeft = 0;
    kort = originaleKort;
    originalStart = 0;
    cyklusLaengde = 0;

    if (!mobil.matches || originaleKort.length < 2) {
      liste.removeAttribute("tabindex");
      return;
    }

    const foerKloner = document.createDocumentFragment();
    const efterKloner = document.createDocumentFragment();
    const foersteEfterKlon = lavKlon(originaleKort[0]);

    originaleKort.forEach(element => {
      foerKloner.append(lavKlon(element));
      efterKloner.append(element === originaleKort[0] ? foersteEfterKlon : lavKlon(element));
    });

    liste.prepend(foerKloner);
    liste.append(efterKloner);
    kort = Array.from(liste.children);
    originalStart = kortposition(originaleKort[0]);
    cyklusLaengde = foersteEfterKlon.offsetLeft - originaleKort[0].offsetLeft;
    liste.scrollLeft = originalStart;
    liste.tabIndex = 0;
  }

  // Efter endt scroll hoppes usynligt tilbage til de originale kort, så loopet virker uendeligt
  function planlaLoop() {
    window.clearTimeout(loopTimer);

    if (!mobil.matches || !cyklusLaengde) return;

    loopTimer = window.setTimeout(() => {
      if (traek) return;

      if (liste.scrollLeft < originalStart) {
        liste.scrollLeft += cyklusLaengde;
      } else if (liste.scrollLeft >= originalStart + cyklusLaengde) {
        liste.scrollLeft -= cyklusLaengde;
      }
    }, 120);
  }

  // Piletaster flytter ét kort ad gangen
  liste.addEventListener("keydown", (event) => {
    if (!mobil.matches || event.target !== liste) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;

    event.preventDefault();
    gaaTilKort(aktivtKort() + (event.key === "ArrowRight" ? 1 : -1));
  });

  // Musetræk: starter ved museknap nede
  liste.addEventListener("pointerdown", (event) => {
    if (!mobil.matches || event.pointerType !== "mouse" || event.button !== 0) return;

    traek = { id: event.pointerId, x: event.clientX, start: liste.scrollLeft };
    liste.setPointerCapture(event.pointerId);
    liste.classList.add("er-under-traek");
    event.preventDefault();
  });

  // Musetræk: scroller listen mens musen bevæges
  liste.addEventListener("pointermove", (event) => {
    if (traek?.id !== event.pointerId) return;

    liste.scrollLeft = traek.start + traek.x - event.clientX;
  });

  // Musetræk: slutter og lander på nærmeste kort
  function afslutTraek(event) {
    if (traek?.id !== event.pointerId) return;

    const indeks = mobil.matches ? aktivtKort() : 0;
    traek = null;
    liste.classList.remove("er-under-traek");
    if (mobil.matches) {
      gaaTilKort(indeks);
      planlaLoop();
    }
  }

  // Kobler loop, træk-afslutning og skift mellem mobil/desktop på, og starter karrusellen
  liste.addEventListener("scroll", planlaLoop, { passive: true });
  liste.addEventListener("lostpointercapture", afslutTraek);
  mobil.addEventListener("change", opdaterKarrusel);
  window.addEventListener("resize", () => {
    if (mobil.matches) opdaterKarrusel();
  });
  opdaterKarrusel();
})();
