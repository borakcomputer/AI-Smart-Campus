const main = document.getElementById("main");
const CATEGORIES = [
  "General",
  "Admission",
  "Department & Course",
  "Exam & Result",
  "Attendance & Routine",
  "Notice & Calendar",
  "FAQ",
  "Rules & Policy",
];
const SOURCE_TYPES = ["policy", "notice", "faq", "calendar", "handbook", "department", "other"];
const STATUS_BADGE = {
  draft: "bg-amber-100 text-amber-800",
  pending: "bg-blue-100 text-blue-800",
  approved: "bg-emerald-100 text-emerald-800",
  archived: "bg-slate-200 text-slate-700",
};

let docs = [];
let departments = [];
let editing = null;
let inspecting = null;
let filterStatus = "";
let filterCategory = "";
let searchText = "";

function toDateInput(d) {
  return d ? new Date(d).toISOString().slice(0, 10) : "";
}

function renderForm() {
  const x = editing || {};
  return `
    <form id="kbForm" class="card grid md:grid-cols-3 gap-3 mb-6">
      <div class="md:col-span-3 flex items-center justify-between">
        <h2 class="font-bold text-slate-800">${x._id ? `Edit Knowledge (v${x.version})` : "Add Knowledge Document"}</h2>
        ${x._id ? '<button type="button" onclick="cancelEdit()" class="text-sm text-slate-500">Cancel Edit</button>' : ""}
      </div>
      <input class="input md:col-span-2" name="title" placeholder="Title (বাংলা বা ইংরেজি)" value="${esc(x.title)}" required />
      <select class="input" name="category">
        ${CATEGORIES.map((c) => `<option ${x.category === c ? "selected" : ""}>${c}</option>`).join("")}
      </select>
      <input class="input" name="sourceReference" placeholder="Source Reference (e.g. Academic Handbook Sec 4)" value="${esc(x.sourceReference)}" required />
      <select class="input" name="sourceType">
        ${SOURCE_TYPES.map((t) => `<option value="${t}" ${x.sourceType === t ? "selected" : ""}>${t}</option>`).join("")}
      </select>
      <select class="input" name="departmentId">
        <option value="">All Departments (General)</option>
        ${options(departments, (d) => d.name, x.departmentId?._id || x.departmentId)}
      </select>
      <select class="input" name="language">
        <option value="both" ${x.language === "both" ? "selected" : ""}>Bangla & English</option>
        <option value="bn" ${x.language === "bn" ? "selected" : ""}>Bangla</option>
        <option value="en" ${x.language === "en" ? "selected" : ""}>English</option>
      </select>
      <input class="input" name="effectiveFrom" type="date" value="${toDateInput(x.effectiveFrom)}" title="Effective From" />
      <input class="input" name="effectiveTo" type="date" value="${toDateInput(x.effectiveTo)}" title="Effective To" />
      <input class="input md:col-span-2" name="tags" placeholder="Tags (comma separated, e.g. cgpa, exam, result)" value="${esc((x.tags || []).join(", "))}" />
      <select class="input" name="status">
        <option value="draft" ${(x.status || "draft") === "draft" ? "selected" : ""}>Draft (Not visible to AI)</option>
        <option value="pending" ${x.status === "pending" ? "selected" : ""}>Pending Review</option>
        <option value="approved" ${x.status === "approved" ? "selected" : ""}>Approved (Active for AI)</option>
        ${x._id ? `<option value="archived" ${x.status === "archived" ? "selected" : ""}>Archived</option>` : ""}
      </select>
      <textarea class="input md:col-span-3" name="content" rows="4" placeholder="Approved official details..." required>${esc(x.content)}</textarea>
      <div class="md:col-span-3 flex gap-2">
        <button class="btn">${x._id ? "Save New Version" : "Save Document"}</button>
      </div>
    </form>`;
}

function renderAuditModal() {
  if (!inspecting) return "";
  return `
    <div class="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-4">
      <div class="bg-white rounded-2xl max-w-2xl w-full p-6 max-h-[85vh] overflow-y-auto">
        <div class="flex justify-between items-start gap-4 mb-4">
          <div>
            <h3 class="text-lg font-bold text-slate-800">${esc(inspecting.title)}</h3>
            <p class="text-xs text-slate-500">Version ${inspecting.version} · Chunks: ${inspecting.chunkCount ?? 0} · Source: ${esc(inspecting.sourceReference)}</p>
          </div>
          <button onclick="closeInspect()" class="text-slate-400 hover:text-slate-700 text-lg">✕</button>
        </div>
        <div class="p-3 bg-slate-50 rounded-xl text-sm text-slate-700 whitespace-pre-line mb-4">${esc(inspecting.content)}</div>
        <h4 class="font-bold text-sm text-slate-700 mb-2">Audit Log</h4>
        <div class="space-y-2 text-xs">
          ${(inspecting.auditLogs || [])
            .slice()
            .reverse()
            .map(
              (a) => `<div class="p-2.5 border rounded-lg flex justify-between">
                <div><span class="font-semibold">${esc(a.action)}</span> (v${a.version || 1}) — ${esc(a.note || "")}</div>
                <span class="text-slate-400">${esc(a.by?.name || "")} · ${new Date(a.at).toLocaleString()}</span>
              </div>`
            )
            .join("")}
        </div>
      </div>
    </div>`;
}

