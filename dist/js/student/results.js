const main = document.getElementById("main");
main.classList.add("max-w-[1440px]");

(async () => {
  const [{ profile }, { results, cgpa }] = await Promise.all([api("/auth/me"), api("/results/me")]);
  const semText = profile?.semester ? `Semester - ${profile.semester}` : "Current";
  let examFilter = "all";

  function renderView() {
    const list = results.filter((r) => examFilter === "all" || String(r.exam).toLowerCase() === examFilter);
    main.innerHTML = `
      <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <!-- Left Trophy Performance Card -->
        <div class="card lg:col-span-4 bg-gradient-to-b from-white via-blue-50/40 to-indigo-100/50 flex flex-col items-center justify-center text-center p-6">
          <svg class="w-36 h-36 anim-float drop-shadow-xl" viewBox="0 0 140 140" fill="none">
            <defs>
              <linearGradient id="trophyGold" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#fde047"/><stop offset="55%" stop-color="#f59e0b"/><stop offset="100%" stop-color="#d97706"/></linearGradient>
            </defs>
            <ellipse cx="70" cy="122" rx="42" ry="8" fill="#cbd5e1" fill-opacity="0.55"/>
            <path d="M36 42 C22 42 18 62 32 70 C38 73 42 71 44 68" stroke="#fbbf24" stroke-width="5" stroke-linecap="round"/>
            <path d="M104 42 C118 42 122 62 108 70 C102 73 98 71 96 68" stroke="#fbbf24" stroke-width="5" stroke-linecap="round"/>
            <path d="M42 28 H98 V60 C98 78 85 90 70 90 C55 90 42 78 42 60 V28 Z" fill="url(#trophyGold)"/>
            <rect x="64" y="88" width="12" height="18" fill="#d97706"/>
            <rect x="46" y="106" width="48" height="12" rx="4" fill="#b45309"/>
            <path d="M70 42 L73 50 H82 L75 55 L77 63 L70 58 L63 63 L65 55 L58 50 H67 Z" fill="#fef9c3"/>
          </svg>
          <div class="mt-3 px-4 py-1.5 rounded-full bg-blue-600 text-white text-sm font-bold shadow-md shadow-blue-500/25">CGPA: ${cgpa.toFixed(2)}</div>
          <h3 class="text-lg font-bold text-indigo-950 mt-3">Your Performance</h3>
          <p class="text-sm italic text-indigo-600 font-semibold mt-0.5">${cgpa >= 3.5 ? "Excellent! Keep it up!" : "Keep it up!"}</p>
        </div>

        <!-- Right Results Table Card -->
        <div class="card lg:col-span-8 flex flex-col justify-between">
          <div>
            <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div class="flex items-center gap-2">
                <button type="button" data-exam="all" class="res-tab px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${examFilter === "all" ? "bg-indigo-600 text-white shadow-sm" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}">All (${results.length})</button>
                <button type="button" data-exam="final" class="res-tab px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${examFilter === "final" ? "bg-indigo-600 text-white shadow-sm" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}">Final</button>
                <button type="button" data-exam="midterm" class="res-tab px-3.5 py-1.5 rounded-full text-xs font-semibold transition ${examFilter === "midterm" ? "bg-indigo-600 text-white shadow-sm" : "bg-slate-100 text-slate-600 hover:bg-slate-200"}">Mid-Term</button>
              </div>
              <span class="text-xs font-semibold text-slate-500">${esc(semText)}</span>
            </div>

            <div class="overflow-x-auto rounded-2xl border border-slate-100">
              <table class="table">
                <thead><tr><th>Exam</th><th>Course</th><th>Marks</th><th>Grade</th><th>GPA</th><th>Status</th></tr></thead>
                <tbody>
                  ${
                    list.length
                      ? list
                          .map(
                            (r) => `
                        <tr>
                          <td class="font-semibold text-slate-800">${esc(r.exam)}</td>
                          <td><span class="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 text-xs font-bold mr-1.5">${esc(r.course?.code)}</span>${esc(r.course?.title)}</td>
                          <td>${r.marks}</td>
                          <td><span class="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold">${esc(r.grade)}</span></td>
                          <td class="font-bold text-slate-900">${r.gpa.toFixed(2)}</td>
                          <td><span class="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-700 text-xs font-semibold">Published</span></td>
                        </tr>`
                          )
                          .join("")
                      : emptyRow(6, "No results published yet")
                  }
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>`;

    main.querySelectorAll(".res-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        examFilter = btn.dataset.exam;
        renderView();
      });
    });
  }

  renderView();
})().catch((e) => toast(e.message, false));
