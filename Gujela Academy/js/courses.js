/* ============================================================
   COURSES – rendered from the Courses tab in Google Sheets
   Handles:
     1. Course cards (grid)
     2. Practice page course dropdown
     3. YouTube playlist player (from youtube_playlist column)
   ============================================================ */
window.GA = window.GA || {};

GA.courses = (function () {

  /* ------------------------------------------------------------
     Internal helpers
     ------------------------------------------------------------ */

  /**
   * Show a loading message in a container.
   */
  function showLoading(el, text = "Loading courses…") {
    if (!el) return;
    el.innerHTML =
      '<p style="text-align:center;color:var(--gray-500);grid-column:1/-1;padding:30px 0;">' +
      '<i class="fas fa-spinner fa-spin" style="font-size:1.4rem;color:var(--primary);"></i>' +
      '<br><br>' + text + '</p>';
  }

  /**
   * Show an empty / error message in a container.
   */
  function showEmpty(el, text) {
    if (!el) return;
    el.innerHTML =
      '<p style="text-align:center;color:var(--gray-500);grid-column:1/-1;padding:30px 0;">' +
      text + '</p>';
  }

  /**
   * Fetch courses from Google Sheets, caching the result on GA._coursesCache
   * so multiple calls on the same page don't hit the API repeatedly.
   */
  async function fetchCourses(force = false) {
    if (!force && Array.isArray(GA._coursesCache)) {
      return GA._coursesCache;
    }
    const data = await GA.sheets.getCourses();
    GA._coursesCache = Array.isArray(data) ? data : [];
    return GA._coursesCache;
  }

  /* ------------------------------------------------------------
     1. RENDER COURSE CARDS
     ------------------------------------------------------------ */
  async function render() {
    const grid = document.getElementById("coursesGrid");
    if (!grid) return;

    showLoading(grid);

    const courses = await fetchCourses(true); // force refresh

    if (!courses.length) {
      showEmpty(grid,
        "No courses yet. Add rows to the <strong>Courses</strong> tab in your Google Sheet.");
      return;
    }

    grid.innerHTML = courses.map(c => `
      <div class="course-card">
        <div class="course-thumb"><i class="fas fa-book"></i></div>
        <div class="course-body">
          <span class="badge" style="margin-bottom:8px;">${escapeHtml(c.subject)}</span>
          <h3>${escapeHtml(c.title)}</h3>
          <p>${escapeHtml(c.description || "")}</p>
          <div class="course-meta">
            <span><i class="fas fa-video"></i> ${escapeHtml(c.lectures)} lectures</span>
            <a href="practice.html" class="btn btn-primary"
               style="padding:6px 14px;font-size:.8rem;">Practice</a>
          </div>
        </div>
      </div>
    `).join("");
  }

  /* ------------------------------------------------------------
     2. PRACTICE DROPDOWN
     ------------------------------------------------------------ */
  async function populatePracticeDropdown() {
    const select = document.getElementById("practiceCourse");
    if (!select) return;

    const courses = await fetchCourses();

    courses.forEach(c => {
      const opt = document.createElement("option");
      opt.value = c.title;
      opt.textContent = c.title;
      select.appendChild(opt);
    });
  }

  /* ------------------------------------------------------------
     3. YOUTUBE PLAYLIST PLAYER
     ------------------------------------------------------------ */
  async function initVideoPlayer() {
    const select = document.getElementById("videoCourseSelect");
    if (!select) return;

    const courses = await fetchCourses();

    // Populate dropdown
    courses.forEach(c => {
      const opt = document.createElement("option");
      opt.value = c.title;
      opt.textContent = c.title;
      select.appendChild(opt);
    });

    // Handle selection
    select.addEventListener("change", () => {
      const title = select.value;
      const course = courses.find(c => c.title === title);

      const wrapper     = document.getElementById("videoWrapper");
      const placeholder = document.getElementById("videoPlaceholder");
      const frame       = document.getElementById("youtubeFrame");
      const nameEl      = document.getElementById("videoCourseName");

      if (!title) {
        if (wrapper)     wrapper.style.display = "none";
        if (placeholder) placeholder.style.display = "block";
        return;
      }

      // Use GA.videos.getEmbedUrl to parse any YouTube URL format
      const rawUrl = course ? course.youtube_playlist : "";
      const embedUrl = GA.videos ? GA.videos.getEmbedUrl(rawUrl) : "";

      if (!embedUrl) {
        if (wrapper) wrapper.style.display = "none";
        if (placeholder) {
          placeholder.style.display = "block";
          placeholder.textContent =
            `No playlist configured for "${title}". ` +
            `Add a youtube_playlist URL in the Courses tab.`;
        }
        return;
      }

      if (frame) frame.src = embedUrl;
      if (nameEl) nameEl.textContent = title;
      if (wrapper) wrapper.style.display = "block";
      if (placeholder) placeholder.style.display = "none";
    });
  }

  /* ------------------------------------------------------------
     Utility: escape HTML to prevent broken markup
     ------------------------------------------------------------ */
  function escapeHtml(value) {
    if (value === null || value === undefined) return "";
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /* ------------------------------------------------------------
     Public API
     ------------------------------------------------------------ */
  return {
    render,
    populatePracticeDropdown,
    initVideoPlayer,
    fetchCourses      // exposed for reuse elsewhere
  };
})();