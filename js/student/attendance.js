const main = document.getElementById("main");
(async () => {
  const { records, percentage } = await api("/attendance/me");
  const color = { present: "bg-emerald-100 text-emerald-700", absent: "bg-rose-100 text-rose-700", late: "bg-amber-100 text-amber-700" };
  main.innerHTML = `<div class="card mb-6"><p class="text-slate-500 text-sm">Overall attendance</p>
    <p class="text-4xl font-bold ${percentage < 75 ? "text-rose-600" : "text-emerald-600"}">${percentage}%</p>
    <div class="h-3 bg-slate-100 rounded-full mt-3 overflow-hidden"><div id="attBar" class="h-3 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 transition-all duration-700 ease-out" style="width:0%"></div></div></div>
  <div class="card p-0 overflow-x-auto"><table class="table"><thead><tr><th>Date</th><th>Course</th><th>Status</th></tr></thead>
  <tbody>${records.map((r) => `<tr><td>${r.date}</td><td>${esc(r.course?.code)} ${esc(r.course?.title)}</td>
  <td><span class="px-2 py-1 rounded-full text-xs font-semibold capitalize ${color[r.status]}">${r.status}</span></td></tr>`).join("") || emptyRow(3)}</tbody></table></div>`;
  requestAnimationFrame(() => {
    const bar = document.getElementById("attBar");
    if (bar) bar.style.width = `${percentage}%`;
  });
})().catch((e) => toast(e.message, false));
