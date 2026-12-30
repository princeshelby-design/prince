/* ============================================================
   GOOGLE SHEETS API CLIENT – GUJELA ACADEMY
   ============================================================ */
window.GA = window.GA || {};

GA.sheets = (function () {

  const WEB_APP_URL = 'https://script.google.com/macros/s/AKfycbwRIXlQbsMs-CndOU9vhbTEgLtp-hFLwBU58hAHUe2HK2Om89XYuxtB3P9vbd5AAcFh/exec';

  /* ---------- GET ---------- */
  async function get(action, params = {}) {
    const qs = new URLSearchParams({ action, ...params }).toString();
    try {
      const res = await fetch(`${WEB_APP_URL}?${qs}`);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      if (data && data.error) throw new Error(data.error);
      return data;
    } catch (err) {
      console.error(`[sheets.get ${action}]`, err.message);
      return { error: err.message };
    }
  }

  /* ---------- POST (no-cors, fire-and-forget) ---------- */
  async function post(payload) {
    try {
      await fetch(WEB_APP_URL, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'text/plain' },
        body: JSON.stringify(payload)
      });
      return { ok: true };
    } catch (err) {
      console.error('[sheets.post]', err.message);
      return { ok: false, error: err.message };
    }
  }

  return {

    WEB_APP_URL,
    get,
    post,

    /* -------- GET wrappers -------- */
    getCourses:  ()          => get('courses'),
    getNotes:    ()          => get('notes'),
    getQuiz:     ()          => get('quiz'),
    getSchedule: ()          => get('schedule'),
    getAttempts: (studentId) => get('attempts', { student_id: studentId }),
    /* GET wrappers */
getVideos: () => get('videos'),

/* Admin POST wrappers */
adminAddVideo:    (password, data) => post({ action: 'admin_add_video',    password, data }),
adminDeleteVideo: (password, id)   => post({ action: 'admin_delete_video', password, id }),

    /* -------- Student POST wrappers -------- */
    saveAttempt:    (data)      => post({ action: 'save_attempt',    ...data }),
    deleteAttempts: (studentId) => post({ action: 'delete_attempts', student_id: studentId }),

    /* -------- Admin: password verification (GET → readable response) -------- */
    adminVerify: (password) => get('admin_verify', { password }),

    /* -------- Admin: write actions (POST → server re-checks password) -------- */
    adminAddCourse:      (password, data) => post({ action: 'admin_add_course',     password, data }),
    adminAddNote:        (password, data) => post({ action: 'admin_add_note',       password, data }),
    adminAddQuiz:        (password, data) => post({ action: 'admin_add_quiz',       password, data }),
    adminAddSchedule:    (password, data) => post({ action: 'admin_add_schedule',   password, data }),

    adminDeleteCourse:   (password, id)   => post({ action: 'admin_delete_course',  password, id }),
    adminDeleteNote:     (password, id)   => post({ action: 'admin_delete_note',    password, id }),
    adminDeleteQuiz:     (password, id)   => post({ action: 'admin_delete_quiz',    password, id }),
    adminDeleteSchedule: (password, id)   => post({ action: 'admin_delete_schedule', password, id })
  };
})();