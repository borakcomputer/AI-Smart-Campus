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

// Shared Admin UI helpers (Hero Banner, KPI Row, Donut Chart, CSV Export)
function adminHero({ title, subtitle, ctaLabel = "", ctaAction = "", secondaryLabel = "", secondaryAction = "", svg = "" }) {
  return `
    <section class="admin-hero relative overflow-hidden text-white p-6 md:px-8 md:py-6 mb-5 reveal-on-load">
      <div class="absolute -right-10 -top-12 w-72 h-72 rounded-full bg-fuchsia-400/20 blur-3xl pointer-events-none"></div>
      <div class="absolute left-1/3 -bottom-16 w-64 h-40 rounded-full bg-cyan-300/20 blur-2xl pointer-events-none"></div>
      <div class="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div class="max-w-xl">
          <h2 class="text-2xl sm:text-[28px] font-extrabold tracking-tight leading-tight">${esc(title)}</h2>
          <p class="text-xs sm:text-sm text-blue-100/90 mt-1.5">${esc(subtitle)}</p>
          ${
            ctaLabel || secondaryLabel
              ? `<div class="flex flex-wrap items-center gap-2.5 mt-4">
                  ${ctaLabel ? `<button type="button" onclick="${ctaAction}" class="px-4 py-2 rounded-full bg-white/20 hover:bg-white/30 border border-white/25 backdrop-blur-sm text-xs sm:text-sm font-bold text-white shadow-sm transition active:scale-95">${esc(ctaLabel)}</button>` : ""}
                  ${secondaryLabel ? `<button type="button" onclick="${secondaryAction}" class="px-4 py-2 rounded-full bg-blue-950/30 hover:bg-blue-950/45 border border-white/20 text-xs sm:text-sm font-semibold text-blue-50 transition active:scale-95">${esc(secondaryLabel)}</button>` : ""}
                </div>`
              : ""
          }
        </div>
        ${svg ? `<div class="hidden sm:flex items-center shrink-0 pr-2">${svg}</div>` : ""}
      </div>
    </section>`;
}

function adminKpiRow(cards) {
  const tints = {
    blue: { card: "from-[#f5f9ff] to-[#e9f2ff] border-blue-200/70", icon: "bg-blue-600 text-white" },
    emerald: { card: "from-[#f4fcf7] to-[#e7f8ef] border-emerald-200/70", icon: "bg-emerald-500 text-white" },
    amber: { card: "from-[#fffbeb] to-[#fef3c7] border-amber-200/70", icon: "bg-amber-500 text-white" },
    violet: { card: "from-[#faf7ff] to-[#f1eaff] border-violet-200/70", icon: "bg-violet-600 text-white" },
    rose: { card: "from-[#fff6f8] to-[#ffebf0] border-rose-200/70", icon: "bg-rose-500 text-white" },
  };
  return `
    <div class="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4 mb-5">
      ${cards
        .map((c, i) => {
          const t = tints[c.tone || "blue"] || tints.blue;
          return `
          <div style="animation-delay:${i * 55}ms" class="kpi-card bg-gradient-to-br ${t.card} p-3.5 sm:p-4 flex items-center gap-3 sm:gap-3.5 reveal-on-load">
            <div class="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl ${t.icon} flex items-center justify-center shrink-0 shadow-sm text-base sm:text-lg">${c.icon}</div>
            <div class="min-w-0">
              <p class="text-xl sm:text-2xl font-bold text-slate-900 leading-none">${c.value}</p>
              <p class="text-[11px] sm:text-xs font-semibold text-slate-600 mt-1.5 truncate">${esc(c.label)}</p>
            </div>
          </div>`;
        })
        .join("")}
    </div>`;
}

function adminDonutCard(title, total, centerLabel, segments) {
  const r = 46;
  const circ = 2 * Math.PI * r;
  const sum = segments.reduce((acc, s) => acc + (Number(s.count) || 0), 0) || 1;
  let offsetAcc = 0;

  const arcs = segments
    .map((s) => {
      const val = Number(s.count) || 0;
      const len = (val / sum) * circ;
      const dashOffset = -offsetAcc;
      offsetAcc += len;
      return `<circle cx="64" cy="64" r="${r}" fill="none" stroke="${s.color}" stroke-width="14"
        stroke-dasharray="${len.toFixed(1)} ${circ.toFixed(1)}" stroke-dashoffset="${dashOffset.toFixed(1)}" class="donut-seg" />`;
    })
    .join("");

  return `
    <div class="card flex flex-col justify-between h-full">
      <h3 class="font-bold text-slate-800 text-base mb-3">${esc(title)}</h3>
      <div class="flex items-center justify-center my-2">
        <div class="relative w-36 h-36 flex items-center justify-center">
          <svg class="w-36 h-36 -rotate-90" viewBox="0 0 128 128">
            <circle cx="64" cy="64" r="${r}" fill="none" stroke="#e2e8f0" stroke-width="14"/>
            ${arcs}
          </svg>
          <div class="absolute inset-0 flex flex-col items-center justify-center text-center">
            <p class="text-2xl font-extrabold text-slate-800 leading-none">${total}</p>
            <span class="text-[11px] font-medium text-slate-500 mt-1">${esc(centerLabel)}</span>
          </div>
        </div>
      </div>
      <div class="space-y-2 mt-3 pt-3 border-t border-slate-100">
        ${segments
          .map((s) => {
            const pct = Math.round(((Number(s.count) || 0) / sum) * 100);
            return `<div class="flex items-center justify-between text-xs">
              <span class="flex items-center gap-2 text-slate-600 font-medium">
                <span class="w-2.5 h-2.5 rounded-full shrink-0" style="background:${s.color}"></span>
                <span class="truncate max-w-[130px]">${esc(s.label)}</span>
              </span>
              <span class="font-bold text-slate-800">${pct}%</span>
            </div>`;
          })
          .join("")}
      </div>
    </div>`;
}

function adminExportCsv(filename, headers, rows) {
  const escapeCell = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const csv = [headers.map(escapeCell).join(","), ...rows.map((r) => r.map(escapeCell).join(","))].join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
  toast(`Exported ${filename}`);
}

