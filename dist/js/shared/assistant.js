const main = document.getElementById("main");
main.classList.add("max-w-[1440px]");
const user = getUser();

let conversations = [];
let activeConv = null;
let feedbackMap = {};
let sending = false;
let showHistory = user.role !== "student";

const SAMPLE_PROMPTS =
  user.role === "student"
    ? [
        { label: "Check my attendance", icon: "✅", query: "অ্যাটেনডেন্স কমপক্ষে কত শতাংশ থাকতে হবে?" },
        { label: "View routine", icon: "🗓️", query: "ক্লাস রুটিন ও নোটিশ কোথায় দেখা যাবে?" },
        { label: "Show my results", icon: "📊", query: "পরীক্ষার রেজাল্ট ও CGPA হিসাব হয় কীভাবে?" },
        { label: "Any notice?", icon: "📢", query: "কলেজের অফিস সময় ও যোগাযোগের তথ্য কী?" },
      ]
    : user.role === "admin"
    ? [
        { label: "Add a new student", icon: "🎓", query: "নতুন শিক্ষার্থী কীভাবে রেজিস্ট্রেশন বা ভর্তি হবে?" },
        { label: "Check results", icon: "📊", query: "পরীক্ষার রেজাল্ট ও CGPA হিসাব হয় কীভাবে?" },
        { label: "Publish a notice", icon: "📢", query: "ক্লাস রুটিন ও নোটিশ কোথায় দেখা যাবে?" },
        { label: "Attendance policy", icon: "✅", query: "অ্যাটেনডেন্স কমপক্ষে কত শতাংশ থাকতে হবে?" },
        { label: "System help", icon: "❓", query: "কলেজের অফিস সময় ও যোগাযোগের তথ্য কী?" },
      ]
    : [
        { label: "পরীক্ষার রেজাল্ট ও CGPA হিসাব হয় কীভাবে?", icon: "📊", query: "পরীক্ষার রেজাল্ট ও CGPA হিসাব হয় কীভাবে?" },
        { label: "অ্যাটেনডেন্স কমপক্ষে কত শতাংশ থাকতে হবে?", icon: "✅", query: "অ্যাটেনডেন্স কমপক্ষে কত শতাংশ থাকতে হবে?" },
        { label: "ক্লাস রুটিন ও নোটিশ কোথায় দেখা যাবে?", icon: "🗓️", query: "ক্লাস রুটিন ও নোটিশ কোথায় দেখা যাবে?" },
        { label: "কলেজের অফিস সময় ও যোগাযোগের তথ্য কী?", icon: "🏛️", query: "কলেজের অফিস সময় ও যোগাযোগের তথ্য কী?" },
      ];

function formatText(text) {
  return esc(text)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\n/g, "<br>");
}

