const main = document.getElementById("main");
main.classList.add("max-w-[1440px]");
const canPost = getUser().role !== "student";
let allItems = [], q = "", audience = "";

function renderList() {
  const filtered = allItems.filter((n) => {
    if (audience && n.audience !== audience) return false;
    if (q && !(n.title + " " + n.body).toLowerCase().includes(q.toLowerCase())) return false;
    return true;
  });
  const me = getUser();
  const dots = ["bg-rose-500", "bg-emerald-500", "bg-amber-500", "bg-blue-500"];
  document.getElementById("noticeList").innerHTML =
    filtered
      .map((n, idx) => {
        const isNew = idx === 0 || Date.now() - new Date(n.createdAt).getTime() < 7 * 24 * 60 * 60 * 1000;
        const dateStr = new Date(n.createdAt).toLocaleDateString("en-US", { month: "short", day: "2-digit", year: "numeric" });
        return `
        <div class="p-4 rounded-2xl bg-slate-50/80 hover:bg-white border border-slate-100 hover:border-indigo-200 hover:shadow-sm transition reveal-on-load" style="animation-delay:${idx * 45}ms">
          <div class="flex items-start justify-between gap-3">
            <div class="flex items-start gap-3 min-w-0">
              <span class="w-3 h-3 rounded-full ${dots[idx % dots.length]} mt-1.5 shrink-0 shadow-sm"></span>
              <div class="min-w-0">
                <div class="flex items-center gap-2 flex-wrap">
                  ${isNew ? '<span class="px-2 py-0.5 rounded-full bg-rose-500 text-white text-[10px] font-bold uppercase">New</span>' : ""}
                  <h3 class="font-bold text-slate-800 text-sm sm:text-base">${esc(n.title)}</h3>
                </div>
                <p class="text-slate-600 text-xs sm:text-sm mt-1.5 whitespace-pre-line">${esc(n.body)}</p>
              </div>
            </div>
            <div class="flex flex-col items-end gap-1.5 shrink-0">
              <span class="px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 text-[11px] font-semibold whitespace-nowrap">${dateStr}</span>
              ${canPost && (me.role === "admin" || n.postedBy?._id === me.id) ? `<button class="btn-danger" onclick="del('${n._id}')">Delete</button>` : ""}
            </div>
          </div>
        </div>`;
      })
      .join("") || '<p class="text-slate-400 text-center py-10">No notices found</p>';
}

async function load() {
  allItems = await api("/notices");
  main.innerHTML =
    (canPost
      ? `<form id="f" class="card space-y-3 mb-6">
          <input class="input" name="title" placeholder="Notice title" required />
          <textarea class="input" name="body" rows="3" placeholder="Write the notice..." required></textarea>
          <div class="flex gap-3"><select class="input max-w-xs" name="audience"><option value="all">Everyone</option><option value="students">Students only</option><option value="teachers">Teachers only</option></select>
          <button class="btn">Publish</button></div></form>`
      : "") +
    `<div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <div class="card lg:col-span-4 bg-gradient-to-b from-white via-blue-50/40 to-indigo-100/50 text-center flex flex-col items-center p-6">
        <svg class="w-32 h-32 anim-float drop-shadow-xl" viewBox="0 0 130 130" fill="none">
          <defs>
            <linearGradient id="megaBody" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#60a5fa"/><stop offset="100%" stop-color="#4f46e5"/></linearGradient>
          </defs>
          <circle cx="65" cy="65" r="52" fill="#e0e7ff" fill-opacity="0.55"/>
          <path d="M32 62 L84 36 V90 L32 68 Z" fill="url(#megaBody)"/>
          <ellipse cx="86" cy="63" rx="9" ry="27" fill="#312e81"/>
          <rect x="34" y="68" width="12" height="22" rx="4" transform="rotate(14 34 68)" fill="#1e293b"/>
          <path d="M100 50 C107 57 107 69 100 76" stroke="#6366f1" stroke-width="3.5" stroke-linecap="round"/>
          <path d="M108 42 C119 54 119 72 108 84" stroke="#818cf8" stroke-width="3.5" stroke-linecap="round"/>
        </svg>
        <h2 class="text-lg font-bold text-indigo-950 mt-2">Stay Updated</h2>
        <p class="text-xs font-semibold text-indigo-600">with Latest Notices</p>
        <div class="w-full space-y-2.5 mt-5">
          <input id="nQ" class="input bg-white/90" placeholder="Search notices..." value="${esc(q)}" />
          <select id="nAud" class="input bg-white/90"><option value="">All Audiences</option><option value="all">Everyone</option><option value="students">Students</option><option value="teachers">Teachers</option></select>
        </div>
      </div>

      <div class="card lg:col-span-8">
        <div class="flex items-center justify-between mb-4">
          <h3 class="font-bold text-slate-800 text-base">Campus Announcements</h3>
          <span class="px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-semibold">${allItems.length} Total</span>
        </div>
        <div id="noticeList" class="space-y-3"></div>
      </div>
    </div>`;
  renderList();
  document.getElementById("nQ").oninput = (e) => {
    q = e.target.value;
    renderList();
  };
  document.getElementById("nAud").onchange = (e) => {
    audience = e.target.value;
    renderList();
  };
  if (canPost)
    document.getElementById("f").onsubmit = async (e) => {
      e.preventDefault();
      try {
        await api("/notices", { method: "POST", body: formData(e.target) });
        toast("Published");
        load();
      } catch (err) {
        toast(err.message, false);
      }
    };
}
async function del(id) {
  if (confirm("Delete notice?")) {
    await api("/notices/" + id, { method: "DELETE" });
    load();
  }
}
load().catch((e) => toast(e.message, false));
