/* ============================================================
   API CLIENT – wraps fetch with smart base-URL detection
   ============================================================ */
window.GA = window.GA || {};

GA.api = (function () {

  /* ---------- Pick the correct API base ---------- */
  function detectBase() {
    // 1. Explicit config wins
    if (window.GA_CONFIG && window.GA_CONFIG.API_URL) {
      return window.GA_CONFIG.API_URL;
    }

    // 2. Opened directly from disk
    if (window.location.protocol === "file:") {
      return "http://localhost:3000/api";
    }

    // 3. Served by Express itself, or production behind a proxy
    if (window.location.port === "3000" || window.location.port === "") {
      return "/api";
    }

    // 4. Any other port (Live Server 5500, http-server 8080, etc.)
    //    → assume the backend is on localhost:3000
    return "http://localhost:3000/api";
  }

  const BASE = detectBase();
  const cache = {};

  /* ---------- Core request helper ---------- */
  async function request(path, options = {}) {
    const method = options.method || "GET";

    if (method === "GET" && cache[path]) return cache[path];

    const config = {
      method,
      headers: { "Content-Type": "application/json", ...(options.headers || {}) }
    };
    if (options.body) config.body = JSON.stringify(options.body);

    let res;
    try {
      res = await fetch(BASE + path, config);
    } catch (err) {
      // Network-level failure (server not running, DNS, etc.)
      throw new Error(
        `Cannot reach API at ${BASE}${path}. ` +
        `Is the backend running? Start it with: cd backend && npm start`
      );
    }

    const text = await res.text();
    let data = null;
    try { data = text ? JSON.parse(text) : null; } catch { data = text; }

    if (!res.ok) {
      const errMsg = (data && data.error) || `HTTP ${res.status}`;
      throw new Error(`API ${path} failed: ${errMsg}`);
    }

    if (method === "GET") cache[path] = data;
    return data;
  }

  return {
    /* Expose the base so the diagnostic script can display it */
    get BASE() { return BASE; },

    /* Health check */
    health: () => request("/health"),

    /* Courses */
    getCourses: () => request("/courses"),

    /* Notes */
    getNotes: () => request("/notes"),

    /* Quiz */
    getQuiz: () => request("/quiz"),

    /* Schedule */
    getSchedule: () => request("/schedule"),

    /* Attempts */
    getAttempts: (studentId) =>
      request(`/attempts/${encodeURIComponent(studentId)}`),
    saveAttempt: (data) =>
      request("/attempts", { method: "POST", body: data }),
    clearAttempts: (studentId) =>
      request(`/attempts/${encodeURIComponent(studentId)}`, { method: "DELETE" })
  };
})();