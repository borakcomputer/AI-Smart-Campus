const main = document.getElementById("main");
async function load() {
  const [items, students, courses] = await Promise.all([api("/results"), api("/students"), api("/courses")]);
  const noCourses = courses.length === 0;
  main.innerHTML = `<form id="f" class="card grid md:grid-cols-5 gap-3 mb-6">
    <select class="input" name="student" required><option value="">Student</option>${options(students, (s) => s.roll + " - " + s.user?.name)}</select>
    <select class="input" name="course" ${noCourses ? "disabled" : "required"}><option value="">${noCourses ? "No courses available" : "Course"}</option>${options(courses, (c) => c.code + " - " + c.title)}</select>
    <select class="input" name="exam"><option>Final</option><option>Midterm</option><option>Class Test</option></select>
    <input class="input" name="marks" type="number" min="0" max="100" placeholder="Marks (0-100)" required />
    <button class="btn" ${noCourses ? "disabled" : ""}>Save Marks</button>
    ${noCourses ? '<p class="md:col-span-5 text-sm text-amber-700" role="status">No courses are available. If no department exists, an administrator must add one under Admin &gt; Departments first, then add courses under Admin &gt; Courses. Refresh this page afterwards.</p>' : ""}
  </form>
  <div class="card p-0 overflow-x-auto"><table class="table"><thead><tr><th>Student</th><th>Course</th><th>Exam</th><th>Marks</th><th>Grade</th><th>GPA</th><th></th></tr></thead>
  <tbody>${items.map((r) => `<tr><td>${esc(r.student?.roll)} ${esc(r.student?.user?.name)}</td><td>${esc(r.course?.code)}</td>
  <td>${esc(r.exam)}</td><td>${r.marks}</td><td class="font-semibold">${r.grade}</td><td>${r.gpa?.toFixed(2)}</td>
  <td class="text-right"><button class="btn-danger" onclick="del('${r._id}')">Delete</button></td></tr>`).join("") || emptyRow(7)}</tbody></table></div>`;
  document.getElementById("f").onsubmit = async (e) => {
    e.preventDefault();
    try { await api("/results", { method: "POST", body: formData(e.target) }); toast("Marks saved"); load(); }
    catch (err) { toast(err.message, false); }
  };
}
async function del(id) { if (confirm("Delete result?")) { await api("/results/" + id, { method: "DELETE" }); load(); } }
load().catch((e) => toast(e.message, false));
