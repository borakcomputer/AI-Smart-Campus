const main = document.getElementById("main");
(async () => {
  const [{ user, profile }, att, res, notices] = await Promise.all([api("/auth/me"), api("/attendance/me"), api("/results/me"), api("/notices")]);
  main.innerHTML = `
  <div class="card bg-gradient-to-r from-blue-600 to-indigo-600 text-white border-0">
    <p class="text-blue-100 text-sm">Welcome</p><h2 class="text-2xl font-bold">${esc(user.name)}</h2>
    <p class="text-blue-100 text-sm mt-1">Roll ${esc(profile?.roll ?? "-")} · ${esc(profile?.department?.name ?? "")} · Semester ${profile?.semester ?? "-"}</p></div>
  <div class="grid grid-cols-2 lg:grid-cols-3 gap-4 mt-6">
    <div class="card"><p class="text-slate-500 text-sm">Attendance</p><p class="text-3xl font-bold ${att.percentage < 75 ? "text-rose-600" : "text-emerald-600"}">${att.percentage}%</p></div>
    <div class="card"><p class="text-slate-500 text-sm">CGPA</p><p class="text-3xl font-bold text-blue-700">${res.cgpa.toFixed(2)}</p></div>
    <div class="card"><p class="text-slate-500 text-sm">Notices</p><p class="text-3xl font-bold">${notices.length}</p></div>
  </div>
  <div class="card mt-6"><h3 class="font-bold mb-3">Latest Notices</h3>
    ${notices.slice(0, 5).map((n) => `<p class="py-2 border-b last:border-0">${esc(n.title)}</p>`).join("") || '<p class="text-slate-400">No notices</p>'}</div>`;
})().catch((e) => toast(e.message, false));
