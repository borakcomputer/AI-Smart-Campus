const main = document.getElementById("main");
main.classList.add("max-w-[1440px]");

function buildAttMonths(records, count = 5) {
  const now = new Date();
  const buckets = [];
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    buckets.push({ key, label: d.toLocaleDateString("en-US", { month: "short" }), total: 0, present: 0 });
  }
  const map = Object.fromEntries(buckets.map((b) => [b.key, b]));
  (records || []).forEach((r) => {
    const dt = new Date(r.date || r.createdAt);
    if (Number.isNaN(dt.getTime())) return;
    const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, "0")}`;
    if (map[key]) {
      map[key].total += 1;
      if (r.status !== "absent") map[key].present += 1;
    }
  });
  return buckets.map((b) => ({
    label: b.label,
    value: b.total ? Math.round((b.present / b.total) * 100) : 0,
  }));
}

function drawMonthlyAttChart(series) {
  const wrap = document.getElementById("attMonthChart");
  if (!wrap) return;
  const width = 520;
  const height = 175;
  const padL = 38;
  const padR = 18;
  const padT = 16;
  const padB = 26;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;

  const coords = series.map((d, i) => ({
    x: padL + (i / Math.max(series.length - 1, 1)) * plotW,
    y: padT + plotH - (d.value / 100) * plotH,
    label: d.label,
    value: d.value,
  }));

  let line = `M ${coords[0].x.toFixed(1)} ${coords[0].y.toFixed(1)}`;
  for (let i = 1; i < coords.length; i++) {
    const p0 = coords[i - 1];
    const p1 = coords[i];
    const cx = ((p0.x + p1.x) / 2).toFixed(1);
    line += ` C ${cx} ${p0.y.toFixed(1)}, ${cx} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }
  const area = `${line} L ${coords[coords.length - 1].x.toFixed(1)} ${(padT + plotH).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`;

  wrap.innerHTML = `
    <svg viewBox="0 0 ${width} ${height}" class="w-full h-44 overflow-visible">
      <defs>
        <linearGradient id="attPageGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#3b82f6" stop-opacity="0.28"/>
          <stop offset="100%" stop-color="#3b82f6" stop-opacity="0.01"/>
        </linearGradient>
      </defs>
      ${[0, 25, 50, 75, 100]
        .map((v) => {
          const y = padT + plotH - (v / 100) * plotH;
          return `<line x1="${padL}" y1="${y}" x2="${width - padR}" y2="${y}" stroke="#e2e8f0" stroke-dasharray="3 3"/><text x="${padL - 8}" y="${y + 4}" text-anchor="end" font-size="10" fill="#94a3b8">${v}%</text>`;
        })
        .join("")}
      <path d="${area}" class="chart-area-fade" fill="url(#attPageGrad)"/>
      <path d="${line}" class="chart-line-draw" fill="none" stroke="#2563eb" stroke-width="2.6" stroke-linecap="round"/>
      ${coords
        .map(
          (c, i) => `
          <text x="${c.x}" y="${height - 6}" text-anchor="middle" font-size="10.5" fill="#64748b">${esc(c.label)}</text>
          <circle cx="${c.x}" cy="${c.y}" r="4.5" class="chart-dot-pop" style="animation-delay:${180 + i * 80}ms" fill="#ffffff" stroke="#2563eb" stroke-width="2.4">
            <title>${c.label}: ${c.value}%</title>
          </circle>`
        )
        .join("")}
    </svg>`;
}

