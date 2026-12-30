/* ============================================================
   LAYOUT INJECTION – shared navbar + footer
   ============================================================ */
window.GA = window.GA || {};

GA.layout = (function () {

 const PAGES = [
  { id: "home",      label: "Home",      href: "index.html" },
  { id: "courses",   label: "Courses",   href: "courses.html" },
  { id: "videos",    label: "Videos",    href: "videos.html" },   // ← new
  { id: "notes",     label: "Notes",     href: "notes.html" },
  { id: "practice",  label: "Practice",  href: "practice.html" },
  { id: "schedule",  label: "Schedule",  href: "schedule.html" },
  { id: "dashboard", label: "Dashboard", href: "dashboard.html" },
  { id: "about",     label: "About",     href: "about.html" },
  { id: "admin",     label: "Admin",     href: "admin.html" }
];

  function currentPage() {
    return document.body.dataset.page || "home";
  }

  function renderNavbar() {
    const current = currentPage();
    const links = PAGES.map(p =>
      `<li><a href="${p.href}" class="${p.id === current ? "active" : ""}">${p.label}</a></li>`
    ).join("");

    document.getElementById("navbar-slot").innerHTML = `
      <nav class="navbar">
        <div class="container">
          <a href="index.html" class="logo"><i class="fas fa-graduation-cap"></i> Gujela Academy</a>
          <ul class="nav-links" id="navLinks">${links}</ul>
          <div class="nav-cta">
            <a href="practice.html" class="btn btn-primary" style="padding:8px 18px;font-size:.9rem;">Start Practice</a>
            <button class="burger" id="burger" aria-label="Menu"><i class="fas fa-bars"></i></button>
          </div>
        </div>
      </nav>
    `;
  }

  function renderFooter() {
    document.getElementById("footer-slot").innerHTML = `
      <footer class="footer">
        <div class="container">
          <div class="footer-grid">
            <div>
              <h4><i class="fas fa-graduation-cap"></i> Gujela Academy</h4>
              <p style="color:rgba(255,255,255,.7);font-size:.9rem;">Free online teaching platform with YouTube video lectures, notes, and practice.</p>
            </div>
            <div>
              <h4>Quick Links</h4>
              <a href="index.html">Home</a>
              <a href="courses.html">Courses</a>
              <a href="notes.html">Notes</a>
              <a href="practice.html">Practice</a>
            </div>
            <div>
              <h4>Resources</h4>
              <a href="schedule.html">Schedule</a>
              <a href="dashboard.html">Dashboard</a>
              <a href="about.html">About</a>
            </div>
            <div>
              <h4>Connect</h4>
              <a href="#"><i class="fab fa-youtube"></i> YouTube Channel</a>
              <a href="#"><i class="fab fa-instagram"></i> Instagram</a>
              <a href="#"><i class="fab fa-telegram"></i> Telegram</a>
            </div>
          </div>
          <div class="footer-bottom">
            &copy; <span id="year"></span> Gujela Academy. All rights reserved. Made with ❤️ for students.
          </div>
        </div>
      </footer>
    `;
    document.getElementById("year").textContent = new Date().getFullYear();
  }

  function init() {
    renderNavbar();
    renderFooter();
  }

  return { init };
})();