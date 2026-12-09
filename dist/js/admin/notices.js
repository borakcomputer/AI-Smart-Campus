const main = document.getElementById("main");
const canPost = getUser().role !== "student";
let allItems = [], q = "", audience = "";

function renderList() {
  const filtered = allItems.filter((n) => {
    if (audience && n.audience !== audience) return false;
    if (q && !(n.title + " " + n.body).toLowerCase().includes(q.toLowerCase())) return false;
    return true;
  });
  const me = getUser();
  document.getElementById("noticeList").innerHTML = filtered.map((n) => `<div class="card"><div class="flex justify-between gap-4">
    <h3 class="font-bold text-slate-800">${esc(n.title)}</h3>
    ${canPost && (me.role === "admin" || n.postedBy?._id === me.id) ? `<button class="btn-danger" onclick="del('${n._id}')">Delete</button>` : ""}</div>
    <p class="text-slate-600 mt-2 whitespace-pre-line">${esc(n.body)}</p>
    <p class="text-xs text-slate-400 mt-3">${esc(n.postedBy?.name ?? "")} · ${new Date(n.createdAt).toLocaleString()} · ${n.audience}</p></div>`).join("")
    || '<p class="text-slate-400">No notices found</p>';
}

async function load() {
  allItems = await api("/notices");
  main.innerHTML = (canPost ? `<form id="f" class="card space-y-3 mb-6">
    <input class="input" name="title" placeholder="Notice title" required />
    <textarea class="input" name="body" rows="3" placeholder="Write the notice..." required></textarea>
    <div class="flex gap-3"><select class="input max-w-xs" name="audience"><option value="all">Everyone</option><option value="students">Students only</option><option value="teachers">Teachers only</option></select>
    <button class="btn">Publish</button></div></form>` : "") + `
  <div class="card mb-4 flex flex-wrap gap-3">
    <input id="nQ" class="input max-w-xs" placeholder="Search notices..." value="${esc(q)}" />
    <select id="nAud" class="input max-w-[180px]"><option value="">All Audiences</option><option value="all">Everyone</option><option value="students">Students</option><option value="teachers">Teachers</option></select>
  </div>
  <div id="noticeList" class="space-y-4"></div>`;
  renderList();
  document.getElementById("nQ").oninput = (e) => { q = e.target.value; renderList(); };
  document.getElementById("nAud").onchange = (e) => { audience = e.target.value; renderList(); };
  if (canPost) document.getElementById("f").onsubmit = async (e) => {
    e.preventDefault();
    try { await api("/notices", { method: "POST", body: formData(e.target) }); toast("Published"); load(); }
    catch (err) { toast(err.message, false); }
  };
}
async function del(id) { if (confirm("Delete notice?")) { await api("/notices/" + id, { method: "DELETE" }); load(); } }
load().catch((e) => toast(e.message, false));
