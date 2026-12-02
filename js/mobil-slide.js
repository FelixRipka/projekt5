const heroBillede = document.querySelector(".hero-image");
const reduceretBevaegelse = window.matchMedia("(prefers-reduced-motion: reduce)");

if (heroBillede && !reduceretBevaegelse.matches) {
  heroBillede.style.setProperty("--phone-offset", "500px");

  window.setTimeout(() => {
    heroBillede.style.setProperty("--phone-offset", "0px");
  }, 50);
}
