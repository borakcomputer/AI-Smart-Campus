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
  const tbody = document.getElementById("noticeTbody");
  if (!tbody) return;
  tbody.innerHTML = filtered.length
    ? filtered
        .map(
          (n, idx) => `
        <tr>
          <td>${idx + 1}</td>
          <td>
            <p class="font-semibold text-slate-800">${esc(n.title)}</p>
            <p class="text-xs text-slate-400 truncate max-w-xs">${esc(n.body)}</p>
          </td>
          <td class="text-xs text-slate-500 whitespace-nowrap">${new Date(n.createdAt).toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" })}</td>
          <td><span class="badge bg-emerald-100 text-emerald-700 capitalize">${esc(n.audience)}</span></td>
          <td class="text-right">${canPost && (me.role === "admin" || n.postedBy?._id === me.id) ? `<button class="btn-danger" onclick="del('${n._id}')">Delete</button>` : ""}</td>
        </tr>`
        )
        .join("")
    : emptyRow(5, "No notices found");
}

async function load() {
  allItems = await api("/notices");
  const countAll = allItems.filter((n) => n.audience === "all").length;
  const countStu = allItems.filter((n) => n.audience === "students").length;
  const countTea = allItems.filter((n) => n.audience === "teachers").length;
  const latest = allItems[0];

  const heroSvg = `<svg class="w-40 h-26 anim-float drop-shadow-xl" viewBox="0 0 160 110" fill="none">
    <path d="M24 54 L78 28 V82 L24 60 Z" fill="#ffffff"/>
    <ellipse cx="80" cy="55" rx="8" ry="27" fill="#312e81"/>
    <circle cx="122" cy="54" r="24" fill="#fbbf24"/>
    <circle cx="136" cy="34" r="11" fill="#f43f5e"/>
    <text x="136" y="38" text-anchor="middle" font-size="11" font-weight="800" fill="#ffffff">${Math.min(allItems.length, 9)}</text>
  </svg>`;

  main.innerHTML =
    adminHero({
      title: "Notices Management",
      subtitle: "Create, filter, and publish important campus notices.",
      ctaLabel: "+ Add Notice →",
      ctaAction: "toggleNoticeForm()",
      svg: heroSvg,
    }) +
    adminKpiRow([
      { label: "Total Notices", value: allItems.length, tone: "blue", icon: "📢" },
      { label: "Everyone", value: countAll, tone: "emerald", icon: "🌐" },
      { label: "Students Only", value: countStu, tone: "amber", icon: "🎓" },
      { label: "Teachers Only", value: countTea, tone: "violet", icon: "👩‍🏫" },
    ]) +
    (canPost && showForm
      ? `<form id="f" class="card space-y-3 mb-5">
          <div class="flex items-center justify-between"><h3 class="font-bold text-slate-800">Publish New Notice</h3><button type="button" onclick="toggleNoticeForm()" class="btn-secondary">Cancel</button></div>
          <input class="input" name="title" placeholder="Notice title" required />
          <textarea class="input" name="body" rows="3" placeholder="Write the notice..." required></textarea>
          <div class="flex gap-3"><select class="input max-w-xs" name="audience"><option value="all">Everyone</option><option value="students">Students only</option><option value="teachers">Teachers only</option></select>
          <button class="btn">Publish</button></div>
        </form>`
      : "") +
    `<div class="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
      <div class="card xl:col-span-8">
        <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
          <h3 class="font-bold text-slate-800 text-base">Notices List</h3>
          <div class="flex flex-wrap items-center gap-2">
            <input id="nQ" class="input max-w-[180px] py-1.5 min-h-0" placeholder="Search notices..." value="${esc(q)}" />
            <select id="nAud" class="input max-w-[140px] py-1.5 min-h-0"><option value="">All Audiences</option><option value="all" ${audience === "all" ? "selected" : ""}>Everyone</option><option value="students" ${audience === "students" ? "selected" : ""}>Students</option><option value="teachers" ${audience === "teachers" ? "selected" : ""}>Teachers</option></select>
            <button type="button" onclick="exportNotices()" class="btn-secondary">Export</button>
          </div>
        </div>
        <div class="overflow-x-auto rounded-2xl border border-slate-100">
          <table class="table"><thead><tr><th>#</th><th>Title</th><th>Date</th><th>Audience</th><th></th></tr></thead><tbody id="noticeTbody"></tbody></table>
        </div>
      </div>

      <div class="card xl:col-span-4 flex flex-col justify-between bg-gradient-to-b from-white to-indigo-50/60">
        <div>
          <h3 class="font-bold text-slate-800 text-base mb-3">Latest Notice</h3>
          <div class="rounded-2xl bg-gradient-to-r from-blue-500 to-indigo-600 p-5 text-white text-center mb-4">
            <p class="text-2xl mb-1">🏫</p>
            <p class="text-xs font-semibold text-blue-100">Campus Announcement</p>
          </div>
          ${
            latest
              ? `<p class="font-bold text-slate-800">${esc(latest.title)}</p>
                 <p class="text-xs text-slate-500 mt-1.5 line-clamp-3">${esc(latest.body)}</p>
                 <p class="text-[11px] text-indigo-600 font-semibold mt-2">${new Date(latest.createdAt).toLocaleDateString()} · ${esc(latest.audience)}</p>`
              : '<p class="text-sm text-slate-400">No notice published yet.</p>'
          }
        </div>
      </div>
    </div>`;

  renderList();
  document.getElementById("nQ").oninput = (e) => { q = e.target.value; renderList(); };
  document.getElementById("nAud").onchange = (e) => { audience = e.target.value; renderList(); };
  if (canPost && showForm) {
    document.getElementById("f").onsubmit = async (e) => {
      e.preventDefault();
      try { await api("/notices", { method: "POST", body: formData(e.target) }); toast("Published"); showForm = false; load(); }
      catch (err) { toast(err.message, false); }
    };
  }
}

function toggleNoticeForm() { showForm = !showForm; load().catch((e) => toast(e.message, false)); }
function exportNotices() { adminExportCsv("notices.csv", ["Title", "Audience", "Date", "Body"], allItems.map((n) => [n.title, n.audience, new Date(n.createdAt).toLocaleDateString(), n.body])); }
async function del(id) { if (confirm("Delete notice?")) { await api("/notices/" + id, { method: "DELETE" }); load(); } }
load().catch((e) => toast(e.message, false));
