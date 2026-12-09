const main = document.getElementById("main");
(async () => {
  const items = await api("/students");
  main.innerHTML = `<input id="q" class="input max-w-sm mb-4" placeholder="Search by name or roll..." />
  <div class="card p-0 overflow-x-auto"><table class="table"><thead><tr><th>Roll</th><th>Name</th><th>Email</th><th>Department</th><th>Semester</th></tr></thead><tbody id="tb"></tbody></table></div>`;
  const draw = (q = "") => document.getElementById("tb").innerHTML = items
    .filter((s) => (s.roll + s.user?.name).toLowerCase().includes(q.toLowerCase()))
    .map((s) => `<tr><td>${esc(s.roll)}</td><td class="font-medium">${esc(s.user?.name)}</td><td>${esc(s.user?.email)}</td><td>${esc(s.department?.name ?? "-")}</td><td>${s.semester}</td></tr>`).join("") || emptyRow(5);
  draw();
  document.getElementById("q").oninput = (e) => draw(e.target.value);
})().catch((e) => toast(e.message, false));
