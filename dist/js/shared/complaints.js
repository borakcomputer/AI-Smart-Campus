const main = document.getElementById("main");
main.classList.add("max-w-[1440px]");
const user = getUser();
const isTeacher = user.role === "teacher";
const isStudent = user.role === "student";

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

let tab = "my";
let myItems = [];
let assignedItems = [];
let departments = [];
let activeDetail = null;

function renderForm() {
  return `
    <form id="cForm" class="card grid md:grid-cols-2 gap-3 mb-6">
      <div class="md:col-span-2"><h2 class="font-bold text-slate-800">Submit New Complaint</h2></div>
      <select class="input" name="category" required>
        ${CATEGORIES.map((c) => `<option value="${c}">${c}</option>`).join("")}
      </select>
      <select class="input" name="departmentId">
        <option value="">Related Department (optional)</option>
        ${options(departments, (d) => d.name)}
      </select>
      <input class="input" name="subject" placeholder="Subject (সংক্ষেপে বিষয় লিখুন)" required />
      <input class="input" name="location" placeholder="Location / Room (e.g. Room 302, Lab 2)" />
      <textarea class="input md:col-span-2" name="description" rows="4" placeholder="বিস্তারিত অভিযোগ লিখুন..." required></textarea>
      <div class="md:col-span-2 flex flex-wrap items-center gap-3">
        <button type="button" onclick="suggestCategory()" class="btn-secondary">✨ AI Suggest Category</button>
        <span id="suggestHint" class="text-xs text-violet-700 font-medium"></span>
      </div>
      <div class="md:col-span-2">
        <label class="text-xs font-semibold text-slate-500 block mb-1">Optional Attachment (JPG, PNG, WEBP, PDF, TXT — max 5MB, up to 3 files)</label>
        <input class="input" type="file" name="attachments" multiple accept=".jpg,.jpeg,.png,.webp,.pdf,.txt" />
      </div>
      <div class="md:col-span-2"><button class="btn">Submit Complaint</button></div>
    </form>`;
}

function renderList(list, showSubmitter = false) {
  return `
    <div class="card p-0 overflow-x-auto">
      <table class="table">
        <thead><tr><th>Ticket</th><th>Subject</th><th>Category</th><th>Priority</th><th>Status</th>${showSubmitter ? "<th>From</th>" : ""}<th>Date</th><th></th></tr></thead>
        <tbody>
          ${
            list
              .map(
                (c) => `
              <tr>
                <td class="font-mono text-xs font-semibold text-blue-700">${esc(c.ticketNumber)}</td>
                <td class="font-medium">${esc(c.subject)}</td>
                <td>${esc(c.category)}</td>
                <td class="capitalize text-xs">${esc(c.priority)}</td>
                <td><span class="badge ${STATUS_STYLE[c.status] || ""}">${esc(c.status)}</span></td>
                ${showSubmitter ? `<td class="text-xs">${esc(c.submittedBy?.name || "-")}</td>` : ""}
                <td class="text-xs text-slate-500">${new Date(c.createdAt).toLocaleDateString()}</td>
                <td class="text-right"><button class="btn-edit" onclick="openDetail('${esc(c.ticketNumber)}')">View Details</button></td>
              </tr>`
              )
              .join("") || emptyRow(showSubmitter ? 8 : 7, "No complaints found")
          }
        </tbody>
      </table>
    </div>`;
}

