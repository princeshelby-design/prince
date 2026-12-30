/* ============================================================
   PRACTICE QUIZ – Course → Subject → Chapter cascade filter
   ============================================================ */
window.GA = window.GA || {};

GA.practice = (function () {
  let currentQuiz = [];
  let quizBank    = [];
  let bankLoaded  = false;

  /* ------------------------------------------------------------
     Internal helpers
     ------------------------------------------------------------ */

  /**
   * Parse pipe-separated or JSON options into an array.
   */
  function parseOptions(raw) {
    if (Array.isArray(raw)) return raw;
    if (typeof raw !== "string") return [];
    const s = raw.trim();
    if (s.startsWith("[")) {
      try { return JSON.parse(s); } catch {}
    }
    return s.split("|").map(o => o.trim()).filter(Boolean);
  }

  /**
   * Fetch and normalize the quiz bank from Google Sheets.
   * Normalizes: chapter defaults to "", options parsed, answer as number.
   */
  async function loadBank(force = false) {
    if (!force && bankLoaded && quizBank.length) return quizBank;

    const raw = await GA.sheets.getQuiz();
    quizBank = (Array.isArray(raw) ? raw : []).map(q => ({
      ...q,
      chapter: (q.chapter || "").toString().trim(),
      options: parseOptions(q.options),
      answer:  Number(q.answer)
    }));
    bankLoaded = true;
    return quizBank;
  }

  /* ------------------------------------------------------------
     Populate cascade dropdowns
     ------------------------------------------------------------ */
  async function populateFilters() {
    const courseSelect  = document.getElementById("practiceCourse");
    const subjectSelect = document.getElementById("practiceSubject");
    const chapterSelect = document.getElementById("practiceChapter");
    if (!courseSelect || !subjectSelect || !chapterSelect) return;

    /* ---- 1. Courses ---- */
    const courses = GA._coursesCache || await GA.sheets.getCourses();
    GA._coursesCache = courses;
    courses.forEach(c => {
      const opt = document.createElement("option");
      opt.value = c.title;
      opt.textContent = c.title;
      courseSelect.appendChild(opt);
    });

    /* ---- 2. Pre-load quiz bank ---- */
    await loadBank(true);

    /* ---- 3. Course → Subject ---- */
    courseSelect.addEventListener("change", () => {
      const selectedCourse = courseSelect.value;
      subjectSelect.innerHTML = '<option value="">All Subjects</option>';
      chapterSelect.innerHTML = '<option value="">All Chapters</option>';

      const subjects = new Set(
        quizBank
          .filter(q => !selectedCourse || q.course === selectedCourse)
          .map(q => q.subject)
      );
      subjects.forEach(s => {
        const opt = document.createElement("option");
        opt.value = s;
        opt.textContent = s;
        subjectSelect.appendChild(opt);
      });
    });

    /* ---- 4. Subject → Chapter ---- */
    subjectSelect.addEventListener("change", () => {
      const selectedCourse  = courseSelect.value;
      const selectedSubject = subjectSelect.value;
      chapterSelect.innerHTML = '<option value="">All Chapters</option>';

      const chapters = new Set(
        quizBank
          .filter(q =>
            (!selectedCourse  || q.course  === selectedCourse) &&
            (!selectedSubject || q.subject === selectedSubject) &&
            q.chapter !== ""
          )
          .map(q => q.chapter)
      );
      chapters.forEach(ch => {
        const opt = document.createElement("option");
        opt.value = ch;
        opt.textContent = ch;
        chapterSelect.appendChild(opt);
      });
    });
  }

  /* ------------------------------------------------------------
     Load questions matching the active filters
     ------------------------------------------------------------ */
  function loadQuiz() {
    const course  = document.getElementById("practiceCourse").value;
    const subject = document.getElementById("practiceSubject").value;
    const chapter = document.getElementById("practiceChapter").value;

    currentQuiz = quizBank.filter(q =>
      (!course  || q.course  === course)  &&
      (!subject || q.subject === subject) &&
      (!chapter || q.chapter === chapter)
    );

    const container = document.getElementById("quizContainer");
    const infoBar   = document.getElementById("quizInfoBar");

    if (!currentQuiz.length) {
      if (infoBar) infoBar.style.display = "none";
      container.innerHTML =
        '<p style="text-align:center;color:var(--gray-500);padding:20px 0;">' +
        'No questions found for this combination. Try different filters.</p>';
      return;
    }

    /* ---- Show info bar ---- */
    if (infoBar) {
      infoBar.style.display = "flex";
      infoBar.innerHTML = `
        <span><i class="fas fa-filter"></i> Filters:</span>
        <span class="filter-chip"><i class="fas fa-book"></i> ${course || "All Courses"}</span>
        <span class="filter-chip"><i class="fas fa-flask"></i> ${subject || "All Subjects"}</span>
        <span class="filter-chip"><i class="fas fa-layer-group"></i> ${chapter || "All Chapters"}</span>
        <span class="question-count">
          <strong>${currentQuiz.length}</strong> question${currentQuiz.length > 1 ? "s" : ""} found
        </span>
      `;
    }

    renderQuiz();
  }

  /* ------------------------------------------------------------
     Render quiz HTML
     ------------------------------------------------------------ */
  function renderQuiz() {
    const container = document.getElementById("quizContainer");
    container.innerHTML = currentQuiz.map((q, idx) => `
      <div class="quiz-question" data-qidx="${idx}">
        <p>
          ${idx + 1}. ${q.question}
          ${q.chapter ? `<span class="quiz-chapter-tag">${q.chapter}</span>` : ""}
        </p>
        ${q.options.map((opt, oidx) => `
          <label class="quiz-option">
            <input type="radio" name="q${idx}" value="${oidx}"> ${opt}
          </label>
        `).join("")}
        <div class="quiz-feedback" id="feedback-${idx}"></div>
      </div>
    `).join("") + `
      <div style="text-align:center;margin-top:24px;">
        <button class="btn btn-primary" id="submitQuizBtn">
          <i class="fas fa-check"></i> Submit Answers
        </button>
      </div>
    `;
    document.getElementById("submitQuizBtn").addEventListener("click", submitQuiz);
  }

  /* ------------------------------------------------------------
     Grade + save to Google Sheet + show summary
     ------------------------------------------------------------ */
  function submitQuiz() {
    let correct = 0;
    const total = currentQuiz.length;

    currentQuiz.forEach((q, idx) => {
      const selected   = document.querySelector(`input[name="q${idx}"]:checked`);
      const feedbackEl = document.getElementById(`feedback-${idx}`);
      const options    = document.querySelectorAll(
        `.quiz-question[data-qidx="${idx}"] .quiz-option`
      );

      /* Reset styles */
      options.forEach(opt => {
        opt.classList.remove("correct", "wrong");
        opt.style.borderColor = "";
        opt.style.background  = "";
      });

      if (!selected) {
        feedbackEl.className = "quiz-feedback show wrong";
        feedbackEl.textContent = "⚠️ You did not select an answer.";
        return;
      }

      const val = parseInt(selected.value);
      if (val === q.answer) {
        correct++;
        feedbackEl.className = "quiz-feedback show correct";
        feedbackEl.textContent = "✅ Correct!";
        options[val].classList.add("correct");
      } else {
        feedbackEl.className = "quiz-feedback show wrong";
        feedbackEl.textContent = `❌ Incorrect. The correct answer is: ${q.options[q.answer]}`;
        options[val].classList.add("wrong");
        options[q.answer].classList.add("correct");
      }
    });

    const accuracy = Math.round((correct / total) * 100);

    /* ---- Build subject label with chapter ---- */
    const courseTitle  = document.getElementById("practiceCourse").value  || "Mixed";
    const subjectTitle = document.getElementById("practiceSubject").value || "Mixed";
    const chapterTitle = document.getElementById("practiceChapter").value;
    const subjectLabel = chapterTitle
      ? `${subjectTitle} – ${chapterTitle}`
      : subjectTitle;

    /* ---- Save attempt to Google Sheet ---- */
    GA.storage.save({
      course:   courseTitle,
      subject:  subjectLabel,
      score:    `${correct}/${total}`,
      accuracy: accuracy
    });

    /* ---- Summary banner ---- */
    const summary = document.createElement("div");
    summary.className = "quiz-feedback show correct";
    summary.style.textAlign = "center";
    summary.style.marginTop = "16px";
    summary.innerHTML = `
      <strong>Quiz Complete!</strong>
      You scored ${correct}/${total} (${accuracy}%).
      <a href="dashboard.html" style="color:var(--primary);font-weight:700;margin-left:8px;">
        View on Dashboard →
      </a>
    `;
    document.getElementById("quizContainer").appendChild(summary);
  }

  /* ------------------------------------------------------------
     Init
     ------------------------------------------------------------ */
  async function init() {
    await populateFilters();
    document.getElementById("loadQuizBtn").addEventListener("click", loadQuiz);
  }

  return { init };
})();