/* ============================================================
   STORAGE – student ID + attempts (delegates to GA.sheets)
   ============================================================ */
window.GA = window.GA || {};

GA.storage = (function () {
  const KEY = "gujelaStudentId";

  function getStudentId() {
    let id = localStorage.getItem(KEY);
    if (!id) {
      id = "stu_" + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
      localStorage.setItem(KEY, id);
    }
    return id;
  }

  async function load() {
    const rows = await GA.sheets.getAttempts(getStudentId());
    return Array.isArray(rows) ? rows : [];
  }

  function save(entry) {
    return GA.sheets.saveAttempt({
      student_id: getStudentId(),
      course:     entry.course   || "Mixed",
      subject:    entry.subject  || "Mixed",
      score:      entry.score    || "0/0",
      accuracy:   entry.accuracy || 0
    });
  }

  async function clear() {
    return GA.sheets.deleteAttempts(getStudentId());
  }

  return { load, save, clear, getStudentId };
})();