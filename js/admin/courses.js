const main = document.getElementById("main");
let items = [], departments = [], teachers = [], editing = null;
function render() {
  const x = editing || {};
  const noDepartments = departments.length === 0;
  main.innerHTML = `<form id="f" class="card grid md:grid-cols-3 gap-3 mb-6">
    <input class="input" name="title" placeholder="Course title" value="${esc(x.title)}" required />
    <input class="input" name="code" placeholder="Course code (e.g. CST-101)" value="${esc(x.code)}" required />
    <input class="input" name="credit" type="number" step="0.5" min="0" placeholder="Credit" value="${x.credit ?? 3}" />
    <select class="input" name="department" ${noDepartments ? "disabled" : "required"}><option value="">${noDepartments ? "Add a department first" : "Department"}</option>${options(departments, (d) => d.name, x.department?._id)}</select>
    <select class="input" name="teacher"><option value="">Assign teacher</option>${options(teachers, (t) => t.user?.name, x.teacher?._id)}</select>
    <div class="flex gap-2">
      <button class="btn" ${noDepartments ? "disabled" : ""}>${x._id ? "Update Course" : "Add Course"}</button>
      ${x._id ? '<button type="button" onclick="cancelEdit()" class="btn-secondary">Cancel</button>' : ""}
    </div></form>
  ${noDepartments ? '<p class="card mb-6 text-sm text-amber-700" role="status">Create a department before adding courses. <a class="font-semibold underline" href="departments.html">Go to Departments</a>.</p>' : ""}
  <div class="card p-0 overflow-x-auto"><table class="table"><thead><tr><th>Code</th><th>Title</th><th>Credit</th><th>Department</th><th>Teacher</th><th></th></tr></thead>
  <tbody>${items.map((c) => `<tr><td>${esc(c.code)}</td><td class="font-medium">${esc(c.title)}</td><td>${c.credit}</td>
  <td>${esc(c.department?.name)}</td><td>${esc(c.teacher?.user?.name ?? "-")}</td>
  <td class="text-right whitespace-nowrap"><button class="btn-edit" onclick="edit('${c._id}')">Edit</button><button class="btn-danger" onclick="del('${c._id}')">Delete</button></td></tr>`).join("") || emptyRow(6)}</tbody></table></div>`;
  document.getElementById("f").onsubmit = save;
}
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
    toast("Course saved successfully."); editing = null; load();
  } catch (err) { toast(err.message, false); }
}
function edit(id) { editing = items.find((x) => x._id === id); render(); window.scrollTo(0, 0); }
function cancelEdit() { editing = null; render(); }
async function del(id) { if (confirm("Delete course?")) { await api("/courses/" + id, { method: "DELETE" }); load(); } }
load().catch((e) => toast(e.message, false));
