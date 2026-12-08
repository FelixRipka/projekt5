// LÆGESIDEN: kortlisten "fordele" bliver en uendelig karrusel på mobil

// Indstillinger
const KARRUSEL_MOBIL_BREDDE = 640;
const KARRUSEL_LOOP_FORSINKELSE = 120;

// Elementer og medieforespørgsler
const karruselListe = document.querySelector("#laege-fordele-kortliste");
const karruselMobil = window.matchMedia(`(max-width: ${KARRUSEL_MOBIL_BREDDE}px)`);
const karruselMindreBevaegelse = window.matchMedia("(prefers-reduced-motion: reduce)");

const karruselOriginaleKort = karruselListe ? Array.from(karruselListe.children) : [];

// Tilstand
let karruselKort = karruselOriginaleKort;
let karruselTraek = null;
let karruselLoopTimer;
let karruselHarKloner = false;
let karruselOriginalStart = 0;
let karruselCyklusLaengde = 0;

// Kortets placering i forhold til første kort
function kortposition(element) {
  return element.offsetLeft - karruselKort[0].offsetLeft;
}

// Finder det kort, der ligger tættest på scrollpositionen
function aktivtKort() {
  let naermesteIndeks = 0;
  let mindsteAfstand = Infinity;

  for (let indeks = 0; indeks < karruselKort.length; indeks++) {
    const afstand = Math.abs(kortposition(karruselKort[indeks]) - karruselListe.scrollLeft);

    if (afstand < mindsteAfstand) {
      mindsteAfstand = afstand;
      naermesteIndeks = indeks;
    }
  }

  return naermesteIndeks;
}

// Scroller til et bestemt kort
function gaaTilKort(indeks) {
  const gyldigtIndeks = Math.max(0, Math.min(indeks, karruselKort.length - 1));

  karruselListe.scrollTo({
    left: kortposition(karruselKort[gyldigtIndeks]),
    behavior: karruselMindreBevaegelse.matches ? "auto" : "smooth"
  });
}

// Laver en skjult kopi af et kort til det uendelige loop
function lavKlon(element) {
  const klon = element.cloneNode(true);
  klon.setAttribute("aria-hidden", "true");
  klon.setAttribute("inert", "");
  klon.dataset.karruselKlon = "";
  return klon;
}

// Bygger karrusellen op (på mobil tilføjes kloner før og efter kortene)
function opdaterKarrusel() {
  window.clearTimeout(karruselLoopTimer);
  karruselListe.querySelectorAll("[data-karrusel-klon]").forEach(klon => klon.remove());
  karruselListe.scrollLeft = 0;
  karruselKort = karruselOriginaleKort;
  karruselHarKloner = false;
  karruselOriginalStart = 0;
  karruselCyklusLaengde = 0;

  if (!karruselMobil.matches || karruselOriginaleKort.length < 2) {
    karruselListe.removeAttribute("tabindex");
    return;
  }

  const foerKloner = document.createDocumentFragment();
  const efterKloner = document.createDocumentFragment();
  const foersteEfterKlon = lavKlon(karruselOriginaleKort[0]);

  karruselOriginaleKort.forEach(element => {
    foerKloner.append(lavKlon(element));
    efterKloner.append(element === karruselOriginaleKort[0] ? foersteEfterKlon : lavKlon(element));
  });

  karruselListe.prepend(foerKloner);
  karruselListe.append(efterKloner);
  karruselKort = Array.from(karruselListe.children);
  karruselHarKloner = true;
  karruselOriginalStart = kortposition(karruselOriginaleKort[0]);
  karruselCyklusLaengde = foersteEfterKlon.offsetLeft - karruselOriginaleKort[0].offsetLeft;
  karruselListe.scrollLeft = karruselOriginalStart;
  karruselListe.tabIndex = 0;
}

// Hopper usynligt tilbage til de originale kort, så loopet virker uendeligt
function planlaLoop() {
  window.clearTimeout(karruselLoopTimer);

  if (!karruselMobil.matches || !karruselHarKloner) return;

  karruselLoopTimer = window.setTimeout(() => {
    if (karruselTraek !== null) return;

    if (karruselListe.scrollLeft < karruselOriginalStart) {
      karruselListe.scrollLeft += karruselCyklusLaengde;
    } else if (karruselListe.scrollLeft >= karruselOriginalStart + karruselCyklusLaengde) {
      karruselListe.scrollLeft -= karruselCyklusLaengde;
    }
  }, KARRUSEL_LOOP_FORSINKELSE);
}

// TASTATUR: piletaster flytter ét kort ad gangen
function haandterTaster(event) {
  if (!karruselMobil.matches || event.target !== karruselListe) return;

  let skridt = 0;

  switch (event.key) {
    case "ArrowLeft":
      skridt = -1;
      break;
    case "ArrowRight":
      skridt = 1;
      break;
    default:
      return;
  }

  event.preventDefault();
  gaaTilKort(aktivtKort() + skridt);
}

// MUSETRÆK: start
function startTraek(event) {
  if (!karruselMobil.matches || event.pointerType !== "mouse" || event.button !== 0) return;

  karruselTraek = { id: event.pointerId, x: event.clientX, start: karruselListe.scrollLeft };
  karruselListe.setPointerCapture(event.pointerId);
  karruselListe.classList.add("er-under-traek");
  event.preventDefault();
}

// MUSETRÆK: bevægelse
function flytTraek(event) {
  if (karruselTraek === null || karruselTraek.id !== event.pointerId) return;

  karruselListe.scrollLeft = karruselTraek.start + karruselTraek.x - event.clientX;
}

// MUSETRÆK: slut (listen lander på nærmeste kort)
function afslutTraek(event) {
  if (karruselTraek === null || karruselTraek.id !== event.pointerId) return;

  const indeks = karruselMobil.matches ? aktivtKort() : 0;
  karruselTraek = null;
  karruselListe.classList.remove("er-under-traek");

  if (karruselMobil.matches) {
    gaaTilKort(indeks);
    planlaLoop();
  }
}

// OPSTART: kobler events på og bygger karrusellen
function startKarrusel() {
  karruselListe.addEventListener("keydown", haandterTaster);
  karruselListe.addEventListener("pointerdown", startTraek);
  karruselListe.addEventListener("pointermove", flytTraek);
  karruselListe.addEventListener("lostpointercapture", afslutTraek);
  karruselListe.addEventListener("scroll", planlaLoop, { passive: true });

  karruselMobil.addEventListener("change", opdaterKarrusel);
  window.addEventListener("resize", () => {
    if (karruselMobil.matches) opdaterKarrusel();
  });

  opdaterKarrusel();
}

// Starter kun på sider, hvor listen findes
if (karruselListe) {
  startKarrusel();
}
