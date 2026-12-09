const main = document.getElementById("main");
(async () => {
  const { results, cgpa } = await api("/results/me");
  main.innerHTML = `<div class="card mb-6"><p class="text-slate-500 text-sm">CGPA</p><p class="text-4xl font-bold text-blue-700">${cgpa.toFixed(2)}</p></div>
  <div class="card p-0 overflow-x-auto"><table class="table"><thead><tr><th>Course</th><th>Credit</th><th>Exam</th><th>Marks</th><th>Grade</th><th>GPA</th></tr></thead>
  <tbody>${results.map((r) => `<tr><td>${esc(r.course?.code)} ${esc(r.course?.title)}</td><td>${r.course?.credit}</td><td>${esc(r.exam)}</td>
  <td>${r.marks}</td><td class="font-semibold">${r.grade}</td><td>${r.gpa.toFixed(2)}</td></tr>`).join("") || emptyRow(6, "No results published yet")}</tbody></table></div>`;
})().catch((e) => toast(e.message, false));
