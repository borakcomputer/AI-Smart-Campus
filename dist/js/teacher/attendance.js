const main = document.getElementById("main");
main.classList.add("max-w-[1440px]");
let students = [], courses = [];

function updateLiveCounts() {
  const checked = [...document.querySelectorAll("#tb input[type='radio']:checked")];
  const counts = { present: 0, absent: 0, late: 0 };
  checked.forEach((inp) => {
    if (counts[inp.value] !== undefined) counts[inp.value] += 1;
  });
  const setTxt = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = String(val); };
  setTxt("cntTotal", checked.length);
  setTxt("cntPresent", counts.present);
  setTxt("cntAbsent", counts.absent);
  setTxt("cntLate", counts.late);
}

(async () => {
  [students, courses] = await Promise.all([api("/students"), api("/courses")]);
  const today = new Date().toISOString().slice(0, 10);

  const heroSvg = `<svg class="w-40 h-26 anim-float drop-shadow-xl" viewBox="0 0 160 110" fill="none">
    <rect x="34" y="14" width="92" height="82" rx="14" fill="#ffffff"/>
    <rect x="58" y="8" width="44" height="14" rx="6" fill="#60a5fa"/>
    <circle cx="52" cy="42" r="7" fill="#10b981"/><path d="M66 42h44" stroke="#cbd5e1" stroke-width="4" stroke-linecap="round"/>
    <circle cx="52" cy="62" r="7" fill="#10b981"/><path d="M66 62h38" stroke="#cbd5e1" stroke-width="4" stroke-linecap="round"/>
    <circle cx="52" cy="80" r="7" fill="#f59e0b"/><path d="M66 80h32" stroke="#cbd5e1" stroke-width="4" stroke-linecap="round"/>
  </svg>`;

  main.innerHTML =
    adminHero({
      title: "Take Attendance",
      subtitle: "Mark daily student attendance quickly by course and date.",
      ctaLabel: "Save Attendance →",
      ctaAction: "save()",
      secondaryLabel: "Mark All Present",
      secondaryAction: "markAllPresent()",
      svg: heroSvg,
    }) +
    `<div class="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-5">
      <div class="kpi-card bg-gradient-to-br from-[#f5f9ff] to-[#e9f2ff] border-blue-200/70 p-4 flex items-center gap-3">
        <div class="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold">👥</div>
        <div><p id="cntTotal" class="text-2xl font-bold text-slate-900">0</p><p class="text-xs font-semibold text-slate-600">Students</p></div>
      </div>
      <div class="kpi-card bg-gradient-to-br from-[#f4fcf7] to-[#e7f8ef] border-emerald-200/70 p-4 flex items-center gap-3">
        <div class="w-10 h-10 rounded-xl bg-emerald-500 text-white flex items-center justify-center font-bold">✓</div>
        <div><p id="cntPresent" class="text-2xl font-bold text-slate-900">0</p><p class="text-xs font-semibold text-slate-600">Present</p></div>
      </div>
      <div class="kpi-card bg-gradient-to-br from-[#fff6f8] to-[#ffebf0] border-rose-200/70 p-4 flex items-center gap-3">
        <div class="w-10 h-10 rounded-xl bg-rose-500 text-white flex items-center justify-center font-bold">✕</div>
        <div><p id="cntAbsent" class="text-2xl font-bold text-slate-900">0</p><p class="text-xs font-semibold text-slate-600">Absent</p></div>
      </div>
      <div class="kpi-card bg-gradient-to-br from-[#fffbeb] to-[#fef3c7] border-amber-200/70 p-4 flex items-center gap-3">
        <div class="w-10 h-10 rounded-xl bg-amber-500 text-white flex items-center justify-center font-bold">🕒</div>
        <div><p id="cntLate" class="text-2xl font-bold text-slate-900">0</p><p class="text-xs font-semibold text-slate-600">Late</p></div>
      </div>
    </div>

    <div class="card grid md:grid-cols-3 gap-3 mb-5">
      <select id="course" class="input"><option value="">Select course</option>${options(courses, (c) => c.code + " - " + c.title)}</select>
      <input id="date" type="date" class="input" value="${today}" />
      <button id="saveBtn" class="btn">Save Attendance</button>
    </div>

    <div class="card p-0 overflow-x-auto">
      <table class="table"><thead><tr><th>Roll</th><th>Name</th><th>Status</th></tr></thead><tbody id="tb"></tbody></table>
    </div>`;

  document.getElementById("course").onchange = draw;
  document.getElementById("date").onchange = draw;
  document.getElementById("saveBtn").onclick = save;
  draw();
})().catch((e) => toast(e.message, false));

function markAllPresent() {
  document.querySelectorAll("#tb input[value='present']").forEach((inp) => { inp.checked = true; });
  updateLiveCounts();
}

async function draw() {
  const course = document.getElementById("course").value;
  const date = document.getElementById("date").value;
  const tb = document.getElementById("tb");
  if (!course) {
    tb.innerHTML = emptyRow(3, "Select a course first");
    updateLiveCounts();
    return;
  }
  const c = courses.find((x) => x._id === course);
  const list = students.filter((s) => !c.department || s.department?._id === c.department._id);
  const existing = await api(`/attendance?course=${course}&date=${date}`);
  const status = Object.fromEntries(existing.map((a) => [a.student?._id, a.status]));
  const pillCls = {
    present: "bg-emerald-50 border-emerald-200 text-emerald-700",
    absent: "bg-rose-50 border-rose-200 text-rose-700",
    late: "bg-amber-50 border-amber-200 text-amber-700",
  };

  tb.innerHTML =
    list
      .map(
        (s) => `<tr>
          <td><span class="px-2.5 py-0.5 rounded-md bg-blue-50 text-blue-700 text-xs font-bold">${esc(s.roll)}</span></td>
          <td class="font-semibold text-slate-800">${esc(s.user?.name)}</td>
          <td data-id="${s._id}">
            <div class="flex flex-wrap gap-2">
              ${["present", "absent", "late"]
                .map(
                  (st) => `<label class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-semibold capitalize cursor-pointer ${pillCls[st]}">
                    <input type="radio" name="s_${s._id}" value="${st}" ${(status[s._id] ?? "present") === st ? "checked" : ""} onchange="updateLiveCounts()" /> ${st}
                  </label>`
                )
                .join("")}
            </div>
          </td>
        </tr>`
      )
      .join("") || emptyRow(3, "No students in this course's department");

  updateLiveCounts();
}

async function save() {
  const course = document.getElementById("course").value;
  const date = document.getElementById("date").value;
  if (!course) return toast("Select a course", false);
  const records = [...document.querySelectorAll("#tb td[data-id]")].map((td) => ({
    student: td.dataset.id,
    status: td.querySelector("input:checked").value,
  }));
  try {
    const r = await api("/attendance", { method: "POST", body: { course, date, records } });
    toast(r.message);
  } catch (err) {
    toast(err.message, false);
  }
}
