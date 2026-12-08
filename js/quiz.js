// QUIZ PÅ KLINIKPERSONALESIDEN: ét patientspørgsmål ad gangen med feedback og slutresultat

// SPØRGSMÅL: data til quizzen
const spoergsmaal = [
  {
    id: 1,
    tema: "app",
    patient: "Er SelfBack en rigtig medicinsk app, eller bare en app med øvelser?",
    svar: [
      "Det er en app uden dokumentation, så den bruges kun som inspiration.",
      "Det er en godkendt medicinsk app, som er anbefalet af Lægemiddelstyrelsen.",
      "Den er kun lavet til sportsfolk og er ikke til almindelige patienter."
    ],
    korrekt: 1,
    forklaring: "SelfBack er en godkendt medicinsk app og er undersøgt i et randomiseret studie."
  },
  {
    id: 2,
    tema: "adgang",
    patient: "Hvordan får jeg adgang til SelfBack?",
    svar: [
      "Lægen kan henvise via Klinik+, og du får adgang gennem MinLæge.",
      "Du skal møde fysisk op og få appen installeret af personalet.",
      "Du skal vente på et brev med en aktiveringskode i e-Boks."
    ],
    korrekt: 0,
    forklaring: "Henvisningen sker via Klinik+, og borgeren får adgang gennem MinLæge."
  },
  {
    id: 3,
    tema: "app",
    patient: "Hvem står egentlig bag SelfBack?",
    svar: [
      "Lægemiddelstyrelsen har udviklet appen selv.",
      "Det er en privat sportskæde.",
      "Virksomheden Trade eXpansion står bag SelfBack."
    ],
    korrekt: 2,
    forklaring: "Det er Trade eXpansion, som står bag SelfBack."
  },
  {
    id: 4,
    tema: "behandling",
    patient: "Skal jeg ligge helt stille, til smerten i ryggen er væk?",
    svar: [
      "Ja, hvile er altid den sikreste løsning.",
      "Nej, det er som regel bedre at holde sig i bevægelse i et tempo, der passer til smerten.",
      "Det er lige meget, bevægelse har ingen betydning for ryggen."
    ],
    korrekt: 1,
    forklaring: "Lang tids hvile anbefales ikke ved almindelige lænderygsmerter. Skånsom bevægelse hjælper ofte."
  },
  {
    id: 5,
    tema: "behandling",
    patient: "Jeg har fået nedsat følelse i skridtet og kan ikke holde på vandet. Skal jeg bare fortsætte med øvelserne?",
    svar: [
      "Ja, det går nok over af sig selv.",
      "Ja, men så med færre øvelser.",
      "Nej, kontakt læge eller lægevagt med det samme, for det kan være alvorligt."
    ],
    korrekt: 2,
    forklaring: "Det er alarmsymptomer, som skal vurderes akut. Appen er ikke en erstatning for læge."
  },
  {
    id: 6,
    tema: "app",
    patient: "Hvor kan jeg hente appen?",
    svar: [
      "Kun på selfback.dk som en pdf-fil.",
      "I App Store og på Google Play.",
      "Den kan kun bruges på klinikkens computere."
    ],
    korrekt: 1,
    forklaring: "SelfBack kan hentes i App Store og på Google Play."
  },
  {
    id: 7,
    tema: "adgang",
    patient: "Hvor kan jeg læse mere om appen, før jeg beslutter mig?",
    svar: [
      "På sundhed.dk under de anbefalede sundhedsapps.",
      "Det kan man ikke, før man har fået adgang.",
      "Kun hos Lægemiddelstyrelsens telefonrådgivning."
    ],
    korrekt: 0,
    forklaring: "SelfBack har en side på sundhed.dk med funktioner, målgruppe og adgang."
  }
];

// TILSTAND: hvor langt brugeren er, og hvordan det går
let quizNuvaerende = 0;
let quizValgt = null;
let quizAntalBesvaret = 0;
let quizAntalRigtige = 0;
let quizRaekke = 0;
let quizBedsteRaekke = 0;
let quizSidsteResultat;

// ELEMENTER: findes i klinikpersonale.html
const quizVaerktoej = document.querySelector(".quiz-vaerktoej");
const quizStatusTekst = document.querySelector("#quiz-status-tekst");
const quizBar = document.querySelector(".quiz-bar");
const quizBarFyld = document.querySelector(".quiz-bar__fyld");
const quizKort = document.querySelector("#quiz-kort");

// Laver en pæn tekst ud fra temaets navn
function lavTemaTekst(tema) {
  switch (tema) {
    case "app":
      return "Om appen";
    case "adgang":
      return "Adgang";
    case "behandling":
      return "Behandling";
    default:
      return tema;
  }
}

// Laver en knap med tekst og klasse
function lavKnap(tekst, klasse) {
  const knap = document.createElement("button");
  knap.type = "button";
  knap.className = klasse;
  knap.textContent = tekst;
  return knap;
}

