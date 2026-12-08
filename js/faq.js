// FAQ: åbner og lukker spørgsmål med en blød højdeanimation

// DATA OG TÆLLERE
const faqKategorier = ["Borger", "Læge", "Klinik"];

const faqStatistik = {
    antalKategorier: faqKategorier.length
};

let faqAntalInteraktioner = 0;

// ANIMATION: sætter klik og animation op på hvert FAQ-punkt
function startFaqAnimation() {

    const spoergsmaal = document.querySelectorAll(".faq-punkt");
    const reduceretBevaegelse = window.matchMedia("(prefers-reduced-motion: reduce)");

    for (const kategori of faqKategorier) {
        console.log(kategori);
    }

    spoergsmaal.forEach(punkt => {

        const overskrift = punkt.querySelector("summary");

        let animation;
        let lukker = false;

        // Klik på spørgsmålet åbner eller lukker det
        overskrift.addEventListener("click", event => {

            faqAntalInteraktioner += 1;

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

            const hoejdeForskel = Math.abs(sluthoejde - starthoejde);
            const pixelPrSekund = (hoejdeForskel / 350) * 1000;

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

                if (
                    faqAntalInteraktioner > 0 &&
                    faqStatistik.antalKategorier === faqKategorier.length
                ) {
                    console.log("FAQ aktiv", Math.round(pixelPrSekund), "px/s");
                }
            };
        });
    });
}

// OPSTART
startFaqAnimation();