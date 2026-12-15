const main = document.getElementById("main");
main.classList.add("max-w-[1440px]");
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
let showForm = false;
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
    <div class="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-2.5 sm:p-4">
      <div class="bg-white rounded-2xl max-w-2xl w-full p-4 sm:p-6 max-h-[90dvh] overflow-y-auto overflow-x-hidden">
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
  const approvedCount = docs.filter((d) => d.status === "approved").length;
  const draftCount = docs.filter((d) => d.status === "draft" || d.status === "pending").length;
  const archivedCount = docs.filter((d) => d.status === "archived").length;

  const catCounts = {};
  docs.forEach((d) => { catCounts[d.category || "General"] = (catCounts[d.category || "General"] || 0) + 1; });
  const catColors = ["bg-amber-100 text-amber-700", "bg-blue-100 text-blue-700", "bg-emerald-100 text-emerald-700", "bg-violet-100 text-violet-700"];

  const heroSvg = `<svg class="w-40 h-26 anim-float drop-shadow-xl" viewBox="0 0 160 110" fill="none">
    <rect x="24" y="70" width="96" height="22" rx="5" fill="#60a5fa"/><rect x="40" y="75" width="70" height="12" rx="2" fill="#ffffff"/>
    <rect x="30" y="46" width="84" height="22" rx="5" fill="#818cf8"/><rect x="44" y="51" width="60" height="12" rx="2" fill="#f5f3ff"/>
    <circle cx="118" cy="38" r="18" fill="#fde047"/>
    <rect x="111" y="54" width="14" height="8" rx="3" fill="#e2e8f0"/>
  </svg>`;

  main.innerHTML =
    adminHero({
      title: "Knowledge Base",
      subtitle: "Manage approved campus articles, policies, and AI assistant guides.",
      ctaLabel: "+ Add Article →",
      ctaAction: "toggleKbForm()",
      svg: heroSvg,
    }) +
    adminKpiRow([
      { label: "Total Articles", value: docs.length, tone: "blue", icon: "📖" },
      { label: "Approved", value: approvedCount, tone: "emerald", icon: "✅" },
      { label: "Draft / Pending", value: draftCount, tone: "amber", icon: "⏳" },
      { label: "Archived", value: archivedCount, tone: "violet", icon: "🗂️" },
    ]) +
    (showForm || editing ? renderForm() : "") +
    `<div class="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
      <div class="card xl:col-span-9">
        <div class="flex flex-wrap gap-2.5 items-center justify-between mb-4">
          <h3 class="font-bold text-slate-800 text-base">Articles List</h3>
          <div class="flex flex-wrap gap-2 items-center">
            <input id="qFilter" class="input max-w-[180px] py-1.5 min-h-0" placeholder="Search title, tags..." value="${esc(searchText)}" />
            <select id="catFilter" class="input max-w-[155px] py-1.5 min-h-0">
              <option value="">All Categories</option>
              ${CATEGORIES.map((c) => `<option ${filterCategory === c ? "selected" : ""}>${c}</option>`).join("")}
            </select>
            <select id="stFilter" class="input max-w-[140px] py-1.5 min-h-0">
              <option value="">All Statuses</option>
              <option value="draft" ${filterStatus === "draft" ? "selected" : ""}>Draft</option>
              <option value="pending" ${filterStatus === "pending" ? "selected" : ""}>Pending</option>
              <option value="approved" ${filterStatus === "approved" ? "selected" : ""}>Approved</option>
              <option value="archived" ${filterStatus === "archived" ? "selected" : ""}>Archived</option>
            </select>
            <button type="button" onclick="applyFilters()" class="btn-secondary">Filter</button>
            <button type="button" onclick="exportKb()" class="btn-secondary">Export</button>
          </div>
        </div>
        <div class="overflow-x-auto rounded-2xl border border-slate-100">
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
      </div>

      <div class="card xl:col-span-3">
        <h3 class="font-bold text-slate-800 text-base mb-3">Categories</h3>
        <div class="space-y-2.5">
          ${Object.entries(catCounts).length
            ? Object.entries(catCounts).map(([cat, cnt], idx) => `
                <div class="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs">
                  <span class="px-2.5 py-0.5 rounded-lg font-semibold ${catColors[idx % catColors.length]}">${esc(cat)}</span>
                  <span class="font-bold text-slate-800">${cnt}</span>
                </div>`).join("")
            : '<p class="text-xs text-slate-400">No categories yet</p>'}
        </div>
      </div>
    </div>
    ${renderAuditModal()}`;

  if (showForm || editing) document.getElementById("kbForm").onsubmit = saveDoc;
}

function toggleKbForm() { editing = null; showForm = !showForm; render(); }
function exportKb() { adminExportCsv("knowledge-base.csv", ["Title", "Category", "Source", "Status", "Version"], docs.map((d) => [d.title, d.category, d.sourceReference, d.status, d.version])); }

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
    showForm = false;
    await load();
  } catch (err) {
    toast(err.message, false);
  }
}

function editDoc(id) {
  editing = docs.find((d) => d._id === id);
  showForm = true;
  render();
  window.scrollTo({ top: 0, behavior: "smooth" });
}
function cancelEdit() {
  editing = null;
  showForm = false;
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
