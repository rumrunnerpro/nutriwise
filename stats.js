/* ============================================================
   NutriWise — stats.js
   Weekly projections + charts view (Chart.js)
   ============================================================ */

'use strict';

(function StatsModule() {

  let calChart   = null;
  let macroChart = null;

  /* ---------------------------------------------------------------- */
  function render() {
    const el = document.getElementById('main-content');
    el.innerHTML = buildHTML();
    requestAnimationFrame(() => {
      renderCharts();
    });
  }

  /* ---------------------------------------------------------------- */
  function buildHTML() {
    const proj    = NW.weightProjection();
    const streak  = NW.loggingStreak();
    const wCals   = NW.weeklyCalories();
    const profile = NW.getProfile();
    const targets = NW.getTargets();
    const calTarget = targets.calories?.value || 2000;
    const weekTotal = wCals.reduce((s, d) => s + d.calories, 0);
    const weekAvg   = weekTotal / 7;
    const gaps      = NW.topNutrientGaps();

    // Projection message
    let projMsg = '';
    if (proj.lbs === 0)       projMsg = "You're right on track for your goal! Keep it up.";
    else if (proj.lbs > 0)    projMsg = `At this rate you'll gain <strong>${proj.lbs} lb</strong> this week.`;
    else                      projMsg = `At this rate you'll lose <strong>${Math.abs(proj.lbs)} lb</strong> this week.`;

    const goalColor = (profile.goal === 'lose' && proj.lbs < 0) || (profile.goal === 'gain' && proj.lbs > 0) || (profile.goal === 'maintain' && proj.lbs === 0)
      ? 'var(--primary)' : 'var(--warn)';

    return `
      <div class="section-header">
        <h1>📊 Stats</h1>
      </div>
      <div class="section-body">

        <!-- Projection card -->
        <div class="projection-card">
          <div class="pj-label">Weekly Projection</div>
          <div class="pj-value">${proj.surplus >= 0 ? '+' : ''}${proj.surplus.toLocaleString()} kcal surplus</div>
          <div class="pj-sub">${projMsg.replace(/<[^>]+>/g, '')}</div>
        </div>

        <!-- Metric row -->
        <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px;margin-bottom:12px;">
          ${metricCard(streak, 'Day Streak 🔥')}
          ${metricCard(Math.round(weekAvg), 'Avg kcal/day')}
          ${metricCard(calTarget, 'Daily Target')}
        </div>

        <!-- Weekly calorie chart -->
        <div class="chart-wrap">
          <h3>Calories This Week</h3>
          <canvas id="cal-chart" height="180"></canvas>
        </div>

        <!-- Macro chart -->
        <div class="chart-wrap">
          <h3>Macro Breakdown (7-day)</h3>
          <canvas id="macro-chart" height="180"></canvas>
        </div>

        <!-- Nutrient gaps -->
        <div class="card">
          <div class="card-title">Top Nutrient Gaps Today</div>
          ${gaps.length === 0 ? `<p style="font-size:.85rem;color:var(--text-muted);">Great job! All nutrients on track.</p>` :
            gaps.map(g => {
              const pct = Math.round(g.pct * 100);
              const cls = pct >= 80 ? 'pb-green' : pct >= 40 ? 'pb-yellow' : 'pb-red';
              return `
                <div class="nudge-banner" style="margin-bottom:8px;">
                  <span class="nudge-icon">💡</span>
                  <div class="nudge-body">
                    <div class="nudge-title">${g.name}</div>
                    <div class="nudge-text">${fmt(g.current)} / ${g.target} ${g.unit} (${pct}% of goal)</div>
                    <div class="progress-bar-bg" style="margin-top:6px;">
                      <div class="progress-bar-fill ${cls}" style="width:${pct}%"></div>
                    </div>
                    <div class="nudge-text" style="margin-top:4px;">${foodSuggestionsForNutrient(g.key)}</div>
                  </div>
                </div>`;
            }).join('')}
        </div>

        <!-- 7-day macro summary table -->
        <div class="card">
          <div class="card-title">7-Day Summary</div>
          ${buildWeekTable(wCals)}
        </div>
      </div>`;
  }

  /* ---------------------------------------------------------------- */
  function metricCard(val, label) {
    return `
      <div class="card" style="text-align:center;padding:12px 8px;margin-bottom:0;">
        <div class="stat-value">${val}</div>
        <div class="stat-label">${label}</div>
      </div>`;
  }

  function buildWeekTable(wCals) {
    const rows = wCals.map(d => {
      const totals = NW.dailyTotals(d.date);
      const entries = NW.getLogsForDate(d.date);
      return `
        <div style="display:flex;align-items:center;gap:6px;padding:6px 0;border-bottom:1px solid var(--border-lt);">
          <span style="font-size:.75rem;font-weight:700;color:var(--text-muted);width:52px;flex-shrink:0;">${NW.formatDate(d.date)}</span>
          <div style="flex:1;">
            <div style="font-size:.82rem;font-weight:700;">${Math.round(d.calories)} kcal</div>
            <div style="font-size:.7rem;color:var(--text-muted);">P:${fmt(totals.protein)}g · C:${fmt(totals.carbs)}g · F:${fmt(totals.fat)}g</div>
          </div>
          <span style="font-size:.72rem;color:var(--text-muted);">${entries.length} entries</span>
        </div>`;
    }).join('');
    return `<div>${rows}</div>`;
  }

  function foodSuggestionsForNutrient(key) {
    const foods = NW.getFoods()
      .filter(f => (f.nutrients[key] || 0) > 0)
      .sort((a, b) => (b.nutrients[key] || 0) - (a.nutrients[key] || 0))
      .slice(0, 3);
    if (!foods.length) return '';
    return 'Top sources: ' + foods.map(f => f.name).join(', ');
  }

  /* ---------------------------------------------------------------- */
  /*  Charts                                                          */
  /* ---------------------------------------------------------------- */
  function renderCharts() {
    if (typeof Chart === 'undefined') {
      console.warn('Chart.js not loaded yet');
      // Try again after short delay
      setTimeout(renderCharts, 500);
      return;
    }

    const wCals  = NW.weeklyCalories();
    const labels = wCals.map(d => NW.formatDate(d.date).replace('Today', '').replace('Yesterday', '') || d.date.slice(5));
    const calData = wCals.map(d => Math.round(d.calories));
    const targets = NW.getTargets();
    const calTarget = targets.calories?.value || 2000;

    // Calorie chart
    const calCtx = document.getElementById('cal-chart');
    if (calCtx) {
      if (calChart) calChart.destroy();
      calChart = new Chart(calCtx, {
        type: 'bar',
        data: {
          labels,
          datasets: [
            {
              label: 'Calories',
              data: calData,
              backgroundColor: calData.map(v =>
                v >= calTarget * 0.9 ? 'rgba(45,106,79,.8)' :
                v >= calTarget * 0.5 ? 'rgba(240,165,0,.8)' :
                'rgba(220,53,69,.7)'),
              borderRadius: 6,
            },
            {
              label: 'Target',
              data: Array(7).fill(calTarget),
              type: 'line',
              borderColor: 'rgba(45,106,79,.4)',
              borderDash: [4, 4],
              borderWidth: 2,
              pointRadius: 0,
              fill: false,
            },
          ],
        },
        options: {
          responsive: true,
          plugins: { legend: { display: false }, tooltip: { mode: 'index' } },
          scales: {
            y: { beginAtZero: true, grid: { color: 'rgba(0,0,0,.04)' }, ticks: { maxTicksLimit: 5 } },
            x: { grid: { display: false } },
          },
        },
      });
    }

    // Macro stacked bar chart (7 days)
    const macroCtx = document.getElementById('macro-chart');
    if (macroCtx) {
      if (macroChart) macroChart.destroy();
      const proteinData = wCals.map(d => Math.round(NW.dailyTotals(d.date).protein * 4));
      const carbsData   = wCals.map(d => Math.round(NW.dailyTotals(d.date).carbs   * 4));
      const fatData     = wCals.map(d => Math.round(NW.dailyTotals(d.date).fat     * 9));
      macroChart = new Chart(macroCtx, {
        type: 'bar',
        data: {
          labels,
          datasets: [
            { label: 'Protein (kcal)', data: proteinData, backgroundColor: 'rgba(76,155,232,.8)',  borderRadius: { topLeft:0, topRight:0, bottomLeft:5, bottomRight:5 } },
            { label: 'Carbs (kcal)',   data: carbsData,   backgroundColor: 'rgba(240,165,0,.8)' },
            { label: 'Fat (kcal)',     data: fatData,     backgroundColor: 'rgba(232,93,93,.8)',   borderRadius: { topLeft:5, topRight:5, bottomLeft:0, bottomRight:0 } },
          ],
        },
        options: {
          responsive: true,
          plugins: { legend: { position: 'bottom', labels: { boxWidth: 12, font: { size: 11 } } } },
          scales: {
            x: { stacked: true, grid: { display: false } },
            y: { stacked: true, beginAtZero: true, grid: { color: 'rgba(0,0,0,.04)' }, ticks: { maxTicksLimit: 5 } },
          },
        },
      });
    }
  }

  /* ---------------------------------------------------------------- */
  function fmt(n) { return Number.isInteger(n) ? n : Math.round(n * 10) / 10; }

  /* ---------------------------------------------------------------- */
  window.StatsModule = { render };
})();