function render() {
  main.innerHTML = `
    ${renderForm()}
    <div class="card mb-4 flex flex-wrap gap-3 items-center">
      <input id="qFilter" class="input max-w-xs" placeholder="Search title, tags, source..." value="${esc(searchText)}" />
      <select id="catFilter" class="input max-w-[200px]">
        <option value="">All Categories</option>
        ${CATEGORIES.map((c) => `<option ${filterCategory === c ? "selected" : ""}>${c}</option>`).join("")}
      </select>
      <select id="stFilter" class="input max-w-[180px]">
        <option value="">All Statuses</option>
        <option value="draft" ${filterStatus === "draft" ? "selected" : ""}>Draft</option>
        <option value="pending" ${filterStatus === "pending" ? "selected" : ""}>Pending</option>
        <option value="approved" ${filterStatus === "approved" ? "selected" : ""}>Approved</option>
        <option value="archived" ${filterStatus === "archived" ? "selected" : ""}>Archived</option>
      </select>
      <button type="button" onclick="applyFilters()" class="btn-secondary">Filter</button>
    </div>

    <div class="card p-0 overflow-x-auto">
      <table class="table">
        <thead><tr><th>Title</th><th>Category</th><th>Source</th><th>Status</th><th>Ver</th><th>Effective</th><th></th></tr></thead>
        <tbody>
          ${
            docs
              .map(
                (d) => `
              <tr>
                <td>
                  <p class="font-semibold text-slate-800">${esc(d.title)}</p>
                  <p class="text-xs text-slate-400 truncate max-w-xs">${esc(d.content.slice(0, 80))}</p>
                </td>
                <td>${esc(d.category)}</td>
                <td class="text-xs">${esc(d.sourceReference)}</td>
                <td><span class="badge ${STATUS_BADGE[d.status] || ""}">${esc(d.status)}</span></td>
                <td>v${d.version}</td>
                <td class="text-xs text-slate-500">${d.effectiveFrom ? toDateInput(d.effectiveFrom) : "Any"} → ${d.effectiveTo ? toDateInput(d.effectiveTo) : "Ongoing"}</td>
                <td class="text-right whitespace-nowrap space-x-2">
                  ${d.status !== "approved" ? `<button class="text-emerald-600 text-xs font-semibold" onclick="changeStatus('${d._id}','approved')">Approve</button>` : ""}
                  ${d.status !== "archived" ? `<button class="text-slate-500 text-xs font-semibold" onclick="changeStatus('${d._id}','archived')">Archive</button>` : ""}
                  <button class="text-indigo-600 text-xs font-semibold" onclick="reindexDoc('${d._id}')">Reindex</button>
                  <button class="text-slate-700 text-xs font-semibold" onclick="inspectDoc('${d._id}')">Audit</button>
                  <button class="btn-edit" onclick="editDoc('${d._id}')">Edit</button>
                  <button class="btn-danger" onclick="delDoc('${d._id}')">Delete</button>
                </td>
              </tr>`
              )
              .join("") || emptyRow(7, "No knowledge documents found")
          }
        </tbody>
      </table>
    </div>
    ${renderAuditModal()}`;

  document.getElementById("kbForm").onsubmit = saveDoc;
}

async function load() {
  const params = new URLSearchParams();
  if (filterStatus) params.set("status", filterStatus);
  if (filterCategory) params.set("category", filterCategory);
  if (searchText) params.set("q", searchText);
  [docs, departments] = await Promise.all([api("/admin/knowledge?" + params.toString()), api("/departments")]);
  render();
}

function applyFilters() {
  searchText = document.getElementById("qFilter").value.trim();
  filterCategory = document.getElementById("catFilter").value;
  filterStatus = document.getElementById("stFilter").value;
  load().catch((e) => toast(e.message, false));
}

async function saveDoc(e) {
  e.preventDefault();
  const body = Object.fromEntries(new FormData(e.target));
  try {
    if (editing) await api(`/admin/knowledge/${editing._id}`, { method: "PUT", body });
    else await api("/admin/knowledge", { method: "POST", body });
    toast("Saved knowledge document");
    editing = null;
    await load();
  } catch (err) {
    toast(err.message, false);
  }
}

function editDoc(id) {
  editing = docs.find((d) => d._id === id);
  render();
  window.scrollTo(0, 0);
}
function cancelEdit() {
  editing = null;
  render();
}

async function changeStatus(id, status) {
  try {
    await api(`/admin/knowledge/${id}/status`, { method: "PATCH", body: { status } });
    toast(`Status updated to ${status}`);
    await load();
  } catch (err) {
    toast(err.message, false);
  }
}

async function reindexDoc(id) {
  try {
    const r = await api(`/admin/knowledge/${id}/reindex`, { method: "POST" });
    toast(r.message);
  } catch (err) {
    toast(err.message, false);
  }
}

async function inspectDoc(id) {
  try {
    inspecting = await api(`/admin/knowledge/${id}`);
    render();
  } catch (err) {
    toast(err.message, false);
  }
}
function closeInspect() {
  inspecting = null;
  render();
}

async function delDoc(id) {
  if (!confirm("Delete this knowledge document permanently?")) return;
  try {
    await api(`/admin/knowledge/${id}`, { method: "DELETE" });
    toast("Knowledge document deleted successfully.");
    await load();
  } catch (err) {
    toast(err.message, false);
  }
}

load().catch((e) => toast(e.message, false));
