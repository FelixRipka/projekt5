(() => {
  const liste = document.querySelector("#laege-fordele-kortliste");
  if (!liste) return;

  const originaleKort = Array.from(liste.children);
  const mobil = window.matchMedia("(max-width: 640px)");
  const mindreBevaegelse = window.matchMedia("(prefers-reduced-motion: reduce)");
  let kort = originaleKort;
  let traek = null;
  let loopTimer;
  let originalStart = 0;
  let cyklusLaengde = 0;

  function kortposition(element) {
    return element.offsetLeft - kort[0].offsetLeft;
  }

  function aktivtKort() {
    return kort.reduce((naermeste, element, indeks) => {
      const afstand = Math.abs(kortposition(element) - liste.scrollLeft);
      return afstand < naermeste.afstand ? { indeks, afstand } : naermeste;
    }, { indeks: 0, afstand: Infinity }).indeks;
  }

  function gaaTilKort(indeks) {
    const gyldigtIndeks = Math.max(0, Math.min(indeks, kort.length - 1));
    liste.scrollTo({
      left: kortposition(kort[gyldigtIndeks]),
      behavior: mindreBevaegelse.matches ? "auto" : "smooth"
    });
  }

  function lavKlon(element) {
    const klon = element.cloneNode(true);
    klon.setAttribute("aria-hidden", "true");
    klon.setAttribute("inert", "");
    klon.dataset.karruselKlon = "";
    return klon;
  }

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

  liste.addEventListener("keydown", (event) => {
    if (!mobil.matches || event.target !== liste) return;
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;

    event.preventDefault();
    gaaTilKort(aktivtKort() + (event.key === "ArrowRight" ? 1 : -1));
  });

  liste.addEventListener("pointerdown", (event) => {
    if (!mobil.matches || event.pointerType !== "mouse" || event.button !== 0) return;

    traek = { id: event.pointerId, x: event.clientX, start: liste.scrollLeft };
    liste.setPointerCapture(event.pointerId);
    liste.classList.add("er-under-traek");
    event.preventDefault();
  });

  liste.addEventListener("pointermove", (event) => {
    if (traek?.id !== event.pointerId) return;

    liste.scrollLeft = traek.start + traek.x - event.clientX;
  });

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

  liste.addEventListener("scroll", planlaLoop, { passive: true });
  liste.addEventListener("lostpointercapture", afslutTraek);
  mobil.addEventListener("change", opdaterKarrusel);
  window.addEventListener("resize", () => {
    if (mobil.matches) opdaterKarrusel();
  });
  opdaterKarrusel();
})();
