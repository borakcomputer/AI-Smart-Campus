const main = document.getElementById("main");
const user = getUser();

let conversations = [];
let activeConv = null;
let feedbackMap = {};
let sending = false;

const SAMPLE_PROMPTS = [
  "পরীক্ষার রেজাল্ট ও CGPA হিসাব হয় কীভাবে?",
  "অ্যাটেনডেন্স কমপক্ষে কত শতাংশ থাকতে হবে?",
  "ক্লাস রুটিন ও নোটিশ কোথায় দেখা যাবে?",
  "কলেজের অফিস সময় ও যোগাযোগের তথ্য কী?",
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
      <div class="text-center py-10 px-4">
        <div class="w-14 h-14 rounded-2xl bg-blue-100 text-blue-700 text-2xl flex items-center justify-center mx-auto mb-3">🤖</div>
        <h2 class="text-lg font-bold text-slate-800">Smart Campus AI Assistant</h2>
        <p class="text-sm text-slate-500 mt-1 max-w-md mx-auto">
          কলেজের অনুমোদিত তথ্যভাণ্ডার থেকে বাংলা বা ইংরেজিতে যেকোনো প্রশ্ন করুন। অনুমোদিত তথ্য না থাকলে অনুমান করে উত্তর দেওয়া হবে না।
        </p>
        <div class="flex flex-wrap justify-center gap-2 mt-5">
          ${SAMPLE_PROMPTS.map(
            (q) => `<button type="button" onclick="askSample('${esc(q)}')" class="text-xs px-3 py-2 rounded-full bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 transition">${esc(q)}</button>`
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
          ? `<div class="mt-2 flex items-center gap-2 text-xs text-slate-400">
              <span>উত্তরটি কি সহায়ক ছিল?</span>
              <button type="button" onclick="sendFeedback('${m._id}','up')" class="px-2 py-0.5 rounded border ${rating === "up" ? "bg-emerald-100 border-emerald-400 text-emerald-700" : "hover:bg-slate-100"}">👍 Helpful</button>
              <button type="button" onclick="sendFeedback('${m._id}','down')" class="px-2 py-0.5 rounded border ${rating === "down" ? "bg-rose-100 border-rose-400 text-rose-700" : "hover:bg-slate-100"}">👎 Not helpful</button>
            </div>`
          : "";

      return `
        <div class="flex ${isUser ? "justify-end" : "justify-start"}">
          <div class="max-w-[85%] md:max-w-[75%] rounded-2xl px-4 py-3 text-sm ${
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

function render() {
  main.innerHTML = `
    <div class="grid lg:grid-cols-4 gap-4">
      <div class="card p-4 lg:col-span-1 flex flex-col max-h-[75vh]">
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
      </div>

      <div class="card p-0 lg:col-span-3 flex flex-col h-[75vh]">
        <div class="px-5 py-3 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h2 class="font-bold text-slate-800">${esc(activeConv?.title || "New Conversation")}</h2>
            <p class="text-xs text-slate-400">Role: <span class="capitalize">${esc(user.role)}</span> · Grounded in approved campus records</p>
          </div>
        </div>
        <div id="chatBox" class="flex-1 overflow-y-auto p-5 space-y-4">
          ${renderMessages()}
          ${sending ? '<div class="flex justify-start"><div class="bg-slate-100 text-slate-600 text-sm px-4 py-3 rounded-2xl flex items-center gap-2"><span class="typing-dots"><span></span><span></span><span></span></span><span>তথ্য যাচাই করে উত্তর তৈরি হচ্ছে...</span></div></div>' : ""}
        </div>
        <form id="chatForm" class="p-4 border-t border-slate-200 flex gap-2">
          <input id="qInput" class="input flex-1" maxlength="1000" placeholder="বাংলা বা ইংরেজিতে আপনার প্রশ্ন লিখুন..." required ${sending ? "disabled" : ""} />
          <button class="btn" ${sending ? "disabled" : ""}>Send</button>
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
