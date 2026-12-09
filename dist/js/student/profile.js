const main = document.getElementById("main");
(async () => {
  const { user, profile } = await api("/auth/me");
  const rows = [
    ["Name", user.name],
    ["Email", user.email],
    ["Roll", profile?.roll],
    ["Department", profile?.department?.name],
    ["Semester", profile?.semester],
    ["Phone", profile?.phone],
    ["Address", profile?.address],
  ];
  main.innerHTML = `<div class="grid lg:grid-cols-2 gap-6">
  <div class="card"><h3 class="font-bold mb-4">Profile Information</h3>
    ${rows.map(([k, v]) => `<div class="flex py-2 border-b last:border-0"><span class="w-32 text-slate-500 text-sm">${k}</span><span class="font-medium">${esc(v ?? "-")}</span></div>`).join("")}
    <form id="prof" class="space-y-3 mt-5 pt-4 border-t">
      <h4 class="font-bold text-sm text-slate-700">Update My Info</h4>
      <input class="input" name="name" value="${esc(user.name)}" placeholder="Full Name" required />
      <div class="grid grid-cols-2 gap-2">
        <input class="input" name="phone" value="${esc(profile?.phone)}" placeholder="Phone" />
        <input class="input" name="semester" type="number" min="1" max="8" value="${profile?.semester ?? 1}" placeholder="Semester" />
      </div>
      <input class="input" name="address" value="${esc(profile?.address)}" placeholder="Address" />
      <button class="btn">Save Profile</button>
    </form>
  </div>
  <form id="pw" class="card space-y-3 h-fit"><h3 class="font-bold">Change Password</h3>
    <input class="input" type="password" name="currentPassword" placeholder="Current password" required />
    <input class="input" type="password" name="newPassword" minlength="6" placeholder="New password (min 6)" required />
    <button class="btn">Change Password</button></form></div>`;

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
    try { const r = await api("/auth/change-password", { method: "PUT", body: formData(e.target) }); toast(r.message); e.target.reset(); }
    catch (err) { toast(err.message, false); }
  };
})().catch((e) => toast(e.message, false));
