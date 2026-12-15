const main = document.getElementById("main");
main.classList.add("max-w-[1440px]");
const DAYS = ["Saturday", "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

(async () => {
  const [{ profile }, items] = await Promise.all([api("/auth/me"), api("/routines/me")]);
  const semText = profile?.semester ? `Semester - ${profile.semester}` : "Current Semester";
  const todayName = new Date().toLocaleDateString("en-US", { weekday: "long" });
  const activeDays = DAYS.filter((d) => items.some((r) => r.day === d));

  let activeFilter = "all";

  function renderView() {
    const filtered = items
      .filter((r) => {
        if (activeFilter === "today") return r.day === todayName;
        if (activeFilter !== "all") return r.day === activeFilter;
        return true;
      })
      .sort((a, b) => DAYS.indexOf(a.day) - DAYS.indexOf(b.day) || String(a.startTime).localeCompare(String(b.startTime)));

    main.innerHTML = `
      <section class="relative overflow-hidden rounded-[22px] text-white p-6 md:px-7 shadow-xl shadow-indigo-500/20 mb-5 reveal-on-load" style="background:linear-gradient(115deg, #2563eb 0%, #4f46e5 55%, #7c3aed 100%)">
        <div class="absolute -right-8 -top-10 w-60 h-60 rounded-full bg-white/15 blur-2xl pointer-events-none"></div>
        <div class="relative z-10 flex items-center justify-between gap-4">
          <div class="flex items-center gap-4">
            <div class="w-14 h-14 rounded-2xl bg-white/20 border border-white/25 backdrop-blur-sm flex items-center justify-center shrink-0">
              <svg class="w-8 h-8 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="17" rx="3"/><path stroke-linecap="round" d="M16 2v4M8 2v4M3 10h18"/></svg>
            </div>
            <div>
              <h2 class="text-xl sm:text-2xl font-extrabold leading-tight">Your Class Routine</h2>
              <p class="text-sm sm:text-base font-semibold text-blue-100">${esc(semText)}</p>
              <p class="text-xs text-blue-100/85 mt-0.5">Study Smart, Grow Faster!</p>
            </div>
          </div>
          <svg class="hidden sm:block w-36 h-24 anim-float drop-shadow-xl shrink-0" viewBox="0 0 160 110" fill="none">
            <rect x="24" y="16" width="84" height="76" rx="12" fill="#ffffff"/>
            <rect x="24" y="16" width="84" height="22" rx="10" fill="#60a5fa"/>
            <rect x="36" y="48" width="14" height="10" rx="2" fill="#dbeafe"/>
            <rect x="58" y="48" width="14" height="10" rx="2" fill="#dbeafe"/>
            <rect x="80" y="48" width="14" height="10" rx="2" fill="#818cf8"/>
            <rect x="36" y="66" width="14" height="10" rx="2" fill="#dbeafe"/>
            <rect x="58" y="66" width="14" height="10" rx="2" fill="#60a5fa"/>
            <rect x="80" y="66" width="14" height="10" rx="2" fill="#dbeafe"/>
            <circle cx="122" cy="70" r="22" fill="#fef3c7" stroke="#f59e0b" stroke-width="3"/>
            <path d="M122 58v12l8 5" stroke="#b45309" stroke-width="2.5" stroke-linecap="round"/>
          </svg>
        </div>
      </section>

      <div class="card">
        <div class="flex flex-wrap items-center gap-2 mb-4">
          <button type="button" data-filter="all" class="routine-tab px-4 py-1.5 rounded-full text-xs font-semibold transition ${activeFilter === "all" ? "bg-blue-600 text-white shadow-sm" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}">All Classes</button>
          <button type="button" data-filter="today" class="routine-tab px-4 py-1.5 rounded-full text-xs font-semibold transition ${activeFilter === "today" ? "bg-blue-600 text-white shadow-sm" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}">Today (${todayName})</button>
          ${activeDays
            .map(
              (d) => `<button type="button" data-filter="${d}" class="routine-tab px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${activeFilter === d ? "bg-blue-600 text-white shadow-sm" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}">${d.slice(0, 3)}</button>`
            )
            .join("")}
        </div>

        <div class="overflow-x-auto rounded-2xl border border-slate-100">
          <table class="table">
            <thead>
              <tr><th>Day</th><th>Time</th><th>Subject</th><th>Room</th><th>Teacher</th></tr>
            </thead>
            <tbody>
              ${
                filtered.length
                  ? filtered
                      .map(
                        (r) => `
                  <tr>
                    <td class="font-bold text-slate-800">${esc(r.day)}</td>
                    <td class="text-slate-600 whitespace-nowrap">${esc(r.startTime)} – ${esc(r.endTime)}</td>
                    <td>
                      <span class="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 text-xs font-bold mr-1.5">${esc(r.course?.code)}</span>
                      <span class="font-medium text-slate-800">${esc(r.course?.title)}</span>
                    </td>
                    <td><span class="px-2.5 py-1 rounded-full bg-violet-50 text-violet-700 text-xs font-semibold">${esc(r.room ?? "-")}</span></td>
                    <td class="text-slate-600">${esc(r.course?.teacher?.user?.name || "Assigned Faculty")}</td>
                  </tr>`
                      )
                      .join("")
                  : emptyRow(5, activeFilter === "today" ? `No classes scheduled for ${todayName}` : "No routine published for your semester yet")
              }
            </tbody>
          </table>
        </div>
      </div>`;

    main.querySelectorAll(".routine-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeFilter = btn.dataset.filter;
        renderView();
      });
    });
  }

  renderView();
})().catch((e) => toast(e.message, false));
