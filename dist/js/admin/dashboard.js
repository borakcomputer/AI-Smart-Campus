const main = document.getElementById("main");

function formatGrowthBadge(pct) {
  const num = Number(pct) || 0;
  const arrow = num >= 0 ? "↑" : "↓";
  const color = num > 0 ? "text-emerald-600" : num < 0 ? "text-rose-600" : "text-slate-500";
  return `<span class="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400 mt-1.5">
    <span class="${color} font-semibold">${arrow} ${Math.abs(num)}%</span> than last month
  </span>`;
}

function sparklineSvg(id, strokeColor, fillColor, points) {
  const w = 78;
  const h = 34;
  const max = Math.max(...points, 1);
  const min = Math.min(...points, 0);
  const span = Math.max(max - min, 1);
  const coords = points.map((v, i) => {
    const x = (i / Math.max(points.length - 1, 1)) * (w - 6) + 3;
    const y = h - 5 - ((v - min) / span) * (h - 12);
    return [x, y];
  });
  let d = `M ${coords[0][0].toFixed(1)} ${coords[0][1].toFixed(1)}`;
  for (let i = 1; i < coords.length; i++) {
    const [x0, y0] = coords[i - 1];
    const [x1, y1] = coords[i];
    const cx = ((x0 + x1) / 2).toFixed(1);
    d += ` C ${cx} ${y0.toFixed(1)}, ${cx} ${y1.toFixed(1)}, ${x1.toFixed(1)} ${y1.toFixed(1)}`;
  }
  const area = `${d} L ${coords[coords.length - 1][0].toFixed(1)} ${h} L ${coords[0][0].toFixed(1)} ${h} Z`;
  return `<svg class="w-16 sm:w-20 h-9 shrink-0" viewBox="0 0 ${w} ${h}" fill="none">
    <defs>
      <linearGradient id="spark-${id}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${fillColor}" stop-opacity="0.3"/>
        <stop offset="100%" stop-color="${fillColor}" stop-opacity="0"/>
      </linearGradient>
    </defs>
    <path d="${area}" class="chart-area-fade" fill="url(#spark-${id})"/>
    <path d="${d}" class="chart-line-draw" stroke="${strokeColor}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;
}

function timeAgo(dateValue) {
  const diffSec = Math.max(0, Math.floor((Date.now() - new Date(dateValue).getTime()) / 1000));
  if (diffSec < 60) return "Just now";
  const mins = Math.floor(diffSec / 60);
  if (mins < 60) return `${mins} min${mins > 1 ? "s" : ""} ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hour${hrs > 1 ? "s" : ""} ago`;
  const days = Math.floor(hrs / 24);
  if (days < 30) return `${days} day${days > 1 ? "s" : ""} ago`;
  return new Date(dateValue).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

function renderOverviewChart(series, unitLabel) {
  const container = document.getElementById("campusChartWrap");
  if (!container) return;
  const safeSeries = series && series.length ? series : [
    { label: "Mon", value: 0 },
    { label: "Tue", value: 0 },
    { label: "Wed", value: 0 },
    { label: "Thu", value: 0 },
    { label: "Fri", value: 0 },
    { label: "Sat", value: 0 },
    { label: "Sun", value: 0 },
  ];

  const width = 620;
  const height = 230;
  const padLeft = 36;
  const padRight = 24;
  const padTop = 34;
  const padBottom = 30;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const rawMax = Math.max(...safeSeries.map((d) => d.value), 4);
  const step = Math.max(1, Math.ceil(rawMax / 4));
  const yMax = step * 4;

  const coords = safeSeries.map((d, i) => {
    const x = padLeft + (i / Math.max(safeSeries.length - 1, 1)) * plotW;
    const y = padTop + plotH - (d.value / yMax) * plotH;
    return { x, y, label: d.label, value: d.value };
  });

  let linePath = `M ${coords[0].x.toFixed(1)} ${coords[0].y.toFixed(1)}`;
  for (let i = 1; i < coords.length; i++) {
    const p0 = coords[i - 1];
    const p1 = coords[i];
    const cx = ((p0.x + p1.x) / 2).toFixed(1);
    linePath += ` C ${cx} ${p0.y.toFixed(1)}, ${cx} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }
  const areaPath = `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`;

  let activeIdx = 0;
  coords.forEach((c, idx) => {
    if (c.value >= coords[activeIdx].value) activeIdx = idx;
  });

  const gridRows = [0, 1, 2, 3, 4]
    .map((i) => {
      const val = i * step;
      const y = padTop + plotH - (val / yMax) * plotH;
      return `
        <line x1="${padLeft}" y1="${y}" x2="${width - padRight}" y2="${y}" stroke="#e2e8f0" stroke-dasharray="3 3" stroke-width="1"/>
        <text x="${padLeft - 10}" y="${y + 4}" text-anchor="end" font-size="11" fill="#94a3b8">${val}</text>`;
    })
    .join("");

  const verticalGuides = coords
    .map((c) => `<line x1="${c.x}" y1="${padTop}" x2="${c.x}" y2="${padTop + plotH}" stroke="#f1f5f9" stroke-width="1"/>`)
    .join("");

  const xLabels = coords
    .map((c) => `<text x="${c.x}" y="${height - 8}" text-anchor="middle" font-size="11" fill="#64748b">${esc(c.label)}</text>`)
    .join("");

  const dots = coords
    .map(
      (c, i) => `
      <g class="cursor-pointer chart-point" data-idx="${i}">
        <circle cx="${c.x}" cy="${c.y}" r="14" fill="transparent"/>
        <circle cx="${c.x}" cy="${c.y}" r="${i === activeIdx ? 5.5 : 4}" class="chart-dot-pop" style="animation-delay:${180 + i * 75}ms" fill="#ffffff" stroke="#2563eb" stroke-width="2.5"/>
      </g>`
    )
    .join("");

  const activePoint = coords[activeIdx];
  const tipX = Math.min(Math.max(activePoint.x, padLeft + 54), width - padRight - 54);
  const tipY = Math.max(activePoint.y - 38, 4);

  container.innerHTML = `
    <div class="relative w-full overflow-hidden">
      <svg viewBox="0 0 ${width} ${height}" class="w-full h-48 sm:h-56 overflow-visible select-none">
        <defs>
          <linearGradient id="campusAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#3b82f6" stop-opacity="0.28"/>
            <stop offset="100%" stop-color="#3b82f6" stop-opacity="0.01"/>
          </linearGradient>
        </defs>
        ${gridRows}
        ${verticalGuides}
        <path d="${areaPath}" class="chart-area-fade" fill="url(#campusAreaGrad)"/>
        <path d="${linePath}" class="chart-line-draw" fill="none" stroke="#2563eb" stroke-width="2.8" stroke-linecap="round"/>
        ${xLabels}
        ${dots}
        <g id="chartTooltip" transform="translate(${tipX}, ${tipY})" style="transition: transform 0.22s ease;">
          <rect x="-54" y="0" width="108" height="24" rx="8" fill="#ffffff" stroke="#e2e8f0" filter="drop-shadow(0 4px 10px rgba(15,23,42,0.12))"/>
          <polygon points="-5,24 5,24 0,29" fill="#ffffff"/>
          <circle cx="-38" cy="12" r="3.5" fill="#2563eb"/>
          <text id="chartTooltipText" x="-29" y="16" font-size="11" font-weight="600" fill="#1e293b">${activePoint.value} ${esc(unitLabel)}</text>
        </g>
      </svg>
    </div>`;

  const moveTip = (el) => {
    const idx = Number(el.dataset.idx);
    const pt = coords[idx];
    if (!pt) return;
    const tip = document.getElementById("chartTooltip");
    const txt = document.getElementById("chartTooltipText");
    const nextX = Math.min(Math.max(pt.x, padLeft + 54), width - padRight - 54);
    const nextY = Math.max(pt.y - 38, 4);
    if (tip) tip.setAttribute("transform", `translate(${nextX}, ${nextY})`);
    if (txt) txt.textContent = `${pt.value} ${unitLabel}`;
  };

  container.querySelectorAll(".chart-point").forEach((el) => {
    el.addEventListener("mouseenter", () => moveTip(el));
    el.addEventListener("click", () => moveTip(el));
  });
}

