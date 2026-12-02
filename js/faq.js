function startFaqAnimation() {
  const spoergsmaal = document.querySelectorAll(".faq-punkt");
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

      animation.onfinish = () => {
        punkt.open = skalAabne;
        punkt.classList.remove("animerer");
        lukker = false;
        animation = undefined;
      };
    });
  });
}

startFaqAnimation();
