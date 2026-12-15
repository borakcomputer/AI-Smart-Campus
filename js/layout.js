// Builds the modern navy sidebar + top bar for every dashboard page
const MENUS = {
  admin: [
    ["dashboard", "Dashboard", "dashboard"],
    ["students", "Students", "students"],
    ["teachers", "Teachers", "teachers"],
    ["departments", "Departments", "departments"],
    ["courses", "Courses", "courses"],
    ["routines", "Routines", "routines"],
    ["results", "Results", "results"],
    ["notices", "Notices", "notices"],
    ["knowledge", "Knowledge Base", "knowledge"],
    ["complaints", "Complaints", "complaints"],
    ["assistant", "AI Assistant", "assistant"],
    ["users", "Users & Audit", "users"],
  ],
  teacher: [
    ["dashboard", "Dashboard", "dashboard"],
    ["students", "Students", "students"],
    ["attendance", "Attendance", "attendance"],
    ["results", "Marks", "results"],
    ["routine", "Routine", "routines"],
    ["notices", "Notices", "notices"],
    ["complaints", "Complaints", "complaints"],
    ["assistant", "AI Assistant", "assistant"],
  ],
  student: [
    ["dashboard", "Dashboard", "dashboard"],
    ["profile", "My Profile", "profile"],
    ["routine", "Routine", "routines"],
    ["attendance", "Attendance", "attendance"],
    ["results", "Results", "results"],
    ["notices", "Notices", "notices"],
    ["complaints", "Complaints", "complaints"],
    ["assistant", "AI Assistant", "assistant"],
  ],
};

function navIcon(key, isActive) {
  const cls = isActive ? "w-5 h-5 text-white shrink-0" : "w-5 h-5 shrink-0";
  const icons = {
    dashboard: `<svg class="${cls}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5Z"/></svg>`,
    students: `<svg class="${cls} ${isActive ? "" : "text-amber-300"}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="m12 3 10 5-10 5L2 8l10-5Zm0 10 6.5-3.25V15c0 2.21-2.91 4-6.5 4s-6.5-1.79-6.5-4V9.75L12 13Z"/></svg>`,
    teachers: `<svg class="${cls} ${isActive ? "" : "text-emerald-300"}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M16 14a4 4 0 0 1 4 4v2H4v-2a4 4 0 0 1 4-4h8Zm-4-3a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z"/></svg>`,
    departments: `<svg class="${cls} ${isActive ? "" : "text-orange-300"}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M3 10h18M5 10v8m4-8v8m6-8v8m4-8v8M2 20h20M12 3 3 8h18l-9-5Z"/></svg>`,
    courses: `<svg class="${cls} ${isActive ? "" : "text-violet-300"}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5v-16Zm0 0V19"/></svg>`,
    routines: `<svg class="${cls} ${isActive ? "" : "text-sky-300"}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="17" rx="2"/><path stroke-linecap="round" d="M16 2v4M8 2v4M3 10h18"/></svg>`,
    results: `<svg class="${cls} ${isActive ? "" : "text-cyan-300"}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M9 17v-5m4 5V7m4 10v-3M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z"/></svg>`,
    notices: `<svg class="${cls} ${isActive ? "" : "text-rose-300"}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9Zm-4.27 13a2 2 0 0 1-3.46 0"/></svg>`,
    knowledge: `<svg class="${cls} ${isActive ? "" : "text-pink-300"}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 3a6 6 0 0 0-3.5 10.87V17a1 1 0 0 0 1 1h5a1 1 0 0 0 1-1v-3.13A6 6 0 0 0 12 3Zm-2 18h4"/></svg>`,
    complaints: `<svg class="${cls} ${isActive ? "" : "text-yellow-300"}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16v4a2 2 0 1 0 0 4v4H4v-4a2 2 0 1 0 0-4V6Z"/></svg>`,
    assistant: `<svg class="${cls} ${isActive ? "" : "text-indigo-200"}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 3v2m-5 4h10a3 3 0 0 1 3 3v4a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-4a3 3 0 0 1 3-3Zm2 5h.01M15 14h.01"/></svg>`,
    users: `<svg class="${cls} ${isActive ? "" : "text-teal-300"}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 3 4 7v5c0 5 3.4 8.6 8 9.9 4.6-1.3 8-4.9 8-9.9V7l-8-4Z"/></svg>`,
    attendance: `<svg class="${cls} ${isActive ? "" : "text-emerald-300"}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z"/></svg>`,
    profile: `<svg class="${cls} ${isActive ? "" : "text-blue-200"}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path stroke-linecap="round" d="M5 20a7 7 0 0 1 14 0"/></svg>`,
  };
  return icons[key] || icons.dashboard;
}

