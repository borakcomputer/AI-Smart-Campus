const main = document.getElementById("main");
const DAYS = ["Saturday", "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
(async () => {
  const items = await api("/routines/me");
  const byDay = DAYS.map((d) => [d, items.filter((r) => r.day === d)]).filter(([, l]) => l.length);
  main.innerHTML = byDay.map(([d, list]) => `<div class="card mb-4"><h3 class="font-bold text-blue-800 mb-3">${d}</h3>
    ${list.map((r) => `<div class="flex justify-between py-2 border-b last:border-0"><span>${esc(r.course?.code)} — ${esc(r.course?.title)}</span>
    <span class="text-slate-500 text-sm">${r.startTime} - ${r.endTime} · Room ${esc(r.room ?? "-")}</span></div>`).join("")}</div>`).join("")
    || '<div class="card text-slate-400">No routine published for your semester yet</div>';
})().catch((e) => toast(e.message, false));
