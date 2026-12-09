const main = document.getElementById("main");
let items = [], departments = [], editing = null;
const isStudent = "students" === "students";

function formHtml(x = {}) {
  return `<form id="f" class="card grid md:grid-cols-3 gap-3 mb-6">
    <input class="input" name="name" placeholder="Full name" value="${esc(x.user?.name)}" required />
    <input class="input" name="email" type="email" placeholder="Email" value="${esc(x.user?.email)}" required />
    <input class="input" name="password" type="password" placeholder="${x._id ? "New password (optional)" : "Password (at least 6 characters)"}" ${x._id ? "" : "required"} />
    <input class="input" name="roll" placeholder="Roll number" value="${esc(x.roll)}" required />
    <select class="input" name="department"><option value="">Department</option>${options(departments, (d) => d.name, x.department?._id)}</select>
    ${isStudent
      ? `<input class="input" name="semester" type="number" min="1" max="8" placeholder="Semester" value="${x.semester ?? 1}" />`
      : `<input class="input" name="designation" placeholder="Designation" value="${esc(x.designation ?? "Lecturer")}" />`}
    <input class="input" name="phone" placeholder="Phone" value="${esc(x.phone)}" />
    <input class="input" name="address" placeholder="Address" value="${esc(x.address)}" />
    <div class="flex gap-2"><button class="btn">${x._id ? "Update" : "Add"}</button>
    ${x._id ? '<button type="button" onclick="cancelEdit()" class="px-4 text-sm text-slate-500">Cancel</button>' : ""}</div>
  </form>`;
}

function render() {
  main.innerHTML = formHtml(editing || {}) + `
  <div class="card overflow-x-auto p-0"><table class="table"><thead><tr><th>Name</th><th>Email</th><th>Roll number</th><th>Department</th><th>${isStudent ? "Semester" : "Designation"}</th><th></th></tr></thead>
  <tbody>${items.map((x) => `<tr><td class="font-medium">${esc(x.user?.name)}</td><td>${esc(x.user?.email)}</td><td>${esc(x.roll)}</td>
    <td>${esc(x.department?.name ?? "-")}</td><td>${esc(isStudent ? x.semester : x.designation)}</td>
    <td class="text-right whitespace-nowrap"><button class="btn-edit" onclick="edit('${x._id}')">Edit</button><button class="btn-danger" onclick="del('${x._id}')">Delete</button></td></tr>`).join("") || emptyRow(6)}</tbody></table></div>`;
  document.getElementById("f").onsubmit = save;
}

async function load() { [items, departments] = await Promise.all([api("/students"), api("/departments")]); render(); }
async function save(e) {
  e.preventDefault();
  try {
    const body = formData(e.target);
    if (editing) await api("/students/" + editing._id, { method: "PUT", body });
    else await api("/students", { method: "POST", body });
    toast("Student saved successfully."); editing = null; load();
  } catch (err) { toast(err.message, false); }
}
function edit(id) { editing = items.find((x) => x._id === id); render(); window.scrollTo(0, 0); }
function cancelEdit() { editing = null; render(); }
async function del(id) { if (confirm("Delete this student?")) { await api("/students/" + id, { method: "DELETE" }); toast("Student deleted successfully."); load(); } }
load().catch((e) => toast(e.message, false));
