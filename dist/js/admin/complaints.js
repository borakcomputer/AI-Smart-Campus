const main = document.getElementById("main");
main.classList.add("max-w-[1440px]");
const CATEGORIES = [
  "Classroom/Lab",
  "IT/Network",
  "Library",
  "Accounts",
  "Cleanliness",
  "Facilities",
  "Academic",
  "Other",
];
const STATUSES = ["Submitted", "Under Review", "Assigned", "In Progress", "Resolved", "Closed", "Reopened", "Rejected"];
const PRIORITIES = ["low", "normal", "high", "urgent"];
const STATUS_STYLE = {
  Submitted: "bg-slate-100 text-slate-700",
  "Under Review": "bg-amber-100 text-amber-800",
  Assigned: "bg-blue-100 text-blue-800",
  "In Progress": "bg-indigo-100 text-indigo-800",
  Resolved: "bg-emerald-100 text-emerald-800",
  Closed: "bg-slate-200 text-slate-600",
  Reopened: "bg-rose-100 text-rose-800",
  Rejected: "bg-rose-100 text-rose-700",
};

let tab = "queue";
let items = [];
let staff = [];
let departments = [];
let reports = null;
let activeDetail = null;
let filters = { q: "", category: "", status: "", priority: "" };

function aiBadge(ai) {
  if (!ai) return '<span class="text-xs text-slate-400">None</span>';
  const lowConf = (ai.confidence ?? 0) < 0.7;
  return `<div class="text-xs">
    <span class="badge bg-violet-100 text-violet-800">${esc(ai.category)} · ${esc(ai.priority)} (${Math.round((ai.confidence || 0) * 100)}%)</span>
    ${lowConf ? '<p class="text-[11px] text-amber-700 font-semibold mt-0.5">Manual Review Required</p>' : ""}
  </div>`;
}

function renderQueue() {
  const resolvedCount = items.filter((c) => ["Resolved", "Closed"].includes(c.status)).length;
  const inProgCount = items.filter((c) => ["Assigned", "In Progress", "Under Review"].includes(c.status)).length;
  const pendingCount = items.filter((c) => ["Submitted", "Reopened"].includes(c.status)).length;

  return `
    <div class="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
      <div class="card xl:col-span-8">
        <div class="flex flex-wrap items-center justify-between gap-2 mb-4">
          <h3 class="font-bold text-slate-800 text-base">Recent Complaints (${items.length})</h3>
          <div class="flex flex-wrap gap-2 items-center">
            <input id="fQ" class="input max-w-[160px] py-1.5 min-h-0" placeholder="Search ticket..." value="${esc(filters.q)}" />
            <select id="fCat" class="input max-w-[140px] py-1.5 min-h-0"><option value="">Category</option>${CATEGORIES.map((c) => `<option ${filters.category === c ? "selected" : ""}>${c}</option>`).join("")}</select>
            <select id="fSt" class="input max-w-[130px] py-1.5 min-h-0"><option value="">Status</option>${STATUSES.map((s) => `<option ${filters.status === s ? "selected" : ""}>${s}</option>`).join("")}</select>
            <select id="fPrio" class="input max-w-[120px] py-1.5 min-h-0"><option value="">Priority</option>${PRIORITIES.map((p) => `<option ${filters.priority === p ? "selected" : ""}>${p}</option>`).join("")}</select>
            <button onclick="applyFilters()" class="btn-secondary">Filter</button>
          </div>
        </div>
        <div class="overflow-x-auto rounded-2xl border border-slate-100">
          <table class="table">
            <thead><tr><th>Ticket</th><th>Subject</th><th>From</th><th>AI Suggestion</th><th>Status</th><th>Assigned</th><th></th></tr></thead>
            <tbody>
              ${
                items
                  .map(
                    (c) => `
                  <tr>
                    <td class="font-mono text-xs font-semibold text-blue-700">${esc(c.ticketNumber)}</td>
                    <td class="font-semibold text-slate-800">${esc(c.subject)}</td>
                    <td class="text-xs">${esc(c.submittedBy?.name || "-")} <span class="text-slate-400">(${esc(c.submitterRole)})</span></td>
                    <td>${aiBadge(c.aiSuggestion)}</td>
                    <td><span class="badge ${STATUS_STYLE[c.status] || ""}">${esc(c.status)}</span></td>
                    <td class="text-xs">${esc(c.assignedTo?.name || "-")}</td>
                    <td class="text-right"><button class="btn-edit" onclick="openDetail('${esc(c.ticketNumber)}')">Manage</button></td>
                  </tr>`
                  )
                  .join("") || emptyRow(7, "No complaints in queue")
              }
            </tbody>
          </table>
        </div>
      </div>

      <div class="xl:col-span-4">
        ${adminDonutCard("Complaint Status", items.length, "Total", [
          { label: "Resolved", count: resolvedCount, color: "#10b981" },
          { label: "In Progress", count: inProgCount, color: "#3b82f6" },
          { label: "Pending", count: pendingCount, color: "#f59e0b" },
        ])}
      </div>
    </div>`;
}

