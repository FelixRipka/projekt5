function startEffektTaellere() {
  const talgruppe = document.querySelector(".laege-effekt-tal");

  if (
    !talgruppe ||
    !("IntersectionObserver" in window) ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    return;
  }

  const taellere = Array.from(
    talgruppe.querySelectorAll("[data-effekt-tal]"),
    element => ({
      element,
      slutvaerdi: Number(element.textContent)
    })
  );

  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting) {
      return;
    }

    observer.disconnect();

    taellere.forEach(({ element }) => {
      element.textContent = "0";
    });

    const varighed = 2200;
    const starttid = performance.now();

    function opdaterTal(nu) {
      const fremdrift = Math.min((nu - starttid) / varighed, 1);

      taellere.forEach(({ element, slutvaerdi }) => {
        element.textContent = String(Math.round(slutvaerdi * fremdrift));
      });

      if (fremdrift < 1) {
        requestAnimationFrame(opdaterTal);
      }
    }

    requestAnimationFrame(opdaterTal);
  }, { threshold: 0.25 });

  observer.observe(talgruppe);
}

function startHenvisningsAnimation() {
  const trinliste = document.querySelector(".laege-henvisning-trin");

  if (
    !trinliste ||
    !("IntersectionObserver" in window) ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    return;
  }

  const trin = Array.from(trinliste.children);
  const synligGraense = 0.3;
  const tidMellemTrin = 520;
  let naesteStart = 0;

  const observer = new IntersectionObserver((entries) => {
    const synligeTrin = entries
      .filter(entry => entry.intersectionRatio >= synligGraense)
      .sort((a, b) => trin.indexOf(a.target) - trin.indexOf(b.target));

    synligeTrin.forEach(({ target }) => {
      observer.unobserve(target);

      const nu = performance.now();
      const start = Math.max(nu, naesteStart);
      naesteStart = start + tidMellemTrin;

      window.setTimeout(() => {
        target.classList.add("er-synligt");
      }, start - nu);
    });
  }, { threshold: synligGraense });

  trinliste.classList.add("har-indfading");
  trin.forEach(element => observer.observe(element));
}

startEffektTaellere();
startHenvisningsAnimation();