// TEGNING: viser enten det aktuelle spørgsmål eller slutresultatet
function tegnQuiz() {
  quizKort.innerHTML = "";

  if (quizNuvaerende >= spoergsmaal.length) {
    tegnResultat();
    return;
  }

  const emne = spoergsmaal[quizNuvaerende];
  const erBesvaret = quizValgt !== null;

  const tema = document.createElement("p");
  tema.className = "quiz-tema";
  tema.textContent = lavTemaTekst(emne.tema);

  const patient = document.createElement("h3");
  patient.className = "quiz-patient";
  patient.textContent = `Patienten spørger: "${emne.patient}"`;

  const svarListe = document.createElement("div");
  svarListe.className = "quiz-svarliste";

  // Svarknapper (rigtigt og forkert markeres efter svar)
  for (let i = 0; i < emne.svar.length; i++) {
    const knap = lavKnap(emne.svar[i], "quiz-svar");
    knap.dataset.valg = i;

    if (erBesvaret) {
      knap.disabled = true;

      if (i === emne.korrekt) {
        knap.classList.add("er-rigtig");
      } else if (i === quizValgt) {
        knap.classList.add("er-forkert");
      }
    }

    svarListe.appendChild(knap);
  }

  quizKort.append(tema, patient, svarListe);

  // Feedback og knap til næste spørgsmål
  if (erBesvaret) {
    quizKort.appendChild(lavFeedback(emne));

    const erSidste = quizNuvaerende === spoergsmaal.length - 1;
    const naeste = lavKnap(erSidste ? "Se resultat" : "Næste spørgsmål", "button quiz-knap");
    naeste.id = "quiz-naeste";
    quizKort.appendChild(naeste);
  }
}

// Laver forklaringen, som vises efter et svar
function lavFeedback(emne) {
  const feedback = document.createElement("p");
  feedback.className = "quiz-feedback";
  feedback.setAttribute("role", "status");

  const indledning = quizValgt === emne.korrekt ? "Rigtigt. " : "Ikke helt. ";
  feedback.textContent = indledning + emne.forklaring;

  return feedback;
}

// Viser slutresultatet og en knap til at starte forfra
function tegnResultat() {
  let procent = quizAntalRigtige / spoergsmaal.length;
  procent *= 100;
  procent = Math.round(procent);

  let besked;

  if (procent === 100) {
    besked = "Flot, alle svar var rigtige.";
  } else if (procent >= 50) {
    besked = "Godt klaret. Prøv igen for at få alle med.";
  } else {
    besked = "Læs siden igen, og prøv endnu en gang.";
  }

  const overskrift = document.createElement("h3");
  overskrift.className = "quiz-patient";
  overskrift.textContent = "Quizzen er færdig";

  const resultat = document.createElement("p");
  resultat.className = "quiz-resultat";
  resultat.textContent = `Du svarede rigtigt på ${quizAntalRigtige} ud af ${spoergsmaal.length} spørgsmål (${procent} %). ${besked}`;

  quizKort.append(overskrift, resultat);

  if (quizBedsteRaekke >= 2 && quizSidsteResultat !== undefined) {
    const raekke = document.createElement("p");
    raekke.textContent = `Længste række af rigtige svar: ${quizBedsteRaekke}.`;
    quizKort.appendChild(raekke);
  }

  const forfra = lavKnap("Start forfra", "button quiz-knap");
  forfra.id = "quiz-nulstil";
  quizKort.appendChild(forfra);
}

// HANDLINGER: svar, næste spørgsmål og nulstilling

// Registrerer et svar og opdaterer tællerne
function giveSvar(valg) {
  if (quizValgt !== null || quizNuvaerende >= spoergsmaal.length) {
    return;
  }

  const emne = spoergsmaal[quizNuvaerende];
  quizValgt = valg;
  emne.valgt = valg;

  quizAntalBesvaret += 1;

  if (valg === emne.korrekt) {
    quizAntalRigtige += 1;
    quizRaekke += 1;
    quizSidsteResultat = true;

    if (quizRaekke > quizBedsteRaekke) {
      quizBedsteRaekke = quizRaekke;
    }
  } else {
    quizRaekke = 0;
    quizSidsteResultat = false;
  }

  tegnQuiz();
  opdaterStatus();
}

// Går videre til næste spørgsmål
function naesteSpoergsmaal() {
  quizNuvaerende += 1;
  quizValgt = null;
  tegnQuiz();
  opdaterStatus();
  flytFokus();
}

// Nulstiller alle spørgsmål og tællere
function nulstilQuiz() {
  spoergsmaal.forEach(emne => {
    emne.valgt = null;
  });

  quizNuvaerende = 0;
  quizValgt = null;
  quizAntalBesvaret = 0;
  quizAntalRigtige = 0;
  quizRaekke = 0;
  quizBedsteRaekke = 0;
  quizSidsteResultat = undefined;

  tegnQuiz();
  opdaterStatus();
  flytFokus();
}

// Flytter fokus til kortet, så tastatur og skærmlæser følger med
function flytFokus() {
  quizKort.focus();
}

// STATUS: tekst og fremdriftsbjælke
function opdaterStatus() {
  let procent = quizAntalBesvaret / spoergsmaal.length;
  procent *= 100;
  procent = Math.round(procent);

  let tekst;

  if (quizNuvaerende >= spoergsmaal.length) {
    tekst = "Alle spørgsmål er besvaret.";
  } else {
    tekst = `Spørgsmål ${quizNuvaerende + 1} af ${spoergsmaal.length} · ${quizAntalRigtige} rigtige indtil nu`;
  }

  quizStatusTekst.textContent = tekst;
  quizBarFyld.style.width = `${procent}%`;
  quizBar.setAttribute("aria-valuenow", String(procent));
}

// OPSTART: viser første spørgsmål og kobler klik på
function startQuiz() {
  if (!quizVaerktoej || !quizStatusTekst || !quizBar || !quizBarFyld || !quizKort) {
    return;
  }

  tegnQuiz();
  opdaterStatus();

  // Ét klik-event dækker svar, "næste" og "start forfra"
  quizKort.addEventListener("click", event => {
    const svar = event.target.closest(".quiz-svar");

    if (svar) {
      giveSvar(Number(svar.dataset.valg));
      return;
    }

    if (event.target.closest("#quiz-naeste")) {
      naesteSpoergsmaal();
    } else if (event.target.closest("#quiz-nulstil")) {
      nulstilQuiz();
    }
  });

  quizVaerktoej.hidden = false;
}

startQuiz();
