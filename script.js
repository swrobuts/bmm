/* =====================================================================
   BMM — Bachelor Medienmanagement THWS
   Script — Eignungstest & UI-Interaktionen
   =====================================================================
   - Mobile-Navigation (Burger)
   - Eignungstest: 7 Likert-Fragen (1-5)
   - Live-Progress, Validierung (alle Fragen aktiv)
   - Score-Auswertung (0-35), 4 Stufen
   - Breakdown nach Dimensionen
   ===================================================================== */

(function () {
  "use strict";

  // ----------------------------------------------------------------
  // 1) MOBILE NAVIGATION
  // ----------------------------------------------------------------
  const burger = document.querySelector(".nav__burger");
  const mobileNav = document.getElementById("mobile-nav");

  if (burger && mobileNav) {
    burger.addEventListener("click", () => {
      const open = mobileNav.dataset.open === "true";
      mobileNav.dataset.open = open ? "false" : "true";
      mobileNav.hidden = open;
      burger.setAttribute("aria-expanded", open ? "false" : "true");
    });
    mobileNav.querySelectorAll("a").forEach(a => {
      a.addEventListener("click", () => {
        mobileNav.dataset.open = "false";
        mobileNav.hidden = true;
        burger.setAttribute("aria-expanded", "false");
      });
    });
  }

  // ----------------------------------------------------------------
  // 2) EIGNUNGSTEST — Konfiguration
  // ----------------------------------------------------------------
  const QUESTIONS = [
    {
      id: "kommunikation",
      label: "Kommunikation",
      text: "Es macht mir Freude, Inhalte für andere verständlich aufzubereiten und Geschichten zu erzählen."
    },
    {
      id: "wirtschaft",
      label: "Wirtschaftliches Denken",
      text: "Ich interessiere mich dafür, wie Unternehmen und Märkte funktionieren — Zahlen und Kennzahlen schrecken mich nicht ab."
    },
    {
      id: "technik",
      label: "Affinität zu Medientechnik",
      text: "Neue digitale Werkzeuge — von Web bis Video, von Daten-Tools bis KI — probiere ich gerne aus."
    },
    {
      id: "kreativitaet",
      label: "Gestaltung & Kreativität",
      text: "Ich entwickle gerne eigene Ideen für Inhalte, Kampagnen oder visuelle Konzepte."
    },
    {
      id: "analyse",
      label: "Analytisches Arbeiten",
      text: "Ich finde es spannend, Zusammenhänge zu erkennen, Daten auszuwerten und Entscheidungen zu begründen."
    },
    {
      id: "projekt",
      label: "Projekt- & Teamarbeit",
      text: "Ich arbeite gerne im Team an Projekten, übernehme Verantwortung und treibe Dinge voran."
    },
    {
      id: "interdisziplinaer",
      label: "Interdisziplinarität",
      text: "Es reizt mich, an der Schnittstelle mehrerer Fachgebiete zu arbeiten, statt mich auf einen engen Bereich zu beschränken."
    }
  ];

  const LIKERT_LABELS = [
    "Trifft gar nicht zu",
    "Trifft eher nicht zu",
    "Teils, teils",
    "Trifft eher zu",
    "Trifft voll und ganz zu"
  ];

  const TIERS = [
    {
      min: 30,
      title: "Sehr gutes Match",
      text:
        "Ihr Profil passt ausgezeichnet zum Bachelor Medienmanagement. " +
        "Sie bringen die Mischung aus kommunikativem, wirtschaftlichem und " +
        "technischem Interesse mit, die diesen Studiengang ausmacht. " +
        "Eine Bewerbung lohnt sich auf jeden Fall."
    },
    {
      min: 23,
      title: "Gutes Match",
      text:
        "Ihr Profil passt gut zum Studiengang. In einigen Dimensionen sind " +
        "Sie besonders stark, andere können Sie im Studium gezielt aufbauen — " +
        "genau dafür ist ein Bachelor da. Eine Bewerbung ist sinnvoll."
    },
    {
      min: 16,
      title: "Bedingt geeignet",
      text:
        "Sie haben Schnittmengen mit dem Studiengang, aber einige zentrale " +
        "Aspekte (z. B. wirtschaftliches oder technisches Interesse) liegen " +
        "Ihnen weniger. Schauen Sie sich Schwerpunkte und Modulhandbuch " +
        "genau an oder lassen Sie sich beraten."
    },
    {
      min: 0,
      title: "Vermutlich kein optimales Match",
      text:
        "Auf Basis Ihrer Antworten scheint der Studiengang nicht ideal zu Ihrem " +
        "Profil zu passen. Das heißt nicht, dass Sie ungeeignet sind — aber andere " +
        "Studiengänge könnten besser zu Ihren Interessen passen. Eine persönliche " +
        "Beratung kann helfen, das einzuordnen."
    }
  ];

  // ----------------------------------------------------------------
  // 3) DOM-Elemente
  // ----------------------------------------------------------------
  const $questions  = document.getElementById("quiz-questions");
  const $count      = document.getElementById("quiz-count");
  const $total      = document.getElementById("quiz-total");
  const $progress   = document.getElementById("quiz-progress-fill");
  const $form       = document.getElementById("quiz");
  const $evalBtn    = document.getElementById("quiz-evaluate");
  const $resetBtn   = document.getElementById("quiz-reset");
  const $restartBtn = document.getElementById("quiz-restart");
  const $result     = document.getElementById("quiz-result");
  const $resultPts  = document.getElementById("result-points");
  const $resultTtl  = document.getElementById("result-title");
  const $resultTxt  = document.getElementById("result-text");
  const $breakdown  = document.getElementById("result-breakdown");

  if (!$questions) return;

  // ----------------------------------------------------------------
  // 4) Fragen rendern
  // ----------------------------------------------------------------
  function renderQuestions() {
    $questions.innerHTML = QUESTIONS.map((q, idx) => `
      <div class="q" data-touched="false" data-id="${q.id}">
        <div class="q__head">
          <span class="q__num">Frage ${idx + 1} / ${QUESTIONS.length}</span>
        </div>
        <p class="q__text">${q.text}</p>
        <div class="q__slider-wrap">
          <input
            type="range"
            class="q__slider"
            min="1" max="5" step="1" value="3"
            data-id="${q.id}"
            aria-label="${q.text}"
          />
          <div class="q__scale">
            <span>1 · trifft gar nicht zu</span>
            <span>5 · trifft voll und ganz zu</span>
          </div>
          <div class="q__value">
            <span class="q__value-num" data-value-for="${q.id}">–</span>
            <span class="q__value-label" data-label-for="${q.id}">noch nicht beantwortet</span>
          </div>
        </div>
      </div>
    `).join("");
    $total.textContent = QUESTIONS.length;
  }

  // ----------------------------------------------------------------
  // 5) Slider verkabeln
  // ----------------------------------------------------------------
  function bindSliders() {
    $questions.querySelectorAll(".q__slider").forEach(slider => {
      slider.addEventListener("input", () => onSliderChange(slider));
      slider.addEventListener("pointerdown", () => markTouched(slider));
      slider.addEventListener("keydown", e => {
        if (["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","Home","End"].includes(e.key)) {
          markTouched(slider);
        }
      });
    });
  }

  function markTouched(slider) {
    const wrap = slider.closest(".q");
    wrap.dataset.touched = "true";
    onSliderChange(slider);
  }

  function onSliderChange(slider) {
    const id = slider.dataset.id;
    const val = parseInt(slider.value, 10);
    const numEl = $questions.querySelector(`[data-value-for="${id}"]`);
    const labelEl = $questions.querySelector(`[data-label-for="${id}"]`);
    if (numEl) numEl.textContent = val;
    if (labelEl) labelEl.textContent = LIKERT_LABELS[val - 1];
    updateProgress();
  }

  // ----------------------------------------------------------------
  // 6) Progress-Update
  // ----------------------------------------------------------------
  function updateProgress() {
    const touched = $questions.querySelectorAll('.q[data-touched="true"]').length;
    const total = QUESTIONS.length;
    $count.textContent = touched;
    $progress.style.width = (touched / total * 100) + "%";
    $evalBtn.disabled = touched < total;
  }

  // ----------------------------------------------------------------
  // 7) Auswertung
  // ----------------------------------------------------------------
  function getAnswers() {
    return QUESTIONS.map(q => {
      const slider = $questions.querySelector(`input[data-id="${q.id}"]`);
      return {
        id: q.id,
        label: q.label,
        value: parseInt(slider.value, 10)
      };
    });
  }

  function getTier(score) {
    return TIERS.find(t => score >= t.min);
  }

  function evaluate() {
    const answers = getAnswers();
    const total = answers.reduce((s, a) => s + a.value, 0);
    const tier = getTier(total);

    $resultPts.textContent = total;
    $resultTtl.textContent = tier.title;
    $resultTxt.textContent = tier.text;

    $breakdown.innerHTML = answers.map(a => `
      <div class="bk ${a.value >= 4 ? "bk--strong" : ""}">
        <div class="bk__label">${a.label}</div>
        <div class="bk__value">${a.value} / 5</div>
        <div class="bk__bar">
          <div class="bk__bar-fill" style="width: ${(a.value / 5) * 100}%"></div>
        </div>
      </div>
    `).join("");

    $result.hidden = false;

    requestAnimationFrame(() => {
      $result.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  // ----------------------------------------------------------------
  // 8) Reset
  // ----------------------------------------------------------------
  function resetQuiz() {
    $questions.querySelectorAll(".q").forEach(q => {
      q.dataset.touched = "false";
    });
    $questions.querySelectorAll(".q__slider").forEach(s => {
      s.value = 3;
    });
    $questions.querySelectorAll("[data-value-for]").forEach(el => {
      el.textContent = "–";
    });
    $questions.querySelectorAll("[data-label-for]").forEach(el => {
      el.textContent = "noch nicht beantwortet";
    });
    $result.hidden = true;
    updateProgress();
    document.getElementById("eignungstest").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  // ----------------------------------------------------------------
  // 9) Init
  // ----------------------------------------------------------------
  function init() {
    renderQuestions();
    bindSliders();
    updateProgress();

    $form.addEventListener("submit", e => {
      e.preventDefault();
      if (!$evalBtn.disabled) evaluate();
    });
    $resetBtn.addEventListener("click", e => {
      e.preventDefault();
      resetQuiz();
    });
    if ($restartBtn) {
      $restartBtn.addEventListener("click", resetQuiz);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
