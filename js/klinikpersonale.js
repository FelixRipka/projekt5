// FAQ – åbne og lukke spørgsmål

const faqQuestions = document.querySelectorAll(
    ".clinic-faq__question"
);

faqQuestions.forEach((question) => {

    question.addEventListener("click", () => {

        const answer = question.nextElementSibling;
        const isOpen =
            question.getAttribute("aria-expanded") === "true";

        question.setAttribute("aria-expanded", !isOpen);
        answer.hidden = isOpen;

        const icon = question.querySelector(".clinic-faq__icon");

        icon.textContent = isOpen ? "+" : "−";

    });

});


function startFaqAnimation() {
  const spoergsmaal = document.querySelectorAll(".klinikpersonale-faq-punkt");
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