function renderMessages() {
  const msgs = activeConv?.messages || [];
  if (!msgs.length) {
    return `
      <div class="h-full flex flex-col lg:flex-row items-center justify-center gap-6 sm:gap-8 py-4 sm:py-6 px-2 sm:px-6">
        <div class="flex flex-col sm:flex-row items-center gap-4 sm:gap-5 max-w-md text-center sm:text-left">
          <!-- Animated Cute Floating Robot -->
          <div class="shrink-0 relative">
            <svg class="w-24 h-28 sm:w-36 sm:h-40 anim-float drop-shadow-xl" viewBox="0 0 150 165" fill="none">
              <defs>
                <linearGradient id="botBody" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="100%" stop-color="#dbeafe"/></linearGradient>
                <linearGradient id="botVisor" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1e1b4b"/><stop offset="100%" stop-color="#312e81"/></linearGradient>
              </defs>
              <ellipse cx="75" cy="152" rx="40" ry="7" fill="#6366f1" fill-opacity="0.18"/>
              <path d="M75 18 V32" stroke="#60a5fa" stroke-width="4" stroke-linecap="round"/>
              <circle cx="75" cy="14" r="7" fill="#38bdf8"/>
              <!-- Head -->
              <rect x="32" y="32" width="86" height="58" rx="26" fill="url(#botBody)" stroke="#bfdbfe" stroke-width="2"/>
              <rect x="44" y="44" width="62" height="34" rx="14" fill="url(#botVisor)"/>
              <circle cx="62" cy="60" r="5" fill="#38bdf8"/>
              <circle cx="88" cy="60" r="5" fill="#38bdf8"/>
              <path d="M68 69 Q75 74 82 69" stroke="#60a5fa" stroke-width="2.5" stroke-linecap="round"/>
              <!-- Ears -->
              <rect x="22" y="50" width="10" height="22" rx="5" fill="#6366f1"/>
              <rect x="118" y="50" width="10" height="22" rx="5" fill="#6366f1"/>
              <!-- Torso & Arms -->
              <path d="M46 95 C46 88 54 85 75 85 C96 85 104 88 104 95 L98 134 C96 140 88 143 75 143 C62 143 54 140 52 134 Z" fill="url(#botBody)" stroke="#bfdbfe" stroke-width="2"/>
              <circle cx="75" cy="112" r="9" fill="#6366f1" fill-opacity="0.2" stroke="#6366f1" stroke-width="2"/>
              <path d="M44 102 C30 98 22 86 24 76" stroke="#c7d2fe" stroke-width="9" stroke-linecap="round"/>
              <path d="M106 102 C118 106 124 114 122 122" stroke="#c7d2fe" stroke-width="9" stroke-linecap="round"/>
            </svg>
          </div>
          <div class="space-y-2.5">
            <div class="bg-white border border-indigo-100 rounded-2xl rounded-bl-sm px-5 py-3.5 shadow-md shadow-indigo-500/10">
              <p class="text-base sm:text-lg font-bold text-indigo-700">Hello!</p>
              <p class="text-xs sm:text-sm font-medium text-slate-600 mt-0.5">How can I help you today?</p>
            </div>
            <div class="inline-flex items-center px-3.5 py-2 rounded-full bg-indigo-100/70">
              <span class="typing-dots"><span></span><span></span><span></span></span>
            </div>
          </div>
        </div>

        <div class="w-full max-w-xs space-y-2.5">
          ${SAMPLE_PROMPTS.map(
            (p) => `<button type="button" onclick="askSample('${esc(p.query)}')" class="w-full flex items-center gap-3 px-4 py-3 rounded-2xl bg-white/90 hover:bg-white border border-indigo-100 hover:border-indigo-300 shadow-sm hover:shadow-md text-left text-xs sm:text-sm font-semibold text-slate-700 hover:text-indigo-700 transition">
              <span class="w-7 h-7 rounded-xl bg-indigo-50 flex items-center justify-center shrink-0">${p.icon}</span>
              <span class="truncate">${esc(p.label)}</span>
            </button>`
          ).join("")}
        </div>
      </div>`;
  }

  return msgs
    .map((m) => {
      const isUser = m.role === "user";
      const rating = feedbackMap[String(m._id)] || "";
      const sourcesHtml =
        !isUser && Array.isArray(m.sources) && m.sources.length
          ? `<div class="mt-2 pt-2 border-t border-slate-200/70">
              <p class="text-[11px] font-semibold text-slate-500 mb-1">Sources (Approved):</p>
              <div class="flex flex-wrap gap-1.5">
                ${m.sources
                  .map(
                    (s) => `<span class="badge bg-blue-50 text-blue-800 border border-blue-200" title="${esc(s.sourceReference || "")}">📄 ${esc(s.title)}${s.sourceReference ? ` (${esc(s.sourceReference)})` : ""}</span>`
                  )
                  .join("")}
              </div>
            </div>`
          : "";
      const feedbackHtml =
        !isUser && m._id
          ? `<div class="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-400">
              <span>উত্তরটি কি সহায়ক ছিল?</span>
              <button type="button" onclick="sendFeedback('${m._id}','up')" class="px-2 py-0.5 rounded border ${rating === "up" ? "bg-emerald-100 border-emerald-400 text-emerald-700" : "hover:bg-slate-100"}">👍 Helpful</button>
              <button type="button" onclick="sendFeedback('${m._id}','down')" class="px-2 py-0.5 rounded border ${rating === "down" ? "bg-rose-100 border-rose-400 text-rose-700" : "hover:bg-slate-100"}">👎 Not helpful</button>
            </div>`
          : "";

      return `
        <div class="flex ${isUser ? "justify-end" : "justify-start"}">
          <div class="max-w-[90%] sm:max-w-[78%] break-words rounded-2xl px-3.5 sm:px-4 py-3 text-sm ${
            isUser
              ? "bg-blue-600 text-white rounded-br-sm"
              : m.fallback
              ? "bg-amber-50 border border-amber-200 text-slate-800 rounded-bl-sm"
              : "bg-slate-100 text-slate-800 rounded-bl-sm"
          }">
            <div class="leading-relaxed">${formatText(m.content)}</div>
            ${sourcesHtml}
            ${feedbackHtml}
          </div>
        </div>`;
    })
    .join("");
}

