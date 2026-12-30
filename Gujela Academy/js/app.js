/* ============================================================
   APP BOOTSTRAP – async page init + smooth transitions
   ============================================================ */
(function () {

  function initNavbar() {
    const burger   = document.getElementById("burger");
    const navLinks = document.getElementById("navLinks");
    if (burger && navLinks) {
      burger.addEventListener("click", () => navLinks.classList.toggle("open"));
    }
  }

  async function initPage() {
    const page = document.body.dataset.page || "home";
    switch (page) {
      case "courses":   if (GA.courses)  await GA.courses.render();               break;
      case "videos":    if (GA.videos) await GA.videos.render(); break;
      case "notes":     if (GA.notes)    await GA.notes.render();                 break;
      case "practice":  if (GA.courses)  await GA.courses.populatePracticeDropdown();
                        if (GA.practice) await GA.practice.init();               break;
      case "schedule":  if (GA.schedule) await GA.schedule.init();                break;
      case "dashboard": if (GA.dashboard) await GA.dashboard.init();              break;
    
      case "about":     break;
      case "home":
        case "admin":
  if (GA.admin) GA.admin.init();
  break;
      default:          if (GA.courses)  await GA.courses.render();               break;
    }
  }

  function isSamePage(href) {
    try {
      const t = new URL(href, window.location.href);
      const h = new URL(window.location.href);
      return t.pathname === h.pathname && t.search === h.search && t.hash === "";
    } catch { return false; }
  }

  function forceScrollTop() {
    const html = document.documentElement;
    const prev = html.style.scrollBehavior;
    html.style.scrollBehavior = "auto";
    window.scrollTo(0, 0);
    requestAnimationFrame(() => { html.style.scrollBehavior = prev; });
  }

  function setupPageTransitions() {
    forceScrollTop();
    window.addEventListener("pageshow", (e) => { if (e.persisted) forceScrollTop(); });

    document.addEventListener("click", (e) => {
      const link = e.target.closest("a");
      if (!link) return;
      const href = link.getAttribute("href");
      if (!href) return;
      if (
        href.startsWith("#") || href.startsWith("http") ||
        href.startsWith("mailto:") || href.startsWith("tel:") ||
        link.target === "_blank" || link.hasAttribute("download")
      ) return;

      if (isSamePage(href)) { e.preventDefault(); forceScrollTop(); return; }
      e.preventDefault();
      document.body.classList.add("page-exiting");
      setTimeout(() => { window.location.href = href; }, 280);
    });
  }

  document.addEventListener("DOMContentLoaded", async () => {
    GA.layout.init();
    initNavbar();
    await initPage();
    setupPageTransitions();
  });

})();