function kvRows(obj) {
  const entries = Object.entries(obj || {});
  if (!entries.length) return '<p class="text-xs text-slate-400">No data</p>';
  return entries
    .map(
      ([k, v]) => `<div class="flex justify-between py-1.5 border-b last:border-0 text-sm"><span>${esc(k)}</span><span class="font-bold">${esc(v)}</span></div>`
    )
    .join("");
}

function renderReports() {
  if (!reports) return '<div class="card">Loading reports...</div>';
  const openCount = Object.values(reports.byPriorityOpen || {}).reduce((a, b) => a + b, 0);
  const resolvedCount = (reports.byStatus?.Resolved || 0) + (reports.byStatus?.Closed || 0);
  return `
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <div class="card"><p class="text-xs text-slate-500">Total Complaints</p><p class="text-3xl font-bold text-slate-800">${reports.total}</p></div>
      <div class="card"><p class="text-xs text-slate-500">Open Tickets</p><p class="text-3xl font-bold text-amber-600">${openCount}</p></div>
      <div class="card"><p class="text-xs text-slate-500">Resolved / Closed</p><p class="text-3xl font-bold text-emerald-600">${resolvedCount}</p></div>
      <div class="card"><p class="text-xs text-slate-500">Avg Resolution Time</p><p class="text-3xl font-bold text-blue-700">${reports.avgResolutionHours}h</p></div>
    </div>
    <div class="grid md:grid-cols-2 gap-6">
      <div class="card"><h3 class="font-bold mb-3">By Category</h3>${kvRows(reports.byCategory)}</div>
      <div class="card"><h3 class="font-bold mb-3">Open Tickets by Priority</h3>${kvRows(reports.byPriorityOpen)}</div>
      <div class="card"><h3 class="font-bold mb-3">Department Pending vs Resolved</h3>
        ${Object.entries(reports.byDepartment || {})
          .map(
            ([d, v]) => `<div class="flex justify-between py-1.5 border-b last:border-0 text-sm"><span>${esc(d)}</span><span><strong class="text-amber-600">${v.pending}</strong> pending / <strong class="text-emerald-600">${v.resolved}</strong> resolved</span></div>`
          )
          .join("") || '<p class="text-xs text-slate-400">No data</p>'}
      </div>
      <div class="card"><h3 class="font-bold mb-3">AI Suggestion vs Human Decision</h3>${kvRows(reports.aiReviewStats)}</div>
      <div class="card md:col-span-2"><h3 class="font-bold mb-3">Monthly Complaint Trend</h3>${kvRows(reports.monthlyTrend)}</div>
    </div>`;
}