function toggleHistoryPanel() {
  showHistory = !showHistory;
  render();
}

function render() {
  const isAdmin = user.role === "admin";
  const isTeacher = user.role === "teacher";
  const showBanner = isAdmin || isTeacher;
  const adminHeroHtml =
    showBanner && typeof adminHero === "function"
      ? adminHero({
          title: "AI Assistant",
          subtitle: "Your smart helper for Smart Campus — grounded in approved records.",
          ctaLabel: "+ Start Chat →",
          ctaAction: "startNewChat()",
          svg: `<svg class="w-40 h-28 anim-float drop-shadow-xl" viewBox="0 0 150 130" fill="none">
            <path d="M75 10 V22" stroke="#60a5fa" stroke-width="4" stroke-linecap="round"/><circle cx="75" cy="8" r="6" fill="#38bdf8"/>
            <rect x="34" y="22" width="82" height="52" rx="22" fill="#ffffff"/><rect x="44" y="32" width="62" height="32" rx="12" fill="#1e1b4b"/>
            <circle cx="62" cy="48" r="4.5" fill="#38bdf8"/><circle cx="88" cy="48" r="4.5" fill="#38bdf8"/>
            <path d="M48 78 H102 L96 116 H54 Z" fill="#e0e7ff"/>
            <circle cx="75" cy="96" r="8" fill="#4f46e5"/>
          </svg>`,
        })
      : "";

  const quickCardColors = [
    "bg-blue-50/90 hover:bg-blue-100/80 text-blue-900 border-blue-100",
    "bg-violet-50/90 hover:bg-violet-100/80 text-violet-900 border-violet-100",
    "bg-amber-50/90 hover:bg-amber-100/80 text-amber-900 border-amber-100",
    "bg-emerald-50/90 hover:bg-emerald-100/80 text-emerald-900 border-emerald-100",
    "bg-rose-50/90 hover:bg-rose-100/80 text-rose-900 border-rose-100",
  ];

  main.innerHTML =
    adminHeroHtml +
    `<div class="grid ${showHistory || showBanner ? "lg:grid-cols-12" : "lg:grid-cols-1"} gap-5 items-stretch">
      ${
        showBanner
          ? `<div class="lg:col-span-4 space-y-4 flex flex-col">
              <div class="card">
                <h3 class="font-bold text-slate-800 text-base mb-3 flex items-center gap-2"><span class="text-amber-500">⚡</span> Quick Questions</h3>
                <div class="space-y-2.5">
                  ${SAMPLE_PROMPTS.map(
                    (p, idx) => `<button type="button" onclick="askSample('${esc(p.query)}')" class="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-2xl border ${quickCardColors[idx % quickCardColors.length]} text-left text-xs sm:text-sm font-semibold transition">
                      <span class="w-8 h-8 rounded-xl bg-white shadow-sm flex items-center justify-center shrink-0">${p.icon}</span>
                      <span class="truncate">${esc(p.label)}</span>
                    </button>`
                  ).join("")}
                </div>
              </div>
              ${
                showHistory
                  ? `<div class="card p-4 flex-1 flex flex-col max-h-[42vh] lg:max-h-[340px]">
                      <div class="flex items-center justify-between mb-2">
                        <p class="text-xs font-bold text-slate-500 uppercase">Recent Chats (${conversations.length})</p>
                        <button type="button" onclick="startNewChat()" class="text-xs font-semibold text-blue-600">+ New</button>
                      </div>
                      <div class="flex-1 overflow-y-auto space-y-1">
                        ${
                          conversations.length
                            ? conversations
                                .map(
                                  (c) => `<div class="flex items-center justify-between gap-1 rounded-lg px-2.5 py-2 text-xs cursor-pointer ${
                                    activeConv?._id === c._id ? "bg-blue-50 text-blue-800 font-semibold" : "hover:bg-slate-50 text-slate-700"
                                  }">
                                    <button type="button" onclick="openConversation('${c._id}')" class="text-left truncate flex-1">${esc(c.title)}</button>
                                    <button type="button" onclick="deleteConversation('${c._id}')" class="text-slate-400 hover:text-rose-600 px-1" title="Delete">✕</button>
                                  </div>`
                                )
                                .join("")
                            : '<p class="text-xs text-slate-400 py-4 text-center">No chat history yet</p>'
                        }
                      </div>
                    </div>`
                  : ""
              }
            </div>`
          : showHistory
          ? `<div class="card p-4 lg:col-span-3 flex flex-col max-h-[42vh] lg:max-h-[76vh]">
              <button onclick="startNewChat()" class="btn w-full mb-3">+ New Chat</button>
              <p class="text-xs font-semibold text-slate-400 uppercase mb-2">Recent Chats</p>
              <div class="flex-1 overflow-y-auto space-y-1.5">
                ${
                  conversations.length
                    ? conversations
                        .map(
                          (c) => `
                      <div class="flex items-center justify-between gap-1 rounded-lg px-2.5 py-2 text-xs cursor-pointer ${
                        activeConv?._id === c._id ? "bg-blue-50 text-blue-800 font-semibold" : "hover:bg-slate-50 text-slate-700"
                      }">
                        <button type="button" onclick="openConversation('${c._id}')" class="text-left truncate flex-1">${esc(c.title)}</button>
                        <button type="button" onclick="deleteConversation('${c._id}')" class="text-slate-400 hover:text-rose-600 px-1" title="Delete">✕</button>
                      </div>`
                        )
                        .join("")
                    : '<p class="text-xs text-slate-400 py-4 text-center">No chat history yet</p>'
                }
              </div>
            </div>`
          : ""
      }

      <div class="card p-0 ${showBanner ? "lg:col-span-8" : showHistory ? "lg:col-span-9" : ""} flex flex-col min-h-[430px] h-[calc(100dvh-11.5rem)] sm:h-[72vh] bg-gradient-to-b from-white via-indigo-50/25 to-blue-50/40 overflow-hidden">
        <div class="px-3.5 sm:px-5 py-3 sm:py-3.5 border-b border-slate-200/70 bg-white/80 backdrop-blur-sm flex items-center justify-between gap-2 sm:gap-3">
          <div class="flex items-center gap-2.5 min-w-0">
            <div class="w-8 h-8 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">🤖</div>
            <div class="min-w-0">
              <h2 class="font-bold text-slate-800 truncate text-sm sm:text-base">${esc(activeConv?.title || "Chat with AI Assistant")}</h2>
              <p class="text-[11px] text-slate-400 truncate">Grounded in approved campus records</p>
            </div>
          </div>
          <div class="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <span class="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-semibold">
              <span class="w-2 h-2 rounded-full bg-emerald-500"></span> Online
            </span>
            <button type="button" onclick="toggleHistoryPanel()" class="btn-secondary text-xs px-2.5 sm:px-3">🕘 <span class="hidden xs:inline">History</span> (${conversations.length})</button>
            <button type="button" onclick="startNewChat()" class="px-2.5 sm:px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-semibold transition">+ New</button>
          </div>
        </div>
        <div id="chatBox" class="flex-1 overflow-y-auto p-3.5 sm:p-5 space-y-4">
          ${renderMessages()}
          ${sending ? '<div class="flex justify-start"><div class="bg-white border border-indigo-100 text-slate-600 text-sm px-4 py-3 rounded-2xl flex items-center gap-2 shadow-sm"><span class="typing-dots"><span></span><span></span><span></span></span><span>তথ্য যাচাই করে উত্তর তৈরি হচ্ছে...</span></div></div>' : ""}
        </div>
        <form id="chatForm" class="p-3 sm:p-4 border-t border-slate-200/70 bg-white/85 flex items-center gap-2">
          <input id="qInput" class="input min-w-0 rounded-full flex-1 bg-slate-50/90 px-4 sm:px-5" maxlength="1000" placeholder="Type your question (বাংলা বা ইংরেজিতে প্রশ্ন লিখুন)..." required ${sending ? "disabled" : ""} />
          <button class="w-11 h-11 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-lg shadow-indigo-500/25 hover:brightness-110 active:scale-95 transition shrink-0" aria-label="Send message" ${sending ? "disabled" : ""}>
            <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path stroke-linecap="round" stroke-linejoin="round" d="m9 18 6-6-6-6"/></svg>
          </button>
        </form>
      </div>
    </div>`;

  const box = document.getElementById("chatBox");
  box.scrollTop = box.scrollHeight;
  document.getElementById("chatForm").onsubmit = handleSend;
}

