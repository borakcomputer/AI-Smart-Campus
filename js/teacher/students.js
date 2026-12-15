const main = document.getElementById("main");
main.classList.add("max-w-[1440px]");

(async () => {
  const [items, departments] = await Promise.all([api("/students"), api("/departments").catch(() => [])]);
  let q = "";
  let dept = "";

  const heroSvg = `<svg class="w-40 h-26 anim-float drop-shadow-xl" viewBox="0 0 180 120" fill="none">
    <ellipse cx="90" cy="108" rx="68" ry="8" fill="#1e1b4b" fill-opacity="0.25"/>
    <circle cx="62" cy="40" r="16" fill="#fed7aa"/><path d="M46 38c0-10 7-16 16-16s16 6 16 16c-5-4-11-5-16-5s-11 1-16 5Z" fill="#1e293b"/>
    <path d="M36 96c0-17 11-28 26-28s26 11 26 28Z" fill="#ffffff"/>
    <circle cx="116" cy="44" r="15" fill="#fde68a"/><path d="M100 42c0-10 7-17 16-17s16 7 16 17c-4-3-10-5-16-5s-12 2-16 5Z" fill="#7c2d12"/>
    <path d="M92 96c0-16 10-26 24-26s24 10 24 26Z" fill="#fb923c"/>
  </svg>`;

  function draw() {
    const filtered = items.filter((s) => {
      if (dept && String(s.department?._id || "") !== dept) return false;
      if (q && !`${s.roll} ${s.user?.name} ${s.user?.email} ${s.department?.name || ""}`.toLowerCase().includes(q.toLowerCase())) return false;
      return true;
    });

    const tb = document.getElementById("tb");
    const countEl = document.getElementById("stuMatchCount");
    if (countEl) countEl.textContent = `${filtered.length} Students`;
    if (tb) {
      tb.innerHTML =
        filtered
          .map(
            (s) => `<tr>
              <td><span class="px-2.5 py-0.5 rounded-md bg-blue-50 text-blue-700 text-xs font-bold">${esc(s.roll)}</span></td>
              <td class="font-semibold text-slate-800">${esc(s.user?.name)}</td>
              <td class="text-slate-600">${esc(s.user?.email)}</td>
              <td>${esc(s.department?.name ?? "-")}</td>
              <td><span class="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold">Sem ${s.semester}</span></td>
            </tr>`
          )
          .join("") || emptyRow(5, "No matching students");
    }
  }

  main.innerHTML =
    adminHero({
      title: "Students Directory",
      subtitle: "Search and review enrolled students across your classes and departments.",
      ctaLabel: "Export CSV ↓",
      ctaAction: "exportTeaStudents()",
      svg: heroSvg,
    }) +
    adminKpiRow([
      { label: "Total Students", value: items.length, tone: "blue", icon: "🎓" },
      { label: "Departments", value: departments.length || new Set(items.map((s) => s.department?._id).filter(Boolean)).size, tone: "emerald", icon: "🏛️" },
      { label: "Semesters", value: new Set(items.map((s) => s.semester).filter(Boolean)).size, tone: "amber", icon: "📚" },
      { label: "Active", value: items.filter((s) => s.user?.isActive !== false).length, tone: "violet", icon: "✅" },
    ]) +
    `<div class="card">
      <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div class="flex items-center gap-2">
          <h3 class="font-bold text-slate-800 text-base">Student List</h3>
          <span id="stuMatchCount" class="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold">${items.length} Students</span>
        </div>
        <div class="flex flex-wrap gap-2">
          <input id="q" class="input max-w-[220px] py-1.5 min-h-0" placeholder="Search name or roll..." />
          <select id="deptF" class="input max-w-[180px] py-1.5 min-h-0">
            <option value="">All Departments</option>
            ${options(departments, (d) => d.name)}
          </select>
        </div>
      </div>
      <div class="overflow-x-auto rounded-2xl border border-slate-100">
        <table class="table"><thead><tr><th>Roll</th><th>Name</th><th>Email</th><th>Department</th><th>Semester</th></tr></thead><tbody id="tb"></tbody></table>
      </div>
    </div>`;

  window.exportTeaStudents = () =>
    adminExportCsv(
      "students-directory.csv",
      ["Roll", "Name", "Email", "Department", "Semester"],
      items.map((s) => [s.roll, s.user?.name || "", s.user?.email || "", s.department?.name || "", s.semester])
    );

  draw();
  document.getElementById("q").oninput = (e) => { q = e.target.value; draw(); };
  document.getElementById("deptF").onchange = (e) => { dept = e.target.value; draw(); };
})().catch((e) => toast(e.message, false));
