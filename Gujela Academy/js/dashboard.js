/* ============================================================
   DASHBOARD – stats + rings + history from Google Sheets
   ============================================================ */
window.GA = window.GA || {};

GA.dashboard = (function () {

  async function render() {
    const statsEl = document.getElementById("dashboardStats");
    const ringsEl = document.getElementById("dashboardRings");
    const tbody   = document.querySelector("#historyTable tbody");

    if (statsEl) {
      statsEl.innerHTML =
        '<p style="color:var(--gray-500);grid-column:1/-1;text-align:center;padding:20px;">' +
        '<i class="fas fa-spinner fa-spin"></i> Loading stats…</p>';
    }

    const history = await GA.storage.load();

    const totalAttempts = history.length;
    const accuracies    = history.map(h => parseInt(h.accuracy) || 0);
    const avgAccuracy   = totalAttempts
      ? Math.round(accuracies.reduce((s, a) => s + a, 0) / totalAttempts)
      : 0;
    const bestAccuracy  = totalAttempts ? Math.max(...accuracies) : 0;
    const lastDate = totalAttempts
      ? String(history[history.length - 1].date || "").split("T")[0] || "—"
      : "—";

    if (statsEl) {
      statsEl.innerHTML = `
        <div class="stat-card">
          <div class="stat-icon blue"><i class="fas fa-clipboard-check"></i></div>
          <div class="stat-info"><div class="value">${totalAttempts}</div><div class="label">Total Attempts</div></div>
        </div>
        <div class="stat-card">
          <div class="stat-icon purple"><i class="fas fa-percentage"></i></div>
          <div class="stat-info"><div class="value">${avgAccuracy}%</div><div class="label">Average Accuracy</div></div>
        </div>
        <div class="stat-card">
          <div class="stat-icon green"><i class="fas fa-trophy"></i></div>
          <div class="stat-info"><div class="value">${bestAccuracy}%</div><div class="label">Best Accuracy</div></div>
        </div>
        <div class="stat-card">
          <div class="stat-icon orange"><i class="fas fa-calendar-day"></i></div>
          <div class="stat-info"><div class="value">${lastDate}</div><div class="label">Last Attempt</div></div>
        </div>
      `;
    }

    if (ringsEl) {
      const avgDeg      = Math.round(avgAccuracy * 3.6);
      const bestDeg     = Math.round(bestAccuracy * 3.6);
      const progressDeg = Math.min(Math.round((totalAttempts / 10) * 360), 360);

      ringsEl.innerHTML = `
        <div class="ring-card blue">
          <div class="progress-ring" style="--deg:${avgDeg}deg;">
            <div class="progress-ring-inner">
              <span class="ring-value">${avgAccuracy}%</span>
              <span class="ring-unit">avg</span>
            </div>
          </div>
          <div class="ring-label"><i class="fas fa-chart-line"></i> Overall Accuracy</div>
        </div>
        <div class="ring-card purple">
          <div class="progress-ring" style="--deg:${bestDeg}deg;">
            <div class="progress-ring-inner">
              <span class="ring-value">${bestAccuracy}%</span>
              <span class="ring-unit">best</span>
            </div>
          </div>
          <div class="ring-label"><i class="fas fa-medal"></i> Best Accuracy</div>
        </div>
        <div class="ring-card green">
          <div class="progress-ring" style="--deg:${progressDeg}deg;">
            <div class="progress-ring-inner">
              <span class="ring-value">${totalAttempts}</span>
              <span class="ring-unit">/ 10</span>
            </div>
          </div>
          <div class="ring-label"><i class="fas fa-bullseye"></i> Practice Goal</div>
        </div>
      `;
    }

    if (tbody) {
      if (!history.length) {
        tbody.innerHTML =
          '<tr><td colspan="5" style="text-align:center;color:var(--gray-500);padding:20px;">' +
          'No quiz attempts recorded yet.</td></tr>';
      } else {
        tbody.innerHTML = history.slice().reverse().map(h => `
          <tr>
            <td>${String(h.date || "").split("T")[0]}</td>
            <td>${h.course  || "Mixed"}</td>
            <td>${h.subject || "Mixed"}</td>
            <td>${h.score   || "—"}</td>
            <td>${h.accuracy || 0}%</td>
          </tr>
        `).join("");
      }
    }
  }

  async function init() {
    await render();
    const btn = document.getElementById("clearDashboardBtn");
    if (btn) {
      btn.addEventListener("click", async () => {
        if (confirm("Delete all your quiz attempts? This cannot be undone.")) {
          await GA.storage.clear();
          await render();
        }
      });
    }
  }

  return { init, render };
})();