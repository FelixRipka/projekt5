// KLINIKPERSONALESIDEN: forløbets fem trin fader ind ét ad gangen

// FORLØBSANIMATION: viser kort og tal i rækkefølge, når forløbet scrolles ind i syne
function startClinicProcessAnimation() {
  const proces = document.querySelector(".clinic-process");

  if (
    !proces ||
    !("IntersectionObserver" in window) ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    return;
  }

  // Elementer: kortliste, kort og tal
  const kortliste = proces.querySelector(".clinic-process__cards");
  const kort = Array.from(proces.querySelectorAll(".clinic-process__card"));
  const tal = Array.from(proces.querySelectorAll(".clinic-process__number"));

  if (!kortliste || kort.length === 0) {
    return;
  }

  const tidMellemTrin = 520;
  let animationStartet = false;

  // Viser ét trin ad gangen
  function visTrinSekventielt(indeks) {
    if (indeks >= kort.length) {
      return;
    }

    window.setTimeout(() => {
      kort[indeks].classList.add("er-synligt");
      tal[indeks]?.classList.add("er-synligt");
      visTrinSekventielt(indeks + 1);
    }, indeks === 0 ? 0 : tidMellemTrin);
  }

  // Starter animationen én gang, når listen er synlig
  const observer = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting && !animationStartet) {
      animationStartet = true;
      observer.disconnect();
      visTrinSekventielt(0);
    }
  }, { threshold: 0.3 });

  kortliste.classList.add("har-indfading");
  observer.observe(kortliste);
}

// OPSTART
startClinicProcessAnimation();
