const main = document.getElementById("main");
main.classList.add("max-w-[1440px]");
const me = getUser();

let tab = "users";
let users = [];
let logs = [];
let roleFilter = "";
let qFilter = "";
let actionFilter = "";

function renderUsers() {
  return `
    <div class="flex flex-wrap gap-2.5 items-center justify-between mb-4">
      <h3 class="font-bold text-slate-800 text-base">Recent Users (${users.length})</h3>
      <div class="flex flex-wrap gap-2 items-center">
        <input id="uQ" class="input max-w-[190px] py-1.5 min-h-0" placeholder="Search name or email..." value="${esc(qFilter)}" />
        <select id="uRole" class="input max-w-[140px] py-1.5 min-h-0">
          <option value="">All Roles</option>
          <option value="student" ${roleFilter === "student" ? "selected" : ""}>student</option>
          <option value="teacher" ${roleFilter === "teacher" ? "selected" : ""}>teacher</option>
          <option value="admin" ${roleFilter === "admin" ? "selected" : ""}>admin</option>
        </select>
        <button onclick="applyUserFilter()" class="btn-secondary">Filter</button>
      </div>
    </div>
    <div class="overflow-x-auto rounded-2xl border border-slate-100">
      <table class="table">
        <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Status</th><th>Last Login</th><th></th></tr></thead>
        <tbody>
          ${
            users
              .map((u) => {
                const isSelf = String(u._id) === String(me.id);
                const active = u.isActive !== false;
                return `
                  <tr>
                    <td class="font-semibold text-slate-800">${esc(u.name)}</td>
                    <td>${esc(u.email)}</td>
                    <td>
                      <select class="input py-1 text-xs max-w-[120px] min-h-0" ${isSelf ? "disabled" : ""} onchange="changeRole('${u._id}', this.value)">
                        ${["student", "teacher", "admin"].map((r) => `<option ${u.role === r ? "selected" : ""}>${r}</option>`).join("")}
                      </select>
                    </td>
                    <td><span class="badge ${active ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"}">${active ? "Active" : "Inactive"}</span></td>
                    <td class="text-xs text-slate-500">${u.lastLoginAt ? new Date(u.lastLoginAt).toLocaleString() : "-"}</td>
                    <td class="text-right">
                      ${
                        isSelf
                          ? '<span class="text-xs text-slate-400">You</span>'
                          : `<button onclick="toggleActive('${u._id}', ${!active})" class="${active ? "btn-danger" : "text-emerald-600 text-xs font-semibold"}">${active ? "Deactivate" : "Activate"}</button>`
                      }
                    </td>
                  </tr>`;
              })
              .join("") || emptyRow(6, "No users found")
          }
        </tbody>
      </table>
    </div>`;
}

function renderLogs() {
  return `
    <div class="flex flex-wrap gap-2.5 items-center justify-between mb-4">
      <h3 class="font-bold text-slate-800 text-base">Audit Logs (${logs.length})</h3>
      <div class="flex gap-2 items-center">
        <input id="lAct" class="input max-w-[220px] py-1.5 min-h-0" placeholder="Filter action (auth, knowledge)..." value="${esc(actionFilter)}" />
        <button onclick="applyLogFilter()" class="btn-secondary">Filter</button>
      </div>
    </div>
    <div class="overflow-x-auto rounded-2xl border border-slate-100">
      <table class="table">
        <thead><tr><th>Time</th><th>Actor</th><th>Action</th><th>Entity</th><th>IP</th></tr></thead>
        <tbody>
          ${
            logs
              .map(
                (l) => `
                <tr>
                  <td class="text-xs text-slate-500 whitespace-nowrap">${new Date(l.createdAt).toLocaleString()}</td>
                  <td class="text-xs font-medium">${esc(l.actor?.name || "System")} <span class="text-slate-400">(${esc(l.actor?.role || "-")})</span></td>
                  <td><span class="badge bg-indigo-50 text-indigo-800 font-mono">${esc(l.action)}</span></td>
                  <td class="text-xs text-slate-600">${esc(l.entity || "-")}</td>
                  <td class="text-xs text-slate-400">${esc(l.ip || "-")}</td>
                </tr>`
              )
              .join("") || emptyRow(5, "No audit logs yet")
          }
        </tbody>
      </table>
    </div>`;
}

