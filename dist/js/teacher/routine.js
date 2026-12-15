const main = document.getElementById("main");
main.classList.add("max-w-[1440px]");
const DAYS = ["Saturday", "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

(async () => {
  const [{ profile }, all] = await Promise.all([api("/auth/me"), api("/routines")]);
  const items = all
    .filter((r) => r.course?.teacher?._id === profile?._id)
    .sort((a, b) => DAYS.indexOf(a.day) - DAYS.indexOf(b.day) || String(a.startTime).localeCompare(String(b.startTime)));

  const todayName = new Date().toLocaleDateString("en-US", { weekday: "long" });
  const activeDays = DAYS.filter((d) => items.some((r) => r.day === d));
  let dayFilter = "all";

  const heroSvg = `<svg class="w-40 h-26 anim-float drop-shadow-xl" viewBox="0 0 160 110" fill="none">
    <rect x="20" y="14" width="84" height="76" rx="12" fill="#ffffff"/>
    <rect x="20" y="14" width="84" height="22" rx="10" fill="#60a5fa"/>
    <rect x="32" y="46" width="14" height="10" rx="2" fill="#dbeafe"/>
    <rect x="54" y="46" width="14" height="10" rx="2" fill="#818cf8"/>
    <rect x="76" y="46" width="14" height="10" rx="2" fill="#dbeafe"/>
    <circle cx="122" cy="70" r="22" fill="#fef3c7" stroke="#f59e0b" stroke-width="3"/>
    <path d="M122 58v12l8 5" stroke="#b45309" stroke-width="2.5" stroke-linecap="round"/>
  </svg>`;

  function renderView() {
    const filtered = items.filter((r) => {
      if (dayFilter === "today") return r.day === todayName;
      if (dayFilter !== "all") return r.day === dayFilter;
      return true;
    });

    main.innerHTML =
      adminHero({
        title: "My Teaching Routine",
        subtitle: "View your weekly class schedule, assigned courses, and lecture rooms.",
        ctaLabel: "Export Schedule ↓",
        ctaAction: "exportTeaRoutine()",
        svg: heroSvg,
      }) +
      adminKpiRow([
        { label: "Total Classes", value: items.length, tone: "blue", icon: "🗓️" },
        { label: "Active Days", value: activeDays.length, tone: "emerald", icon: "📅" },
        { label: "Courses", value: new Set(items.map((r) => r.course?._id).filter(Boolean)).size, tone: "amber", icon: "📚" },
        { label: "Rooms", value: new Set(items.map((r) => r.room).filter(Boolean)).size, tone: "violet", icon: "🏫" },
      ]) +
      `<div class="card">
        <div class="flex flex-wrap items-center gap-2 mb-4">
          <button type="button" data-f="all" class="t-rou-tab px-4 py-1.5 rounded-full text-xs font-semibold transition ${dayFilter === "all" ? "bg-blue-600 text-white shadow-sm" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}">All Classes</button>
          <button type="button" data-f="today" class="t-rou-tab px-4 py-1.5 rounded-full text-xs font-semibold transition ${dayFilter === "today" ? "bg-blue-600 text-white shadow-sm" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}">Today (${todayName})</button>
          ${activeDays
            .map(
              (d) => `<button type="button" data-f="${d}" class="t-rou-tab px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${dayFilter === d ? "bg-blue-600 text-white shadow-sm" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}">${d.slice(0, 3)}</button>`
            )
            .join("")}
        </div>
        <div class="overflow-x-auto rounded-2xl border border-slate-100">
          <table class="table"><thead><tr><th>Day</th><th>Time</th><th>Course</th><th>Dept / Sem</th><th>Room</th></tr></thead>
          <tbody>${
            filtered.length
              ? filtered
                  .map(
                    (r) => `<tr><td class="font-semibold text-slate-800">${esc(r.day)}</td><td class="whitespace-nowrap">${esc(r.startTime)} - ${esc(r.endTime)}</td>
                      <td><span class="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 text-xs font-bold mr-1.5">${esc(r.course?.code)}</span>${esc(r.course?.title)}</td>
                      <td>${esc(r.department?.code)} / Sem ${r.semester}</td>
                      <td><span class="px-2.5 py-0.5 rounded-full bg-violet-50 text-violet-700 text-xs font-semibold">${esc(r.room ?? "-")}</span></td></tr>`
                  )
                  .join("")
              : emptyRow(5, dayFilter === "today" ? `No classes scheduled for ${todayName}` : "No classes are assigned yet.")
          }</tbody></table>
        </div>
      </div>`;

    main.querySelectorAll(".t-rou-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        dayFilter = btn.dataset.f;
        renderView();
      });
    });
  }

  window.exportTeaRoutine = () =>
    adminExportCsv(
      "my-teaching-routine.csv",
      ["Day", "Time", "Course", "Department", "Semester", "Room"],
      items.map((r) => [r.day, `${r.startTime}-${r.endTime}`, `${r.course?.code || ""} ${r.course?.title || ""}`, r.department?.code || "", r.semester, r.room || ""])
    );

  renderView();
})().catch((e) => toast(e.message, false));
