const toggle = document.querySelector(".nav-toggle");
const navigation = document.querySelector(".nav-links");

if (toggle && navigation) {
  toggle.addEventListener("click", () => {
    const open = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!open));
    navigation.classList.toggle("open", !open);
  });
}

// The hero phone can later be animated vertically by setting this CSS variable.
window.setHeroPhoneOffset = (pixels = 0) => {
  const heroImage = document.querySelector(".hero-image");
  if (heroImage) {
    heroImage.style.setProperty("--phone-offset", `${pixels}px`);
  }
};
