// Shared UI helpers + smooth counter & progress animations
function toast(msg, ok = true) {
  const t = document.createElement("div");
  t.className = `toast-enter relative overflow-hidden fixed bottom-5 right-5 z-50 px-4 py-3 rounded-xl shadow-2xl text-white text-sm flex items-center gap-2 ${
    ok ? "bg-emerald-600" : "bg-rose-600"
  }`;
  const text = document.createElement("span");
  text.textContent = (ok ? "✓ " : "⚠ ") + msg;
  const bar = document.createElement("span");
  bar.className = "toast-progress";
  t.append(text, bar);
  document.body.appendChild(t);
  setTimeout(() => {
    t.classList.remove("toast-enter");
    t.classList.add("toast-exit");
    setTimeout(() => t.remove(), 260);
  }, 2800);
}

function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}

function options(list, labelFn, selected = "") {
  return list.map((x) => `<option value="${x._id}" ${x._id === selected ? "selected" : ""}>${esc(labelFn(x))}</option>`).join("");
}

function emptyRow(cols, text = "No records available yet.") {
  return `<tr><td colspan="${cols}" class="p-6 text-center text-slate-400">${text}</td></tr>`;
}

function formData(form) {
  const d = Object.fromEntries(new FormData(form));
  Object.keys(d).forEach((k) => d[k] === "" && delete d[k]);
  return d;
}

// Smooth count-up animation for KPI stat cards across dashboards
function animateDynamicNumbers(root) {
  if (!root) return;
  const targets = root.querySelectorAll("p.text-2xl.font-bold, p.text-3xl.font-bold, p.text-4xl.font-bold");
  targets.forEach((el) => {
    if (el.dataset.counted) return;
    const raw = el.textContent.trim();
    const match = raw.match(/^(\d+(?:\.\d+)?)(%?)$/);
    if (!match) return;
    const end = parseFloat(match[1]);
    const suffix = match[2];
    const decimals = match[1].includes(".") ? match[1].split(".")[1].length : 0;
    el.dataset.counted = "1";
    if (end === 0) return;

    const startTime = performance.now();
    const duration = 650;
    function step(now) {
      const p = Math.min(1, (now - startTime) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      const val = end * eased;
      el.textContent = (decimals ? val.toFixed(decimals) : Math.round(val)) + suffix;
      if (p < 1) requestAnimationFrame(step);
      else el.textContent = raw;
    }
    requestAnimationFrame(step);
  });
}

document.addEventListener("DOMContentLoaded", () => {
  const bar = document.createElement("div");
  bar.className = "page-progress";
  document.body.appendChild(bar);
  setTimeout(() => bar.remove(), 400);

  const mainEl = document.getElementById("main");
  if (mainEl && typeof MutationObserver !== "undefined") {
    animateDynamicNumbers(mainEl);
    new MutationObserver(() => {
      animateDynamicNumbers(mainEl);
      setupScrollReveal(mainEl);
      setupButtonRipples(mainEl);
    }).observe(mainEl, { childList: true, subtree: true });
  }

  setupScrollReveal(document);
  setupButtonRipples(document);
});

let scrollRevealObserver;

function setupScrollReveal(root) {
  if (!root) return;
  root.querySelectorAll(".table tbody tr").forEach((row, index) => {
    if (!row.classList.contains("reveal-on-scroll")) {
      row.classList.add("reveal-on-scroll");
      row.style.transitionDelay = `${Math.min(index * 45, 360)}ms`;
    }
  });

  if (typeof IntersectionObserver === "undefined") {
    root.querySelectorAll(".reveal-on-scroll").forEach((el) => el.classList.add("is-visible"));
    return;
  }

  if (!scrollRevealObserver) {
    scrollRevealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -20px" });
  }

  root.querySelectorAll(".reveal-on-scroll:not(.is-visible)").forEach((el) => {
    scrollRevealObserver.observe(el);
  });
}

function setupButtonRipples(root) {
  root.querySelectorAll(".btn, .btn-secondary").forEach((button) => {
    if (button.dataset.rippleReady) return;
    button.dataset.rippleReady = "1";
    button.style.position = "relative";
    button.style.overflow = "hidden";
    button.addEventListener("pointerdown", (event) => {
      if (button.disabled) return;
      const rect = button.getBoundingClientRect();
      const ripple = document.createElement("span");
      ripple.className = "ripple";
      ripple.style.left = `${event.clientX - rect.left}px`;
      ripple.style.top = `${event.clientY - rect.top}px`;
      button.appendChild(ripple);
      setTimeout(() => ripple.remove(), 600);
    });
  });
}