function renderDetailModal() {
  if (!activeDetail) return "";
  const { complaint: c, history, comments } = activeDetail;
  const ai = c.aiSuggestion;
  return `
    <div class="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-2.5 sm:p-4">
      <div class="bg-white rounded-2xl max-w-4xl w-full p-4 sm:p-6 max-h-[90dvh] overflow-y-auto overflow-x-hidden space-y-5">
        <div class="flex justify-between items-start gap-4">
          <div>
            <p class="font-mono text-xs text-blue-700 font-semibold">${esc(c.ticketNumber)}</p>
            <h3 class="text-lg font-bold text-slate-800">${esc(c.subject)}</h3>
            <p class="text-xs text-slate-500 mt-1">
              From: ${esc(c.submittedBy?.name || "-")} (${esc(c.submitterRole)}) · Category: <strong>${esc(c.category)}</strong> · Priority: <strong class="capitalize">${esc(c.priority)}</strong> · Dept: ${esc(c.departmentId?.name || "-")}
            </p>
          </div>
          <div class="flex items-center gap-2">
            <span class="badge ${STATUS_STYLE[c.status] || ""}">${esc(c.status)}</span>
            <button onclick="closeDetail()" class="text-slate-400 hover:text-slate-700 text-lg">✕</button>
          </div>
        </div>

        <div class="p-4 bg-slate-50 rounded-xl text-sm text-slate-700 whitespace-pre-line">${esc(c.description)}</div>

        <div class="p-4 rounded-xl border border-violet-200 bg-violet-50/50 space-y-3">
          <div class="flex justify-between items-center">
            <h4 class="font-bold text-sm text-violet-900">AI Classification Suggestion (Advisory Only)</h4>
            <button type="button" onclick="rerunClassify('${c._id}')" class="btn-secondary">Re-run AI Classify</button>
          </div>
          ${
            ai
              ? `<div class="grid md:grid-cols-3 gap-2 text-xs">
                  <div><strong>Suggested Category:</strong> ${esc(ai.category)}</div>
                  <div><strong>Suggested Dept:</strong> ${esc(ai.departmentName || "-")}</div>
                  <div><strong>Suggested Priority:</strong> <span class="capitalize">${esc(ai.priority)}</span> (${Math.round((ai.confidence || 0) * 100)}%)</div>
                  <div class="md:col-span-3"><strong>Summary:</strong> ${esc(ai.summary)}</div>
                  <div class="md:col-span-3"><strong>Reason:</strong> ${esc(ai.reason)} · Review status: <strong class="uppercase">${esc(ai.reviewAction)}</strong> ${ai.safetyFlag ? '· <span class="text-rose-700 font-bold">⚠ Safety Flag</span>' : ""}</div>
                </div>
                <form id="aiReviewForm" class="flex flex-wrap gap-2 items-center pt-2 border-t border-violet-200">
                  <select class="input w-full sm:w-auto sm:max-w-[160px]" name="category">${CATEGORIES.map((cat) => `<option ${cat === ai.category ? "selected" : ""}>${cat}</option>`).join("")}</select>
                  <select class="input w-full sm:w-auto sm:max-w-[130px]" name="priority">${PRIORITIES.map((p) => `<option ${p === ai.priority ? "selected" : ""}>${p}</option>`).join("")}</select>
                  <select class="input w-full sm:w-auto sm:max-w-[180px]" name="departmentId"><option value="">Keep/None Dept</option>${options(departments, (d) => d.name, ai.departmentId?._id || ai.departmentId)}</select>
                  <button type="button" onclick="reviewAi('${c._id}','accept')" class="btn">Accept AI</button>
                  <button type="button" onclick="reviewAi('${c._id}','edit')" class="btn-secondary">Edit & Apply</button>
                  <button type="button" onclick="reviewAi('${c._id}','ignore')" class="btn-danger px-2">Ignore</button>
                </form>`
              : '<p class="text-xs text-slate-500">No AI suggestion generated yet.</p>'
          }
        </div>

        <div class="grid md:grid-cols-2 gap-4">
          <form id="assignForm" class="card p-4 space-y-2">
            <h4 class="font-bold text-sm">Assign Officer</h4>
            <select class="input" name="assignedTo" required>
              <option value="">Select Teacher / Admin</option>
              ${options(staff, (s) => `${s.name} (${s.role})`, c.assignedTo?._id)}
            </select>
            <input class="input" name="note" placeholder="Assignment note (optional)" />
            <button class="btn">Assign / Reassign</button>
          </form>

          <form id="statusForm" class="card p-4 space-y-2">
            <h4 class="font-bold text-sm">Update Status</h4>
            <select class="input" name="status">
              ${STATUSES.filter((s) => s !== c.status).map((s) => `<option>${s}</option>`).join("")}
            </select>
            <input class="input" name="note" placeholder="Status / resolution note" />
            <button class="btn">Update Status</button>
          </form>
        </div>

        <div>
          <h4 class="font-bold text-sm text-slate-700 mb-2">History Timeline</h4>
          <div class="space-y-1.5 text-xs">
            ${history
              .map(
                (h) => `<div class="flex justify-between p-2 bg-slate-50 rounded-lg">
                  <span><strong>${esc(h.newStatus)}</strong> — ${esc(h.note || "")}</span>
                  <span class="text-slate-400">${esc(h.changedBy?.name || "")} · ${new Date(h.createdAt).toLocaleString()}</span>
                </div>`
              )
              .join("")}
          </div>
        </div>

        <div>
          <h4 class="font-bold text-sm text-slate-700 mb-2">Comments & Internal Notes</h4>
          <div class="space-y-2 mb-3">
            ${
              comments
                .map(
                  (cm) => `<div class="p-3 rounded-xl border ${cm.visibility === "internal" ? "bg-amber-50 border-amber-200" : "bg-white"}">
                    <div class="flex justify-between text-xs text-slate-400 mb-1">
                      <span class="font-semibold text-slate-700">${esc(cm.authorId?.name || "User")} ${cm.visibility === "internal" ? "· 🔒 Internal" : ""}</span>
                      <span>${new Date(cm.createdAt).toLocaleString()}</span>
                    </div>
                    <p class="text-sm text-slate-700 whitespace-pre-line">${esc(cm.message)}</p>
                  </div>`
                )
                .join("") || '<p class="text-xs text-slate-400">No comments yet</p>'
            }
          </div>
          <form id="adminCommentForm" class="space-y-2">
            <textarea name="message" class="input" rows="2" placeholder="Reply or add internal note..." required></textarea>
            <div class="flex items-center justify-between">
              <label class="text-xs flex items-center gap-1.5"><input type="checkbox" name="internal" value="1" /> Internal note (hidden from student)</label>
              <button class="btn">Post Comment</button>
            </div>
          </form>
        </div>
      </div>
    </div>`;
}

