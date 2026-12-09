const main = document.getElementById("main");
(async () => {
  const s = await api("/dashboard/stats");
  const notices = await api("/notices");
  const cards = [["Students", s.students, "🎓", "bg-blue-100"], ["Teachers", s.teachers, "👩‍🏫", "bg-emerald-100"],
    ["Departments", s.departments, "🏛️", "bg-amber-100"], ["Courses", s.courses, "📚", "bg-violet-100"]];
  main.innerHTML = `
    <div class="grid grid-cols-2 lg:grid-cols-4 gap-4">${cards.map(([l, v, i, c]) => `
      <div class="card flex items-center gap-4"><div class="w-12 h-12 rounded-xl ${c} flex items-center justify-center text-2xl">${i}</div>
      <div><p class="text-2xl font-bold">${v}</p><p class="text-slate-500 text-sm">${l}</p></div></div>`).join("")}</div>
    <div class="card mt-6"><h2 class="font-bold mb-4">Latest Notices</h2>
      ${notices.slice(0, 5).map((n) => `<div class="py-3 border-b last:border-0"><p class="font-semibold">${esc(n.title)}</p>
      <p class="text-xs text-slate-400">${new Date(n.createdAt).toLocaleDateString()} · ${n.audience}</p></div>`).join("") || '<p class="text-slate-400">No notices</p>'}
    </div>`;
})().catch((e) => toast(e.message, false));
