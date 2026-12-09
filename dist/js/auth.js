function getUser() {
  try { return JSON.parse(localStorage.getItem("user")); } catch { return null; }
}
function logout() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  if (typeof API_URL !== "undefined") {
    fetch(API_URL + "/auth/logout", { method: "POST", credentials: "include" }).catch(() => {});
  }
  window.location.href = ROOT + "index.html";
}
// Call on each protected page: requireRole("admin")
function requireRole(role) {
  const user = getUser();
  if (!user || !localStorage.getItem("token")) return logout();
  if (user.role !== role) window.location.href = ROOT + `pages/${user.role}/dashboard.html`;
  return user;
}
