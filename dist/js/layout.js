// Builds the animated sidebar + top bar for every dashboard page
const MENUS = {
  admin: [
    ["dashboard", "Dashboard", "📊"], ["students", "Students", "🎓"], ["teachers", "Teachers", "👩‍🏫"],
    ["departments", "Departments", "🏛️"], ["courses", "Courses", "📚"], ["routines", "Routines", "🗓️"],
    ["results", "Results", "📝"], ["notices", "Notices", "📢"],
    ["knowledge", "Knowledge Base", "🧠"], ["complaints", "Complaints", "🎫"], ["assistant", "AI Assistant", "🤖"],
    ["users", "Users & Audit", "🛡️"],
  ],
  teacher: [
    ["dashboard", "Dashboard", "📊"], ["students", "Students", "🎓"], ["attendance", "Attendance", "✅"],
    ["results", "Marks", "📝"], ["routine", "Routine", "🗓️"], ["notices", "Notices", "📢"],
    ["complaints", "Complaints", "🎫"], ["assistant", "AI Assistant", "🤖"],
  ],
  student: [
    ["dashboard", "Dashboard", "📊"], ["profile", "My Profile", "👤"], ["routine", "Routine", "🗓️"],
    ["attendance", "Attendance", "✅"], ["results", "Results", "📝"], ["notices", "Notices", "📢"],
    ["complaints", "Complaints", "🎫"], ["assistant", "AI Assistant", "🤖"],
  ],
};

function toggleSidebar() {
  const sb = document.getElementById("sidebar");
  const ov = document.getElementById("sidebarOverlay");
  const hidden = sb.classList.toggle("-translate-x-full");
  if (ov) ov.classList.toggle("hidden", hidden);
  const toggle = document.getElementById("sidebarToggle");
  if (toggle) toggle.setAttribute("aria-expanded", String(!hidden));
}

function renderLayout(role, active, title) {
  const user = requireRole(role);
  if (!user) return;
  const links = MENUS[role]
    .map(([file, label, icon], idx) => {
      const isAct = file === active;
      return `<a href="${file}.html" style="--i:${idx}" class="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm ${
        isAct ? "nav-active bg-white/15 text-white font-semibold shadow-sm" : "text-blue-100 hover:bg-white/10"
      }">
      <span class="transition-transform">${icon}</span><span>${label}</span></a>`;
    })
    .join("");

  document.body.insertAdjacentHTML("afterbegin", `
  <div id="sidebarOverlay" onclick="toggleSidebar()" class="fixed inset-0 bg-slate-900/45 z-30 hidden md:hidden"></div>
  <aside id="sidebar" class="fixed inset-y-0 left-0 w-64 bg-gradient-to-b from-blue-950 via-blue-900 to-indigo-900 p-4 flex flex-col -translate-x-full md:translate-x-0 z-40 shadow-2xl">
    <div class="flex items-center gap-3 px-2 mb-8">
      <div class="w-10 h-10 rounded-xl bg-white text-blue-900 font-bold flex items-center justify-center shadow-md transition-transform hover:scale-110">SC</div>
      <div><p class="text-white font-bold leading-tight">Smart Campus</p><p class="text-blue-300 text-xs capitalize">${role} panel</p></div>
    </div>
    <nav class="flex-1 space-y-1 overflow-y-auto pr-1">${links}</nav>
    <button onclick="logout()" class="mt-4 px-4 py-2.5 rounded-xl text-sm text-left text-blue-100 hover:bg-white/10">🚪 Logout</button>
  </aside>
  <header id="topbar" class="md:ml-64 bg-white/90 backdrop-blur-md border-b border-slate-200 px-4 py-3 md:px-6 md:py-4 flex items-center justify-between gap-3 sticky top-0 z-30">
    <div class="flex items-center gap-3 min-w-0">
      <button id="sidebarToggle" type="button" aria-label="Open navigation" aria-controls="sidebar" aria-expanded="false" class="md:hidden w-11 h-11 shrink-0 text-2xl rounded-lg transition active:scale-90" onclick="toggleSidebar()">☰</button>
      <h1 class="text-xl font-bold text-slate-800 truncate">${title}</h1>
    </div>
    <div class="text-right min-w-0 max-w-[45%] md:max-w-none"><p class="text-sm font-semibold text-slate-700 truncate">${esc(user.name)}</p><p class="text-xs text-slate-400 truncate">${esc(user.email)}</p></div>
  </header>`);
  document.getElementById("main").classList.add("md:ml-64");
}
