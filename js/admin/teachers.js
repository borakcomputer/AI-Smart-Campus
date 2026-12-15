const main = document.getElementById("main");
main.classList.add("max-w-[1440px]");
let items = [], departments = [], editing = null, showForm = false, q = "";

function formHtml(x = {}) {
  return `<form id="f" class="card mb-5">
    <div class="flex items-center justify-between mb-4">
      <div>
        <h3 class="text-base font-bold text-slate-800">${x._id ? "Edit Teacher" : "Teacher Registration"}</h3>
        <p class="text-xs text-slate-500 mt-0.5">${x._id ? "Update the selected teacher's account details." : "Create a new teacher account and add their campus information."}</p>
      </div>
      <button type="button" onclick="cancelEdit()" class="btn-secondary">Close</button>
    </div>
    <div class="grid md:grid-cols-3 gap-3">
      <input class="input" name="name" placeholder="Full name" autocomplete="name" value="${esc(x.user?.name)}" required />
      <input class="input" name="email" type="email" placeholder="Email" autocomplete="email" value="${esc(x.user?.email)}" required />
      <input class="input" name="password" type="password" minlength="6" autocomplete="new-password" placeholder="${x._id ? "New password (optional)" : "Password (at least 6 characters)"}" ${x._id ? "" : "required"} />
      <input class="input" name="employeeId" placeholder="Employee ID" value="${esc(x.employeeId)}" required />
      <select class="input" name="department"><option value="">Department</option>${options(departments, (d) => d.name, x.department?._id)}</select>
      <input class="input" name="designation" placeholder="Designation" value="${esc(x.designation ?? "Lecturer")}" />
      <input class="input" name="phone" type="tel" placeholder="Phone" autocomplete="tel" value="${esc(x.phone)}" />
      <div class="md:col-span-2 flex gap-2">
        <button class="btn">${x._id ? "Update Teacher" : "Add Teacher"}</button>
        <button type="button" onclick="cancelEdit()" class="btn-secondary">Cancel</button>
      </div>
    </div>
  </form>`;
}

function render() {
  const now = Date.now();
  const activeCount = items.filter((t) => t.user?.isActive !== false).length;
  const deptCovered = new Set(items.map((t) => t.department?._id).filter(Boolean)).size;
  const newMonth = items.filter((t) => t.createdAt && now - new Date(t.createdAt).getTime() <= 30 * 86400000).length;
  const filtered = items.filter((t) => !q || `${t.user?.name} ${t.user?.email} ${t.employeeId} ${t.department?.name || ""}`.toLowerCase().includes(q.toLowerCase()));

  const palette = ["#2563eb", "#10b981", "#f59e0b", "#8b5cf6"];
  const byDept = {};
  items.forEach((t) => {
    const key = t.department?.name || "Unassigned";
    byDept[key] = (byDept[key] || 0) + 1;
  });
  const segments = Object.entries(byDept).slice(0, 4).map(([label, count], idx) => ({ label, count, color: palette[idx % palette.length] }));
  if (!segments.length) segments.push({ label: "No data", count: 1, color: "#cbd5e1" });

  const heroSvg = `<svg class="w-44 h-28 anim-float drop-shadow-xl" viewBox="0 0 180 120" fill="none">
    <rect x="78" y="16" width="90" height="58" rx="8" fill="#1e3a8a" stroke="#93c5fd" stroke-width="2"/>
    <path d="M90 32h42M90 44h60M90 56h32" stroke="#bae6fd" stroke-width="2.5" stroke-linecap="round"/>
    <circle cx="52" cy="40" r="16" fill="#fed7aa"/><path d="M36 38c0-10 7-16 16-16s16 6 16 16c-5-4-11-5-16-5s-11 1-16 5Z" fill="#0f172a"/>
    <path d="M26 98c0-18 11-29 26-29s26 11 26 29Z" fill="#1e40af"/>
    <path d="M46 69l6 14 6-14Z" fill="#ffffff"/>
  </svg>`;

  main.innerHTML =
    adminHero({
      title: "Teachers Management",
      subtitle: "Manage faculty and staff members across academic departments.",
      ctaLabel: "+ Add Teacher →",
      ctaAction: "toggleTeacherForm()",
      svg: heroSvg,
    }) +
    adminKpiRow([
      { label: "Total Teachers", value: items.length, tone: "blue", icon: "👩‍🏫" },
      { label: "Active Teachers", value: activeCount, tone: "emerald", icon: "✅" },
      { label: "Departments", value: deptCovered, tone: "amber", icon: "🏛️" },
      { label: "New This Month", value: newMonth, tone: "violet", icon: "⭐" },
    ]) +
    (showForm || editing ? formHtml(editing || {}) : "") +
    `<div class="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
      <div class="card xl:col-span-8">
        <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h3 class="font-bold text-slate-800 text-base">Teachers List (${filtered.length})</h3>
          <div class="flex items-center gap-2">
            <input id="teaSearch" class="input max-w-[200px]" placeholder="Search teachers..." value="${esc(q)}" />
            <button type="button" onclick="exportTeachers()" class="btn-secondary">Export</button>
          </div>
        </div>
        <div class="overflow-x-auto rounded-2xl border border-slate-100">
          <table class="table"><thead><tr><th>Name</th><th>Department</th><th>Email</th><th>Designation</th><th></th></tr></thead>
          <tbody>${filtered.map((x) => `<tr><td class="font-semibold text-slate-800">${esc(x.user?.name)}</td><td>${esc(x.department?.name ?? "-")}</td><td>${esc(x.user?.email)}</td>
            <td><span class="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-xs font-semibold">${esc(x.designation)}</span></td>
            <td class="text-right whitespace-nowrap"><button class="btn-edit" onclick="edit('${x._id}')">Edit</button><button class="btn-danger" onclick="del('${x._id}')">Delete</button></td></tr>`).join("") || emptyRow(5)}</tbody></table>
        </div>
      </div>
      <div class="xl:col-span-4">${adminDonutCard("Teacher Distribution", items.length, "Total", segments)}</div>
    </div>`;

  if (showForm || editing) document.getElementById("f").onsubmit = save;
  document.getElementById("teaSearch")?.addEventListener("input", (e) => {
    q = e.target.value;
    render();
    const inp = document.getElementById("teaSearch");
    if (inp) { inp.focus(); inp.setSelectionRange(q.length, q.length); }
  });
}

function toggleTeacherForm() {
  editing = null;
  showForm = !showForm;
  render();
}
function exportTeachers() {
  adminExportCsv("teachers.csv", ["Name", "Email", "Employee ID", "Department", "Designation", "Phone"], items.map((t) => [t.user?.name, t.user?.email, t.employeeId, t.department?.name || "", t.designation, t.phone || ""]));
}
async function load() {
  try {
    [items, departments] = await Promise.all([api("/teachers"), api("/departments")]);
    render();
  } catch (err) { toast(err.message, false); }
}
async function save(e) {
  e.preventDefault();
  try {
    const body = formData(e.target);
    if (editing) await api("/teachers/" + editing._id, { method: "PUT", body });
    else await api("/teachers", { method: "POST", body });
    toast("Teacher saved successfully."); editing = null; showForm = false; load();
  } catch (err) { toast(err.message, false); }
}
function edit(id) { editing = items.find((x) => x._id === id); showForm = true; render(); window.scrollTo({ top: 0, behavior: "smooth" }); }
function cancelEdit() { editing = null; showForm = false; render(); }
async function del(id) { if (confirm("Delete this teacher?")) { await api("/teachers/" + id, { method: "DELETE" }); toast("Teacher deleted successfully."); load(); } }
load();
