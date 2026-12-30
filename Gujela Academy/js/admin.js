/* ============================================================
   ADMIN PANEL – password-gated content management
   Manages: Courses, Videos, Notes, Quiz, Schedule
   ============================================================ */
window.GA = window.GA || {};

GA.admin = (function () {
  const SESSION_KEY = "gujelaAdminPassword";
  let initialized = false;

  /* ------------------------------------------------------------
     Session helpers
     ------------------------------------------------------------ */
  function getPassword()   { return sessionStorage.getItem(SESSION_KEY) || ""; }
  function setPassword(p)  { sessionStorage.setItem(SESSION_KEY, p); }
  function clearPassword() { sessionStorage.removeItem(SESSION_KEY); }

  /* ------------------------------------------------------------
     UI helpers
     ------------------------------------------------------------ */
  function showError(msg) {
    const el = document.getElementById("adminLoginError");
    if (!el) { alert(msg); return; }
    el.textContent = msg;
    el.style.display = "block";
  }

  function hideError() {
    const el = document.getElementById("adminLoginError");
    if (el) el.style.display = "none";
  }

  function showConsole() {
    const gate = document.getElementById("adminGate");
    const cons = document.getElementById("adminConsole");
    if (gate) gate.style.display = "none";
    if (cons) cons.style.display = "block";
  }

  function showGate() {
    const gate = document.getElementById("adminGate");
    const cons = document.getElementById("adminConsole");
    const input = document.getElementById("adminPasswordInput");
    if (gate) gate.style.display = "block";
    if (cons) cons.style.display = "none";
    if (input) input.value = "";
    hideError();
  }

  /* ------------------------------------------------------------
     LOGIN — verifies password against Apps Script
     ------------------------------------------------------------ */
  async function handleLogin() {
    console.log("[admin] login clicked");
    hideError();

    const input = document.getElementById("adminPasswordInput");
    const btn   = document.getElementById("adminLoginBtn");
    if (!input || !btn) {
      console.error("[admin] missing #adminPasswordInput or #adminLoginBtn");
      return;
    }

    const pw = input.value.trim();
    if (!pw) { showError("Please enter the password."); return; }

    /* ---- Show loading state ---- */
    btn.disabled = true;
    const originalHTML = btn.innerHTML;
    btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Verifying…';

    /* ---- Verify with server ---- */
    console.log("[admin] verifying password with server…");
    const result = await GA.sheets.adminVerify(pw);
    console.log("[admin] verify result:", result);

    /* ---- Restore button ---- */
    btn.disabled = false;
    btn.innerHTML = originalHTML;

    /* ---- Check result ---- */
    if (!result || result.error || !result.ok) {
      console.warn("[admin] verification failed:", result && result.error);
      showError("❌ Wrong password. Please try again.");
      input.select();
      return;
    }

    /* ---- Success ---- */
    console.log("[admin] verification succeeded ✅");
    setPassword(pw);
    showConsole();
    await loadAllTabs();
  }

  function handleLogout() {
    clearPassword();
    showGate();
  }

  /* ------------------------------------------------------------
     Tabs
     ------------------------------------------------------------ */
  function initTabs() {
    document.querySelectorAll(".admin-tab").forEach(tab => {
      tab.addEventListener("click", () => {
        document.querySelectorAll(".admin-tab").forEach(t => t.classList.remove("active"));
        tab.classList.add("active");
        const target = tab.dataset.tab;
        document.querySelectorAll(".admin-panel").forEach(p => p.style.display = "none");
        const panel = document.getElementById("panel-" + target);
        if (panel) panel.style.display = "block";
      });
    });
  }

  /* ------------------------------------------------------------
     List renderer (shared for all tabs)
     ------------------------------------------------------------ */
  function renderList(containerId, items, onDelete, getLabel) {
    const el = document.getElementById(containerId);
    if (!el) { console.error("[admin] container missing:", containerId); return; }

    if (!items || !items.length) {
      el.innerHTML =
        '<p style="color:var(--gray-500);text-align:center;padding:16px;">No items yet.</p>';
      return;
    }

    el.innerHTML = items.map(item => {
      const label = getLabel(item);
      return `
        <div class="admin-list-item">
          <div class="admin-list-info">
            <strong>${label.title}</strong>
            <span class="admin-list-sub">${label.sub}</span>
          </div>
          <button class="admin-delete-btn" data-id="${item.id}" title="Delete">
            <i class="fas fa-trash-alt"></i>
          </button>
        </div>
      `;
    }).join("");

    el.querySelectorAll(".admin-delete-btn").forEach(btn => {
      btn.addEventListener("click", async () => {
        if (!confirm("Delete this item?")) return;
        await onDelete(btn.dataset.id);
      });
    });
  }

  /* ------------------------------------------------------------
     Data loaders (one per tab)
     ------------------------------------------------------------ */

  /* ---- Courses ---- */
  async function loadCourses() {
    const courses = await GA.sheets.getCourses();
    renderList("coursesList", Array.isArray(courses) ? courses : [],
      async (id) => {
        await GA.sheets.adminDeleteCourse(getPassword(), id);
        setTimeout(loadCourses, 800);
      },
      (c) => ({
        title: c.title,
        sub: `${c.subject} · ${c.lectures} lectures`
      })
    );
  }

  /* ---- Videos ---- */
  async function loadVideos() {
    const videos = await GA.sheets.getVideos();
    renderList("videosList", Array.isArray(videos) ? videos : [],
      async (id) => {
        await GA.sheets.adminDeleteVideo(getPassword(), id);
        setTimeout(loadVideos, 800);
      },
      (v) => ({
        title: v.title,
        sub: `${v.course} · ${v.subject} · ${v.duration || "—"}`
      })
    );
  }

  /* ---- Notes ---- */
  async function loadNotes() {
    const notes = await GA.sheets.getNotes();
    renderList("notesList", Array.isArray(notes) ? notes : [],
      async (id) => {
        await GA.sheets.adminDeleteNote(getPassword(), id);
        setTimeout(loadNotes, 800);
      },
      (n) => ({
        title: n.title,
        sub: `${n.type} · ${n.course} · ${n.subject}`
      })
    );
  }

  /* ---- Quiz ---- */
  async function loadQuiz() {
    const quiz = await GA.sheets.getQuiz();
    renderList("quizList", Array.isArray(quiz) ? quiz : [],
      async (id) => {
        await GA.sheets.adminDeleteQuiz(getPassword(), id);
        setTimeout(loadQuiz, 800);
      },
      (q) => ({
        title: q.question,
        sub: `${q.course} · ${q.subject}${q.chapter ? " · " + q.chapter : ""}`
      })
    );
  }

  /* ---- Schedule ---- */
  async function loadSchedule() {
    const schedule = await GA.sheets.getSchedule();
    renderList("scheduleList", Array.isArray(schedule) ? schedule : [],
      async (id) => {
        await GA.sheets.adminDeleteSchedule(getPassword(), id);
        setTimeout(loadSchedule, 800);
      },
      (s) => ({
        title: s.title,
        sub: `${s.date} · ${s.course} · ${s.status}`
      })
    );
  }

  /* ---- Load everything ---- */
  async function loadAllTabs() {
    try {
      await Promise.all([
        loadCourses(),
        loadVideos(),
        loadNotes(),
        loadQuiz(),
        loadSchedule()
      ]);
    } catch (e) {
      console.error("[admin] load failed:", e);
    }
  }

  /* ------------------------------------------------------------
     Add handlers (one per tab)
     ------------------------------------------------------------ */

  /* ---- Add Course ---- */
  async function addCourse() {
    const title   = document.getElementById("course-title").value.trim();
    const subject = document.getElementById("course-subject").value.trim();
    if (!title || !subject) {
      alert("Title and subject are required.");
      return;
    }

    await GA.sheets.adminAddCourse(getPassword(), {
      title,
      subject,
      lectures:    document.getElementById("course-lectures").value || 0,
      description: document.getElementById("course-description").value
    });

    ["course-title", "course-subject", "course-lectures", "course-description"]
      .forEach(id => { const el = document.getElementById(id); if (el) el.value = ""; });
    setTimeout(loadCourses, 800);
  }

  /* ---- Add Video ---- */
  async function addVideo() {
    const course   = document.getElementById("video-course").value.trim();
    const subject  = document.getElementById("video-subject").value.trim();
    const title    = document.getElementById("video-title").value.trim();
    const url      = document.getElementById("video-url").value.trim();
    const duration = document.getElementById("video-duration").value.trim();
    const order    = document.getElementById("video-order").value.trim();

    if (!course || !subject || !title || !url) {
      alert("Course, subject, title, and YouTube URL are required.");
      return;
    }

    await GA.sheets.adminAddVideo(getPassword(), {
      course,
      subject,
      title,
      youtube_url: url,
      duration:    duration || "",
      order:       order || 0
    });

    ["video-course", "video-subject", "video-title", "video-url",
     "video-duration", "video-order"]
      .forEach(id => { const el = document.getElementById(id); if (el) el.value = ""; });
    setTimeout(loadVideos, 800);
  }

  /* ---- Add Note ---- */
  async function addNote() {
    const title   = document.getElementById("note-title").value.trim();
    const course  = document.getElementById("note-course").value.trim();
    const subject = document.getElementById("note-subject").value.trim();
    if (!title || !course || !subject) {
      alert("Title, course, and subject are required.");
      return;
    }

    await GA.sheets.adminAddNote(getPassword(), {
      title,
      course,
      subject,
      type: document.getElementById("note-type").value,
      link: document.getElementById("note-link").value || "#"
    });

    ["note-title", "note-course", "note-subject", "note-link"]
      .forEach(id => { const el = document.getElementById(id); if (el) el.value = ""; });
    setTimeout(loadNotes, 800);
  }

  /* ---- Add Quiz ---- */
  async function addQuiz() {
    const course   = document.getElementById("quiz-course").value.trim();
    const subject  = document.getElementById("quiz-subject").value.trim();
    const chapter  = document.getElementById("quiz-chapter")?.value.trim() || "";
    const question = document.getElementById("quiz-question").value.trim();
    const options  = document.getElementById("quiz-options").value.trim();
    const answer   = document.getElementById("quiz-answer").value.trim();

    if (!course || !subject || !question || !options || answer === "") {
      alert("Course, subject, question, options, and answer are required.");
      return;
    }

    await GA.sheets.adminAddQuiz(getPassword(), {
      course,
      subject,
      chapter,
      question,
      options,
      answer
    });

    ["quiz-course", "quiz-subject", "quiz-chapter", "quiz-question",
     "quiz-options", "quiz-answer"]
      .forEach(id => { const el = document.getElementById(id); if (el) el.value = ""; });
    setTimeout(loadQuiz, 800);
  }

  /* ---- Add Schedule ---- */
  async function addSchedule() {
    const title  = document.getElementById("sched-title").value.trim();
    const course = document.getElementById("sched-course").value.trim();
    const date   = document.getElementById("sched-date").value;
    if (!title || !course || !date) {
      alert("Title, course, and date are required.");
      return;
    }

    const dt    = new Date(date);
    const day   = String(dt.getDate()).padStart(2, "0");
    const month = dt.toLocaleString("en-US", { month: "short" });

    await GA.sheets.adminAddSchedule(getPassword(), {
      title,
      course,
      date,
      day,
      month,
      status: document.getElementById("sched-status").value
    });

    ["sched-title", "sched-course", "sched-date"]
      .forEach(id => { const el = document.getElementById(id); if (el) el.value = ""; });
    setTimeout(loadSchedule, 800);
  }

  /* ------------------------------------------------------------
     INIT
     ------------------------------------------------------------ */
  function init() {
    if (initialized) { console.log("[admin] already initialized"); return; }
    initialized = true;
    console.log("[admin] initializing…");

    const loginBtn = document.getElementById("adminLoginBtn");
    if (!loginBtn) {
      console.error("[admin] #adminLoginBtn not found — wrong page or missing HTML");
      return;
    }

    if (!GA.sheets || typeof GA.sheets.adminVerify !== "function") {
      console.error("[admin] GA.sheets.adminVerify is missing — check sheets.js");
      return;
    }

    console.log("[admin] DOM ok, binding handlers");

    /* ---- Login button + Enter key ---- */
    loginBtn.addEventListener("click", handleLogin);
    const pwInput = document.getElementById("adminPasswordInput");
    if (pwInput) {
      pwInput.addEventListener("keypress", (e) => {
        if (e.key === "Enter") handleLogin();
      });
    }

    /* ---- Logout ---- */
    const logoutBtn = document.getElementById("adminLogoutBtn");
    if (logoutBtn) logoutBtn.addEventListener("click", handleLogout);

    /* ---- Add buttons ---- */
    const bind = (id, fn) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener("click", fn);
      else console.warn("[admin] button missing:", id);
    };
    bind("addCourseBtn",   addCourse);
    bind("addVideoBtn",    addVideo);
    bind("addNoteBtn",     addNote);
    bind("addQuizBtn",     addQuiz);
    bind("addScheduleBtn", addSchedule);

    /* ---- Tabs ---- */
    initTabs();

    /* ---- Auto-resume for returning sessions ---- */
    if (getPassword()) {
      console.log("[admin] session found — verifying stored password…");
      GA.sheets.adminVerify(getPassword()).then(result => {
        if (result && result.ok) {
          console.log("[admin] stored password still valid");
          showConsole();
          loadAllTabs();
        } else {
          console.warn("[admin] stored password is stale — clearing it");
          clearPassword();
          showGate();
        }
      });
    }

    console.log("[admin] ready ✅");
  }

  return { init };
})();

/* ============================================================
   SELF-INIT FALLBACK
   Ensures the admin panel boots even if app.js forgot the case
   ============================================================ */
(function ensureAdminInit() {
  function boot() {
    if (document.body && document.body.dataset.page === "admin") {
      setTimeout(() => {
        if (window.GA && GA.admin) GA.admin.init();
      }, 50);
    }
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();