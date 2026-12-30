/* ============================================================
   VIDEOS – individual lecture videos from the Videos tab
   ============================================================ */
window.GA = window.GA || {};

GA.videos = (function () {

  /* ---------- YouTube URL parser ---------- */
  function getEmbedUrl(url) {
    if (!url) return '';
    const s = String(url).trim();

    // Playlist URL: contains list=
    const listMatch = s.match(/[?&]list=([a-zA-Z0-9_-]+)/);
    if (listMatch) {
      return `https://www.youtube.com/embed/videoseries?list=${listMatch[1]}`;
    }

    // Video URL: watch?v=, youtu.be/, /embed/
    const videoMatch = s.match(/(?:v=|\/embed\/|youtu\.be\/)([a-zA-Z0-9_-]{11})/);
    if (videoMatch) {
      return `https://www.youtube.com/embed/${videoMatch[1]}`;
    }

    // Bare 11-char video ID
    if (/^[a-zA-Z0-9_-]{11}$/.test(s)) {
      return `https://www.youtube.com/embed/${s}`;
    }

    // Bare playlist ID
    if (/^(PL|UU|LL|FL|RD|OL)[a-zA-Z0-9_-]+$/.test(s)) {
      return `https://www.youtube.com/embed/videoseries?list=${s}`;
    }

    return '';
  }

  /* ---------- Render videos page ---------- */
  async function render() {
    const grid = document.getElementById("videosGrid");
    const filterSelect = document.getElementById("videoCourseFilter");

    if (!grid) return;
    grid.innerHTML =
      '<p style="text-align:center;color:var(--gray-500);grid-column:1/-1;padding:30px 0;">' +
      '<i class="fas fa-spinner fa-spin" style="font-size:1.4rem;color:var(--primary);"></i>' +
      '<br><br>Loading videos…</p>';

    const videos = await GA.sheets.getVideos();
    if (!Array.isArray(videos)) {
      grid.innerHTML =
        '<p style="text-align:center;color:var(--gray-500);grid-column:1/-1;padding:30px 0;">' +
        'No videos yet. Add rows to the <strong>Videos</strong> tab.</p>';
      return;
    }

    /* ---- Populate filter dropdown once ---- */
    if (filterSelect && !filterSelect.dataset.populated) {
      const courses = [...new Set(videos.map(v => v.course).filter(Boolean))];
      courses.forEach(c => {
        const opt = document.createElement("option");
        opt.value = c;
        opt.textContent = c;
        filterSelect.appendChild(opt);
      });
      filterSelect.dataset.populated = "1";
      filterSelect.addEventListener("change", () => render());
    }

    /* ---- Apply filter ---- */
    const activeCourse = filterSelect ? filterSelect.value : "";
    const filtered = videos
      .filter(v => !activeCourse || v.course === activeCourse)
      .sort((a, b) => (parseInt(a.order) || 0) - (parseInt(b.order) || 0));

    if (!filtered.length) {
      grid.innerHTML =
        '<p style="text-align:center;color:var(--gray-500);grid-column:1/-1;padding:30px 0;">' +
        'No videos for this course.</p>';
      return;
    }

    /* ---- Render cards ---- */
    grid.innerHTML = filtered.map(v => {
      const embed = getEmbedUrl(v.youtube_url);
      if (!embed) {
        return `
          <div class="video-card error">
            <div class="video-frame placeholder">
              <i class="fas fa-exclamation-triangle"></i>
            </div>
            <h4>${v.title}</h4>
            <p class="video-meta">${v.course} · ${v.subject}</p>
            <p class="video-meta" style="color:var(--secondary);">Invalid YouTube URL</p>
          </div>
        `;
      }
      return `
        <div class="video-card">
          <div class="video-frame">
            <iframe
              src="${embed}"
              frameborder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowfullscreen></iframe>
          </div>
          <h4>${v.title}</h4>
          <p class="video-meta">
            <i class="fas fa-book"></i> ${v.course} · ${v.subject}
            ${v.duration ? `· <span class="video-duration"><i class="fas fa-clock"></i> ${v.duration}</span>` : ""}
          </p>
        </div>
      `;
    }).join("");
  }

  return { render, getEmbedUrl };
})();