async function loadHistory() {
  conversations = await api("/assistant/conversations");
  render();
}

function startNewChat() {
  activeConv = null;
  feedbackMap = {};
  render();
}

async function openConversation(id) {
  try {
    const data = await api(`/assistant/conversations/${id}`);
    activeConv = data;
    feedbackMap = data.feedbackMap || {};
    render();
  } catch (err) {
    toast(err.message, false);
  }
}

async function deleteConversation(id) {
  if (!confirm("Delete this conversation?")) return;
  try {
    await api(`/assistant/conversations/${id}`, { method: "DELETE" });
    if (activeConv?._id === id) activeConv = null;
    await loadHistory();
  } catch (err) {
    toast(err.message, false);
  }
}

function askSample(q) {
  document.getElementById("qInput").value = q;
  document.getElementById("chatForm").requestSubmit();
}

async function handleSend(e) {
  e.preventDefault();
  if (sending) return;
  const input = document.getElementById("qInput");
  const text = input.value.trim();
  if (!text) return;

  sending = true;
  if (!activeConv) activeConv = { _id: null, title: text.slice(0, 60), messages: [] };
  activeConv.messages.push({ role: "user", content: text });
  render();

  try {
    const res = await api("/assistant/chat", {
      method: "POST",
      body: { message: text, conversationId: activeConv._id || undefined },
    });
    activeConv._id = res.conversationId;
    activeConv.title = res.title;
    activeConv.messages.push(res.message);
    sending = false;
    await loadHistory();
  } catch (err) {
    sending = false;
    toast(err.message, false);
    render();
  }
}

async function sendFeedback(messageId, rating) {
  if (!activeConv?._id) return;
  try {
    await api("/assistant/feedback", {
      method: "POST",
      body: { conversationId: activeConv._id, messageId, rating },
    });
    feedbackMap[String(messageId)] = rating;
    toast("Feedback saved");
    render();
  } catch (err) {
    toast(err.message, false);
  }
}

loadHistory().catch((e) => toast(e.message, false));
