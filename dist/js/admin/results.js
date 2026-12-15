const main = document.getElementById("main");
main.classList.add("max-w-[1440px]");
let items = [], students = [], courses = [], showForm = false, examFilter = "";

function render() {
  const passed = items.filter((r) => (r.gpa ?? 0) > 0).length;
  const failed = items.length - passed;
  const passPct = items.length ? Math.round((passed / items.length) * 100) : 0;
  const failPct = items.length ? 100 - passPct : 0;
  const avgMarks = items.length ? Math.round(items.reduce((s, r) => s + (Number(r.marks) || 0), 0) / items.length) : 0;
  const filtered = items.filter((r) => !examFilter || r.exam === examFilter);

  const heroSvg = `<svg class="w-44 h-28 anim-float drop-shadow-xl" viewBox="0 0 180 120" fill="none">
    <path d="M52 24 H94 V50 C94 64 84 74 73 74 C62 74 52 64 52 50 V24 Z" fill="#fbbf24"/>
    <rect x="69" y="74" width="8" height="14" fill="#d97706"/><rect x="56" y="88" width="34" height="10" rx="4" fill="#b45309"/>
    <rect x="114" y="20" width="46" height="68" rx="8" fill="#ffffff"/>
    <text x="137" y="49" text-anchor="middle" font-size="16" font-weight="800" fill="#e11d48">A+</text>
    <path d="M123 62h28M123 70h20" stroke="#cbd5e1" stroke-width="2.5" stroke-linecap="round"/>
  </svg>`;

  const ringR = 46, ringCirc = 2 * Math.PI * ringR;
  const ringOffset = ringCirc - (passPct / 100) * ringCirc;

  main.innerHTML =
    adminHero({
      title: "Results Management",
      subtitle: "Manage, grade, and publish student examination results.",
      ctaLabel: "+ Add Result →",
      ctaAction: "toggleResultForm()",
      svg: heroSvg,
    }) +
    adminKpiRow([
      { label: "Total Results", value: items.length, tone: "violet", icon: "📝" },
      { label: "Passed", value: passed, tone: "emerald", icon: "✅" },
      { label: "Failed", value: failed, tone: "amber", icon: "⚠️" },
      { label: "Avg Marks", value: avgMarks, tone: "blue", icon: "📊" },
    ]) +
    (showForm
      ? `<form id="f" class="card grid md:grid-cols-5 gap-3 mb-5">
          <select class="input" name="student" required><option value="">Student</option>${options(students, (s) => s.roll + " - " + s.user?.name)}</select>
          <select class="input" name="course" required><option value="">Course</option>${options(courses, (c) => c.code + " - " + c.title)}</select>
          <select class="input" name="exam"><option>Final</option><option>Midterm</option><option>Class Test</option></select>
          <input class="input" name="marks" type="number" min="0" max="100" placeholder="Marks (0-100)" required />
          <div class="flex gap-2">
            <button class="btn">Save Marks</button>
            <button type="button" onclick="toggleResultForm()" class="btn-secondary">Cancel</button>
          </div>
        </form>`
      : "") +
    `<div class="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
      <div class="card xl:col-span-8">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h3 class="font-bold text-slate-800 text-base">Results List (${filtered.length})</h3>
          <div class="flex items-center gap-2">
            <select id="resExamF" class="input max-w-[150px] py-1.5 min-h-0">
              <option value="">All Exams</option>
              <option ${examFilter === "Final" ? "selected" : ""}>Final</option>
              <option ${examFilter === "Midterm" ? "selected" : ""}>Midterm</option>
              <option ${examFilter === "Class Test" ? "selected" : ""}>Class Test</option>
            </select>
            <button type="button" onclick="exportResults()" class="btn-secondary">Export</button>
          </div>
        </div>
        <div class="overflow-x-auto rounded-2xl border border-slate-100">
          <table class="table"><thead><tr><th>Student</th><th>Course</th><th>Exam</th><th>Marks</th><th>Grade</th><th>GPA</th><th></th></tr></thead>
          <tbody>${filtered.map((r) => `<tr><td class="font-semibold text-slate-800">${esc(r.student?.roll)} · ${esc(r.student?.user?.name)}</td>
          <td><span class="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 text-xs font-bold">${esc(r.course?.code)}</span></td>
          <td>${esc(r.exam)}</td><td>${r.marks}</td>
          <td><span class="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold">${esc(r.grade)}</span></td>
          <td class="font-bold">${r.gpa?.toFixed(2)}</td>
          <td class="text-right"><button class="btn-danger" onclick="del('${r._id}')">Delete</button></td></tr>`).join("") || emptyRow(7)}</tbody></table>
        </div>
      </div>

      <div class="card xl:col-span-4 bg-gradient-to-b from-blue-600 to-indigo-700 text-white flex flex-col justify-between p-6">
        <h3 class="font-bold text-base">Result Statistics</h3>
        <div class="flex items-center justify-center my-4">
          <div class="relative w-36 h-36 flex items-center justify-center">
            <svg class="w-36 h-36 -rotate-90" viewBox="0 0 128 128">
              <circle cx="64" cy="64" r="${ringR}" fill="none" stroke="rgba(255,255,255,0.2)" stroke-width="12"/>
              <circle cx="64" cy="64" r="${ringR}" fill="none" stroke="#38bdf8" stroke-width="12" stroke-linecap="round"
                stroke-dasharray="${ringCirc.toFixed(1)}" stroke-dashoffset="${ringOffset.toFixed(1)}" class="donut-seg"/>
            </svg>
            <div class="absolute inset-0 flex flex-col items-center justify-center">
              <p class="text-3xl font-extrabold">${passPct}%</p>
              <span class="text-[11px] text-blue-100">Pass Rate</span>
            </div>
          </div>
        </div>
        <div class="space-y-2.5 text-xs">
          <div>
            <div class="flex justify-between mb-1"><span>Pass</span><span class="font-bold">${passPct}%</span></div>
            <div class="h-2 rounded-full bg-white/20 overflow-hidden"><div class="h-2 rounded-full bg-emerald-400" style="width:${passPct}%"></div></div>
          </div>
          <div>
            <div class="flex justify-between mb-1"><span>Fail</span><span class="font-bold">${failPct}%</span></div>
            <div class="h-2 rounded-full bg-white/20 overflow-hidden"><div class="h-2 rounded-full bg-rose-400" style="width:${failPct}%"></div></div>
          </div>
        </div>
      </div>
    </div>`;

  if (showForm) {
    document.getElementById("f").onsubmit = async (e) => {
      e.preventDefault();
      try { await api("/results", { method: "POST", body: formData(e.target) }); toast("Marks saved"); showForm = false; load(); }
      catch (err) { toast(err.message, false); }
    };
  }
  document.getElementById("resExamF")?.addEventListener("change", (e) => { examFilter = e.target.value; render(); });
}

function toggleResultForm() { showForm = !showForm; render(); }
function exportResults() { adminExportCsv("results.csv", ["Roll", "Student", "Course", "Exam", "Marks", "Grade", "GPA"], items.map((r) => [r.student?.roll || "", r.student?.user?.name || "", r.course?.code || "", r.exam, r.marks, r.grade, r.gpa])); }
async function load() {
  [items, students, courses] = await Promise.all([api("/results"), api("/students"), api("/courses")]);
  render();
}
async function del(id) { if (confirm("Delete result?")) { await api("/results/" + id, { method: "DELETE" }); load(); } }
load().catch((e) => toast(e.message, false));
