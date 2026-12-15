const main = document.getElementById("main");
main.classList.add("max-w-[1440px]");
const canPost = getUser().role !== "student";
let allItems = [], q = "", audience = "", showForm = false;

function renderList() {
  const filtered = allItems.filter((n) => {
    if (audience && n.audience !== audience) return false;
    if (q && !(n.title + " " + n.body).toLowerCase().includes(q.toLowerCase())) return false;
    return true;
  });
  const me = getUser();
  const colors = ["bg-rose-100 text-rose-600", "bg-blue-100 text-blue-600", "bg-emerald-100 text-emerald-600"];
  document.getElementById("noticeList").innerHTML =
    filtered
      .map((n, idx) => {
        const isNew = idx === 0 || Date.now() - new Date(n.createdAt).getTime() < 7 * 24 * 60 * 60 * 1000;
        return `<div class="card reveal-on-load" style="animation-delay:${idx * 40}ms">
          <div class="flex items-start justify-between gap-4">
            <div class="flex items-start gap-3.5 min-w-0">
              <div class="w-10 h-10 rounded-full ${colors[idx % colors.length]} flex items-center justify-center shrink-0 mt-0.5">📢</div>
              <div class="min-w-0">
                <div class="flex items-center gap-2 flex-wrap">
                  ${isNew ? '<span class="px-2 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-bold uppercase">New</span>' : ""}
                  <h3 class="font-bold text-slate-800">${esc(n.title)}</h3>
                  <span class="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-600 text-[11px] font-semibold capitalize">${esc(n.audience)}</span>
                </div>
                <p class="text-slate-600 text-sm mt-2 whitespace-pre-line">${esc(n.body)}</p>
                <p class="text-xs text-slate-400 mt-3">${esc(n.postedBy?.name ?? "")} · ${new Date(n.createdAt).toLocaleString()}</p>
              </div>
            </div>
            ${canPost && (me.role === "admin" || n.postedBy?._id === me.id) ? `<button class="btn-danger shrink-0" onclick="del('${n._id}')">Delete</button>` : ""}
          </div>
        </div>`;
      })
      .join("") || '<div class="card text-center py-10 text-slate-400">No notices found</div>';
}

async function load() {
  allItems = await api("/notices");
  const heroSvg = `<svg class="w-40 h-26 anim-float drop-shadow-xl" viewBox="0 0 160 110" fill="none">
    <path d="M24 54 L78 28 V82 L24 60 Z" fill="#ffffff"/>
    <ellipse cx="80" cy="55" rx="8" ry="27" fill="#312e81"/>
    <circle cx="122" cy="54" r="24" fill="#fbbf24"/>
    <circle cx="136" cy="34" r="11" fill="#f43f5e"/>
    <text x="136" y="38" text-anchor="middle" font-size="11" font-weight="800" fill="#ffffff">${Math.min(allItems.length, 9)}</text>
  </svg>`;

  main.innerHTML =
    adminHero({
      title: "Notices & Announcements",
      subtitle: "Publish class announcements and stay updated with campus notices.",
      ctaLabel: showForm ? "Hide Form" : "+ Publish Notice →",
      ctaAction: "toggleTeaNoticeForm()",
      svg: heroSvg,
    }) +
    adminKpiRow([
      { label: "Total Notices", value: allItems.length, tone: "blue", icon: "📢" },
      { label: "Everyone", value: allItems.filter((n) => n.audience === "all").length, tone: "emerald", icon: "🌐" },
      { label: "Students", value: allItems.filter((n) => n.audience === "students").length, tone: "amber", icon: "🎓" },
      { label: "Teachers", value: allItems.filter((n) => n.audience === "teachers").length, tone: "violet", icon: "👩‍🏫" },
    ]) +
    (canPost && showForm
      ? `<form id="f" class="card space-y-3 mb-5">
          <div class="flex items-center justify-between"><h3 class="font-bold text-slate-800">Publish New Notice</h3><button type="button" onclick="toggleTeaNoticeForm()" class="btn-secondary">Cancel</button></div>
          <input class="input" name="title" placeholder="Notice title" required />
          <textarea class="input" name="body" rows="3" placeholder="Write the notice..." required></textarea>
          <div class="flex gap-3"><select class="input max-w-xs" name="audience"><option value="all">Everyone</option><option value="students">Students only</option><option value="teachers">Teachers only</option></select>
          <button class="btn">Publish</button></div></form>`
      : "") +
    `<div class="card mb-4 flex flex-wrap gap-3 items-center justify-between">
      <div class="flex flex-wrap gap-3 flex-1">
        <input id="nQ" class="input max-w-xs" placeholder="Search notices..." value="${esc(q)}" />
        <select id="nAud" class="input max-w-[180px]"><option value="">All Audiences</option><option value="all" ${audience === "all" ? "selected" : ""}>Everyone</option><option value="students" ${audience === "students" ? "selected" : ""}>Students</option><option value="teachers" ${audience === "teachers" ? "selected" : ""}>Teachers</option></select>
      </div>
    </div>
    <div id="noticeList" class="space-y-4"></div>`;

  renderList();
  document.getElementById("nQ").oninput = (e) => { q = e.target.value; renderList(); };
  document.getElementById("nAud").onchange = (e) => { audience = e.target.value; renderList(); };
  if (canPost && showForm)
    document.getElementById("f").onsubmit = async (e) => {
      e.preventDefault();
      try { await api("/notices", { method: "POST", body: formData(e.target) }); toast("Published"); showForm = false; load(); }
      catch (err) { toast(err.message, false); }
    };
}
function toggleTeaNoticeForm() { showForm = !showForm; load().catch((e) => toast(e.message, false)); }
async function del(id) { if (confirm("Delete notice?")) { await api("/notices/" + id, { method: "DELETE" }); load(); } }
load().catch((e) => toast(e.message, false));
