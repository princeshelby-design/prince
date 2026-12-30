/* ============================================================
   NOTES / DPPs – fetched from Google Sheets
   ============================================================ */
window.GA = window.GA || {};

GA.notes = {
  async render() {
    const list = document.getElementById("notesList");
    if (!list) return;

    list.innerHTML =
      '<p style="text-align:center;color:var(--gray-500);grid-column:1/-1;padding:30px 0;">' +
      '<i class="fas fa-spinner fa-spin" style="font-size:1.4rem;color:var(--primary);"></i>' +
      '<br><br>Loading notes…</p>';

    const notes = await GA.sheets.getNotes();

    if (!notes.length) {
      list.innerHTML =
        '<p style="text-align:center;color:var(--gray-500);grid-column:1/-1;padding:30px 0;">' +
        'No notes yet. Add rows to the <strong>Notes</strong> tab.</p>';
      return;
    }

    list.innerHTML = notes.map(n => `
      <div class="note-card">
        <span class="badge" style="margin-bottom:6px;">${n.type}</span>
        <h4>${n.title}</h4>
        <div class="meta">
          <i class="fas fa-book-open"></i> ${n.course} · ${n.subject}
        </div>
        <div class="actions">
          <a href="${n.link || '#'}"><i class="fas fa-download"></i> Download</a>
          <a href="#"><i class="fas fa-eye"></i> View</a>
        </div>
      </div>
    `).join("");
  }
};