function formatSidebarClock() {
  const now = new Date();
  const datePart = now.toLocaleDateString("en-US", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
  const timePart = now.toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
  });
  return `${datePart} • ${timePart}`;
}

function toggleSidebar() {
  const sb = document.getElementById("sidebar");
  const ov = document.getElementById("sidebarOverlay");
  const toggle = document.getElementById("sidebarToggle");
  if (window.innerWidth >= 768) {
    const collapsed = document.body.classList.toggle("sidebar-collapsed");
    if (toggle) toggle.setAttribute("aria-expanded", String(!collapsed));
    return;
  }
  const hidden = sb.classList.toggle("-translate-x-full");
  if (ov) ov.classList.toggle("hidden", hidden);
  document.body.classList.toggle("mobile-nav-open", !hidden);
  if (toggle) toggle.setAttribute("aria-expanded", String(!hidden));
}

function closeMobileSidebar() {
  if (window.innerWidth >= 768) return;
  const sb = document.getElementById("sidebar");
  const ov = document.getElementById("sidebarOverlay");
  const toggle = document.getElementById("sidebarToggle");
  sb?.classList.add("-translate-x-full");
  ov?.classList.add("hidden");
  document.body.classList.remove("mobile-nav-open");
  toggle?.setAttribute("aria-expanded", "false");
}

function toggleTopDropdown(id) {
  const target = document.getElementById(id);
  if (!target) return;
  const others = ["notifDropdown", "profileDropdown"].filter((x) => x !== id);
  others.forEach((o) => document.getElementById(o)?.classList.add("hidden"));
  target.classList.toggle("hidden");
}

function userInitials(name) {
  return String(name || "SC")
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || "")
    .join("") || "SC";
}

function noticeSeenKey(user) {
  return `smart-campus-notices-seen:${user?.id || user?.email || "guest"}`;
}

function getNoticeSeenAt(user) {
  try {
    return Number(localStorage.getItem(noticeSeenKey(user))) || 0;
  } catch {
    return 0;
  }
}

function markNoticesSeen(user, notices) {
  const latest = Array.isArray(notices)
    ? notices.reduce((max, notice) => Math.max(max, new Date(notice.createdAt).getTime() || 0), 0)
    : 0;
  if (!latest) return;
  try {
    localStorage.setItem(noticeSeenKey(user), String(latest));
  } catch {
    // Notification state is optional when browser storage is unavailable.
  }
}

function setNoticeBadgeCount(count) {
  ["topbarNotifCount", "sidebarNotifBadge"].forEach((id) => {
    const badge = document.getElementById(id);
    if (!badge) return;
    if (count > 0) {
      badge.textContent = count > 9 ? "9+" : String(count);
      badge.classList.remove("hidden");
    } else {
      badge.classList.add("hidden");
    }
  });
}

