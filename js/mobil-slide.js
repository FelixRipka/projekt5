// Forsiden: telefonbilledet i heroen glider ind nedefra ved sideindlæsning

// Finder billedets container og spørger, om brugeren har slået "reducer bevægelse" til i sit system
const heroBillede = document.querySelector(".hero-image");
const reduceretBevaegelse = window.matchMedia("(prefers-reduced-motion: reduce)");

// Hvis bevægelse er tilladt: sæt billedet langt nede og lad det glide op (CSS står for selve overgangen)
if (heroBillede && !reduceretBevaegelse.matches) {
  const telefon = heroBillede.querySelector(".hero-phone-image");

  // Sætter startpositionen uden overgang og tvinger den tegnet, så billedet ikke først glider nedad
  if (telefon) telefon.style.transition = "none";
  heroBillede.style.setProperty("--phone-offset", "600px");
  if (telefon) {
    telefon.getBoundingClientRect();
    telefon.style.transition = "";
  }

  // Glider billedet op til normal position (efter to billedopdateringer, så startpositionen er tegnet)
  const glidInd = () => {
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        heroBillede.style.setProperty("--phone-offset", "0px");
      });
    });
  };

  if (!telefon || telefon.complete) {
    glidInd();
  } else {
    telefon.addEventListener("load", glidInd, { once: true });
    telefon.addEventListener("error", glidInd, { once: true });
  }
}
