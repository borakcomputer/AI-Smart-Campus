const main = document.getElementById("main");
const DAYS = ["Saturday", "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];
(async () => {
  const [{ profile }, all] = await Promise.all([api("/auth/me"), api("/routines")]);
  const items = all.filter((r) => r.course?.teacher?._id === profile?._id)
    .sort((a, b) => DAYS.indexOf(a.day) - DAYS.indexOf(b.day) || a.startTime.localeCompare(b.startTime));
  main.innerHTML = `<div class="card p-0 overflow-x-auto"><table class="table"><thead><tr><th>Day</th><th>Time</th><th>Course</th><th>Dept / Sem</th><th>Room</th></tr></thead>
  <tbody>${items.map((r) => `<tr><td>${r.day}</td><td>${r.startTime} - ${r.endTime}</td><td>${esc(r.course?.code)} ${esc(r.course?.title)}</td>
  <td>${esc(r.department?.code)} / ${r.semester}</td><td>${esc(r.room ?? "-")}</td></tr>`).join("") || emptyRow(5, "No classes are assigned yet.")}</tbody></table></div>`;
})().catch((e) => toast(e.message, false));
