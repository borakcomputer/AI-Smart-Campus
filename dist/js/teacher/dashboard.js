const main = document.getElementById("main");
main.classList.add("max-w-[1440px]");

(async () => {
  const [{ user, profile }, courses, routines, students, notices] = await Promise.all([
    api("/auth/me"),
    api("/courses"),
    api("/routines").catch(() => []),
    api("/students").catch(() => []),
    api("/notices"),
  ]);

  const mine = courses.filter((c) => c.teacher?._id === profile?._id);
  const myRoutines = routines.filter((r) => r.course?.teacher?._id === profile?._id);
  const deptName = profile?.department?.name || "Faculty";
  const designation = profile?.designation || "Lecturer";

  const quickLinks = [
    { label: "Take Attendance", href: "attendance.html", cls: "from-blue-500/90 to-indigo-500/90 text-white", icon: "✅" },
    { label: "Give Marks", href: "results.html", cls: "from-emerald-100 to-teal-100 text-emerald-900 border border-emerald-200/70", icon: "📝" },
    { label: "Class Routine", href: "routine.html", cls: "from-amber-100 to-orange-100 text-amber-900 border border-amber-200/70", icon: "🗓️" },
    { label: "Complaints", href: "complaints.html", cls: "from-violet-100 to-purple-100 text-violet-900 border border-violet-200/70", icon: "🎫" },
  ];

  const heroSvg = `<svg class="w-44 h-28 anim-float drop-shadow-xl" viewBox="0 0 180 120" fill="none">
    <rect x="78" y="16" width="90" height="58" rx="8" fill="#1e3a8a" stroke="#93c5fd" stroke-width="2"/>
    <path d="M90 32h42M90 44h60M90 56h32" stroke="#bae6fd" stroke-width="2.5" stroke-linecap="round"/>
    <circle cx="52" cy="40" r="16" fill="#fed7aa"/><path d="M36 38c0-10 7-16 16-16s16 6 16 16c-5-4-11-5-16-5s-11 1-16 5Z" fill="#0f172a"/>
    <path d="M26 98c0-18 11-29 26-29s26 11 26 29Z" fill="#1e40af"/>
    <path d="M46 69l6 14 6-14Z" fill="#ffffff"/>
  </svg>`;

  main.innerHTML = `
  <section class="admin-hero relative overflow-hidden text-white p-6 md:px-8 md:py-7 mb-5 reveal-on-load">
    <div class="absolute -right-10 -top-12 w-72 h-72 rounded-full bg-fuchsia-400/20 blur-3xl pointer-events-none"></div>
    <div class="absolute left-1/3 -bottom-16 w-64 h-40 rounded-full bg-cyan-300/20 blur-2xl pointer-events-none"></div>
    <div class="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
      <div>
        <p class="text-sm sm:text-base font-medium text-amber-200 flex items-center gap-1.5">
          <span>Welcome Back!</span><span class="anim-wave">👋</span>
        </p>
        <h2 class="text-2xl sm:text-3xl font-extrabold tracking-tight mt-1">${esc(user.name)}</h2>
        <p class="text-xs sm:text-sm text-blue-100/90 mt-1">${esc(designation)} · ${esc(deptName)}</p>
        <div class="flex flex-wrap gap-2.5 mt-4">
          <a href="attendance.html" class="px-4 py-2 rounded-full bg-white/20 hover:bg-white/30 border border-white/25 backdrop-blur-sm text-xs sm:text-sm font-bold text-white transition">Take Attendance →</a>
          <a href="results.html" class="px-4 py-2 rounded-full bg-blue-950/35 hover:bg-blue-950/50 border border-white/20 text-xs sm:text-sm font-semibold text-blue-50 transition">Give Marks →</a>
        </div>
      </div>
      <div class="hidden sm:flex items-center shrink-0 pr-2">${heroSvg}</div>
    </div>
  </section>

  ${adminKpiRow([
    { label: "My Courses", value: mine.length, tone: "blue", icon: "📚" },
    { label: "Weekly Classes", value: myRoutines.length, tone: "emerald", icon: "🗓️" },
    { label: "Total Students", value: students.length, tone: "amber", icon: "🎓" },
    { label: "Latest Notices", value: notices.length, tone: "violet", icon: "📢" },
  ])}

  <div class="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
    <div class="card xl:col-span-7 flex flex-col justify-between">
      <div>
        <div class="flex items-center justify-between gap-2 mb-4">
          <h3 class="font-bold text-slate-800 text-base">My Assigned Courses (${mine.length})</h3>
          <a href="routine.html" class="px-3 py-1 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-600 text-xs font-semibold transition">View Routine →</a>
        </div>
        <div class="space-y-2.5">
          ${
            mine.length
              ? mine
                  .map(
                    (c) => `<div class="flex flex-wrap items-center justify-between gap-2 p-3.5 rounded-2xl bg-slate-50/90 border border-slate-100 hover:border-blue-200 transition">
                      <div>
                        <span class="px-2 py-0.5 rounded-md bg-blue-100 text-blue-700 text-xs font-bold mr-1.5">${esc(c.code)}</span>
                        <span class="font-semibold text-sm text-slate-800">${esc(c.title)}</span>
                      </div>
                      <div class="flex items-center gap-2 text-xs">
                        <span class="px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 font-semibold">${esc(c.department?.name || deptName)}</span>
                        <span class="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 font-semibold">${c.credit ?? 3} Cr</span>
                      </div>
                    </div>`
                  )
                  .join("")
              : '<p class="text-sm text-slate-400 py-8 text-center">No course assigned yet</p>'
          }
        </div>
      </div>
    </div>

    <div class="card xl:col-span-5 flex flex-col">
      <div class="flex items-center justify-between gap-2 mb-3">
        <h3 class="font-bold text-slate-800 text-base">Latest Notices</h3>
        <a href="notices.html" class="px-3 py-1 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-600 text-xs font-semibold transition">View All →</a>
      </div>
      <div class="divide-y divide-slate-100 flex-1">
        ${
          notices.length
            ? notices
                .slice(0, 4)
                .map(
                  (n, idx) => `<a href="notices.html" class="flex items-start justify-between gap-3 py-3 hover:bg-slate-50 rounded-xl px-2 -mx-2 transition">
                    <div class="min-w-0">
                      <div class="flex items-center gap-2">
                        ${idx === 0 ? '<span class="px-2 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-bold uppercase">New</span>' : ""}
                        <p class="font-semibold text-sm text-slate-800 truncate">${esc(n.title)}</p>
                      </div>
                      <p class="text-xs text-slate-400 mt-1">${new Date(n.createdAt).toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" })} · ${esc(n.audience)}</p>
                    </div>
                  </a>`
                )
                .join("")
            : '<p class="text-sm text-slate-400 py-8 text-center">No notices published yet</p>'
        }
      </div>
    </div>
  </div>

  <div class="card mt-5">
    <h3 class="font-bold text-slate-800 text-base mb-4">Quick Actions</h3>
    <div class="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
      ${quickLinks
        .map(
          (q) => `<a href="${q.href}" class="quick-action-tile bg-gradient-to-r ${q.cls} rounded-2xl px-4 py-3.5 flex items-center justify-between gap-2 shadow-sm group">
            <span class="flex items-center gap-2 text-xs sm:text-sm font-bold truncate"><span>${q.icon}</span><span>${q.label}</span></span>
            <span class="font-bold group-hover:translate-x-1 transition-transform">→</span>
          </a>`
        )
        .join("")}
    </div>
  </div>`;
})().catch((e) => toast(e.message, false));
