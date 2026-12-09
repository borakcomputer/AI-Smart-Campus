const main = document.getElementById("main");
let students = [], courses = [];
(async () => {
  [students, courses] = await Promise.all([api("/students"), api("/courses")]);
  const today = new Date().toISOString().slice(0, 10);
  main.innerHTML = `<div class="card grid md:grid-cols-3 gap-3 mb-6">
    <select id="course" class="input"><option value="">Select course</option>${options(courses, (c) => c.code + " - " + c.title)}</select>
    <input id="date" type="date" class="input" value="${today}" />
    <button id="saveBtn" class="btn">Save Attendance</button></div>
  <div class="card p-0 overflow-x-auto"><table class="table"><thead><tr><th>Roll</th><th>Name</th><th>Status</th></tr></thead><tbody id="tb"></tbody></table></div>`;
  document.getElementById("course").onchange = draw;
  document.getElementById("date").onchange = draw;
  document.getElementById("saveBtn").onclick = save;
  draw();
})().catch((e) => toast(e.message, false));

async function draw() {
  const course = document.getElementById("course").value;
  const date = document.getElementById("date").value;
  const tb = document.getElementById("tb");
  if (!course) { tb.innerHTML = emptyRow(3, "Select a course first"); return; }
  const c = courses.find((x) => x._id === course);
  const list = students.filter((s) => !c.department || s.department?._id === c.department._id);
  const existing = await api(`/attendance?course=${course}&date=${date}`);
  const status = Object.fromEntries(existing.map((a) => [a.student?._id, a.status]));
  tb.innerHTML = list.map((s) => `<tr><td>${esc(s.roll)}</td><td>${esc(s.user?.name)}</td><td class="space-x-4" data-id="${s._id}">
    ${["present", "absent", "late"].map((st) => `<label class="inline-flex items-center gap-1 capitalize"><input type="radio" name="s_${s._id}" value="${st}" ${(status[s._id] ?? "present") === st ? "checked" : ""}/> ${st}</label>`).join("")}
  </td></tr>`).join("") || emptyRow(3, "No students in this course's department");
}

async function save() {
  const course = document.getElementById("course").value;
  const date = document.getElementById("date").value;
  if (!course) return toast("Select a course", false);
  const records = [...document.querySelectorAll("#tb td[data-id]")].map((td) => ({
    student: td.dataset.id, status: td.querySelector("input:checked").value }));
  try { const r = await api("/attendance", { method: "POST", body: { course, date, records } }); toast(r.message); }
  catch (err) { toast(err.message, false); }
}
