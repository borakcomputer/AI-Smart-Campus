const main = document.getElementById("main");
(async () => {
  const [{ user, profile }, courses, notices] = await Promise.all([api("/auth/me"), api("/courses"), api("/notices")]);
  const mine = courses.filter((c) => c.teacher?._id === profile?._id);
  main.innerHTML = `
  <div class="card bg-gradient-to-r from-blue-600 to-indigo-600 text-white border-0">
    <p class="text-blue-100 text-sm">Welcome back</p><h2 class="text-2xl font-bold">${esc(user.name)}</h2>
    <p class="text-blue-100 text-sm mt-1">${esc(profile?.designation ?? "")} · ${esc(profile?.department?.name ?? "")}</p></div>
  <div class="grid md:grid-cols-2 gap-6 mt-6">
    <div class="card"><h3 class="font-bold mb-3">My Courses (${mine.length})</h3>
      ${mine.map((c) => `<p class="py-2 border-b last:border-0">${esc(c.code)} — ${esc(c.title)}</p>`).join("") || '<p class="text-slate-400">No course assigned yet</p>'}</div>
    <div class="card"><h3 class="font-bold mb-3">Latest Notices</h3>
      ${notices.slice(0, 5).map((n) => `<p class="py-2 border-b last:border-0">${esc(n.title)}</p>`).join("") || '<p class="text-slate-400">No notices</p>'}</div>
  </div>`;
})().catch((e) => toast(e.message, false));
