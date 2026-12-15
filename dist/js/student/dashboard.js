const main = document.getElementById("main");

function sparkSvg(id, stroke, fill, points) {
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
  return `<svg class="w-20 h-9 shrink-0" viewBox="0 0 ${w} ${h}" fill="none">
    <defs>
      <linearGradient id="st-spark-${id}" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${fill}" stop-opacity="0.28"/>
        <stop offset="100%" stop-color="${fill}" stop-opacity="0"/>
      </linearGradient>
    </defs>
    <path d="${area}" fill="url(#st-spark-${id})"/>
    <path d="${d}" class="chart-line-draw" stroke="${stroke}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
  </svg>`;
}

function buildMonthlyAttendanceSeries(records, mode = "semester") {
  const now = new Date();
  const monthsCount = mode === "quarter" ? 4 : 6;
  const buckets = [];

  for (let i = monthsCount - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
    const label = d.toLocaleDateString("en-US", { month: "short" });
    buckets.push({ key, label, total: 0, present: 0 });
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
    value: b.total > 0 ? Math.round((b.present / b.total) * 100) : 0,
    total: b.total,
  }));
}

function renderAttendanceChart(series) {
  const wrap = document.getElementById("studentAttChartWrap");
  if (!wrap) return;

  const width = 620;
  const height = 225;
  const padLeft = 42;
  const padRight = 24;
  const padTop = 34;
  const padBottom = 30;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;

  const coords = series.map((d, i) => {
    const x = padLeft + (i / Math.max(series.length - 1, 1)) * plotW;
    const y = padTop + plotH - (Math.min(100, Math.max(0, d.value)) / 100) * plotH;
    return { x, y, label: d.label, value: d.value, total: d.total };
  });

  let linePath = `M ${coords[0].x.toFixed(1)} ${coords[0].y.toFixed(1)}`;
  for (let i = 1; i < coords.length; i++) {
    const p0 = coords[i - 1];
    const p1 = coords[i];
    const cx = ((p0.x + p1.x) / 2).toFixed(1);
    linePath += ` C ${cx} ${p0.y.toFixed(1)}, ${cx} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }
  const areaPath = `${linePath} L ${coords[coords.length - 1].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(padTop + plotH).toFixed(1)} Z`;

  let activeIdx = coords.length - 1;
  coords.forEach((c, idx) => {
    if (c.value >= coords[activeIdx].value) activeIdx = idx;
  });

  const gridRows = [0, 25, 50, 75, 100]
    .map((val) => {
      const y = padTop + plotH - (val / 100) * plotH;
      return `
        <line x1="${padLeft}" y1="${y}" x2="${width - padRight}" y2="${y}" stroke="#e2e8f0" stroke-dasharray="3 3" stroke-width="1"/>
        <text x="${padLeft - 10}" y="${y + 4}" text-anchor="end" font-size="11" fill="#94a3b8">${val}%</text>`;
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
      <g class="cursor-pointer att-point" data-idx="${i}">
        <circle cx="${c.x}" cy="${c.y}" r="14" fill="transparent"/>
        <circle cx="${c.x}" cy="${c.y}" r="${i === activeIdx ? 5.5 : 4}" class="chart-dot-pop" style="animation-delay:${220 + i * 90}ms" fill="#ffffff" stroke="#7c3aed" stroke-width="2.5"/>
      </g>`
    )
    .join("");

  const activePt = coords[activeIdx];
  const tipX = Math.min(Math.max(activePt.x, padLeft + 32), width - padRight - 32);
  const tipY = Math.max(activePt.y - 38, 4);

  wrap.innerHTML = `
    <div class="relative w-full">
      <svg viewBox="0 0 ${width} ${height}" class="w-full h-56 overflow-visible select-none">
        <defs>
          <linearGradient id="studentAttGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#8b5cf6" stop-opacity="0.32"/>
            <stop offset="100%" stop-color="#8b5cf6" stop-opacity="0.01"/>
          </linearGradient>
        </defs>
        ${gridRows}
        ${verticalGuides}
        <path d="${areaPath}" class="chart-area-fade" fill="url(#studentAttGrad)"/>
        <path d="${linePath}" class="chart-line-draw" fill="none" stroke="#7c3aed" stroke-width="2.8" stroke-linecap="round"/>
        ${xLabels}
        ${dots}
        <g id="attTooltip" transform="translate(${tipX}, ${tipY})" style="transition: transform 0.22s ease;">
          <rect x="-26" y="0" width="52" height="24" rx="8" fill="#5b21b6" filter="drop-shadow(0 6px 12px rgba(91,33,182,0.3))"/>
          <polygon points="-5,24 5,24 0,30" fill="#5b21b6"/>
          <text id="attTooltipText" x="0" y="16" text-anchor="middle" font-size="11" font-weight="700" fill="#ffffff">${activePt.value}%</text>
        </g>
      </svg>
    </div>`;

  wrap.querySelectorAll(".att-point").forEach((el) => {
    el.addEventListener("mouseenter", () => {
      const pt = coords[Number(el.dataset.idx)];
      if (!pt) return;
      const tip = document.getElementById("attTooltip");
      const txt = document.getElementById("attTooltipText");
      const nextX = Math.min(Math.max(pt.x, padLeft + 32), width - padRight - 32);
      const nextY = Math.max(pt.y - 38, 4);
      if (tip) tip.setAttribute("transform", `translate(${nextX}, ${nextY})`);
      if (txt) txt.textContent = `${pt.value}%`;
    });
  });
}

