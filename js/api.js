// Small helper to call the backend with the saved JWT token (or httpOnly cookie)
async function api(path, options = {}) {
  const token = localStorage.getItem("token");
  const isFormData = typeof FormData !== "undefined" && options.body instanceof FormData;
  const headers = {
    ...(isFormData ? {} : { "Content-Type": "application/json" }),
    ...(token ? { Authorization: "Bearer " + token } : {}),
    ...(options.headers || {}),
  };

  const res = await fetch(API_URL + path, {
    ...options,
    ...(window.location.protocol !== "file:" ? { credentials: "include" } : {}),
    headers,
    body: isFormData ? options.body : options.body ? JSON.stringify(options.body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && !path.startsWith("/auth/login")) {
    logout();
    throw new Error("Session expired");
  }
  if (!res.ok) throw new Error(data.message || "Request failed");
  return data;
}
