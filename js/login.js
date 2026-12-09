const u = getUser();
if (u && localStorage.getItem("token")) window.location.href = `pages/${u.role}/dashboard.html`;

document.getElementById("loginForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const msg = document.getElementById("msg");
  msg.textContent = "";
  try {
    const data = await api("/auth/login", { method: "POST", body: Object.fromEntries(new FormData(e.target)) });
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));
    window.location.href = `pages/${data.user.role}/dashboard.html`;
  } catch (err) {
    msg.textContent = err.message === "Failed to fetch"
      ? "Unable to connect to the server. Check that the backend is running."
      : err.message;
  }
});
