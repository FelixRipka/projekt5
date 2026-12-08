// FÆLLES MENU: åbner og lukker mobilmenuen på alle sider

// Elementer og data
const toggle = document.querySelector(".nav-toggle");
const navigation = document.querySelector(".nav-links");

const menuPunkter = ["Forside", "Borger", "Læge", "Klinik"];

let menuKlik = 0;

// Klik på burger-knappen åbner eller lukker menuen
if (toggle && navigation) {

    toggle.addEventListener("click", () => {

        menuKlik += 1;

        const open = toggle.getAttribute("aria-expanded") === "true";

        const samletInteraktioner = menuKlik + menuPunkter.length;

        toggle.setAttribute("aria-expanded", String(!open));
        navigation.classList.toggle("open", !open);

        console.log(`Interaktioner: ${samletInteraktioner}`);
    });
}