function renderDetailModal() {
  if (!activeDetail) return "";
  const { complaint: c, history, comments } = activeDetail;
  const isOwner = String(c.submittedBy?._id || c.submittedBy) === String(user.id);
  const isAssignee = Boolean(c.assignedTo && String(c.assignedTo?._id || c.assignedTo) === String(user.id));

  return `
    <div class="fixed inset-0 bg-black/40 z-50 flex items-center justify-center p-2.5 sm:p-4">
      <div class="bg-white rounded-2xl max-w-3xl w-full p-4 sm:p-6 max-h-[90dvh] overflow-y-auto overflow-x-hidden space-y-5">
        <div class="flex justify-between items-start gap-4">
          <div>
            <p class="font-mono text-xs text-blue-700 font-semibold">${esc(c.ticketNumber)}</p>
            <h3 class="text-lg font-bold text-slate-800">${esc(c.subject)}</h3>
            <p class="text-xs text-slate-500 mt-1">
              Category: ${esc(c.category)} · Priority: <span class="capitalize">${esc(c.priority)}</span> · Location: ${esc(c.location || "-")} · Assigned: ${esc(c.assignedTo?.name || "Unassigned")}
            </p>
          </div>
          <div class="flex items-center gap-2">
            <span class="badge ${STATUS_STYLE[c.status] || ""}">${esc(c.status)}</span>
            <button onclick="closeDetail()" class="text-slate-400 hover:text-slate-700 text-lg">✕</button>
          </div>
        </div>

        <div class="p-4 bg-slate-50 rounded-xl text-sm text-slate-700 whitespace-pre-line">${esc(c.description)}</div>

        ${
          c.resolutionNote
            ? `<div class="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-sm text-emerald-900"><strong>Resolution Note:</strong> ${esc(c.resolutionNote)}</div>`
            : ""
        }

        ${
          c.attachments?.length
            ? `<div><p class="text-xs font-bold text-slate-500 mb-1">Attachments</p><div class="flex flex-wrap gap-2">
                ${c.attachments
                  .map(
                    (a) => `<button type="button" onclick="downloadFile('${c._id}','${esc(a.filename)}','${esc(a.originalName)}')" class="btn-secondary">📎 ${esc(a.originalName)}</button>`
                  )
                  .join("")}
              </div></div>`
            : ""
        }

        <div class="flex flex-wrap gap-2">
          ${isOwner && c.status === "Resolved" ? `<button onclick="changeStatus('${c._id}','Closed')" class="btn">Confirm & Close</button>` : ""}
          ${isOwner && ["Resolved", "Closed"].includes(c.status) ? `<button onclick="changeStatus('${c._id}','Reopened')" class="btn-secondary">Reopen Ticket</button>` : ""}
          ${isAssignee && ["Assigned", "Reopened"].includes(c.status) ? `<button onclick="changeStatus('${c._id}','In Progress')" class="btn">Mark In Progress</button>` : ""}
          ${isAssignee && ["Assigned", "In Progress"].includes(c.status) ? `<button onclick="resolveAssigned('${c._id}')" class="btn">Mark Resolved</button>` : ""}
        </div>

        <div>
          <h4 class="font-bold text-sm text-slate-700 mb-2">Status Timeline</h4>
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
          <h4 class="font-bold text-sm text-slate-700 mb-2">Comments</h4>
          <div class="space-y-2 mb-3">
            ${
              comments
                .map(
                  (cm) => `<div class="p-3 rounded-xl border ${cm.visibility === "internal" ? "bg-amber-50 border-amber-200" : "bg-white"}">
                    <div class="flex justify-between text-xs text-slate-400 mb-1">
                      <span class="font-semibold text-slate-700">${esc(cm.authorId?.name || "User")} (${esc(cm.authorId?.role || "")}) ${cm.visibility === "internal" ? "· 🔒 Internal Note" : ""}</span>
                      <span>${new Date(cm.createdAt).toLocaleString()}</span>
                    </div>
                    <p class="text-sm text-slate-700 whitespace-pre-line">${esc(cm.message)}</p>
                  </div>`
                )
                .join("") || '<p class="text-xs text-slate-400">No comments yet</p>'
            }
          </div>
          <form id="commentForm" class="space-y-2">
            <textarea name="message" class="input" rows="2" placeholder="Write a reply..." required></textarea>
            <div class="flex items-center justify-between">
              ${
                isAssignee
                  ? `<label class="text-xs flex items-center gap-1.5"><input type="checkbox" name="internal" value="1" /> Internal note (hidden from student)</label>`
                  : "<span></span>"
              }
              <button class="btn">Post Reply</button>
            </div>
          </form>
        </div>
      </div>
    </div>`;
}

