const main = document.getElementById("main");
main.classList.add("max-w-[1440px]");
const DAYS = ["Saturday", "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
let items = [], departments = [], courses = [], editing = null, showForm = false, dayFilter = "";

function render() {
  const x = editing || {};
  const deptCount = new Set(items.map((r) => r.department?._id || r.department).filter(Boolean)).size;
  const activeDays = new Set(items.map((r) => r.day).filter(Boolean)).size;
  const roomsCount = new Set(items.map((r) => r.room).filter(Boolean)).size;
  const filtered = items
    .filter((r) => !dayFilter || r.day === dayFilter)
    .sort((a, b) => DAYS.indexOf(a.day) - DAYS.indexOf(b.day) || String(a.startTime).localeCompare(String(b.startTime)));

  const heroSvg = `<svg class="w-40 h-26 anim-float drop-shadow-xl" viewBox="0 0 160 110" fill="none">
    <rect x="20" y="14" width="84" height="76" rx="12" fill="#ffffff"/>
    <rect x="20" y="14" width="84" height="22" rx="10" fill="#60a5fa"/>
    <rect x="32" y="46" width="14" height="10" rx="2" fill="#dbeafe"/>
    <rect x="54" y="46" width="14" height="10" rx="2" fill="#818cf8"/>
    <rect x="76" y="46" width="14" height="10" rx="2" fill="#dbeafe"/>
    <circle cx="122" cy="70" r="22" fill="#fef3c7" stroke="#f59e0b" stroke-width="3"/>
    <path d="M122 58v12l8 5" stroke="#b45309" stroke-width="2.5" stroke-linecap="round"/>
  </svg>`;

  main.innerHTML =
    adminHero({
      title: "Routine Management",
      subtitle: "Manage class routines, time slots, and room schedules.",
      ctaLabel: "+ Add Routine →",
      ctaAction: "toggleRoutineForm()",
      svg: heroSvg,
    }) +
    adminKpiRow([
      { label: "Total Routines", value: items.length, tone: "blue", icon: "🗓️" },
      { label: "Departments", value: deptCount, tone: "emerald", icon: "🏛️" },
      { label: "Active Days", value: activeDays, tone: "amber", icon: "📅" },
      { label: "Rooms Used", value: roomsCount, tone: "violet", icon: "🏫" },
    ]) +
    (showForm || editing
      ? `<form id="f" class="card grid md:grid-cols-4 gap-3 mb-5">
          <select class="input" name="department" required><option value="">Department</option>${options(departments, (d) => d.name, x.department?._id)}</select>
          <input class="input" name="semester" type="number" min="1" max="8" placeholder="Semester" value="${x.semester ?? ""}" required />
          <select class="input" name="day" required>${DAYS.map((d) => `<option ${x.day === d ? "selected" : ""}>${d}</option>`).join("")}</select>
          <select class="input" name="course" required><option value="">Course</option>${options(courses, (c) => c.code + " - " + c.title, x.course?._id)}</select>
          <input class="input" name="startTime" type="time" value="${esc(x.startTime)}" required />
          <input class="input" name="endTime" type="time" value="${esc(x.endTime)}" required />
          <input class="input" name="room" placeholder="Room" value="${esc(x.room)}" />
          <div class="flex gap-2">
            <button class="btn">${x._id ? "Update" : "Add to Routine"}</button>
            <button type="button" onclick="cancelEdit()" class="btn-secondary">Cancel</button>
          </div>
        </form>`
      : "") +
    `<div class="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
      <div class="card xl:col-span-8">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h3 class="font-bold text-slate-800 text-base">Routine List (${filtered.length})</h3>
          <div class="flex items-center gap-2">
            <select id="rDay" class="input max-w-[150px] py-1.5 min-h-0">
              <option value="">All Days</option>
              ${DAYS.map((d) => `<option ${dayFilter === d ? "selected" : ""}>${d}</option>`).join("")}
            </select>
            <button type="button" onclick="exportRoutines()" class="btn-secondary">Export</button>
          </div>
        </div>
        <div class="overflow-x-auto rounded-2xl border border-slate-100">
          <table class="table"><thead><tr><th>Day</th><th>Department</th><th>Course</th><th>Class Time</th><th>Room</th><th></th></tr></thead>
          <tbody>${filtered.map((r) => `<tr>
            <td class="font-semibold text-slate-800">${esc(r.day)}</td>
            <td>${esc(r.department?.code)} / Sem ${r.semester}</td>
            <td><span class="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 text-xs font-bold mr-1">${esc(r.course?.code)}</span>${esc(r.course?.title)}</td>
            <td class="whitespace-nowrap">${esc(r.startTime)} - ${esc(r.endTime)}</td>
            <td><span class="px-2.5 py-0.5 rounded-full bg-violet-50 text-violet-700 text-xs font-semibold">${esc(r.room ?? "-")}</span></td>
            <td class="text-right whitespace-nowrap"><button class="btn-edit" onclick="edit('${r._id}')">Edit</button><button class="btn-danger" onclick="del('${r._id}')">Delete</button></td></tr>`).join("") || emptyRow(6)}</tbody></table>
        </div>
      </div>

      <div class="card xl:col-span-4 flex flex-col justify-between">
        <h3 class="font-bold text-slate-800 text-base mb-3">Quick Actions</h3>
        <div class="space-y-3 flex-1 flex flex-col justify-center">
          <button type="button" onclick="toggleRoutineForm()" class="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold text-sm shadow-md hover:brightness-105 transition flex items-center justify-center gap-2">+ Add Routine</button>
          <button type="button" onclick="dayFilter='';render()" class="w-full py-3.5 px-4 rounded-2xl bg-sky-50 hover:bg-sky-100 text-sky-800 font-bold text-sm transition flex items-center justify-center gap-2">🗓️ View Full Schedule</button>
          <button type="button" onclick="exportRoutines()" class="w-full py-3.5 px-4 rounded-2xl bg-amber-50 hover:bg-amber-100 text-amber-800 font-bold text-sm transition flex items-center justify-center gap-2">⬇️ Export Schedule CSV</button>
        </div>
      </div>
    </div>`;

  if (showForm || editing) document.getElementById("f").onsubmit = save;
  document.getElementById("rDay")?.addEventListener("change", (e) => { dayFilter = e.target.value; render(); });
}

function toggleRoutineForm() { editing = null; showForm = !showForm; render(); }
function exportRoutines() { adminExportCsv("routines.csv", ["Day", "Department", "Semester", "Course", "Time", "Room"], items.map((r) => [r.day, r.department?.name || "", r.semester, `${r.course?.code || ""} ${r.course?.title || ""}`, `${r.startTime}-${r.endTime}`, r.room || ""])); }
async function load() {
  [items, departments, courses] = await Promise.all([api("/routines"), api("/departments"), api("/courses")]);
  render();
}
async function save(e) {
  e.preventDefault();
  try {
    const body = formData(e.target);
    if (editing) await api("/routines/" + editing._id, { method: "PUT", body });
    else await api("/routines", { method: "POST", body });
    toast("Routine saved successfully."); editing = null; showForm = false; load();
  } catch (err) { toast(err.message, false); }
}
function edit(id) { editing = items.find((x) => x._id === id); showForm = true; render(); window.scrollTo({ top: 0, behavior: "smooth" }); }
function cancelEdit() { editing = null; showForm = false; render(); }
async function del(id) { if (confirm("Delete?")) { await api("/routines/" + id, { method: "DELETE" }); load(); } }
load().catch((e) => toast(e.message, false));
