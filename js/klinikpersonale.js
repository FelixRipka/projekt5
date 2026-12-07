// Klinikpersonale-siden: forløbets fem trin tones ind ét ad gangen, når de scrolles ind i synsfeltet

// Sætter fade-in op for forløbet
function startClinicProcessAnimation() {
  const proces = document.querySelector(".clinic-process");

  // Stopper, hvis sektionen mangler, browseren ikke understøtter IntersectionObserver, eller brugeren vil have mindre bevægelse
  if (
    !proces ||
    !("IntersectionObserver" in window) ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    return;
  }

  // Henter listen med kort og de tilhørende tal
  const kortliste = proces.querySelector(".clinic-process__cards");
  const kort = Array.from(proces.querySelectorAll(".clinic-process__card"));
  const tal = Array.from(proces.querySelectorAll(".clinic-process__number"));

  if (!kortliste || kort.length === 0) {
    return;
  }

  const tidMellemTrin = 520;
  let animationStartet = false;

  // Viser trin for trin ved at give kort og tal klassen er-synligt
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

  // Starter animationen én gang, når 30 % af listen er synlig
  const observer = new IntersectionObserver(([entry]) => {
    if (entry.isIntersecting && !animationStartet) {
      animationStartet = true;
      observer.disconnect();
      visTrinSekventielt(0);
    }
  }, { threshold: 0.3 });

  // Skjuler trinene (via CSS) og begynder at observere listen
  kortliste.classList.add("har-indfading");
  observer.observe(kortliste);
}

// Starter forløbsanimationen
startClinicProcessAnimation();
