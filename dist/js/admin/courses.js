const main = document.getElementById("main");
main.classList.add("max-w-[1440px]");
let items = [], departments = [], teachers = [], editing = null, showForm = false;

function render() {
  const x = editing || {};
  const noDepartments = departments.length === 0;
  const assignedCount = items.filter((c) => Boolean(c.teacher)).length;
  const unassignedCount = items.length - assignedCount;
  const totalCredits = items.reduce((sum, c) => sum + (Number(c.credit) || 0), 0);

  const heroSvg = `<svg class="w-44 h-28 anim-float drop-shadow-xl" viewBox="0 0 180 120" fill="none">
    <ellipse cx="90" cy="108" rx="68" ry="8" fill="#1e1b4b" fill-opacity="0.25"/>
    <rect x="44" y="76" width="96" height="22" rx="5" fill="#60a5fa"/><rect x="64" y="81" width="70" height="12" rx="2" fill="#f8fafc"/>
    <rect x="52" y="52" width="84" height="22" rx="5" fill="#818cf8"/><rect x="70" y="57" width="60" height="12" rx="2" fill="#f5f3ff"/>
    <path d="M94 14 48 33l46 19 46-19-46-19Z" fill="#1e293b"/>
    <path d="M68 41v12c0 6 12 11 26 11s26-5 26-11V41l-26 11-26-11Z" fill="#334155"/>
    <path d="M128 38v20" stroke="#fbbf24" stroke-width="2.5" stroke-linecap="round"/>
  </svg>`;

  main.innerHTML =
    adminHero({
      title: "Courses Management",
      subtitle: "Manage courses, credit hours, and faculty assignments.",
      ctaLabel: "+ Add Course →",
      ctaAction: "toggleCourseForm()",
      svg: heroSvg,
    }) +
    adminKpiRow([
      { label: "Total Courses", value: items.length, tone: "blue", icon: "📚" },
      { label: "Assigned", value: assignedCount, tone: "emerald", icon: "✅" },
      { label: "Unassigned", value: unassignedCount, tone: "amber", icon: "⏳" },
      { label: "Total Credits", value: totalCredits, tone: "violet", icon: "🎓" },
    ]) +
    (showForm || editing
      ? `<form id="f" class="card grid md:grid-cols-3 gap-3 mb-5">
          <input class="input" name="title" placeholder="Course title" value="${esc(x.title)}" required />
          <input class="input" name="code" placeholder="Course code (e.g. CST-101)" value="${esc(x.code)}" required />
          <input class="input" name="credit" type="number" step="0.5" min="0" placeholder="Credit" value="${x.credit ?? 3}" />
          <select class="input" name="department" ${noDepartments ? "disabled" : "required"}><option value="">${noDepartments ? "Add a department first" : "Department"}</option>${options(departments, (d) => d.name, x.department?._id)}</select>
          <select class="input" name="teacher"><option value="">Assign teacher</option>${options(teachers, (t) => t.user?.name, x.teacher?._id)}</select>
          <div class="flex gap-2">
            <button class="btn" ${noDepartments ? "disabled" : ""}>${x._id ? "Update Course" : "Add Course"}</button>
            <button type="button" onclick="cancelEdit()" class="btn-secondary">Cancel</button>
          </div>
        </form>`
      : "") +
    (noDepartments ? '<p class="card mb-5 text-sm text-amber-700" role="status">Create a department before adding courses. <a class="font-semibold underline" href="departments.html">Go to Departments</a>.</p>' : "") +
    `<div class="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
      <div class="card xl:col-span-8">
        <div class="flex items-center justify-between gap-2 mb-4">
          <h3 class="font-bold text-slate-800 text-base">Courses List (${items.length})</h3>
          <button type="button" onclick="exportCourses()" class="btn-secondary">Export</button>
        </div>
        <div class="overflow-x-auto rounded-2xl border border-slate-100">
          <table class="table"><thead><tr><th>Code</th><th>Course Name</th><th>Credit</th><th>Department</th><th>Teacher</th><th></th></tr></thead>
          <tbody>${items.map((c) => `<tr><td><span class="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 text-xs font-bold">${esc(c.code)}</span></td>
          <td class="font-semibold text-slate-800">${esc(c.title)}</td><td>${c.credit}</td>
          <td>${esc(c.department?.name)}</td><td>${esc(c.teacher?.user?.name ?? "-")}</td>
          <td class="text-right whitespace-nowrap"><button class="btn-edit" onclick="edit('${c._id}')">Edit</button><button class="btn-danger" onclick="del('${c._id}')">Delete</button></td></tr>`).join("") || emptyRow(6)}</tbody></table>
        </div>
      </div>

      <div class="card xl:col-span-4 bg-gradient-to-b from-white via-indigo-50/40 to-violet-100/60 flex flex-col items-center justify-center text-center p-6">
        <svg class="w-24 h-24 anim-float drop-shadow-lg" viewBox="0 0 100 100" fill="none">
          <path d="M50 14 C64 26 70 46 66 64 H34 C30 46 36 26 50 14 Z" fill="#6366f1"/>
          <circle cx="50" cy="40" r="8" fill="#e0f2fe"/>
          <path d="M34 54 L20 68 L34 66 Z M66 54 L80 68 L66 66 Z" fill="#f43f5e"/>
          <path d="M44 64 L50 84 L56 64 Z" fill="#fbbf24"/>
        </svg>
        <p class="text-xs font-semibold text-slate-500 mt-3">Total Courses</p>
        <p class="text-4xl font-extrabold text-indigo-700 mt-1">${items.length}</p>
        <p class="text-xs font-semibold text-indigo-900 mt-2">Building a smarter learning future!</p>
      </div>
    </div>`;

  if (showForm || editing) document.getElementById("f").onsubmit = save;
}

function toggleCourseForm() { editing = null; showForm = !showForm; render(); }
function exportCourses() { adminExportCsv("courses.csv", ["Code", "Title", "Credit", "Department", "Teacher"], items.map((c) => [c.code, c.title, c.credit, c.department?.name || "", c.teacher?.user?.name || ""])); }
async function load() {
  [items, departments, teachers] = await Promise.all([api("/courses"), api("/departments"), api("/teachers")]);
  render();
}
async function save(e) {
  e.preventDefault();
  try {
    const body = Object.fromEntries(new FormData(e.target));
    if (!body.teacher) body.teacher = null;
    if (editing) await api("/courses/" + editing._id, { method: "PUT", body });
    else await api("/courses", { method: "POST", body });
    toast("Course saved successfully."); editing = null; showForm = false; load();
  } catch (err) { toast(err.message, false); }
}
function edit(id) { editing = items.find((x) => x._id === id); showForm = true; render(); window.scrollTo({ top: 0, behavior: "smooth" }); }
function cancelEdit() { editing = null; showForm = false; render(); }
async function del(id) { if (confirm("Delete course?")) { await api("/courses/" + id, { method: "DELETE" }); load(); } }
load().catch((e) => toast(e.message, false));
