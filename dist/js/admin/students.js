const main = document.getElementById("main");
main.classList.add("max-w-[1440px]");
let items = [], departments = [], editing = null, showForm = false, q = "";

function buildEnrollmentSeries(list) {
  const now = new Date();
  const buckets = [];
  for (let i = 5; i >= 0; i--) {
    const end = new Date(now.getFullYear(), now.getMonth() - i + 1, 0, 23, 59, 59, 999);
    const label = end.toLocaleDateString("en-US", { month: "short" });
    const count = (list || []).filter((s) => !s.createdAt || new Date(s.createdAt) <= end).length;
    buckets.push({ label, value: count });
  }
  return buckets;
}

function renderEnrollmentSvg(series) {
  const w = 580, h = 210, padL = 36, padR = 20, padT = 32, padB = 28;
  const plotW = w - padL - padR, plotH = h - padT - padB;
  const max = Math.max(...series.map((s) => s.value), 4);
  const step = Math.max(1, Math.ceil(max / 4));
  const yMax = step * 4;
  const coords = series.map((s, i) => ({
    x: padL + (i / Math.max(series.length - 1, 1)) * plotW,
    y: padT + plotH - (s.value / yMax) * plotH,
    label: s.label,
    value: s.value,
  }));
  let line = `M ${coords[0].x.toFixed(1)} ${coords[0].y.toFixed(1)}`;
  for (let i = 1; i < coords.length; i++) {
    const p0 = coords[i - 1], p1 = coords[i], cx = ((p0.x + p1.x) / 2).toFixed(1);
    line += ` C ${cx} ${p0.y.toFixed(1)}, ${cx} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }
  const area = `${line} L ${coords[coords.length - 1].x.toFixed(1)} ${(padT + plotH).toFixed(1)} L ${coords[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`;
  const peak = coords[coords.length - 1];
  const tipX = Math.min(Math.max(peak.x, padL + 50), w - padR - 50);
  const tipY = Math.max(peak.y - 34, 4);

  return `
    <svg viewBox="0 0 ${w} ${h}" class="w-full h-52 overflow-visible select-none">
      <defs>
        <linearGradient id="stuTrendGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#3b82f6" stop-opacity="0.28"/>
          <stop offset="100%" stop-color="#3b82f6" stop-opacity="0.01"/>
        </linearGradient>
      </defs>
      ${[0, 1, 2, 3, 4].map((i) => {
        const val = i * step, y = padT + plotH - (val / yMax) * plotH;
        return `<line x1="${padL}" y1="${y}" x2="${w - padR}" y2="${y}" stroke="#e2e8f0" stroke-dasharray="3 3"/><text x="${padL - 8}" y="${y + 4}" text-anchor="end" font-size="10.5" fill="#94a3b8">${val}</text>`;
      }).join("")}
      <path d="${area}" class="chart-area-fade" fill="url(#stuTrendGrad)"/>
      <path d="${line}" class="chart-line-draw" fill="none" stroke="#4f46e5" stroke-width="2.6" stroke-linecap="round"/>
      ${coords.map((c, i) => `
        <text x="${c.x}" y="${h - 6}" text-anchor="middle" font-size="10.5" fill="#64748b">${esc(c.label)}</text>
        <circle cx="${c.x}" cy="${c.y}" r="4.5" class="chart-dot-pop" style="animation-delay:${160 + i * 75}ms" fill="#ffffff" stroke="#4f46e5" stroke-width="2.4"><title>${c.label}: ${c.value} Students</title></circle>
      `).join("")}
      <g transform="translate(${tipX}, ${tipY})">
        <rect x="-52" y="0" width="104" height="23" rx="8" fill="#4f46e5" filter="drop-shadow(0 4px 10px rgba(79,70,229,0.28))"/>
        <text x="0" y="15" text-anchor="middle" font-size="11" font-weight="700" fill="#ffffff">${peak.value} Students</text>
      </g>
    </svg>`;
}

function formHtml(x = {}) {
  return `<form id="f" class="card grid md:grid-cols-3 gap-3 mb-5">
    <div class="md:col-span-3 flex items-center justify-between">
      <h3 class="font-bold text-slate-800 text-base">${x._id ? "Edit Student" : "Register New Student"}</h3>
      <button type="button" onclick="cancelEdit()" class="btn-secondary">Close</button>
    </div>
    <input class="input" name="name" placeholder="Full name" value="${esc(x.user?.name)}" required />
    <input class="input" name="email" type="email" placeholder="Email" value="${esc(x.user?.email)}" required />
    <input class="input" name="password" type="password" placeholder="${x._id ? "New password (optional)" : "Password (at least 6 characters)"}" ${x._id ? "" : "required"} />
    <input class="input" name="roll" placeholder="Roll number" value="${esc(x.roll)}" required />
    <select class="input" name="department"><option value="">Department</option>${options(departments, (d) => d.name, x.department?._id)}</select>
    <input class="input" name="semester" type="number" min="1" max="8" placeholder="Semester" value="${x.semester ?? 1}" />
    <input class="input" name="phone" placeholder="Phone" value="${esc(x.phone)}" />
    <input class="input" name="address" placeholder="Address" value="${esc(x.address)}" />
    <div class="flex gap-2">
      <button class="btn">${x._id ? "Update Student" : "Save Student"}</button>
      <button type="button" onclick="cancelEdit()" class="btn-secondary">Cancel</button>
    </div>
  </form>`;
}

function render() {
  const now = Date.now();
  const activeCount = items.filter((s) => s.user?.isActive !== false).length;
  const inactiveCount = items.length - activeCount;
  const newMonthCount = items.filter((s) => s.createdAt && now - new Date(s.createdAt).getTime() <= 30 * 86400000).length;
  const filtered = items.filter((s) => !q || `${s.user?.name} ${s.user?.email} ${s.roll} ${s.department?.name || ""}`.toLowerCase().includes(q.toLowerCase()));

  const heroSvg = `<svg class="w-44 h-28 anim-float drop-shadow-xl" viewBox="0 0 180 120" fill="none">
    <ellipse cx="90" cy="108" rx="68" ry="8" fill="#1e1b4b" fill-opacity="0.25"/>
    <circle cx="62" cy="40" r="16" fill="#fed7aa"/><path d="M46 38c0-10 7-16 16-16s16 6 16 16c-5-4-11-5-16-5s-11 1-16 5Z" fill="#1e293b"/>
    <path d="M36 96c0-17 11-28 26-28s26 11 26 28Z" fill="#ffffff"/>
    <circle cx="116" cy="44" r="15" fill="#fde68a"/><path d="M100 42c0-10 7-17 16-17s16 7 16 17c-4-3-10-5-16-5s-12 2-16 5Z" fill="#7c2d12"/>
    <path d="M92 96c0-16 10-26 24-26s24 10 24 26Z" fill="#fb923c"/>
    <rect x="104" y="72" width="22" height="18" rx="3" fill="#6366f1"/>
  </svg>`;

  main.innerHTML =
    adminHero({
      title: "Students Management",
      subtitle: "Manage and oversee all students across departments and semesters.",
      ctaLabel: "+ Add Student →",
      ctaAction: "toggleStudentForm()",
      svg: heroSvg,
    }) +
    adminKpiRow([
      { label: "Total Students", value: items.length, tone: "blue", icon: "👥" },
      { label: "Active Students", value: activeCount, tone: "emerald", icon: "✅" },
      { label: "Inactive", value: inactiveCount, tone: "amber", icon: "⏸️" },
      { label: "New This Month", value: newMonthCount, tone: "violet", icon: "⭐" },
    ]) +
    (showForm || editing ? formHtml(editing || {}) : "") +
    `<div class="grid grid-cols-1 xl:grid-cols-12 gap-5 mb-5 items-stretch">
      <div class="card xl:col-span-8">
        <div class="flex items-center justify-between gap-2 mb-3">
          <h3 class="font-bold text-slate-800 text-base">Student Enrollment Trend</h3>
          <span class="px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold">Last 6 Months</span>
        </div>
        ${renderEnrollmentSvg(buildEnrollmentSeries(items))}
      </div>
      <div class="card xl:col-span-4 flex flex-col justify-between">
        <h3 class="font-bold text-slate-800 text-base mb-3">Quick Actions</h3>
        <div class="space-y-2.5 flex-1 flex flex-col justify-center">
          <button type="button" onclick="toggleStudentForm()" class="w-full flex items-center gap-3 px-4 py-3 rounded-2xl bg-blue-50 hover:bg-blue-100 text-blue-800 font-semibold text-xs sm:text-sm transition">
            <span class="w-8 h-8 rounded-xl bg-blue-600 text-white flex items-center justify-center">+</span><span>Add Student</span>
          </button>
          <button type="button" onclick="document.getElementById('stuSearch')?.focus()" class="w-full flex items-center gap-3 px-4 py-3 rounded-2xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-semibold text-xs sm:text-sm transition">
            <span class="w-8 h-8 rounded-xl bg-emerald-500 text-white flex items-center justify-center">🔍</span><span>Search Students</span>
          </button>
          <button type="button" onclick="exportStudents()" class="w-full flex items-center gap-3 px-4 py-3 rounded-2xl bg-violet-50 hover:bg-violet-100 text-violet-800 font-semibold text-xs sm:text-sm transition">
            <span class="w-8 h-8 rounded-xl bg-violet-600 text-white flex items-center justify-center">⬇️</span><span>Export Students CSV</span>
          </button>
          <a href="results.html" class="w-full flex items-center gap-3 px-4 py-3 rounded-2xl bg-amber-50 hover:bg-amber-100 text-amber-800 font-semibold text-xs sm:text-sm transition">
            <span class="w-8 h-8 rounded-xl bg-amber-500 text-white flex items-center justify-center">📊</span><span>Manage Results</span>
          </a>
        </div>
      </div>
    </div>
    <div class="card">
      <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
        <h3 class="font-bold text-slate-800 text-base">Students Directory (${filtered.length})</h3>
        <input id="stuSearch" class="input max-w-xs" placeholder="Search name, roll, department..." value="${esc(q)}" />
      </div>
      <div class="overflow-x-auto rounded-2xl border border-slate-100">
        <table class="table">
          <thead><tr><th>Name</th><th>Email</th><th>Roll</th><th>Department</th><th>Semester</th><th></th></tr></thead>
          <tbody>${filtered.map((x) => `<tr><td class="font-semibold text-slate-800">${esc(x.user?.name)}</td><td>${esc(x.user?.email)}</td>
            <td><span class="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 text-xs font-bold">${esc(x.roll)}</span></td>
            <td>${esc(x.department?.name ?? "-")}</td><td>Sem ${esc(x.semester)}</td>
            <td class="text-right whitespace-nowrap"><button class="btn-edit" onclick="edit('${x._id}')">Edit</button><button class="btn-danger" onclick="del('${x._id}')">Delete</button></td></tr>`).join("") || emptyRow(6)}</tbody>
        </table>
      </div>
    </div>`;

  if (showForm || editing) document.getElementById("f").onsubmit = save;
  document.getElementById("stuSearch")?.addEventListener("input", (e) => {
    q = e.target.value;
    render();
    const inp = document.getElementById("stuSearch");
    if (inp) { inp.focus(); inp.setSelectionRange(q.length, q.length); }
  });
}

function toggleStudentForm() {
  editing = null;
  showForm = !showForm;
  render();
  if (showForm) document.getElementById("f")?.scrollIntoView({ behavior: "smooth", block: "center" });
}
function exportStudents() {
  adminExportCsv("students.csv", ["Name", "Email", "Roll", "Department", "Semester", "Phone"], items.map((s) => [s.user?.name, s.user?.email, s.roll, s.department?.name || "", s.semester, s.phone || ""]));
}
async function load() { [items, departments] = await Promise.all([api("/students"), api("/departments")]); render(); }
async function save(e) {
  e.preventDefault();
  try {
    const body = formData(e.target);
    if (editing) await api("/students/" + editing._id, { method: "PUT", body });
    else await api("/students", { method: "POST", body });
    toast("Student saved successfully."); editing = null; showForm = false; load();
  } catch (err) { toast(err.message, false); }
}
function edit(id) { editing = items.find((x) => x._id === id); showForm = true; render(); window.scrollTo({ top: 0, behavior: "smooth" }); }
function cancelEdit() { editing = null; showForm = false; render(); }
async function del(id) { if (confirm("Delete this student?")) { await api("/students/" + id, { method: "DELETE" }); toast("Student deleted successfully."); load(); } }
load().catch((e) => toast(e.message, false));
