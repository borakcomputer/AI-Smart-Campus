const main = document.getElementById("main");
main.classList.add("max-w-[1440px]");
let items = [], courses = [], editing = null, showForm = false;

function render() {
  const x = editing || {};
  const palette = ["#2563eb", "#10b981", "#f59e0b", "#8b5cf6"];
  const segments = items.slice(0, 4).map((d, idx) => ({
    label: d.name,
    count: courses.filter((c) => String(c.department?._id || c.department) === String(d._id)).length || 1,
    color: palette[idx % palette.length],
  }));
  if (!segments.length) segments.push({ label: "No departments", count: 1, color: "#cbd5e1" });

  const heroSvg = `<svg class="w-44 h-28 anim-float drop-shadow-xl" viewBox="0 0 180 120" fill="none">
    <ellipse cx="90" cy="108" rx="70" ry="8" fill="#1e1b4b" fill-opacity="0.25"/>
    <rect x="28" y="46" width="124" height="58" rx="6" fill="#eff6ff"/>
    <rect x="66" y="28" width="48" height="76" rx="4" fill="#ffffff"/>
    <path d="M58 30 90 12 122 30 Z" fill="#f43f5e"/>
    <rect x="81" y="76" width="18" height="28" rx="2" fill="#4f46e5"/>
    <rect x="38" y="58" width="12" height="14" rx="2" fill="#93c5fd"/><rect x="130" y="58" width="12" height="14" rx="2" fill="#93c5fd"/>
  </svg>`;

  main.innerHTML =
    adminHero({
      title: "Departments Management",
      subtitle: "Manage academic departments and organizational units.",
      ctaLabel: "+ Add Department →",
      ctaAction: "toggleDeptForm()",
      svg: heroSvg,
    }) +
    adminKpiRow([
      { label: "Total Departments", value: items.length, tone: "blue", icon: "🏛️" },
      { label: "Active Departments", value: items.length, tone: "emerald", icon: "✅" },
      { label: "Linked Courses", value: courses.length, tone: "amber", icon: "📚" },
      { label: "New This Year", value: items.length, tone: "violet", icon: "✨" },
    ]) +
    (showForm || editing
      ? `<form id="f" class="card grid md:grid-cols-3 gap-3 mb-5">
          <input class="input" name="name" placeholder="Department name (e.g. Computer Science)" value="${esc(x.name)}" required />
          <input class="input" name="code" placeholder="Code (e.g. CSE)" value="${esc(x.code)}" required />
          <div class="flex gap-2">
            <button class="btn">${x._id ? "Update Department" : "Add Department"}</button>
            <button type="button" onclick="cancelEdit()" class="btn-secondary">Cancel</button>
          </div>
        </form>`
      : "") +
    `<div class="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
      <div class="card xl:col-span-8">
        <div class="flex items-center justify-between gap-2 mb-4">
          <h3 class="font-bold text-slate-800 text-base">Departments List (${items.length})</h3>
          <button type="button" onclick="exportDepts()" class="btn-secondary">Export</button>
        </div>
        <div class="overflow-x-auto rounded-2xl border border-slate-100">
          <table class="table"><thead><tr><th>#</th><th>Department Name</th><th>Code</th><th>Status</th><th></th></tr></thead>
          <tbody>${items.map((d, idx) => `<tr><td>${idx + 1}</td><td class="font-semibold text-slate-800">${esc(d.name)}</td>
            <td><span class="px-2.5 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-xs font-bold">${esc(d.code)}</span></td>
            <td><span class="badge bg-emerald-100 text-emerald-700">Active</span></td>
            <td class="text-right whitespace-nowrap"><button class="btn-edit" onclick="edit('${d._id}')">Edit</button><button class="btn-danger" onclick="del('${d._id}')">Delete</button></td></tr>`).join("") || emptyRow(5)}</tbody></table>
        </div>
      </div>
      <div class="xl:col-span-4">${adminDonutCard("Department Overview", items.length, "Depts", segments)}</div>
    </div>`;

  if (showForm || editing) document.getElementById("f").onsubmit = save;
}

function toggleDeptForm() { editing = null; showForm = !showForm; render(); }
function exportDepts() { adminExportCsv("departments.csv", ["Name", "Code"], items.map((d) => [d.name, d.code])); }
async function load() { [items, courses] = await Promise.all([api("/departments"), api("/courses").catch(() => [])]); render(); }
async function save(e) {
  e.preventDefault();
  try {
    const body = formData(e.target);
    if (editing) await api("/departments/" + editing._id, { method: "PUT", body });
    else await api("/departments", { method: "POST", body });
    toast("Department saved successfully."); editing = null; showForm = false; load();
  } catch (err) { toast(err.message, false); }
}
function edit(id) { editing = items.find((x) => x._id === id); showForm = true; render(); window.scrollTo({ top: 0, behavior: "smooth" }); }
function cancelEdit() { editing = null; showForm = false; render(); }
async function del(id) { if (confirm("Delete department?")) { await api("/departments/" + id, { method: "DELETE" }); load(); } }
load().catch((e) => toast(e.message, false));