function render() {
  const resolvedCount = items.filter((c) => ["Resolved", "Closed"].includes(c.status)).length;
  const inProgCount = items.filter((c) => ["Assigned", "In Progress", "Under Review"].includes(c.status)).length;
  const pendingCount = items.filter((c) => ["Submitted", "Reopened"].includes(c.status)).length;

  const heroSvg = `<svg class="w-44 h-28 anim-float drop-shadow-xl" viewBox="0 0 180 120" fill="none">
    <ellipse cx="90" cy="108" rx="68" ry="8" fill="#1e1b4b" fill-opacity="0.25"/>
    <path d="M62 56 C62 39 73 28 88 28 C103 28 114 39 114 56" stroke="#c7d2fe" stroke-width="5" stroke-linecap="round"/>
    <circle cx="88" cy="52" r="16" fill="#fed7aa"/><path d="M72 49c0-10 7-16 16-16s16 6 16 16c-5-4-11-5-16-5s-11 1-16 5Z" fill="#1e293b"/>
    <path d="M64 96c0-16 10-25 24-25s24 9 24 25Z" fill="#e0e7ff"/>
    <rect x="34" y="76" width="38" height="24" rx="4" fill="#312e81"/><rect x="128" y="34" width="36" height="24" rx="8" fill="#ffffff"/>
  </svg>`;

  main.innerHTML =
    adminHero({
      title: "Complaints Management",
      subtitle: "View, triage with AI, and resolve student and teacher complaints.",
      ctaLabel: tab === "reports" ? "← Back to Queue" : "Analytics & Reports →",
      ctaAction: `switchTab('${tab === "reports" ? "queue" : "reports"}')`,
      svg: heroSvg,
    }) +
    adminKpiRow([
      { label: "Total Complaints", value: items.length, tone: "blue", icon: "💬" },
      { label: "Resolved", value: resolvedCount, tone: "emerald", icon: "✅" },
      { label: "In Progress", value: inProgCount, tone: "amber", icon: "⚡" },
      { label: "Pending", value: pendingCount, tone: "violet", icon: "⏳" },
    ]) +
    `<div class="flex gap-2 mb-4">
      <button onclick="switchTab('queue')" class="${tab === "queue" ? "btn" : "btn-secondary"}">Complaint Queue (${items.length})</button>
      <button onclick="switchTab('reports')" class="${tab === "reports" ? "btn" : "btn-secondary"}">Analytics & Reports</button>
    </div>
    ${tab === "reports" ? renderReports() : renderQueue()}
    ${renderDetailModal()}`;

  if (activeDetail) {
    document.getElementById("assignForm").onsubmit = handleAssign;
    document.getElementById("statusForm").onsubmit = handleStatus;
    document.getElementById("adminCommentForm").onsubmit = handleComment;
  }
}

