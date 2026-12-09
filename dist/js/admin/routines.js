const main = document.getElementById("main");
const DAYS = ["Saturday", "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
let items = [], departments = [], courses = [], editing = null;
function render() {
  const x = editing || {};
  main.innerHTML = `<form id="f" class="card grid md:grid-cols-4 gap-3 mb-6">
    <select class="input" name="department" required><option value="">Department</option>${options(departments, (d) => d.name, x.department?._id)}</select>
    <input class="input" name="semester" type="number" min="1" max="8" placeholder="Semester" value="${x.semester ?? ""}" required />
    <select class="input" name="day" required>${DAYS.map((d) => `<option ${x.day === d ? "selected" : ""}>${d}</option>`).join("")}</select>
    <select class="input" name="course" required><option value="">Course</option>${options(courses, (c) => c.code + " - " + c.title, x.course?._id)}</select>
    <input class="input" name="startTime" type="time" value="${esc(x.startTime)}" required />
    <input class="input" name="endTime" type="time" value="${esc(x.endTime)}" required />
    <input class="input" name="room" placeholder="Room" value="${esc(x.room)}" />
    <div class="flex gap-2">
      <button class="btn">${x._id ? "Update" : "Add to Routine"}</button>
      ${x._id ? '<button type="button" onclick="cancelEdit()" class="btn-secondary">Cancel</button>' : ""}
    </div></form>
  <div class="card p-0 overflow-x-auto"><table class="table"><thead><tr><th>Day</th><th>Time</th><th>Course</th><th>Dept / Sem</th><th>Room</th><th></th></tr></thead>
  <tbody>${items.sort((a, b) => DAYS.indexOf(a.day) - DAYS.indexOf(b.day) || a.startTime.localeCompare(b.startTime)).map((r) => `<tr>
  <td>${r.day}</td><td>${r.startTime} - ${r.endTime}</td><td>${esc(r.course?.code)} ${esc(r.course?.title)}</td>
  <td>${esc(r.department?.code)} / ${r.semester}</td><td>${esc(r.room ?? "-")}</td>
  <td class="text-right whitespace-nowrap"><button class="btn-edit" onclick="edit('${r._id}')">Edit</button><button class="btn-danger" onclick="del('${r._id}')">Delete</button></td></tr>`).join("") || emptyRow(6)}</tbody></table></div>`;
  document.getElementById("f").onsubmit = save;
}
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
    toast("Routine saved successfully."); editing = null; load();
  } catch (err) { toast(err.message, false); }
}
function edit(id) { editing = items.find((x) => x._id === id); render(); window.scrollTo(0, 0); }
function cancelEdit() { editing = null; render(); }
async function del(id) { if (confirm("Delete?")) { await api("/routines/" + id, { method: "DELETE" }); load(); } }
load().catch((e) => toast(e.message, false));
