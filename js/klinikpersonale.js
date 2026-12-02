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