(async () => {
  const [{ user, profile }, att, res, notices] = await Promise.all([
    api("/auth/me"),
    api("/attendance/me"),
    api("/results/me"),
    api("/notices"),
  ]);

  const records = att?.records || [];
  const presentCount = records.filter((r) => r.status !== "absent").length;
  const completedCourses = new Set(
    (res?.results || [])
      .filter((r) => r.exam === "Final")
      .map((r) => String(r.course?._id || r.course))
  ).size;

  const deptName = profile?.department?.name || "Smart Campus";
  const semesterLabel = profile?.semester ? `Semester ${profile.semester}` : "Active Student";

  const kpiCards = [
    {
      id: "att",
      label: "Attendance",
      value: `${att?.percentage ?? 0}%`,
      sub: records.length ? `${presentCount}/${records.length} present` : "No records yet",
      href: "attendance.html",
      bg: "from-[#faf7ff] to-[#f1eaff] border-violet-200/70",
      iconBg: "bg-violet-100 text-violet-600",
      stroke: "#8b5cf6",
      fill: "#8b5cf6",
      spark: [65, 72, 70, 80, 78, 88, Math.max(att?.percentage ?? 0, 15)],
      icon: `<svg class="w-6 h-6" viewBox="0 0 24 24" fill="currentColor"><path d="M16 11c1.66 0 2.99-1.34 2.99-3S17.66 5 16 5s-3 1.34-3 3 1.34 3 3 3Zm-8 0c1.66 0 2.99-1.34 2.99-3S9.66 5 8 5 5 6.34 5 8s1.34 3 3 3Zm0 2c-2.33 0-7 1.17-7 3.5V19h14v-2.5c0-2.33-4.67-3.5-7-3.5Zm8 0c-.29 0-.62.02-.97.05 1.16.84 1.97 1.97 1.97 3.45V19h6v-2.5c0-2.33-4.67-3.5-7-3.5Z"/></svg>`,
    },
    {
      id: "cgpa",
      label: "CGPA",
      value: (res?.cgpa ?? 0).toFixed(2),
      sub: (res?.results || []).length ? `${res.results.length} exam records` : "No finals yet",
      href: "results.html",
      bg: "from-[#f5f9ff] to-[#e9f2ff] border-blue-200/70",
      iconBg: "bg-blue-100 text-blue-600",
      stroke: "#3b82f6",
      fill: "#3b82f6",
      spark: [2.8, 3.1, 3.0, 3.4, 3.3, 3.6, Math.max(res?.cgpa ?? 0, 1.5)],
      icon: `<svg class="w-6 h-6" viewBox="0 0 24 24" fill="currentColor"><path d="M19 5h-2V3H7v2H5c-1.1 0-2 .9-2 2v1c0 2.55 1.92 4.63 4.39 4.94A5.01 5.01 0 0 0 11 15.9V19H7v2h10v-2h-4v-3.1a5.01 5.01 0 0 0 3.61-2.96C19.08 12.63 21 10.55 21 8V7c0-1.1-.9-2-2-2ZM5 8V7h2v3.82C5.84 10.4 5 9.3 5 8Zm14 0c0 1.3-.84 2.4-2 2.82V7h2v1Z"/></svg>`,
    },
    {
      id: "courses",
      label: "Completed Courses",
      value: String(completedCourses),
      sub: completedCourses ? "+1 this semester" : "Awaiting finals",
      href: "results.html",
      bg: "from-[#f4fcf7] to-[#e7f8ef] border-emerald-200/70",
      iconBg: "bg-emerald-100 text-emerald-600",
      stroke: "#10b981",
      fill: "#10b981",
      spark: [2, 4, 5, 7, 8, 10, Math.max(completedCourses, 4)],
      icon: `<svg class="w-6 h-6" viewBox="0 0 24 24" fill="currentColor"><path d="M6 2a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H6Zm2 4h8v2H8V6Zm0 4h8v2H8v-2Zm0 4h5v2H8v-2Z"/></svg>`,
    },
    {
      id: "notices",
      label: "Notices",
      value: String((notices || []).length),
      sub: (notices || []).length ? "Active campus updates" : "All caught up",
      href: "notices.html",
      bg: "from-[#fff6f8] to-[#ffebf0] border-rose-200/70",
      iconBg: "bg-rose-100 text-rose-500",
      stroke: "#f43f5e",
      fill: "#f43f5e",
      spark: [1, 2, 1, 3, 2, 4, Math.max((notices || []).length, 2)],
      icon: `<svg class="w-6 h-6" viewBox="0 0 24 24" fill="currentColor"><path d="M12 22a2 2 0 0 0 2-2h-4a2 2 0 0 0 2 2Zm6-6v-5c0-3.07-1.63-5.64-4.5-6.32V4a1.5 1.5 0 0 0-3 0v.68C7.64 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2Z"/></svg>`,
    },
  ];

  const noticeBadges = [
    "bg-rose-100 text-rose-600",
    "bg-blue-100 text-blue-600",
    "bg-emerald-100 text-emerald-600",
  ];

  const noticesHtml = (notices || []).length
    ? notices
        .slice(0, 3)
        .map((n, idx) => {
          const isNew = idx === 0 || Date.now() - new Date(n.createdAt).getTime() < 7 * 24 * 60 * 60 * 1000;
          const dateStr = new Date(n.createdAt).toLocaleDateString("en-US", {
            month: "short",
            day: "2-digit",
            year: "numeric",
          });
          return `
            <a href="notices.html" class="flex items-center justify-between gap-3 py-3 px-2 -mx-2 rounded-xl border-b border-slate-100 last:border-0 hover:bg-slate-50/90 transition group">
              <div class="flex items-center gap-3 min-w-0">
                <div class="w-10 h-10 rounded-full ${noticeBadges[idx % noticeBadges.length]} flex items-center justify-center shrink-0">
                  <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="17" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>
                </div>
                <div class="min-w-0">
                  <div class="flex items-center gap-2">
                    ${isNew ? '<span class="px-2 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-bold uppercase tracking-wide shrink-0">New</span>' : ""}
                    <p class="font-semibold text-sm text-slate-800 truncate">${esc(n.title)}</p>
                  </div>
                  <p class="text-[11px] text-slate-400 mt-1 flex items-center gap-1">
                    <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>
                    ${dateStr}
                  </p>
                </div>
              </div>
              <svg class="w-4 h-4 text-slate-400 group-hover:text-blue-600 group-hover:translate-x-0.5 transition shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="m9 18 6-6-6-6"/></svg>
            </a>`;
        })
        .join("")
    : '<p class="text-sm text-slate-400 py-8 text-center">No notices published yet.</p>';

  const quickLinks = [
    {
      label: "My Profile",
      href: "profile.html",
      cls: "from-blue-500/90 to-indigo-500/90 text-white shadow-blue-500/20",
      iconWrap: "bg-white/20 text-white",
      icon: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path stroke-linecap="round" d="M5 20a7 7 0 0 1 14 0"/></svg>`,
    },
    {
      label: "Routine",
      href: "routine.html",
      cls: "from-emerald-100 to-teal-100 text-emerald-900 border border-emerald-200/70",
      iconWrap: "bg-emerald-500 text-white",
      icon: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="17" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/></svg>`,
    },
    {
      label: "Results",
      href: "results.html",
      cls: "from-amber-100 to-orange-100 text-amber-900 border border-amber-200/70",
      iconWrap: "bg-amber-500 text-white",
      icon: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" d="M9 17v-5m4 5V7m4 10v-3"/></svg>`,
    },
    {
      label: "Complaints",
      href: "complaints.html",
      cls: "from-violet-100 to-purple-100 text-violet-900 border border-violet-200/70",
      iconWrap: "bg-violet-600 text-white",
      icon: `<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10Z"/></svg>`,
    },
  ];

  const heroTips = [
    "Have a great day at Smart Campus!",
    "Stay consistent — track your attendance & routines easily.",
    "Need academic help? Try the AI Campus Assistant anytime!",
  ];

  const quotes = [
    "Education is the key to a better tomorrow.",
    "Small daily progress leads to extraordinary results.",
    "Curiosity is the spark behind every great discovery.",
  ];

  main.innerHTML = `
    <!-- Animated Hero Welcome Banner -->
    <section class="relative overflow-hidden rounded-[22px] text-white p-6 md:px-8 md:py-7 shadow-xl shadow-indigo-500/20 reveal-on-load" style="background:linear-gradient(115deg, #1d4ed8 0%, #2563eb 36%, #6366f1 70%, #9333ea 100%)">
      <!-- Dreamy Clouds & Light Streaks -->
      <div class="absolute -right-8 -top-10 w-72 h-72 rounded-full bg-fuchsia-400/25 blur-3xl pointer-events-none"></div>
      <div class="absolute right-8 -bottom-12 w-56 h-32 rounded-full bg-white/20 blur-2xl pointer-events-none"></div>
      <div class="absolute left-1/3 -top-14 w-64 h-44 rounded-full bg-cyan-300/20 blur-3xl pointer-events-none"></div>

      <div class="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div class="max-w-xl">
          <p class="text-base md:text-lg font-semibold text-amber-200 flex items-center gap-2">
            <span>Welcome Back!</span>
            <span class="anim-wave">👋</span>
          </p>
          <h2 class="text-2xl sm:text-[32px] font-extrabold tracking-tight mt-1 leading-tight">${esc(user.name)}</h2>
          <p id="heroTipText" class="text-sm text-blue-100/95 mt-1.5 transition-opacity duration-300">${heroTips[0]}</p>
          <div class="mt-4 inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-950/35 border border-white/20 backdrop-blur-md text-xs font-semibold shadow-sm">
            <span>🎓</span>
            <span>${esc(deptName)} · ${esc(semesterLabel)}</span>
          </div>
        </div>

        <!-- 3D-Styled Shaded Books, Cap, Clouds & Paper Plane Trail -->
        <div class="hidden sm:flex items-center pr-1 shrink-0">
          <div class="relative w-64 h-32 flex items-center justify-end">
            <!-- Paper Plane & Dashed Trail -->
            <svg class="w-28 h-20 absolute left-0 top-1 pointer-events-none" viewBox="0 0 120 80" fill="none">
              <path d="M12 66 C 32 62, 50 42, 74 26" stroke="rgba(255,255,255,0.5)" stroke-width="1.8" stroke-dasharray="4 4" stroke-linecap="round"/>
              <g class="anim-plane">
                <path d="M104 8 L68 25 L80 30 L85 42 L91 32 L100 37 Z" fill="#ffffff" fill-opacity="0.95"/>
                <path d="M80 30 L104 8 L87 31 Z" fill="#c7d2fe"/>
              </g>
            </svg>
            <span class="w-2 h-2 rounded-full bg-amber-300 absolute left-16 bottom-6 anim-twinkle"></span>
            <span class="w-1.5 h-1.5 rounded-full bg-white absolute left-28 top-2 anim-twinkle" style="animation-delay:0.8s"></span>
            <span class="w-2 h-2 rounded-full bg-cyan-200 absolute right-3 top-2 anim-twinkle" style="animation-delay:1.4s"></span>

            <!-- Shaded Books & Graduation Cap -->
            <svg class="w-44 h-32 anim-float drop-shadow-2xl" viewBox="0 0 210 155" fill="none">
              <defs>
                <linearGradient id="bookB" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#818cf8"/><stop offset="100%" stop-color="#3730a3"/></linearGradient>
                <linearGradient id="bookT" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fb923c"/><stop offset="100%" stop-color="#dc2626"/></linearGradient>
                <linearGradient id="capTop" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#334155"/><stop offset="100%" stop-color="#0f172a"/></linearGradient>
              </defs>
              <!-- Soft Clouds -->
              <ellipse cx="115" cy="136" rx="76" ry="12" fill="#e0e7ff" fill-opacity="0.35"/>
              <circle cx="54" cy="126" r="18" fill="#ffffff" fill-opacity="0.22"/>
              <circle cx="176" cy="122" r="20" fill="#ffffff" fill-opacity="0.22"/>
              <!-- Bottom Book -->
              <rect x="44" y="100" width="134" height="28" rx="7" fill="url(#bookB)"/>
              <rect x="70" y="106" width="102" height="16" rx="3" fill="#f8fafc"/>
              <line x1="76" y1="112" x2="164" y2="112" stroke="#cbd5e1" stroke-width="1.5"/>
              <line x1="76" y1="117" x2="156" y2="117" stroke="#e2e8f0" stroke-width="1.5"/>
              <!-- Top Book -->
              <rect x="52" y="71" width="122" height="27" rx="7" fill="url(#bookT)"/>
              <rect x="76" y="77" width="92" height="15" rx="3" fill="#fff7ed"/>
              <line x1="82" y1="83" x2="160" y2="83" stroke="#fed7aa" stroke-width="1.5"/>
              <!-- Graduation Cap -->
              <path d="M113 18 L52 43 L113 68 L174 43 Z" fill="url(#capTop)" stroke="#475569" stroke-width="1.2"/>
              <path d="M77 53 V69 C77 78 93 84 113 84 C133 84 149 78 149 69 V53 L113 68 Z" fill="#1e293b"/>
              <circle cx="113" cy="43" r="4" fill="#fbbf24"/>
              <path d="M113 43 L156 50 V75" stroke="#fbbf24" stroke-width="3" stroke-linecap="round"/>
              <path d="M152 75 H160 L158 86 H154 Z" fill="#f59e0b"/>
            </svg>
          </div>
        </div>
      </div>

      <!-- Carousel Dots -->
      <div class="relative z-10 flex items-center justify-center gap-1.5 mt-2">
        ${heroTips
          .map(
            (_, idx) => `<button type="button" data-tip="${idx}" aria-label="Show tip ${idx + 1}" class="hero-dot h-1.5 rounded-full transition-all ${idx === 0 ? "w-4 bg-white" : "w-1.5 bg-white/45 hover:bg-white/75"}"></button>`
          )
          .join("")}
      </div>
    </section>

    <!-- 4 KPI Cards -->
    <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mt-5">
      ${kpiCards
        .map(
          (c, i) => `
        <a href="${c.href}" style="animation-delay:${i * 60}ms" class="kpi-card bg-gradient-to-br ${c.bg} p-4 md:p-5 flex items-center justify-between gap-3 reveal-on-load">
          <div class="flex items-center gap-3.5 min-w-0">
            <div class="w-12 h-12 rounded-2xl ${c.iconBg} flex items-center justify-center shrink-0 shadow-sm">${c.icon}</div>
            <div class="min-w-0">
              <p class="text-xs font-semibold text-slate-600">${c.label}</p>
              <p class="text-2xl font-bold text-slate-900 leading-tight mt-0.5">${c.value}</p>
              <p class="text-[11px] font-medium text-emerald-600 mt-1 truncate">↑ ${esc(c.sub)}</p>
            </div>
          </div>
          ${sparkSvg(c.id, c.stroke, c.fill, c.spark)}
        </a>`
        )
        .join("")}
    </div>

    <!-- Middle Row: My Attendance Overview & Latest Notices -->
    <div class="grid grid-cols-1 xl:grid-cols-12 gap-5 mt-5 items-stretch">
      <div class="card xl:col-span-7 flex flex-col justify-between">
        <div class="flex items-center justify-between gap-3 mb-3 flex-wrap">
          <div class="flex items-center gap-2.5">
            <div class="w-8 h-8 rounded-xl bg-violet-100/80 text-violet-600 flex items-center justify-center">
              <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" d="M4 19V5m5 14V9m5 10v-6m5 6V4"/></svg>
            </div>
            <h2 class="font-bold text-slate-800 text-base">My Attendance Overview</h2>
            ${records.length === 0 ? '<span class="px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 text-[11px] font-medium">No classes marked yet</span>' : ""}
          </div>
          <select id="attRangeSelect" class="bg-slate-100/90 hover:bg-slate-200/70 border border-slate-200 text-slate-700 text-xs font-semibold rounded-xl px-3 py-1.5 outline-none cursor-pointer transition">
            <option value="semester" selected>This Semester</option>
            <option value="quarter">Last 4 Months</option>
          </select>
        </div>
        <div id="studentAttChartWrap" class="w-full"></div>
      </div>

      <div class="card xl:col-span-5 flex flex-col">
        <div class="flex items-center justify-between gap-3 mb-3">
          <div class="flex items-center gap-2.5">
            <div class="w-8 h-8 rounded-xl bg-violet-100/80 text-violet-600 flex items-center justify-center">
              <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M11 5 6 9H2v6h4l5 4V5Zm4.54 3.46a5 5 0 0 1 0 7.07"/></svg>
            </div>
            <h2 class="font-bold text-slate-800 text-base">Latest Notices</h2>
          </div>
          <a href="notices.html" class="px-3 py-1 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-600 text-xs font-semibold transition">View All →</a>
        </div>
        <div class="flex-1 flex flex-col justify-center">${noticesHtml}</div>
      </div>
    </div>

    <!-- Bottom Row: Quick Links & Quote Card -->
    <div class="grid grid-cols-1 xl:grid-cols-12 gap-5 mt-5 items-stretch">
      <div class="card xl:col-span-8 flex flex-col justify-between">
        <div class="flex items-center gap-2.5 mb-4">
          <div class="w-8 h-8 rounded-xl bg-amber-100/80 text-amber-500 flex items-center justify-center">
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M13 2 3 14h9l-1 8 10-12h-9l1-8Z"/></svg>
          </div>
          <h2 class="font-bold text-slate-800 text-base">Quick Links</h2>
        </div>
        <div class="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
          ${quickLinks
            .map(
              (q) => `
            <a href="${q.href}" class="quick-action-tile bg-gradient-to-r ${q.cls} rounded-2xl px-4 py-3.5 flex items-center justify-between gap-2 shadow-sm group">
              <div class="flex items-center gap-2.5 min-w-0">
                <span class="w-8 h-8 rounded-xl ${q.iconWrap} flex items-center justify-center shrink-0">${q.icon}</span>
                <span class="text-xs sm:text-sm font-bold truncate">${q.label}</span>
              </div>
              <span class="text-sm font-bold group-hover:translate-x-1 transition-transform">→</span>
            </a>`
            )
            .join("")}
        </div>
      </div>

      <div id="studentQuoteCard" class="card xl:col-span-4 bg-gradient-to-br from-[#eff4ff] via-[#e7eeff] to-[#dde6ff] border-indigo-200/70 flex items-center justify-between gap-3 cursor-pointer select-none" title="Click for next quote">
        <div class="min-w-0">
          <span class="text-4xl font-black text-blue-600 leading-none block -mb-1">“</span>
          <p id="studentQuoteText" class="text-[14.5px] font-semibold italic text-indigo-950 leading-relaxed">${quotes[0]}</p>
        </div>
        <svg class="w-24 h-24 shrink-0 anim-float drop-shadow-md" viewBox="0 0 110 110" fill="none">
          <defs>
            <linearGradient id="qBookL" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="100%" stop-color="#dbeafe"/></linearGradient>
            <linearGradient id="qBookR" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#f8fafc"/><stop offset="100%" stop-color="#c7d2fe"/></linearGradient>
          </defs>
          <ellipse cx="55" cy="88" rx="38" ry="7" fill="#6366f1" fill-opacity="0.18"/>
          <path d="M55 34 C40 24 22 25 12 31 V77 C22 71 40 71 55 80 Z" fill="url(#qBookL)" stroke="#818cf8" stroke-width="2"/>
          <path d="M55 34 C70 24 88 25 98 31 V77 C88 71 70 71 55 80 Z" fill="url(#qBookR)" stroke="#818cf8" stroke-width="2"/>
          <path d="M55 34 V80" stroke="#4f46e5" stroke-width="2.2"/>
          <path d="M20 43 C29 39 39 39 48 44 M20 53 C29 49 39 49 48 54 M20 63 C29 59 39 59 48 64" stroke="#93c5fd" stroke-width="2" stroke-linecap="round"/>
          <path d="M62 44 C71 39 81 39 90 43 M62 54 C71 49 81 49 90 53 M62 64 C71 59 81 59 90 63" stroke="#a5b4fc" stroke-width="2" stroke-linecap="round"/>
        </svg>
      </div>
    </div>
  `;

  // Hero tip dot switcher + gentle auto-rotate
  let tipIndex = 0;
  const setTip = (idx) => {
    tipIndex = idx;
    const tipEl = document.getElementById("heroTipText");
    if (tipEl) tipEl.textContent = heroTips[idx];
    document.querySelectorAll(".hero-dot").forEach((dot, i) => {
      dot.classList.toggle("w-4", i === idx);
      dot.classList.toggle("bg-white", i === idx);
      dot.classList.toggle("w-1.5", i !== idx);
      dot.classList.toggle("bg-white/45", i !== idx);
    });
  };
  document.querySelectorAll(".hero-dot").forEach((btn) => {
    btn.addEventListener("click", () => setTip(Number(btn.dataset.tip)));
  });
  setInterval(() => {
    if (document.getElementById("heroTipText")) {
      setTip((tipIndex + 1) % heroTips.length);
    }
  }, 6000);

  // Quote switcher on click
  let quoteIndex = 0;
  document.getElementById("studentQuoteCard")?.addEventListener("click", () => {
    quoteIndex = (quoteIndex + 1) % quotes.length;
    const qEl = document.getElementById("studentQuoteText");
    if (qEl) qEl.textContent = quotes[quoteIndex];
  });

  // Render Attendance Chart
  const attSelect = document.getElementById("attRangeSelect");
  const drawChart = () => {
    const series = buildMonthlyAttendanceSeries(records, attSelect?.value || "semester");
    renderAttendanceChart(series);
  };
  drawChart();
  attSelect?.addEventListener("change", drawChart);
})().catch((e) => toast(e.message, false));