(async () => {
  const [overviewRes, notices] = await Promise.all([
    api("/dashboard/overview").catch(() => null),
    api("/notices"),
  ]);

  const fallbackStats = overviewRes ? null : await api("/dashboard/stats");
  const counts = overviewRes?.counts || fallbackStats || { students: 0, teachers: 0, departments: 0, courses: 0 };
  const growth = overviewRes?.growth || { students: 0, teachers: 0, departments: 0, courses: 0 };
  const chartSeries = overviewRes?.chartSeries || { week: [], month: [], halfYear: [] };
  const recentActivity = overviewRes?.recentActivity || [];
  const adminName = getUser()?.name || "Super Admin";

  const kpiCards = [
    {
      id: "students",
      label: "Students",
      value: counts.students,
      growth: growth.students,
      href: "students.html",
      bg: "from-[#f5f9ff] to-[#eaf2ff] border-blue-200/70",
      iconBg: "bg-blue-100 text-blue-600",
      stroke: "#3b82f6",
      fill: "#3b82f6",
      spark: [4, 7, 6, 9, 8, 12, Math.max(counts.students, 10)],
      icon: `<svg class="w-6 h-6" viewBox="0 0 24 24" fill="currentColor"><path d="M12 3 1 9l11 6 9-4.91V17h2V9L12 3Zm-6.82 9.18L12 15.9l6.82-3.72L19 15.5c0 2.49-3.13 4.5-7 4.5s-7-2.01-7-4.5l.18-3.32Z"/></svg>`,
    },
    {
      id: "teachers",
      label: "Teachers",
      value: counts.teachers,
      growth: growth.teachers,
      href: "teachers.html",
      bg: "from-[#f3fcf7] to-[#e6f8ee] border-emerald-200/70",
      iconBg: "bg-emerald-100 text-emerald-600",
      stroke: "#10b981",
      fill: "#10b981",
      spark: [2, 3, 3, 5, 4, 6, Math.max(counts.teachers, 6)],
      icon: `<svg class="w-6 h-6" viewBox="0 0 24 24" fill="currentColor"><path d="M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9Zm0 2c-4.42 0-8 2.24-8 5v2h16v-2c0-2.76-3.58-5-8-5Z"/></svg>`,
    },
    {
      id: "departments",
      label: "Departments",
      value: counts.departments,
      growth: growth.departments,
      href: "departments.html",
      bg: "from-[#fffaf2] to-[#fef2df] border-amber-200/70",
      iconBg: "bg-amber-100 text-amber-600",
      stroke: "#f59e0b",
      fill: "#f59e0b",
      spark: [3, 4, 3, 5, 4, 6, Math.max(counts.departments, 5)],
      icon: `<svg class="w-6 h-6" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2 2 7v2h20V7L12 2ZM4 11v8h3v-8H4Zm6.5 0v8h3v-8h-3ZM17 11v8h3v-8h-3ZM2 21h20v2H2v-2Z"/></svg>`,
    },
    {
      id: "courses",
      label: "Courses",
      value: counts.courses,
      growth: growth.courses,
      href: "courses.html",
      bg: "from-[#faf7ff] to-[#f1eaff] border-violet-200/70",
      iconBg: "bg-violet-100 text-violet-600",
      stroke: "#8b5cf6",
      fill: "#8b5cf6",
      spark: [6, 9, 8, 12, 10, 14, Math.max(counts.courses, 14)],
      icon: `<svg class="w-6 h-6" viewBox="0 0 24 24" fill="currentColor"><path d="M6 2a2 2 0 0 0-2 2v15a3 3 0 0 0 3 3h13v-2H7a1 1 0 1 1 0-2h13V4a2 2 0 0 0-2-2H6Z"/></svg>`,
    },
  ];

  const noticeColors = [
    "bg-rose-100 text-rose-500",
    "bg-emerald-100 text-emerald-600",
    "bg-violet-100 text-violet-600",
  ];

  const activityDotColors = {
    blue: "bg-blue-500",
    rose: "bg-rose-500",
    emerald: "bg-emerald-500",
    amber: "bg-amber-500",
    violet: "bg-violet-500",
  };

  const quickActions = [
    {
      label: "Add Student",
      href: "students.html",
      tile: "bg-gradient-to-br from-[#eff5ff] to-[#e3edff] hover:to-[#d8e6ff] text-blue-800 border-blue-200/70",
      iconBg: "bg-blue-600 text-white",
      icon: `<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m17-9v6m3-3h-6m-4-4a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z"/></svg>`,
    },
    {
      label: "Add Teacher",
      href: "teachers.html",
      tile: "bg-gradient-to-br from-[#ecfdf5] to-[#dcfce7] hover:to-[#bbf7d0] text-emerald-800 border-emerald-200/70",
      iconBg: "bg-emerald-600 text-white",
      icon: `<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m17-9v6m3-3h-6m-4-4a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z"/></svg>`,
    },
    {
      label: "Create Notice",
      href: "notices.html",
      tile: "bg-gradient-to-br from-[#f5f3ff] to-[#ede9fe] hover:to-[#ddd6fe] text-violet-800 border-violet-200/70",
      iconBg: "bg-violet-600 text-white",
      icon: `<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M11 5 6 9H2v6h4l5 4V5Zm4.54 3.46a5 5 0 0 1 0 7.07m2.83-9.9a9 9 0 0 1 0 12.73"/></svg>`,
    },
    {
      label: "View Results",
      href: "results.html",
      tile: "bg-gradient-to-br from-[#fff7ed] to-[#ffedd5] hover:to-[#fed7aa] text-amber-900 border-amber-200/70",
      iconBg: "bg-amber-500 text-white",
      icon: `<svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M9 17v-5m4 5V7m4 10v-3M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z"/></svg>`,
    },
  ];

  const noticesHtml = notices.length
    ? notices
        .slice(0, 3)
        .map((n, idx) => {
          const isRecent = idx === 0 || Date.now() - new Date(n.createdAt).getTime() < 7 * 24 * 60 * 60 * 1000;
          const dateStr = new Date(n.createdAt).toLocaleDateString("en-US", {
            month: "short",
            day: "2-digit",
            year: "numeric",
          });
          return `
            <a href="notices.html" class="flex items-start justify-between gap-3 py-3 border-b border-slate-100 last:border-0 hover:bg-slate-50/80 rounded-xl px-2 -mx-2 transition">
              <div class="flex items-start gap-3 min-w-0">
                <div class="w-10 h-10 rounded-full ${noticeColors[idx % noticeColors.length]} flex items-center justify-center shrink-0 mt-0.5">
                  <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M11 5 6 9H2v6h4l5 4V5Zm4.54 3.46a5 5 0 0 1 0 7.07"/></svg>
                </div>
                <div class="min-w-0">
                  <div class="flex items-center gap-2 flex-wrap">
                    ${isRecent ? '<span class="px-2 py-0.5 rounded-full bg-rose-100 text-rose-600 text-[10px] font-bold uppercase tracking-wide">NEW</span>' : ""}
                    <p class="font-semibold text-sm text-slate-800 truncate">${esc(n.title)}</p>
                  </div>
                  <p class="text-xs text-slate-500 line-clamp-1 mt-0.5">${esc(n.body)}</p>
                </div>
              </div>
              <span class="shrink-0 inline-flex items-center gap-1 text-[11px] text-slate-400 mt-1 whitespace-nowrap">
                <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="17" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>
                ${dateStr}
              </span>
            </a>`;
        })
        .join("")
    : '<p class="text-sm text-slate-400 py-8 text-center">No notices published yet.</p>';

  const activityHtml = recentActivity.length
    ? recentActivity
        .slice(0, 4)
        .map(
          (a) => `
          <a href="${a.link || "users.html"}" class="flex items-center justify-between gap-3 py-2.5 px-2 -mx-2 rounded-xl hover:bg-slate-50 transition">
            <div class="flex items-center gap-3 min-w-0">
              <span class="w-2.5 h-2.5 rounded-full ${activityDotColors[a.color] || "bg-blue-500"} shrink-0"></span>
              <p class="text-sm text-slate-700 truncate">${esc(a.text)}</p>
            </div>
            <span class="text-xs text-slate-400 whitespace-nowrap shrink-0">${timeAgo(a.createdAt)}</span>
          </a>`
        )
        .join("")
    : '<p class="text-sm text-slate-400 py-6 text-center">No recent activity recorded yet.</p>';

  main.innerHTML = `
    <!-- Row 1: Welcome Banner & Date -->
    <div class="grid grid-cols-1 lg:grid-cols-[minmax(0,2.15fr)_minmax(250px,.85fr)] gap-5 reveal-on-load">
      <section class="admin-hero relative min-h-[190px] overflow-hidden p-6 sm:p-8 flex items-center">
        <div class="absolute inset-0 bg-[radial-gradient(circle_at_85%_20%,rgba(255,255,255,.22),transparent_30%)] pointer-events-none"></div>
        <div class="relative z-10 max-w-[58%] sm:max-w-[65%]">
          <p class="text-2xl sm:text-3xl font-extrabold text-white leading-tight">
            <span class="inline-block anim-wave mr-1">👋</span> Welcome Back,<br />
            ${esc(adminName)}!
          </p>
          <p class="text-sm sm:text-base text-blue-100 mt-3">Here’s what’s happening at your campus today.</p>
        </div>
        <svg class="absolute right-[-2%] bottom-0 w-[48%] h-[92%] opacity-95" viewBox="0 0 420 190" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="campusSky" x1="0" y1="0" x2="1" y2="1">
              <stop stop-color="#dbeafe"/>
              <stop offset="1" stop-color="#bfdbfe"/>
            </linearGradient>
          </defs>
          <path d="M0 154C74 132 116 150 175 132c73-22 114-14 245-40v98H0v-36Z" fill="#93c5fd" opacity=".55"/>
          <path d="M0 173c81-28 135-11 201-34 65-23 123-12 219-37v88H0v-17Z" fill="#60a5fa" opacity=".42"/>
          <rect x="82" y="60" width="122" height="104" rx="5" fill="url(#campusSky)" stroke="#fff" stroke-width="3"/>
          <rect x="196" y="40" width="118" height="124" rx="5" fill="#eff6ff" stroke="#fff" stroke-width="3"/>
          <rect x="306" y="72" width="82" height="92" rx="5" fill="#dbeafe" stroke="#fff" stroke-width="3"/>
          <path d="M73 60h140l-70-32-70 32Z" fill="#2563eb"/>
          <path d="M188 40h134l-67-31-67 31Z" fill="#1d4ed8"/>
          <path d="M300 72h94l-47-27-47 27Z" fill="#3b82f6"/>
          <rect x="114" y="80" width="20" height="22" rx="2" fill="#60a5fa"/>
          <rect x="150" y="80" width="20" height="22" rx="2" fill="#60a5fa"/>
          <rect x="114" y="116" width="20" height="22" rx="2" fill="#60a5fa"/>
          <rect x="150" y="116" width="20" height="22" rx="2" fill="#60a5fa"/>
          <rect x="226" y="62" width="22" height="25" rx="2" fill="#60a5fa"/>
          <rect x="264" y="62" width="22" height="25" rx="2" fill="#60a5fa"/>
          <rect x="226" y="102" width="22" height="25" rx="2" fill="#60a5fa"/>
          <rect x="264" y="102" width="22" height="25" rx="2" fill="#60a5fa"/>
          <rect x="327" y="90" width="17" height="20" rx="2" fill="#60a5fa"/>
          <rect x="354" y="90" width="17" height="20" rx="2" fill="#60a5fa"/>
          <rect x="238" y="137" width="35" height="27" rx="3" fill="#2563eb"/>
          <circle cx="52" cy="146" r="27" fill="#22c55e"/>
          <rect x="47" y="140" width="10" height="37" rx="5" fill="#78350f"/>
          <circle cx="395" cy="145" r="26" fill="#16a34a"/>
          <rect x="390" y="139" width="10" height="36" rx="5" fill="#78350f"/>
          <path d="M0 174h420" stroke="#fff" stroke-width="3"/>
        </svg>
      </section>

      <section class="card flex items-center justify-between gap-5 px-6 py-5 !rounded-[1.35rem]">
        <div class="min-w-0">
          <div class="w-10 h-10 rounded-xl bg-violet-100 text-violet-600 flex items-center justify-center mb-3">
            <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="17" rx="2"/><path stroke-linecap="round" d="M16 2v4M8 2v4M3 10h18"/></svg>
          </div>
          <p id="adminDashboardDate" class="text-sm font-bold text-slate-800">Today</p>
          <p id="adminDashboardTime" class="text-2xl font-extrabold text-indigo-700 mt-1">--:--</p>
        </div>
        <div class="relative w-24 h-24 shrink-0 rounded-full bg-gradient-to-br from-blue-50 to-violet-100 border-8 border-white shadow-lg">
          <div class="absolute inset-2 rounded-full border-2 border-indigo-200"></div>
          <div class="absolute left-1/2 top-1/2 h-8 w-1 -translate-x-1/2 -translate-y-full origin-bottom rounded-full bg-violet-600" id="adminClockMinute"></div>
          <div class="absolute left-1/2 top-1/2 h-6 w-1 -translate-x-1/2 -translate-y-full origin-bottom rounded-full bg-indigo-400" id="adminClockHour"></div>
          <div class="absolute left-1/2 top-1/2 w-3 h-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-rose-500"></div>
        </div>
      </section>
    </div>

    <!-- Row 1: KPI Cards -->
    <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mt-5">
      ${kpiCards
        .map(
          (c, i) => `
        <a href="${c.href}" style="animation-delay:${i * 55}ms" class="kpi-card bg-gradient-to-br ${c.bg} p-4 md:p-5 flex items-center justify-between gap-3 reveal-on-load">
          <div class="flex items-center gap-3.5 min-w-0">
            <div class="w-12 h-12 rounded-full ${c.iconBg} flex items-center justify-center shrink-0 shadow-sm">${c.icon}</div>
            <div class="min-w-0">
              <p class="text-2xl font-bold text-slate-800 leading-none">${c.value}</p>
              <p class="text-slate-600 text-sm font-medium mt-1">${c.label}</p>
              ${formatGrowthBadge(c.growth)}
            </div>
          </div>
          ${sparklineSvg(c.id, c.stroke, c.fill, c.spark)}
        </a>`
        )
        .join("")}
    </div>

    <!-- Row 2: Campus Overview & Latest Notices -->
    <div class="grid grid-cols-1 xl:grid-cols-12 gap-5 mt-5 items-stretch">
      <div class="card xl:col-span-7 flex flex-col justify-between reveal-on-load" style="animation-delay:140ms">
        <div class="flex items-center justify-between gap-3 mb-4">
          <div class="flex items-center gap-2.5">
            <div class="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" d="M4 19V5m5 14V9m5 10v-6m5 6V4"/></svg>
            </div>
            <h2 class="font-bold text-slate-800 text-base">Campus Overview</h2>
          </div>
          <select id="overviewRange" class="bg-slate-100/90 hover:bg-slate-200/70 border border-slate-200 text-slate-700 text-xs font-semibold rounded-xl px-3 py-1.5 outline-none cursor-pointer transition">
            <option value="week">This Week</option>
            <option value="month" selected>This Month</option>
            <option value="halfYear">Last 6 Months</option>
          </select>
        </div>
        <div id="campusChartWrap" class="w-full"></div>
      </div>

      <div class="card xl:col-span-5 flex flex-col reveal-on-load" style="animation-delay:180ms">
        <div class="flex items-center justify-between gap-3 mb-3">
          <div class="flex items-center gap-2.5">
            <div class="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M11 5 6 9H2v6h4l5 4V5Zm4.54 3.46a5 5 0 0 1 0 7.07"/></svg>
            </div>
            <h2 class="font-bold text-slate-800 text-base">Latest Notices</h2>
          </div>
          <a href="notices.html" class="px-3 py-1 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-600 text-xs font-semibold transition">View All →</a>
        </div>
        <div class="flex-1 flex flex-col justify-center">${noticesHtml}</div>
      </div>
    </div>

    <!-- Row 3: Quick Actions & Recent Activity -->
    <div class="grid grid-cols-1 xl:grid-cols-12 gap-5 mt-5 items-stretch">
      <div class="card xl:col-span-6 flex flex-col justify-between reveal-on-load" style="animation-delay:220ms">
        <div class="flex items-center gap-2.5 mb-4">
          <div class="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M13 2 3 14h9l-1 8 10-12h-9l1-8Z"/></svg>
          </div>
          <h2 class="font-bold text-slate-800 text-base">Quick Actions</h2>
        </div>
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          ${quickActions
            .map(
              (a) => `
            <a href="${a.href}" class="quick-action-tile border rounded-2xl p-4 flex flex-col items-center justify-center text-center gap-2.5 group ${a.tile}">
              <div class="w-10 h-10 rounded-xl ${a.iconBg} flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">${a.icon}</div>
              <span class="text-xs font-bold">${a.label}</span>
            </a>`
            )
            .join("")}
        </div>
      </div>

      <div class="card xl:col-span-4 flex flex-col justify-between reveal-on-load" style="animation-delay:260ms">
        <div>
          <div class="flex items-center justify-between gap-3 mb-3">
            <div class="flex items-center gap-2.5">
              <div class="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path stroke-linecap="round" d="M12 7v5l3 2"/></svg>
              </div>
              <h2 class="font-bold text-slate-800 text-base">Recent Activity</h2>
            </div>
            <a href="users.html" class="px-3 py-1 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-600 text-xs font-semibold transition">View All →</a>
          </div>
          <div class="divide-y divide-slate-100">${activityHtml}</div>
        </div>
      </div>

      <a href="assistant.html" class="relative overflow-hidden rounded-[1.35rem] bg-gradient-to-br from-fuchsia-500 via-violet-600 to-indigo-700 p-5 text-white shadow-xl hover:-translate-y-1 transition-transform reveal-on-load xl:col-span-2 flex flex-col items-center justify-center text-center" style="animation-delay:300ms">
        <div class="absolute -top-8 -right-8 w-28 h-28 rounded-full bg-white/10 blur-xl"></div>
        <span class="relative px-3 py-1 rounded-full bg-white/20 text-[10px] font-bold uppercase tracking-wider">Need Help?</span>
        <div class="relative w-20 h-20 my-3 rounded-3xl bg-white/15 border border-white/25 flex items-center justify-center shadow-inner">
          <svg class="w-14 h-14" viewBox="0 0 64 64" fill="none" aria-hidden="true">
            <rect x="13" y="18" width="38" height="32" rx="12" fill="#fff"/>
            <rect x="20" y="27" width="24" height="14" rx="7" fill="#312e81"/>
            <circle cx="27" cy="34" r="3" fill="#22d3ee"/>
            <circle cx="37" cy="34" r="3" fill="#22d3ee"/>
            <path d="M28 43h8" stroke="#312e81" stroke-width="2" stroke-linecap="round"/>
            <path d="M32 18v-7" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
            <circle cx="32" cy="9" r="4" fill="#fbbf24"/>
            <path d="M13 34H7m50 0h-6" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
          </svg>
        </div>
        <p class="relative text-sm font-bold">Ask our AI Assistant</p>
        <span class="relative mt-2 px-3 py-1.5 rounded-full bg-white text-violet-700 text-xs font-bold">Chat Now →</span>
      </a>
    </div>
  `;

  const rangeSelect = document.getElementById("overviewRange");
  function updateChart() {
    const mode = rangeSelect?.value || "month";
    const unit = mode === "month" ? "Records" : "Students";
    renderOverviewChart(chartSeries[mode], unit);
  }
  updateChart();
  rangeSelect?.addEventListener("change", updateChart);

  const updateDashboardClock = () => {
    const now = new Date();
    const dateEl = document.getElementById("adminDashboardDate");
    const timeEl = document.getElementById("adminDashboardTime");
    const minuteEl = document.getElementById("adminClockMinute");
    const hourEl = document.getElementById("adminClockHour");
    if (dateEl) {
      dateEl.textContent = now.toLocaleDateString("en-US", {
        weekday: "long",
        month: "short",
        day: "numeric",
        year: "numeric",
      });
    }
    if (timeEl) {
      timeEl.textContent = now.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
      });
    }
    if (minuteEl) minuteEl.style.transform = `translate(-50%, -100%) rotate(${now.getMinutes() * 6}deg)`;
    if (hourEl) hourEl.style.transform = `translate(-50%, -100%) rotate(${(now.getHours() % 12) * 30 + now.getMinutes() / 2}deg)`;
  };
  updateDashboardClock();
  setInterval(updateDashboardClock, 30000);
})().catch((e) => toast(e.message, false));
