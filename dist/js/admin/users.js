const main = document.getElementById("main");
const me = getUser();

let tab = "users";
let users = [];
let logs = [];
let roleFilter = "";
let qFilter = "";
let actionFilter = "";

function renderUsers() {
  return `
    <div class="card mb-4 flex flex-wrap gap-3 items-center">
      <input id="uQ" class="input max-w-xs" placeholder="Search name or email..." value="${esc(qFilter)}" />
      <select id="uRole" class="input max-w-[160px]">
        <option value="">All Roles</option>
        <option value="student" ${roleFilter === "student" ? "selected" : ""}>student</option>
        <option value="teacher" ${roleFilter === "teacher" ? "selected" : ""}>teacher</option>
        <option value="admin" ${roleFilter === "admin" ? "selected" : ""}>admin</option>
      </select>
      <button onclick="applyUserFilter()" class="btn-secondary">Filter</button>
    </div>
    <div class="card p-0 overflow-x-auto">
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
                    <td class="font-medium">${esc(u.name)}</td>
                    <td>${esc(u.email)}</td>
                    <td>
                      <select class="input py-1 text-xs max-w-[120px]" ${isSelf ? "disabled" : ""} onchange="changeRole('${u._id}', this.value)">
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
    <div class="card mb-4 flex flex-wrap gap-3 items-center">
      <input id="lAct" class="input max-w-xs" placeholder="Filter action (e.g. auth, knowledge, complaint)..." value="${esc(actionFilter)}" />
      <button onclick="applyLogFilter()" class="btn-secondary">Filter</button>
    </div>
    <div class="card p-0 overflow-x-auto">
      <table class="table">
        <thead><tr><th>Time</th><th>Actor</th><th>Action</th><th>Entity</th><th>IP</th></tr></thead>
        <tbody>
          ${
            logs
              .map(
                (l) => `
                <tr>
                  <td class="text-xs text-slate-500 whitespace-nowrap">${new Date(l.createdAt).toLocaleString()}</td>
                  <td class="text-xs">${esc(l.actor?.name || "System")} <span class="text-slate-400">(${esc(l.actor?.role || "-")})</span></td>
                  <td><span class="badge bg-slate-100 text-slate-800 font-mono">${esc(l.action)}</span></td>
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
  main.innerHTML = `
    <div class="flex gap-2 mb-5">
      <button onclick="setTab('users')" class="${tab === "users" ? "btn" : "btn-secondary"}">User Accounts (${users.length})</button>
      <button onclick="setTab('logs')" class="${tab === "logs" ? "btn" : "btn-secondary"}">Security Audit Logs</button>
    </div>
    ${tab === "logs" ? renderLogs() : renderUsers()}`;
}

async function load() {
  if (tab === "logs") {
    const p = actionFilter ? "?action=" + encodeURIComponent(actionFilter) : "";
    logs = await api("/admin/audit-logs" + p);
  } else {
    const params = new URLSearchParams();
    if (roleFilter) params.set("role", roleFilter);
    if (qFilter) params.set("q", qFilter);
    users = await api("/admin/users?" + params.toString());
  }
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
