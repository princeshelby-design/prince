/* ============================================================
   SCHEDULE – row-wise box layout, data from Google Sheets
   ============================================================ */
window.GA = window.GA || {};

GA.schedule = (function () {
  let data = [];

  async function populateFilter() {
    const select = document.getElementById("scheduleCourseFilter");
    if (!select) return;
    const courses = GA._coursesCache || await GA.sheets.getCourses();
    GA._coursesCache = courses;
    courses.forEach(c => {
      const opt = document.createElement("option");
      opt.value = c.title;
      opt.textContent = c.title;
      select.appendChild(opt);
    });
    select.addEventListener("change", render);
  }

  function renderSummary(list) {
    const el = document.getElementById("scheduleSummary");
    if (!el) return;
    const upcoming  = list.filter(s => s.status === "upcoming").length;
    const completed = list.filter(s => s.status === "completed").length;

    el.innerHTML = `
      <div class="sched-sum-box total">
        <div class="sched-sum-icon"><i class="fas fa-calendar-alt"></i></div>
        <div class="sched-sum-info">
          <div class="num">${list.length}</div>
          <div class="label">Total Sessions</div>
        </div>
      </div>
      <div class="sched-sum-box upcoming">
        <div class="sched-sum-icon"><i class="fas fa-broadcast-tower"></i></div>
        <div class="sched-sum-info">
          <div class="num">${upcoming}</div>
          <div class="label">Upcoming</div>
        </div>
      </div>
      <div class="sched-sum-box completed">
        <div class="sched-sum-icon"><i class="fas fa-check-circle"></i></div>
        <div class="sched-sum-info">
          <div class="num">${completed}</div>
          <div class="label">Completed</div>
        </div>
      </div>
    `;
  }

  async function render() {
    const list = document.getElementById("scheduleList");
    if (!list) return;

    list.innerHTML =
      '<p style="text-align:center;color:var(--gray-500);padding:30px 0;">' +
      '<i class="fas fa-spinner fa-spin" style="font-size:1.4rem;color:var(--primary);"></i>' +
      '<br><br>Loading schedule…</p>';

    data = await GA.sheets.getSchedule();

    const filter   = document.getElementById("scheduleCourseFilter").value;
    const filtered = data.filter(s => !filter || s.course === filter);

    renderSummary(filtered);

    if (!filtered.length) {
      list.innerHTML =
        '<p style="text-align:center;color:var(--gray-500);padding:30px 0;">' +
        'No sessions scheduled for this course.</p>';
      return;
    }

    const header = `
      <div class="sched-row sched-header">
        <div class="sched-box col-date">DATE</div>
        <div class="sched-box col-title">LECTURE</div>
        <div class="sched-box col-course">COURSE</div>
        <div class="sched-box col-status">STATUS</div>
        <div class="sched-box col-action">ACTION</div>
      </div>
    `;

    const rows = filtered.map(s => `
      <div class="sched-row ${s.status}">
        <div class="sched-box col-date">
          <div class="date-chip">
            <span class="day">${s.day}</span>
            <span class="month">${s.month}</span>
          </div>
        </div>
        <div class="sched-box col-title">
          <i class="fas fa-chalkboard-teacher title-icon"></i>
          <div class="title-text">
            <h4>${s.title}</h4>
            <span class="sub">${s.status === "upcoming" ? "Live session" : "Recorded session"}</span>
          </div>
        </div>
        <div class="sched-box col-course">
          <span class="course-chip"><i class="fas fa-book"></i> ${s.course}</span>
        </div>
        <div class="sched-box col-status">
          <span class="schedule-status ${s.status}">
            ${s.status === "upcoming" ? "Upcoming" : "Completed"}
          </span>
        </div>
        <div class="sched-box col-action">
          ${s.status === "upcoming"
            ? `<a href="#" class="btn btn-primary sched-btn"><i class="fas fa-video"></i> Join Live</a>`
            : `<a href="#" class="btn btn-outline sched-btn"><i class="fas fa-play"></i> Watch</a>`}
        </div>
      </div>
    `).join("");

    list.innerHTML = header + rows;
  }

  async function init() {
    await populateFilter();
    await render();
  }

  return { init, render };
})();