function renderStudentSupportCard() {
  return `
    <div class="card lg:col-span-4 bg-gradient-to-b from-white via-blue-50/40 to-indigo-100/50 text-center flex flex-col items-center justify-center p-6">
      <svg class="w-32 h-32 anim-float drop-shadow-xl" viewBox="0 0 130 130" fill="none">
        <circle cx="65" cy="65" r="52" fill="#e0e7ff" fill-opacity="0.6"/>
        <path d="M40 60 C40 43 51 32 65 32 C79 32 90 43 90 60" stroke="#4f46e5" stroke-width="5" stroke-linecap="round"/>
        <rect x="33" y="54" width="10" height="20" rx="5" fill="#4338ca"/>
        <rect x="87" y="54" width="10" height="20" rx="5" fill="#4338ca"/>
        <circle cx="65" cy="56" r="17" fill="#fed7aa"/>
        <path d="M48 53 C48 42 56 37 65 37 C74 37 82 42 82 53 C77 48 70 46 65 46 C60 46 53 48 48 53 Z" fill="#1e293b"/>
        <path d="M42 96 C42 82 52 75 65 75 C78 75 88 82 88 96 Z" fill="#3b82f6"/>
        <path d="M90 70 C85 75 78 76 72 75" stroke="#4f46e5" stroke-width="3" stroke-linecap="round"/>
        <circle cx="70" cy="75" r="3" fill="#4f46e5"/>
      </svg>
      <h2 class="text-lg font-bold text-indigo-950 mt-2">We're Here to Help</h2>
      <p class="text-xs font-medium text-indigo-600 mt-0.5">Submit your complaint</p>
      <button type="button" onclick="setTab('${tab === "submit" ? "my" : "submit"}')" class="btn mt-5 w-full shadow-lg shadow-indigo-500/25">
        ${tab === "submit" ? "← Back to My Complaints" : "+ New Complaint"}
      </button>
    </div>`;
}

