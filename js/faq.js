// FAQ på borger-, klinik- og lægesiden: åbner og lukker spørgsmål (details) med en glidende højdeanimation

// Sætter animation op på alle .faq-punkt
function startFaqAnimation() {
  const spoergsmaal = document.querySelectorAll(".faq-punkt");
  const reduceretBevaegelse = window.matchMedia("(prefers-reduced-motion: reduce)");

  spoergsmaal.forEach(punkt => {
    const overskrift = punkt.querySelector("summary");
    let animation;
    let lukker = false;

    // Overtager klikket på summary, så åbning/lukning kan animeres
    overskrift.addEventListener("click", event => {
      // Browsere uden Web Animations bruger standardadfærden
      if (typeof punkt.animate !== "function") {
        return;
      }

      event.preventDefault();

      // Skal punktet åbnes eller lukkes, og hvor højt er det nu?
      const skalAabne = lukker || !punkt.open;
      const starthoejde = punkt.getBoundingClientRect().height;

      animation?.cancel();
      punkt.open = skalAabne;

      // Uden animation ved reduceret bevægelse
      if (reduceretBevaegelse.matches) {
        lukker = false;
        punkt.classList.remove("animerer");
        return;
      }

      // Måler sluthøjden og animerer fra start- til sluthøjde
      const sluthoejde = punkt.getBoundingClientRect().height;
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

      // Når animationen er færdig, sættes den endelige tilstand
      animation.onfinish = () => {
        punkt.open = skalAabne;
        punkt.classList.remove("animerer");
        lukker = false;
        animation = undefined;
      };
    });
  });
}

// Starter FAQ-animationen
startFaqAnimation();
