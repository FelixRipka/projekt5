// Fælles for alle sider: mobilmenu (burger-knap) og hjælper til forsidens telefonbillede

// Henter menuknappen og linklisten
const toggle = document.querySelector(".nav-toggle");
const navigation = document.querySelector(".nav-links");

// Åbner/lukker mobilmenuen og opdaterer aria-expanded
if (toggle && navigation) {
  toggle.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!open));
    navigation.classList.toggle("open", !open);
  });
}

// Hjælpefunktion der kan sætte telefonbilledets lodrette forskydning (CSS-variablen --phone-offset). Bruges ikke af nogen side lige nu; js/mobil-slide.js sætter variablen selv
window.setHeroPhoneOffset = (pixels = 0) => {
  const heroImage = document.querySelector(".hero-image");
  if (heroImage) {
    heroImage.style.setProperty("--phone-offset", `${pixels}px`);
  }
};