function renderLayout(role, active, title) {
  const user = requireRole(role);
  if (!user) return;
  document.body.classList.add(`role-${role}`);

  const links = MENUS[role]
    .map(([file, label, iconKey], idx) => {
      const isAct = file === active;
      const badgeHtml =
        file === "notices"
          ? `<span id="sidebarNotifBadge" class="hidden ml-auto px-1.5 py-0.5 min-w-[20px] text-center rounded-full bg-rose-500 text-white text-[10px] font-bold leading-none shadow-sm">0</span>`
          : "";
      return `<a href="${file}.html" style="--i:${idx}" class="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-[13.5px] ${
        isAct ? "nav-active" : "text-blue-100/85 hover:bg-white/10 hover:text-white"
      }">
      ${navIcon(iconKey, isAct)}<span class="truncate">${label}</span>${badgeHtml}</a>`;
    })
    .join("");

  const roleLabel = `${role.charAt(0).toUpperCase()}${role.slice(1)} Panel`;
  const sidebarPromoHtml =
    role === "student"
      ? `<a href="assistant.html" class="relative overflow-hidden block rounded-2xl bg-gradient-to-br from-[#2b3ba3]/85 via-[#3730a3]/80 to-[#4338ca]/75 border border-white/15 px-3.5 py-3.5 shadow-lg hover:border-white/30 transition group">
          <div class="absolute -right-4 -bottom-4 w-20 h-20 rounded-full bg-violet-400/20 blur-xl pointer-events-none"></div>
          <div class="relative z-10 flex items-center gap-3">
            <div class="w-11 h-11 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center shrink-0 anim-float">
              <svg class="w-7 h-7 drop-shadow" viewBox="0 0 32 32" fill="none">
                <path d="M16 5 3 11.5 16 18l13-6.5L16 5Z" fill="#60a5fa"/>
                <path d="M7.5 14v5c0 2.5 3.8 4.5 8.5 4.5s8.5-2 8.5-4.5v-5L16 18 7.5 14Z" fill="#3b82f6"/>
                <path d="M26 12.8V21" stroke="#fbbf24" stroke-width="2" stroke-linecap="round"/>
                <circle cx="26" cy="22" r="1.8" fill="#fbbf24"/>
              </svg>
            </div>
            <div class="min-w-0">
              <p class="text-[13px] font-bold text-white leading-tight group-hover:text-blue-100 transition">Dream Big</p>
              <p class="text-[11px] text-blue-200/90 mt-0.5">Learn More</p>
            </div>
          </div>
        </a>`
      : `<div class="rounded-2xl bg-white/[0.08] border border-white/10 px-3.5 py-3 backdrop-blur-sm">
          <div class="flex items-center gap-2">
            <span class="w-2.5 h-2.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]"></span>
            <span class="text-xs font-semibold text-white">System Online</span>
          </div>
          <p id="sidebarLiveClock" class="text-[11px] text-blue-200/80 mt-1">${formatSidebarClock()}</p>
        </div>`;

  const showTopSearch = role === "student" || role === "admin";
  const topbarClasses =
    role === "student"
      ? "md:ml-64 bg-[#eff3ff]/85 backdrop-blur-md px-4 py-3 md:px-6 md:py-3.5 flex items-center justify-between gap-3 sticky top-0 z-30 transition-[margin] duration-300"
      : "md:ml-64 bg-white/80 backdrop-blur-md border-b border-slate-200/70 px-4 py-3 md:px-7 md:py-3.5 flex items-center justify-between gap-3 sticky top-0 z-30 transition-[margin] duration-300";
  const toggleClasses =
    role === "student"
      ? "md:hidden w-10 h-10 shrink-0 flex items-center justify-center rounded-xl text-slate-600 hover:bg-indigo-100/70 hover:text-slate-900 transition active:scale-95"
      : "w-10 h-10 shrink-0 flex items-center justify-center rounded-xl text-slate-600 hover:bg-slate-100 hover:text-slate-900 transition active:scale-95";
  const topLeftHtml = showTopSearch
    ? `${active !== "dashboard" ? `<div class="min-w-0 mr-1 sm:mr-2"><h1 class="text-base sm:text-lg font-bold text-slate-800 truncate leading-tight">${title}</h1></div>` : `<h1 class="sr-only">${title}</h1>`}
       <div class="${active !== "dashboard" ? "hidden sm:block" : ""} relative flex-1 min-w-0 max-w-xs sm:max-w-sm">
         <svg class="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path stroke-linecap="round" d="m20 20-3.5-3.5"/></svg>
         <input id="topbarSearchInput" type="search" placeholder="Search anything..." autocomplete="off" class="w-full pl-9 pr-3 py-2 rounded-full bg-indigo-100/65 hover:bg-indigo-100/90 focus:bg-white border border-indigo-200/40 focus:border-blue-300 focus:ring-4 focus:ring-blue-500/10 text-sm text-slate-700 placeholder:text-slate-500 outline-none transition" />
         <div id="topbarSearchResults" class="hidden absolute left-0 mt-2 w-[min(22rem,calc(100vw-2rem))] bg-white rounded-2xl border border-slate-200/90 shadow-xl p-1.5 z-50 text-sm"></div>
       </div>`
    : `<div class="min-w-0">
         <h1 class="text-base sm:text-lg md:text-xl font-bold text-slate-800 truncate leading-tight">${title}</h1>
         <p class="text-[11px] sm:text-xs text-slate-500 truncate mt-0.5">Welcome back, ${esc(user.name)}! 👋</p>
       </div>`;

  document.body.insertAdjacentHTML(
    "afterbegin",
    `
  <div id="sidebarOverlay" onclick="toggleSidebar()" class="fixed inset-0 bg-slate-900/45 z-30 hidden md:hidden"></div>
  <aside id="sidebar" class="fixed inset-y-0 left-0 w-64 p-4 flex flex-col -translate-x-full md:translate-x-0 z-40 shadow-2xl overflow-hidden">
    <div class="flex items-center gap-3 px-2 pt-1 pb-6">
      <div class="w-10 h-10 rounded-xl bg-white text-[#112468] font-extrabold text-sm flex items-center justify-center shadow-lg transition-transform hover:scale-105">SC</div>
      <div>
        <p class="text-white font-bold text-base leading-tight tracking-tight">Smart Campus</p>
        <p class="text-blue-200/80 text-xs mt-0.5">${roleLabel}</p>
      </div>
    </div>
    <nav class="flex-1 space-y-1 overflow-y-auto pr-1 relative z-10">${links}</nav>
    <div class="mt-4 pt-3 relative z-10 space-y-2.5">
      ${sidebarPromoHtml}
      <button onclick="logout()" class="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium text-blue-100/90 hover:bg-white/10 hover:text-white transition">
        <svg class="w-4 h-4 text-rose-300 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3"/></svg>
        <span>Logout</span>
      </button>
    </div>
  </aside>
  <header id="topbar" class="${topbarClasses}">
    <div class="flex items-center gap-3.5 min-w-0 flex-1">
      <button id="sidebarToggle" type="button" aria-label="Toggle navigation" aria-controls="sidebar" aria-expanded="true" class="${toggleClasses}" onclick="toggleSidebar()">
        <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" d="M4 6h16M4 12h16M4 18h16"/></svg>
      </button>
      ${topLeftHtml}
    </div>
    <div class="flex items-center gap-2.5 md:gap-4 shrink-0">
      <div class="relative">
        <button type="button" onclick="toggleTopDropdown('notifDropdown')" aria-label="Notifications" class="relative w-10 h-10 rounded-full bg-indigo-100/80 hover:bg-indigo-200/70 text-indigo-700 flex items-center justify-center transition">
          <svg class="w-5 h-5" viewBox="0 0 24 24" fill="currentColor"><path d="M12 22a2 2 0 0 0 2-2h-4a2 2 0 0 0 2 2Zm6-6v-5c0-3.07-1.63-5.64-4.5-6.32V4a1.5 1.5 0 0 0-3 0v.68C7.64 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2Z"/></svg>
          <span id="topbarNotifCount" class="hidden absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center shadow">0</span>
        </button>
        <div id="notifDropdown" class="hidden absolute right-0 mt-2 w-[min(20rem,calc(100vw-1.5rem))] bg-white rounded-2xl border border-slate-200/90 shadow-xl p-3 z-50">
          <div class="flex items-center justify-between px-1 pb-2 border-b border-slate-100">
            <span class="text-xs font-bold text-slate-800">Latest Notices</span>
            <a href="notices.html" class="text-xs font-semibold text-blue-600 hover:underline">View all</a>
          </div>
          <div id="topbarNotifList" class="divide-y divide-slate-100 max-h-64 overflow-y-auto py-1">
            <p class="text-xs text-slate-400 py-3 text-center">Loading notices...</p>
          </div>
        </div>
      </div>
      <div class="relative">
        <button type="button" onclick="toggleTopDropdown('profileDropdown')" class="flex items-center gap-2.5 pl-1.5 pr-2 py-1 rounded-full hover:bg-slate-100/80 transition text-left">
          <div class="w-9 h-9 rounded-full bg-gradient-to-br from-blue-600 to-indigo-700 text-white text-xs font-bold flex items-center justify-center shadow-sm shrink-0">${esc(userInitials(user.name))}</div>
          <div class="hidden sm:block min-w-0 max-w-[160px]">
            <p class="text-sm font-semibold text-slate-800 truncate leading-tight">${esc(user.name)}</p>
            <p id="topbarUserSub" class="text-[11px] text-slate-400 truncate">${esc(user.email)}</p>
          </div>
          <svg class="hidden sm:block w-4 h-4 text-slate-400 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="m6 9 6 6 6-6"/></svg>
        </button>
        <div id="profileDropdown" class="hidden absolute right-0 mt-2 w-[min(13rem,calc(100vw-1.5rem))] bg-white rounded-2xl border border-slate-200/90 shadow-xl p-2 z-50 text-sm">
          <div class="px-3 py-2 border-b border-slate-100 sm:hidden">
            <p class="font-semibold text-slate-800 truncate">${esc(user.name)}</p>
            <p class="text-xs text-slate-400 truncate">${esc(user.email)}</p>
          </div>
          ${role === "student" ? '<a href="profile.html" class="flex items-center gap-2 px-3 py-2 rounded-xl text-slate-700 hover:bg-blue-50 hover:text-blue-700 transition">👤 My Profile</a>' : ""}
          <a href="assistant.html" class="flex items-center gap-2 px-3 py-2 rounded-xl text-slate-700 hover:bg-blue-50 hover:text-blue-700 transition">🤖 AI Assistant</a>
          <a href="complaints.html" class="flex items-center gap-2 px-3 py-2 rounded-xl text-slate-700 hover:bg-blue-50 hover:text-blue-700 transition">🎫 Complaints</a>
          <button type="button" onclick="logout()" class="w-full text-left flex items-center gap-2 px-3 py-2 rounded-xl text-rose-600 hover:bg-rose-50 transition font-medium">🚪 Logout</button>
        </div>
      </div>
    </div>
  </header>`
  );

  document.getElementById("main").classList.add("md:ml-64", "transition-[margin]", "duration-300");

  document.querySelectorAll("#sidebar a").forEach((link) => {
    link.addEventListener("click", closeMobileSidebar);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMobileSidebar();
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth >= 768) {
      document.body.classList.remove("mobile-nav-open");
      document.getElementById("sidebarOverlay")?.classList.add("hidden");
    }
  });

  // Keep live clock synced
  setInterval(() => {
    const el = document.getElementById("sidebarLiveClock");
    if (el) el.textContent = formatSidebarClock();
  }, 30000);

  // Quick search for student topbar
  const searchInput = document.getElementById("topbarSearchInput");
  const searchResults = document.getElementById("topbarSearchResults");
  if (searchInput && searchResults) {
    const renderSearchMatches = (query) => {
      const q = query.trim().toLowerCase();
      if (!q) {
        searchResults.classList.add("hidden");
        return;
      }
      const matches = MENUS[role].filter(([, label]) => label.toLowerCase().includes(q));
      searchResults.innerHTML = matches.length
        ? matches
            .map(
              ([file, label, iconKey]) => `
            <a href="${file}.html" class="flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-blue-50 text-slate-700 hover:text-blue-700 transition">
              <span class="w-6 h-6 rounded-lg bg-slate-900 flex items-center justify-center shrink-0">${navIcon(iconKey, false)}</span>
              <span class="font-medium">${label}</span>
            </a>`
            )
            .join("")
        : '<p class="px-3 py-2 text-xs text-slate-400">No matching section found</p>';
      searchResults.classList.remove("hidden");
    };
    searchInput.addEventListener("input", (e) => renderSearchMatches(e.target.value));
    searchInput.addEventListener("focus", (e) => renderSearchMatches(e.target.value));
  }

  // Close dropdowns when clicking outside
  document.addEventListener("click", (e) => {
    if (!e.target.closest("#topbar")) {
      document.getElementById("notifDropdown")?.classList.add("hidden");
      document.getElementById("profileDropdown")?.classList.add("hidden");
      document.getElementById("topbarSearchResults")?.classList.add("hidden");
    }
  });

  // Load student roll softly for topbar subtitle
  if (role === "student" && typeof api === "function") {
    api("/auth/me")
      .then((me) => {
        const sub = document.getElementById("topbarUserSub");
        if (sub && me?.profile?.roll) {
          sub.textContent = `Roll: ${me.profile.roll}`;
        }
      })
      .catch(() => {});
  }

  // Load recent notices badge softly for topbar bell
  if (typeof api === "function") {
    api("/notices")
      .then((notices) => {
        if (!Array.isArray(notices)) return;
        const list = document.getElementById("topbarNotifList");
        if (active === "notices") markNoticesSeen(user, notices);
        const seenAt = getNoticeSeenAt(user);
        const unreadCount = active === "notices"
          ? 0
          : notices.filter((notice) => (new Date(notice.createdAt).getTime() || 0) > seenAt).length;
        setNoticeBadgeCount(unreadCount);
        if (list) {
          list.innerHTML = notices.length
            ? notices
                .slice(0, 4)
                .map(
                  (n) => `<a href="notices.html" class="block px-1.5 py-2 hover:bg-slate-50 rounded-lg transition">
                    <p class="text-xs font-semibold text-slate-800 truncate">${esc(n.title)}</p>
                    <p class="text-[11px] text-slate-400 mt-0.5">${new Date(n.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</p>
                  </a>`
                )
                .join("")
            : '<p class="text-xs text-slate-400 py-3 text-center">No notices yet</p>';
        }
      })
      .catch(() => {});
  }
}