function render() {
  const activeUsers = users.filter((u) => u.isActive !== false).length;
  const inactiveUsers = users.length - activeUsers;
  const adminCount = users.filter((u) => u.role === "admin").length;
  const studentCount = users.filter((u) => u.role === "student").length;
  const teacherCount = users.filter((u) => u.role === "teacher").length;

  const heroSvg = `<svg class="w-44 h-28 anim-float drop-shadow-xl" viewBox="0 0 180 120" fill="none">
    <path d="M90 16 L50 32 V58 C50 82 67 101 90 108 C113 101 130 82 130 58 V32 L90 16 Z" fill="#60a5fa" stroke="#ffffff" stroke-width="2.5"/>
    <rect x="76" y="54" width="28" height="22" rx="4" fill="#ffffff"/>
    <path d="M82 54 V48 A8 8 0 0 1 98 48 V54" stroke="#ffffff" stroke-width="3" stroke-linecap="round"/>
    <circle cx="90" cy="65" r="2.8" fill="#2563eb"/>
  </svg>`;

  main.innerHTML =
    adminHero({
      title: "Users & Audit Management",
      subtitle: "Manage user roles, account status, and monitor security audit logs.",
      ctaLabel: tab === "logs" ? "← Manage Users" : "View Audit Logs →",
      ctaAction: `setTab('${tab === "logs" ? "users" : "logs"}')`,
      svg: heroSvg,
    }) +
    adminKpiRow([
      { label: "Total Users", value: users.length, tone: "blue", icon: "👥" },
      { label: "Active Users", value: activeUsers, tone: "emerald", icon: "✅" },
      { label: "Suspended", value: inactiveUsers, tone: "amber", icon: "⏸️" },
      { label: "Admins", value: adminCount, tone: "violet", icon: "🛡️" },
    ]) +
    `<div class="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
      <div class="card xl:col-span-8">
        <div class="flex gap-2 mb-4">
          <button onclick="setTab('users')" class="${tab === "users" ? "btn" : "btn-secondary"}">User Accounts (${users.length})</button>
          <button onclick="setTab('logs')" class="${tab === "logs" ? "btn" : "btn-secondary"}">Security Audit Logs (${logs.length})</button>
        </div>
        ${tab === "logs" ? renderLogs() : renderUsers()}
      </div>

      <div class="xl:col-span-4 space-y-5">
        ${adminDonutCard("Role Distribution", users.length, "Total", [
          { label: "Students", count: studentCount, color: "#3b82f6" },
          { label: "Teachers", count: teacherCount, color: "#10b981" },
          { label: "Admins", count: adminCount, color: "#f59e0b" },
        ])}
      </div>
    </div>`;
}

async function load() {
  const userParams = new URLSearchParams();
  if (roleFilter) userParams.set("role", roleFilter);
  if (qFilter) userParams.set("q", qFilter);
  const logQuery = actionFilter ? "?action=" + encodeURIComponent(actionFilter) : "";
  [users, logs] = await Promise.all([api("/admin/users?" + userParams.toString()), api("/admin/audit-logs" + logQuery)]);
  render();
}

function setTab(t) {
  tab = t;
  load().catch((e) => toast(e.message, false));
}
function applyUserFilter() {
  qFilter = document.getElementById("uQ").value.trim();
  roleFilter = document.getElementById("uRole").value;
  load().catch((e) => toast(e.message, false));
}
function applyLogFilter() {
  actionFilter = document.getElementById("lAct").value.trim();
  load().catch((e) => toast(e.message, false));
}

async function changeRole(id, role) {
  try {
    await api(`/admin/users/${id}/role`, { method: "PATCH", body: { role } });
    toast("User role updated");
    load();
  } catch (err) {
    toast(err.message, false);
    load();
  }
}

async function toggleActive(id, isActive) {
  try {
    await api(`/admin/users/${id}/active`, { method: "PATCH", body: { isActive } });
    toast(isActive ? "User activated" : "User deactivated");
    load();
  } catch (err) {
    toast(err.message, false);
  }
}

load().catch((e) => toast(e.message, false));
