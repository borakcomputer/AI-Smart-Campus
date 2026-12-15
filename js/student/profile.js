const main = document.getElementById("main");
main.classList.add("max-w-[1440px]");

(async () => {
  const { user, profile } = await api("/auth/me");
  const initials =
    String(user.name || "SC")
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() || "")
      .join("") || "SC";

  const deptName = profile?.department?.name || "Department";
  const semText = profile?.semester ? `Sem ${profile.semester}` : "Active";

  const rows = [
    ["Full Name", user.name, `<svg class="w-4 h-4 text-indigo-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path stroke-linecap="round" d="M5 20a7 7 0 0 1 14 0"/></svg>`],
    ["Email Address", user.email, `<svg class="w-4 h-4 text-indigo-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>`],
    ["Roll Number", profile?.roll ?? "-", `<svg class="w-4 h-4 text-indigo-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" d="M4 9h16M4 15h16M10 3 8 21M16 3l-2 18"/></svg>`],
    ["Department", deptName, `<svg class="w-4 h-4 text-indigo-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" d="M3 10h18M5 10v8m4-8v8m6-8v8m4-8v8M2 20h20M12 3 3 8h18l-9-5Z"/></svg>`],
    ["Semester", profile?.semester ? `Semester ${profile.semester}` : "-", `<svg class="w-4 h-4 text-indigo-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 3 2 8l10 5 10-5-10-5Zm-7 9v5c0 2.2 3.1 4 7 4s7-1.8 7-4v-5"/></svg>`],
    ["Phone", profile?.phone ?? "-", `<svg class="w-4 h-4 text-indigo-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M22 16.92v3a2 2 0 0 1-2.18 2A19.8 19.8 0 0 1 3.1 5.18 2 2 0 0 1 5.08 3h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.8a2 2 0 0 1-.45 2.11L9 10.91a16 16 0 0 0 4.09 4.09l1.28-1.33a2 2 0 0 1 2.11-.45c.9.34 1.84.58 2.8.7A2 2 0 0 1 22 16.92Z"/></svg>`],
    ["Address", profile?.address ?? "-", `<svg class="w-4 h-4 text-indigo-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 21s-7-5.68-7-11a7 7 0 1 1 14 0c0 5.32-7 11-7 11Z"/><circle cx="12" cy="10" r="2.5"/></svg>`],
  ];

  main.innerHTML = `
  <!-- Profile Hero Banner -->
  <section class="relative overflow-hidden rounded-[22px] text-white p-6 md:px-7 md:py-6 shadow-xl shadow-indigo-500/20 mb-5 reveal-on-load" style="background:linear-gradient(115deg, #1d4ed8 0%, #2563eb 38%, #6366f1 72%, #8b5cf6 100%)">
    <div class="absolute -right-10 -top-12 w-72 h-72 rounded-full bg-fuchsia-400/20 blur-3xl pointer-events-none"></div>
    <div class="absolute left-1/3 -bottom-16 w-64 h-40 rounded-full bg-cyan-300/20 blur-2xl pointer-events-none"></div>

    <div class="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
      <div class="flex items-center gap-5 min-w-0">
        <div class="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-gradient-to-br from-sky-300 via-blue-500 to-indigo-700 ring-4 ring-white/45 shadow-2xl flex items-center justify-center text-2xl sm:text-3xl font-extrabold shrink-0">
          ${esc(initials)}
        </div>
        <div class="min-w-0">
          <p class="text-sm sm:text-base font-medium text-amber-200 flex items-center gap-1.5">
            <span>Welcome Back!</span><span class="anim-wave">👋</span>
          </p>
          <h2 class="text-2xl sm:text-3xl font-extrabold tracking-tight truncate mt-0.5">${esc(user.name)}</h2>
          <p class="text-xs sm:text-sm text-blue-100/90 mt-1">Study Smart • Dream Big • Achieve More</p>
          <div class="flex flex-wrap gap-2 mt-3 text-xs font-semibold">
            <span class="px-3 py-1 rounded-full bg-blue-950/35 border border-white/25 backdrop-blur-sm">🎓 Roll: ${esc(profile?.roll ?? "-")}</span>
            <span class="px-3 py-1 rounded-full bg-blue-950/35 border border-white/25 backdrop-blur-sm">💻 ${esc(deptName)} - ${esc(semText)}</span>
          </div>
        </div>
      </div>

      <!-- Pencil Cup, Stacked Books & Graduation Cap Illustration -->
      <div class="hidden md:flex items-center shrink-0 pr-2">
        <svg class="w-48 h-28 anim-float drop-shadow-2xl" viewBox="0 0 220 135" fill="none">
          <defs>
            <linearGradient id="pBook1" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#60a5fa"/><stop offset="100%" stop-color="#2563eb"/></linearGradient>
            <linearGradient id="pBook2" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#a78bfa"/><stop offset="100%" stop-color="#6d28d9"/></linearGradient>
          </defs>
          <ellipse cx="122" cy="122" rx="84" ry="8" fill="#1e1b4b" fill-opacity="0.28"/>
          <!-- Pencil Cup -->
          <rect x="28" y="64" width="6" height="24" rx="2" transform="rotate(-10 28 64)" fill="#fbbf24"/>
          <rect x="38" y="59" width="6" height="28" rx="2" fill="#38bdf8"/>
          <rect x="47" y="63" width="6" height="25" rx="2" transform="rotate(9 47 63)" fill="#f472b6"/>
          <rect x="24" y="80" width="32" height="36" rx="6" fill="#f8fafc"/>
          <rect x="24" y="80" width="32" height="7" rx="3" fill="#e2e8f0"/>
          <!-- Stacked Books -->
          <rect x="74" y="92" width="122" height="24" rx="6" fill="url(#pBook1)"/>
          <rect x="96" y="97" width="94" height="14" rx="2" fill="#f8fafc"/>
          <rect x="82" y="66" width="110" height="24" rx="6" fill="url(#pBook2)"/>
          <rect x="102" y="71" width="84" height="14" rx="2" fill="#f5f3ff"/>
          <!-- Graduation Cap -->
          <path d="M137 16 L82 39 L137 62 L192 39 Z" fill="#1e293b" stroke="#475569" stroke-width="1.2"/>
          <path d="M104 48 V62 C104 70 119 75 137 75 C155 75 170 70 170 62 V48 L137 62 Z" fill="#334155"/>
          <path d="M137 39 L174 46 V68" stroke="#fbbf24" stroke-width="3" stroke-linecap="round"/>
          <circle cx="174" cy="70" r="4" fill="#fbbf24"/>
        </svg>
      </div>
    </div>
  </section>

  <!-- Main 2-Column Content -->
  <div class="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
    <!-- Left Column: Profile Information + Update My Info -->
    <div class="lg:col-span-7 space-y-5">
      <div class="card">
        <div class="flex items-center justify-between gap-3 mb-5">
          <div class="flex items-center gap-2.5">
            <div class="w-8 h-8 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center">
              <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path stroke-linecap="round" d="M5 20a7 7 0 0 1 14 0"/></svg>
            </div>
            <h3 class="font-bold text-slate-800 text-base">Profile Information</h3>
          </div>
          <button type="button" id="editProfileBtn" class="px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold border border-indigo-200/70 transition flex items-center gap-1.5">
            <span>✏️</span><span>Edit Profile</span>
          </button>
        </div>

        <div class="grid sm:grid-cols-12 gap-5 items-center">
          <div class="sm:col-span-4 flex flex-col items-center justify-center sm:border-r sm:border-slate-100 sm:pr-4">
            <div class="w-28 h-28 rounded-full bg-gradient-to-br from-blue-500 to-indigo-700 ring-4 ring-sky-100 shadow-lg text-white flex items-center justify-center text-3xl font-extrabold">
              ${esc(initials)}
            </div>
            <span class="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs font-semibold">
              <span class="w-2 h-2 rounded-full bg-emerald-500"></span> Active Student
            </span>
          </div>

          <div class="sm:col-span-8 divide-y divide-slate-100">
            ${rows
              .map(
                ([k, v, icon]) => `
              <div class="flex items-center justify-between gap-3 py-2.5">
                <span class="flex items-center gap-2 text-slate-500 text-xs sm:text-sm">${icon}<span>${k}</span></span>
                <span class="font-semibold text-slate-800 text-xs sm:text-sm text-right truncate max-w-[60%]">${esc(v ?? "-")}</span>
              </div>`
              )
              .join("")}
          </div>
        </div>
      </div>

      <!-- Update My Info -->
      <form id="prof" class="card space-y-3.5">
        <div class="flex items-center gap-2.5 mb-1">
          <div class="w-8 h-8 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center">
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path stroke-linecap="round" stroke-linejoin="round" d="M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5Z"/></svg>
          </div>
          <h4 class="font-bold text-slate-800 text-base">Update My Info</h4>
        </div>

        <div class="relative">
          <span class="absolute left-3.5 top-1/2 -translate-y-1/2 text-indigo-500">
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path stroke-linecap="round" d="M5 20a7 7 0 0 1 14 0"/></svg>
          </span>
          <input id="profNameInput" class="input pl-10 bg-slate-50/80" name="name" value="${esc(user.name)}" placeholder="Full Name" required />
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div class="relative">
            <span class="absolute left-3.5 top-1/2 -translate-y-1/2 text-indigo-500">
              <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M22 16.92v3a2 2 0 0 1-2.18 2A19.8 19.8 0 0 1 3.1 5.18 2 2 0 0 1 5.08 3h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.8a2 2 0 0 1-.45 2.11L9 10.91a16 16 0 0 0 4.09 4.09l1.28-1.33a2 2 0 0 1 2.11-.45c.9.34 1.84.58 2.8.7A2 2 0 0 1 22 16.92Z"/></svg>
            </span>
            <input class="input pl-10 bg-slate-50/80" name="phone" value="${esc(profile?.phone)}" placeholder="Phone" />
          </div>
          <div class="relative">
            <span class="absolute left-3.5 top-1/2 -translate-y-1/2 text-indigo-500">
              <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 3 2 8l10 5 10-5-10-5Z"/></svg>
            </span>
            <input class="input pl-10 bg-slate-50/80" name="semester" type="number" min="1" max="8" value="${profile?.semester ?? 1}" placeholder="Semester" />
          </div>
        </div>

        <div class="relative">
          <span class="absolute left-3.5 top-1/2 -translate-y-1/2 text-indigo-500">
            <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 21s-7-5.68-7-11a7 7 0 1 1 14 0c0 5.32-7 11-7 11Z"/><circle cx="12" cy="10" r="2.5"/></svg>
          </span>
          <input class="input pl-10 bg-slate-50/80" name="address" value="${esc(profile?.address)}" placeholder="Address" />
        </div>

        <button class="btn inline-flex items-center gap-2 shadow-lg shadow-blue-500/25">
          <span>💾</span><span>Save Profile</span>
        </button>
      </form>
    </div>

    <!-- Right Column: Change Password Card + Decorative Campus Silhouette -->
    <div class="lg:col-span-5 space-y-5">
      <div class="card p-0 overflow-hidden">
        <div class="relative bg-gradient-to-r from-indigo-600 via-blue-600 to-violet-600 px-5 py-4 text-white flex items-center justify-between">
          <div class="flex items-center gap-2.5">
            <div class="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center">
              <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
            </div>
            <h3 class="font-bold text-base">Change Password</h3>
          </div>
          <svg class="w-12 h-12 anim-float drop-shadow-lg shrink-0" viewBox="0 0 48 48" fill="none">
            <path d="M24 4 8 11v11c0 10.5 6.8 19.6 16 22 9.2-2.4 16-11.5 16-22V11L24 4Z" fill="#60a5fa" stroke="#ffffff" stroke-width="2"/>
            <rect x="17" y="21" width="14" height="11" rx="2.5" fill="#ffffff"/>
            <path d="M20 21v-3a4 4 0 0 1 8 0v3" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round"/>
            <circle cx="24" cy="26.5" r="1.5" fill="#2563eb"/>
          </svg>
        </div>

        <form id="pw" class="p-5 space-y-3.5">
          <p class="text-xs text-slate-500">Keep your Smart Campus account secure with a strong password.</p>
          <div class="relative">
            <span class="absolute left-3.5 top-1/2 -translate-y-1/2 text-indigo-500 z-10 pointer-events-none">
              <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
            </span>
            <input class="input pl-10 bg-slate-50/80" type="password" name="currentPassword" placeholder="Current password" required />
          </div>
          <div class="relative">
            <span class="absolute left-3.5 top-1/2 -translate-y-1/2 text-indigo-500 z-10 pointer-events-none">
              <svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></svg>
            </span>
            <input class="input pl-10 bg-slate-50/80" type="password" name="newPassword" minlength="6" placeholder="New password (min 6 characters)" required />
          </div>
          <button class="btn inline-flex items-center gap-2 shadow-lg shadow-indigo-500/25">
            <span>🔄</span><span>Change Password</span>
          </button>
        </form>
      </div>

      <!-- Soft Campus Illustration Card -->
      <div class="hidden lg:flex items-center justify-center rounded-2xl p-4 bg-gradient-to-b from-transparent to-indigo-100/40 select-none pointer-events-none">
        <svg class="w-full max-w-xs h-32 opacity-75" viewBox="0 0 320 130" fill="none">
          <path d="M16 118 H304" stroke="#cbd5e1" stroke-width="2" stroke-linecap="round"/>
          <rect x="75" y="54" width="170" height="64" rx="4" fill="#dbeafe"/>
          <rect x="128" y="34" width="64" height="84" rx="3" fill="#bfdbfe"/>
          <path d="M122 36 160 16 198 36 Z" fill="#93c5fd"/>
          <rect x="148" y="88" width="24" height="30" rx="2" fill="#818cf8"/>
          <rect x="88" y="68" width="14" height="18" rx="2" fill="#ffffff"/>
          <rect x="108" y="68" width="14" height="18" rx="2" fill="#ffffff"/>
          <rect x="198" y="68" width="14" height="18" rx="2" fill="#ffffff"/>
          <rect x="218" y="68" width="14" height="18" rx="2" fill="#ffffff"/>
          <circle cx="42" cy="84" r="20" fill="#c7d2fe"/>
          <rect x="39" y="96" width="6" height="22" fill="#94a3b8"/>
          <circle cx="278" cy="84" r="20" fill="#c7d2fe"/>
          <rect x="275" y="96" width="6" height="22" fill="#94a3b8"/>
        </svg>
      </div>
    </div>
  </div>`;

  if (typeof enhancePasswordInputs === "function") enhancePasswordInputs(main);

  document.getElementById("editProfileBtn")?.addEventListener("click", () => {
    const input = document.getElementById("profNameInput");
    input?.scrollIntoView({ behavior: "smooth", block: "center" });
    setTimeout(() => input?.focus(), 260);
  });

  document.getElementById("prof").onsubmit = async (e) => {
    e.preventDefault();
    try {
      const r = await api("/auth/me", { method: "PUT", body: Object.fromEntries(new FormData(e.target)) });
      const saved = getUser();
      if (saved && r.user) {
        saved.name = r.user.name;
        localStorage.setItem("user", JSON.stringify(saved));
      }
      toast("Profile updated");
      setTimeout(() => location.reload(), 500);
    } catch (err) {
      toast(err.message, false);
    }
  };

  document.getElementById("pw").onsubmit = async (e) => {
    e.preventDefault();
    try {
      const r = await api("/auth/change-password", { method: "PUT", body: formData(e.target) });
      toast(r.message);
      e.target.reset();
    } catch (err) {
      toast(err.message, false);
    }
  };
})().catch((e) => toast(e.message, false));