async function load() {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([k, v]) => v && params.set(k, v));
  const reqs = [
    api("/admin/complaints?" + params.toString()),
    api("/complaints/staff-list"),
    api("/departments"),
  ];
  if (tab === "reports") reqs.push(api("/admin/complaints/reports"));
  const res = await Promise.all(reqs);
  items = res[0];
  staff = res[1];
  departments = res[2];
  if (res[3]) reports = res[3];
  render();
}

function switchTab(t) {
  tab = t;
  load().catch((e) => toast(e.message, false));
}

function applyFilters() {
  filters.q = document.getElementById("fQ").value.trim();
  filters.category = document.getElementById("fCat").value;
  filters.status = document.getElementById("fSt").value;
  filters.priority = document.getElementById("fPrio").value;
  load().catch((e) => toast(e.message, false));
}

async function openDetail(ticketNumber) {
  try {
    activeDetail = await api(`/complaints/${encodeURIComponent(ticketNumber)}`);
    render();
  } catch (err) {
    toast(err.message, false);
  }
}
function closeDetail() {
  activeDetail = null;
  render();
}

async function rerunClassify(id) {
  try {
    await api(`/complaints/${id}/classify`, { method: "POST", body: { force: true } });
    toast("AI classification refreshed");
    await load();
    await openDetail(activeDetail.complaint.ticketNumber);
  } catch (err) {
    toast(err.message, false);
  }
}

async function reviewAi(id, action) {
  try {
    const form = document.getElementById("aiReviewForm");
    const fd = form ? Object.fromEntries(new FormData(form)) : {};
    await api(`/admin/complaints/${id}/ai-suggestion`, { method: "PATCH", body: { action, ...fd } });
    toast(`AI suggestion ${action}ed`);
    await load();
    await openDetail(activeDetail.complaint.ticketNumber);
  } catch (err) {
    toast(err.message, false);
  }
}

async function handleAssign(e) {
  e.preventDefault();
  try {
    const body = Object.fromEntries(new FormData(e.target));
    await api(`/admin/complaints/${activeDetail.complaint._id}/assign`, { method: "PATCH", body });
    toast("Complaint assigned");
    await load();
    await openDetail(activeDetail.complaint.ticketNumber);
  } catch (err) {
    toast(err.message, false);
  }
}

async function handleStatus(e) {
  e.preventDefault();
  try {
    const body = Object.fromEntries(new FormData(e.target));
    await api(`/admin/complaints/${activeDetail.complaint._id}/status`, { method: "PATCH", body });
    toast("Status updated");
    await load();
    await openDetail(activeDetail.complaint.ticketNumber);
  } catch (err) {
    toast(err.message, false);
  }
}

async function handleComment(e) {
  e.preventDefault();
  const fd = new FormData(e.target);
  try {
    await api(`/complaints/${activeDetail.complaint._id}/comments`, {
      method: "POST",
      body: { message: fd.get("message"), visibility: fd.get("internal") ? "internal" : "public" },
    });
    toast("Comment posted");
    await openDetail(activeDetail.complaint.ticketNumber);
  } catch (err) {
    toast(err.message, false);
  }
}

load().catch((e) => toast(e.message, false));
