const u = getUser();
if (u && localStorage.getItem("token")) window.location.href = `pages/${u.role}/dashboard.html`;

(async () => {
  try {
    const depts = await api("/departments/public");
    document.getElementById("deptSelect").innerHTML =
      '<option value="">Choose a department (optional)</option>' +
      options(depts, (d) => `${d.name} (${d.code})`);
  } catch { /* optional if offline */ }
})();

document.getElementById("registerForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const msg = document.getElementById("msg");
  msg.className = "text-sm text-center text-rose-600";
  msg.textContent = "";
  try {
    const body = formData(e.target);
    await api("/auth/register", { method: "POST", body });
    msg.className = "text-sm text-center text-emerald-600 font-semibold";
    msg.textContent = "Account created. Redirecting to sign in...";
    setTimeout(() => { window.location.href = "index.html"; }, 1200);
  } catch (err) {
    msg.textContent = err.message === "Failed to fetch" ? "Cannot reach the server. Is the backend running?" : err.message;
  }
});
