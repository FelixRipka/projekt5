// FORSIDEN: telefonbilledet i heroen glider ind nedefra

// Elementer og indstilling for reduceret bevægelse
const heroBillede = document.querySelector(".hero-image");
const reduceretBevaegelse = window.matchMedia("(prefers-reduced-motion: reduce)");

// Indgangsanimation (springes over ved reduceret bevægelse)
if (heroBillede && !reduceretBevaegelse.matches) {
  const telefon = heroBillede.querySelector(".hero-phone-image");

  // Startposition uden overgang
  if (telefon) telefon.style.transition = "none";
  heroBillede.style.setProperty("--phone-offset", "600px");
  if (telefon) {
    telefon.getBoundingClientRect();
    telefon.style.transition = "";
  }

  // Glider billedet op til normal position
  const glidInd = () => {
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        heroBillede.style.setProperty("--phone-offset", "0px");
      });
    });
  };

  // Starter når billedet er indlæst
  if (!telefon || telefon.complete) {
    glidInd();
  } else {
    telefon.addEventListener("load", glidInd, { once: true });
    telefon.addEventListener("error", glidInd, { once: true });
  }
}
