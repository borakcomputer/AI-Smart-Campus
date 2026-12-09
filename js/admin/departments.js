const main = document.getElementById("main");
let items = [], editing = null;
function render() {
  const x = editing || {};
  main.innerHTML = `<form id="f" class="card grid md:grid-cols-3 gap-3 mb-6">
    <input class="input" name="name" placeholder="Department name (e.g. Computer Science)" value="${esc(x.name)}" required />
    <input class="input" name="code" placeholder="Code (e.g. CSE)" value="${esc(x.code)}" required />
    <div class="flex gap-2">
      <button class="btn">${x._id ? "Update Department" : "Add Department"}</button>
      ${x._id ? '<button type="button" onclick="cancelEdit()" class="btn-secondary">Cancel</button>' : ""}
    </div></form>
  <div class="card p-0 overflow-x-auto"><table class="table"><thead><tr><th>Name</th><th>Code</th><th></th></tr></thead>
  <tbody>${items.map((d) => `<tr><td class="font-medium">${esc(d.name)}</td><td>${esc(d.code)}</td>
  <td class="text-right whitespace-nowrap"><button class="btn-edit" onclick="edit('${d._id}')">Edit</button><button class="btn-danger" onclick="del('${d._id}')">Delete</button></td></tr>`).join("") || emptyRow(3)}</tbody></table></div>`;
  document.getElementById("f").onsubmit = save;
}
async function load() { items = await api("/departments"); render(); }
async function save(e) {
  e.preventDefault();
  try {
    const body = formData(e.target);
    if (editing) await api("/departments/" + editing._id, { method: "PUT", body });
    else await api("/departments", { method: "POST", body });
    toast("Department saved successfully."); editing = null; load();
  } catch (err) { toast(err.message, false); }
}
function edit(id) { editing = items.find((x) => x._id === id); render(); window.scrollTo(0, 0); }
function cancelEdit() { editing = null; render(); }
async function del(id) { if (confirm("Delete department?")) { await api("/departments/" + id, { method: "DELETE" }); load(); } }
load().catch((e) => toast(e.message, false));