function renderStudentTable(list) {
  return `
    <div class="card lg:col-span-8">
      <div class="flex items-center justify-between gap-3 mb-4">
        <h3 class="font-bold text-slate-800 text-base">My Complaints</h3>
        <span class="px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold">${list.length} Total</span>
      </div>
      <div class="overflow-x-auto rounded-2xl border border-slate-100">
        <table class="table">
          <thead><tr><th>#</th><th>Subject</th><th>Date</th><th>Status</th><th></th></tr></thead>
          <tbody>
            ${
              list.length
                ? list
                    .map(
                      (c, i) => `
                  <tr>
                    <td class="font-mono text-xs font-semibold text-blue-700">${i + 1} · ${esc(c.ticketNumber)}</td>
                    <td class="font-medium text-slate-800">${esc(c.subject)}</td>
                    <td class="text-xs text-slate-500 whitespace-nowrap">${new Date(c.createdAt).toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" })}</td>
                    <td><span class="badge ${STATUS_STYLE[c.status] || ""}">${esc(c.status)}</span></td>
                    <td class="text-right"><button class="btn-edit" onclick="openDetail('${esc(c.ticketNumber)}')">View Details</button></td>
                  </tr>`
                    )
                    .join("")
                : emptyRow(5, "No complaints submitted yet")
            }
          </tbody>
        </table>
      </div>
    </div>`;
}

function render() {
  if (isStudent) {
    main.innerHTML = `
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        ${renderStudentSupportCard()}
        ${tab === "submit" ? `<div class="lg:col-span-8">${renderForm()}</div>` : renderStudentTable(myItems)}
      </div>
      ${renderDetailModal()}`;
  } else {
    const teacherHero =
      isTeacher && typeof adminHero === "function"
        ? adminHero({
            title: "Complaints & Assigned Tickets",
            subtitle: "Submit campus complaints or resolve tickets assigned to you.",
            ctaLabel: tab === "submit" ? "← View Complaints" : "+ Submit Complaint →",
            ctaAction: `setTab('${tab === "submit" ? "my" : "submit"}')`,
            svg: `<svg class="w-40 h-26 anim-float drop-shadow-xl" viewBox="0 0 180 120" fill="none">
              <circle cx="90" cy="52" r="16" fill="#fed7aa"/><path d="M74 49c0-10 7-16 16-16s16 6 16 16c-5-4-11-5-16-5s-11 1-16 5Z" fill="#1e293b"/>
              <path d="M66 96c0-16 10-25 24-25s24 9 24 25Z" fill="#e0e7ff"/>
              <path d="M64 56 C64 39 75 28 90 28 C105 28 116 39 116 56" stroke="#c7d2fe" stroke-width="5" stroke-linecap="round"/>
            </svg>`,
          }) +
          adminKpiRow([
            { label: "My Complaints", value: myItems.length, tone: "blue", icon: "🎫" },
            { label: "Assigned to Me", value: assignedItems.length, tone: "amber", icon: "📌" },
            { label: "Resolved", value: [...myItems, ...assignedItems].filter((c) => ["Resolved", "Closed"].includes(c.status)).length, tone: "emerald", icon: "✅" },
            { label: "In Progress", value: [...myItems, ...assignedItems].filter((c) => ["Assigned", "In Progress"].includes(c.status)).length, tone: "violet", icon: "⚡" },
          ])
        : "";
    main.innerHTML =
      teacherHero +
      `<div class="flex flex-wrap gap-2 mb-5">
        <button onclick="setTab('my')" class="${tab === "my" ? "btn" : "btn-secondary"}">My Complaints (${myItems.length})</button>
        ${isTeacher ? `<button onclick="setTab('assigned')" class="${tab === "assigned" ? "btn" : "btn-secondary"}">Assigned to Me (${assignedItems.length})</button>` : ""}
        <button onclick="setTab('submit')" class="${tab === "submit" ? "btn" : "btn-secondary"}">+ Submit Complaint</button>
      </div>
      ${tab === "submit" ? renderForm() : tab === "assigned" ? renderList(assignedItems, true) : renderList(myItems, false)}
      ${renderDetailModal()}`;
  }

  if (tab === "submit") document.getElementById("cForm").onsubmit = submitComplaint;
  if (activeDetail) document.getElementById("commentForm").onsubmit = postComment;
}

function setTab(t) {
  tab = t;
  render();
}

async function load() {
  const reqs = [api("/complaints/my"), api("/departments")];
  if (isTeacher) reqs.push(api("/complaints/assigned"));
  const res = await Promise.all(reqs);
  myItems = res[0];
  departments = res[1];
  assignedItems = res[2] || [];
  render();
}

async function suggestCategory() {
  const form = document.getElementById("cForm");
  if (!form) return;
  const subject = form.subject.value.trim();
  const description = form.description.value.trim();
  const location = form.location.value.trim();
  if (!subject && !description) return toast("Write subject or description first", false);
  try {
    const s = await api("/assistant/suggest-category", { method: "POST", body: { subject, description, location } });
    if (s.suggestedCategory) form.category.value = s.suggestedCategory;
    if (s.suggestedDepartmentId) form.departmentId.value = s.suggestedDepartmentId;
    document.getElementById("suggestHint").textContent =
      `AI Suggestion: ${s.suggestedCategory} (Priority: ${s.suggestedPriority}) — ${s.reason || ""}`;
  } catch (err) {
    toast(err.message, false);
  }
}

async function submitComplaint(e) {
  e.preventDefault();
  try {
    const fd = new FormData(e.target);
    const created = await api("/complaints", { method: "POST", body: fd });
    toast(`Submitted! Ticket: ${created.ticketNumber}`);
    tab = "my";
    await load();
    await openDetail(created.ticketNumber);
  } catch (err) {
    toast(err.message, false);
  }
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

async function changeStatus(id, status, note = "") {
  try {
    await api(`/complaints/${id}/status`, { method: "PATCH", body: { status, note } });
    toast(`Status updated to ${status}`);
    await load();
    await openDetail(activeDetail.complaint.ticketNumber);
  } catch (err) {
    toast(err.message, false);
  }
}

async function resolveAssigned(id) {
  const note = prompt("Enter resolution note:");
  if (note === null) return;
  await changeStatus(id, "Resolved", note);
}

async function postComment(e) {
  e.preventDefault();
  const fd = new FormData(e.target);
  try {
    await api(`/complaints/${activeDetail.complaint._id}/comments`, {
      method: "POST",
      body: { message: fd.get("message"), visibility: fd.get("internal") ? "internal" : "public" },
    });
    toast("Comment added");
    await openDetail(activeDetail.complaint.ticketNumber);
  } catch (err) {
    toast(err.message, false);
  }
}

async function downloadFile(id, filename, originalName) {
  try {
    const token = localStorage.getItem("token");
    const res = await fetch(`${API_URL}/complaints/${id}/attachments/${encodeURIComponent(filename)}`, {
      credentials: "include",
      headers: token ? { Authorization: "Bearer " + token } : {},
    });
    if (!res.ok) throw new Error("Failed to download file");
    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = originalName;
    a.click();
    URL.revokeObjectURL(url);
  } catch (err) {
    toast(err.message, false);
  }
}

load().catch((e) => toast(e.message, false));