(async () => {
  const { records, percentage } = await api("/attendance/me");
  const present = records.filter((r) => r.status === "present").length;
  const late = records.filter((r) => r.status === "late").length;
  const absent = records.filter((r) => r.status === "absent").length;
  const color = { present: "bg-emerald-100 text-emerald-700", absent: "bg-rose-100 text-rose-700", late: "bg-amber-100 text-amber-700" };

  const radius = 58;
  const circumference = 2 * Math.PI * radius;
  const targetOffset = circumference - (Math.min(100, Math.max(0, percentage)) / 100) * circumference;

  main.innerHTML = `
  <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 mb-5 items-stretch">
    <!-- Left: Circular Ring Card -->
    <div class="card lg:col-span-4 flex flex-col items-center justify-center text-center bg-gradient-to-b from-white to-blue-50/70">
      <div class="relative w-40 h-40 flex items-center justify-center">
        <svg class="w-40 h-40 -rotate-90" viewBox="0 0 144 144">
          <defs>
            <linearGradient id="ringGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#22d3ee"/>
              <stop offset="50%" stop-color="#3b82f6"/>
              <stop offset="100%" stop-color="#6366f1"/>
            </linearGradient>
          </defs>
          <circle cx="72" cy="72" r="${radius}" fill="none" stroke="#e2e8f0" stroke-width="12"/>
          <circle id="attRingCircle" cx="72" cy="72" r="${radius}" fill="none" stroke="url(#ringGrad)" stroke-width="12" stroke-linecap="round"
            stroke-dasharray="${circumference.toFixed(1)}" stroke-dashoffset="${circumference.toFixed(1)}" style="transition: stroke-dashoffset 1s cubic-bezier(.22,1,.36,1);"/>
        </svg>
        <div class="absolute inset-0 flex flex-col items-center justify-center">
          <p class="text-3xl font-extrabold text-slate-800">${percentage}%</p>
          <span class="text-xs font-medium text-slate-500">Overall</span>
        </div>
      </div>
      <h3 class="font-bold text-slate-800 text-base mt-3">Overall Attendance</h3>
      <p class="text-xs text-slate-500 mt-1">${percentage >= 75 ? "Great standing (75%+ required)" : "Below 75% minimum threshold"}</p>
    </div>

    <!-- Right: 3 Status Pills + Monthly Chart -->
    <div class="lg:col-span-8 flex flex-col gap-4">
      <div class="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div class="kpi-card bg-gradient-to-br from-[#f2fcf7] to-[#dcfce7] border-emerald-200/70 p-4 flex items-center gap-3">
          <div class="w-11 h-11 rounded-full bg-emerald-500 text-white flex items-center justify-center text-lg font-bold shadow-sm shrink-0">✓</div>
          <div><p class="text-xs font-semibold text-emerald-800">Present</p><p class="text-2xl font-bold text-slate-900">${present}</p></div>
        </div>
        <div class="kpi-card bg-gradient-to-br from-[#fff5f7] to-[#ffe4e6] border-rose-200/70 p-4 flex items-center gap-3">
          <div class="w-11 h-11 rounded-full bg-rose-500 text-white flex items-center justify-center text-lg font-bold shadow-sm shrink-0">✕</div>
          <div><p class="text-xs font-semibold text-rose-800">Absent</p><p class="text-2xl font-bold text-slate-900">${absent}</p></div>
        </div>
        <div class="kpi-card bg-gradient-to-br from-[#fffbeb] to-[#fef3c7] border-amber-200/70 p-4 flex items-center gap-3">
          <div class="w-11 h-11 rounded-full bg-amber-500 text-white flex items-center justify-center text-lg font-bold shadow-sm shrink-0">🕒</div>
          <div><p class="text-xs font-semibold text-amber-800">Late</p><p class="text-2xl font-bold text-slate-900">${late}</p></div>
        </div>
      </div>

      <div class="card flex-1 flex flex-col justify-between">
        <div class="flex items-center justify-between gap-2 mb-2">
          <h3 class="font-bold text-slate-800 text-sm">Monthly Attendance</h3>
          <select id="attPageRange" class="bg-slate-100 border border-slate-200 text-xs font-semibold text-slate-700 rounded-xl px-2.5 py-1 outline-none">
            <option value="5" selected>This Semester</option>
            <option value="3">Last 3 Months</option>
          </select>
        </div>
        <div id="attMonthChart"></div>
      </div>
    </div>
  </div>

  <div class="card p-0 overflow-x-auto"><table class="table"><thead><tr><th>Date</th><th>Course</th><th>Status</th></tr></thead>
  <tbody>${records.map((r) => `<tr><td class="font-medium text-slate-700">${r.date}</td><td><span class="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 text-xs font-bold mr-1.5">${esc(r.course?.code)}</span>${esc(r.course?.title)}</td>
  <td><span class="px-2.5 py-1 rounded-full text-xs font-semibold capitalize ${color[r.status] || "bg-slate-100 text-slate-600"}">${r.status}</span></td></tr>`).join("") || emptyRow(3)}</tbody></table></div>`;

  requestAnimationFrame(() => {
    const ring = document.getElementById("attRingCircle");
    if (ring) ring.setAttribute("stroke-dashoffset", targetOffset.toFixed(1));
  });

  const sel = document.getElementById("attPageRange");
  const updateChart = () => drawMonthlyAttChart(buildAttMonths(records, Number(sel?.value || 5)));
  updateChart();
  sel?.addEventListener("change", updateChart);
})().catch((e) => toast(e.message, false));
