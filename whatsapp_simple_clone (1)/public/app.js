const $ = id => document.getElementById(id);
const KEYS = { user:"wa_clone_user", contacts:"wa_clone_contacts", messages:"wa_clone_messages" };

/* ---------- Safe storage (a blocked/corrupt localStorage must never break the app) ---------- */
const store = {
  get(key) { try { return localStorage.getItem(key); } catch (e) { return null; } },
  set(key, value) { try { localStorage.setItem(key, value); return true; } catch (e) { return false; } },
  remove(key) { try { localStorage.removeItem(key); } catch (e) {} }
};
function readJSON(key, fallback, validate) {
  try {
    const raw = store.get(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return validate(parsed) ? parsed : fallback;
  } catch (e) { return fallback; }
}
function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 9); }
function idFor(phone) { return String(phone).replace(/\D/g, ""); }
// Same person with/without a country code (+91 98765 00001 vs 98765 00001) counts as one contact
function sameNumber(a, b) {
  const x = idFor(a), y = idFor(b);
  return x === y || (x.length >= 10 && y.length >= 10 && x.slice(-10) === y.slice(-10));
}
function isValidPhone(phone) {
  const digits = idFor(phone);
  return /^\+?[\d\s\-().]+$/.test(phone.trim()) && digits.length >= 8 && digits.length <= 15;
}

/* ---------- State (loaded defensively; existing saved data is kept and migrated) ---------- */
let currentUser = String(store.get(KEYS.user) || "");
if (currentUser && !isValidPhone(currentUser)) currentUser = "";
let contacts = readJSON(KEYS.contacts, [], Array.isArray)
  .filter(c => c && typeof c.name === "string" && typeof c.phone === "string" && idFor(c.phone))
  .map(c => ({ id: idFor(c.phone), name: c.name, phone: c.phone }));
contacts = contacts.filter((c, i) => contacts.findIndex(x => x.id === c.id) === i); // no duplicates
let messages = readJSON(KEYS.messages, {}, v => v && typeof v === "object" && !Array.isArray(v));
Object.keys(messages).forEach(k => {
  if (!Array.isArray(messages[k])) { messages[k] = []; return; }
  messages[k] = messages[k].filter(m => m && typeof m.text === "string")
    .map(m => ({ ...m, id: m.id || uid() })); // older messages get ids so they can be deleted
});
let activeId = null;
let activeFilter = "all";

function save() {
  store.set(KEYS.contacts, JSON.stringify(contacts));
  store.set(KEYS.messages, JSON.stringify(messages));
}

/* ---------- Helpers ---------- */
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
let toastTimer;
function toast(text) {
  const el = $("toast");
  el.textContent = text;
  el.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove("show"), 2200);
}
function timeNow() { return new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }); }

/* ---------- YouTube link detection (watch, youtu.be, shorts, live, embed, playlists, share links) ---------- */
const YT_RE = new RegExp(
  "(?<![\\w.@/-])(?:https?:\\/\\/)?(?:(?:www\\.|m\\.|music\\.)?youtube\\.com\\/(?:" +
    "watch\\?(?:[^\\s#]*&)?v=[\\w-]{11}|shorts\\/[\\w-]{11}|live\\/[\\w-]{11}|embed\\/[\\w-]{11}|playlist\\?(?:[^\\s#]*&)?list=[\\w-]+" +
  ")|youtu\\.be\\/[\\w-]{11})[^\\s<]*", "gi");
function linkify(text) {
  let out = "", last = 0, m;
  YT_RE.lastIndex = 0;
  while ((m = YT_RE.exec(text)) !== null) {
    let url = m[0];
    const trail = url.match(/[.,!?;:)\]}'"]+$/); // don't swallow trailing punctuation
    if (trail) url = url.slice(0, -trail[0].length);
    const href = /^https?:\/\//i.test(url) ? url : "https://" + url;
    out += escapeHTML(text.slice(last, m.index));
    out += `<a class="msg-link" href="${escapeHTML(href)}" target="_blank" rel="noopener noreferrer" title="Open on YouTube">${escapeHTML(url)}</a>`;
    last = m.index + url.length;
    YT_RE.lastIndex = last;
  }
  return out + escapeHTML(text.slice(last));
}

/* ---------- Screens ---------- */
function showApp() {
  $("loginScreen").classList.add("hidden");
  $("app").classList.remove("hidden");
  $("myNumber").textContent = currentUser;
  renderContacts();
}
function showLogin() {
  closeEmoji();
  $("app").classList.remove("show-chat");
  $("app").classList.add("hidden");
  $("loginScreen").classList.remove("hidden");
}

/* ---------- Contacts ---------- */
const TRASH = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M6 19a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V7H6v12zM19 4h-3.5l-1-1h-5l-1 1H5v2h14V4z"/></svg>';
const COPY = '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path fill="currentColor" d="M16 1H4a2 2 0 0 0-2 2v14h2V3h12V1zm3 4H8a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2zm0 16H8V7h11v14z"/></svg>';
function renderContacts() {
  const term = $("search").value.trim().toLowerCase();
  let visible = contacts.filter(c => c.name.toLowerCase().includes(term) || c.phone.toLowerCase().includes(term));
  if (activeFilter !== "all") visible = []; // demo has no incoming messages or groups
  const empty = activeFilter === "unread" ? "No unread chats."
    : activeFilter === "groups" ? "No groups yet."
    : contacts.length ? "No contacts found." : "No contacts found. Add a contact.";
  $("contactList").innerHTML = visible.map(c => {
    const last = messages[c.id]?.at(-1)?.text || "Tap to start chatting";
    return `<div class="contact ${activeId===c.id?"selected":""}" data-id="${escapeHTML(c.id)}" tabindex="0">
      <span class="avatar">${escapeHTML(c.name.charAt(0).toUpperCase())}</span>
      <div class="contact-info"><strong>${escapeHTML(c.name)}</strong><p>${escapeHTML(last)}</p></div>
      <button type="button" class="contact-del" data-del="${escapeHTML(c.id)}" title="Delete contact" aria-label="Delete ${escapeHTML(c.name)}">${TRASH}</button>
    </div>`;
  }).join("") || `<p class="empty-note">${empty}</p>`;
}
$("contactList").addEventListener("click", e => {
  const del = e.target.closest("[data-del]");
  if (del) { e.stopPropagation(); askDeleteContact(del.dataset.del); return; }
  const row = e.target.closest(".contact");
  if (row) openChat(row.dataset.id);
});
$("contactList").addEventListener("keydown", e => {
  if ((e.key === "Enter" || e.key === " ") && e.target.classList.contains("contact")) {
    e.preventDefault(); openChat(e.target.dataset.id);
  }
});
$("tabs").addEventListener("click", e => {
  const btn = e.target.closest("button[data-filter]");
  if (!btn) return;
  activeFilter = btn.dataset.filter;
  document.querySelectorAll("#tabs button").forEach(b => b.classList.toggle("active", b === btn));
  renderContacts();
});

function openChat(id) {
  const contact = contacts.find(c => c.id === id);
  if (!contact) return;
  closeEmoji();
  activeId = id;
  $("welcome").classList.add("hidden");
  $("chatScreen").classList.remove("hidden");
  $("app").classList.add("show-chat");
  $("chatName").textContent = contact.name;
  $("chatPhone").textContent = contact.phone;
  $("chatAvatar").textContent = contact.name.charAt(0).toUpperCase();
  renderMessages();
  renderContacts();
}
function closeChat() {
  closeEmoji();
  activeId = null;
  $("chatScreen").classList.add("hidden");
  $("welcome").classList.remove("hidden");
  $("app").classList.remove("show-chat");
}

/* Add contact */
function openModal(el) { el.classList.remove("hidden"); }
function closeModal(el) { el.classList.add("hidden"); }
$("addContactOpen").addEventListener("click", () => {
  $("contactForm").reset();
  $("contactError").textContent = "";
  openModal($("contactModal"));
  $("contactName").focus();
});
$("closeModal").addEventListener("click", () => closeModal($("contactModal")));
$("contactForm").addEventListener("submit", event => {
  event.preventDefault();
  const name = $("contactName").value.trim();
  const phone = $("contactNumber").value.trim();
  const id = idFor(phone);
  if (!name) { $("contactError").textContent = "Enter a contact name."; return; }
  if (!isValidPhone(phone)) { $("contactError").textContent = "Enter a valid phone number (8–15 digits)."; return; }
  if (contacts.some(c => sameNumber(c.phone, phone))) { $("contactError").textContent = "This contact is already added."; return; }
  const restored = (messages[id] || []).length > 0; // history kept from an earlier delete
  contacts.unshift({ id, name, phone });
  if (!messages[id]) messages[id] = [];
  save();
  closeModal($("contactModal"));
  renderContacts();
  toast(restored ? `${name} added — previous chat restored` : `${name} added to contacts`);
});

/* Delete contact (with confirmation + chat-history choice) */
let pendingDeleteId = null;
function askDeleteContact(id) {
  const contact = contacts.find(c => c.id === id);
  if (!contact) return;
  pendingDeleteId = id;
  const count = (messages[id] || []).length;
  $("confirmTitle").textContent = "Delete contact?";
  $("confirmText").textContent = `“${contact.name}” (${contact.phone}) will be removed from your contacts.`;
  $("deleteHistory").checked = true;
  $("historyRow").classList.toggle("hidden", count === 0);
  $("historyLabel").textContent = `Also delete chat history (${count} message${count === 1 ? "" : "s"})`;
  updateHistoryHint();
  openModal($("confirmModal"));
  $("confirmCancel").focus();
}
function updateHistoryHint() {
  const count = (messages[pendingDeleteId] || []).length;
  $("historyHint").textContent = count === 0 ? ""
    : $("deleteHistory").checked ? "The conversation will be permanently deleted."
    : "The conversation stays on this device and returns if you add this number again.";
}
$("deleteHistory").addEventListener("change", updateHistoryHint);
$("confirmCancel").addEventListener("click", () => { pendingDeleteId = null; closeModal($("confirmModal")); });
$("confirmOk").addEventListener("click", () => {
  const id = pendingDeleteId;
  const contact = contacts.find(c => c.id === id);
  if (!contact) { closeModal($("confirmModal")); return; }
  const withHistory = $("deleteHistory").checked || (messages[id] || []).length === 0;
  contacts = contacts.filter(c => c.id !== id);
  if (withHistory) delete messages[id];
  save();
  pendingDeleteId = null;
  closeModal($("confirmModal"));
  if (activeId === id) closeChat();
  renderContacts();
  toast(withHistory ? `${contact.name} and chat history deleted` : `${contact.name} deleted (chat history kept)`);
});
$("deleteContact").addEventListener("click", () => { if (activeId) askDeleteContact(activeId); });

/* ---------- Messages ---------- */
function renderMessages() {
  const list = messages[activeId] || [];
  $("messages").innerHTML = list.map(m => `<div class="bubble ${m.mine===false?"theirs":"mine"}" data-mid="${escapeHTML(m.id)}">
      <span class="msg-text">${linkify(m.text)}</span>
      <span class="meta">
        <span class="msg-actions">
          <button type="button" class="msg-btn" data-act="copy" title="Copy message" aria-label="Copy message">${COPY}</button>
          <button type="button" class="msg-btn" data-act="delete" title="Delete message" aria-label="Delete message">${TRASH.replace('width="18" height="18"','width="15" height="15"')}</button>
        </span>
        <span class="time">${escapeHTML(m.time || "")}</span>
      </span>
    </div>`).join("");
  $("messages").scrollTop = $("messages").scrollHeight;
}
async function copyText(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(text); return true; }
  } catch (e) { /* fall through to legacy copy */ }
  try {
    const ta = document.createElement("textarea");
    ta.value = text; ta.setAttribute("readonly", "");
    ta.style.cssText = "position:fixed;left:-9999px;top:0;opacity:0";
    document.body.appendChild(ta); ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  } catch (e) { return false; }
}
$("messages").addEventListener("click", async e => {
  const btn = e.target.closest("[data-act]");
  if (!btn) return;
  const bubble = btn.closest(".bubble");
  const list = messages[activeId] || [];
  const msg = list.find(m => m.id === bubble.dataset.mid);
  if (!msg) return;
  if (btn.dataset.act === "copy") {
    toast((await copyText(msg.text)) ? "Message copied" : "Couldn't copy message");
  } else if (btn.dataset.act === "delete") {
    messages[activeId] = list.filter(m => m.id !== msg.id); // only this message
    save();
    renderMessages();
    renderContacts();
    toast("Message deleted");
  }
});
$("messageForm").addEventListener("submit", event => {
  event.preventDefault();
  const text = $("message").value.trim();
  if (!text || !activeId) return;
  if (!messages[activeId]) messages[activeId] = [];
  messages[activeId].push({ id: uid(), text, mine: true, time: timeNow(), ts: Date.now() });
  $("message").value = "";
  closeEmoji();
  save();
  renderMessages();
  renderContacts();
  $("message").focus();
});

/* ---------- Emoji picker ---------- */
const EMOJI = {
  "😀": "😀 😃 😄 😁 😆 😅 😂 🤣 😊 😇 🙂 🙃 😉 😌 😍 🥰 😘 😗 😙 😚 😋 😛 😜 🤪 😝 🤑 🤗 🤭 🤫 🤔 🤐 😐 😑 😶 😏 😒 🙄 😬 😮‍💨 🤥 😔 😪 🤤 😴 😷 🤒 🤕 🤢 🤧 🥵 🥶 😵 🤯 🤠 🥳 😎 🤓 🧐 😕 😟 🙁 ☹️ 😮 😲 😳 🥺 😦 😨 😰 😥 😢 😭 😱 😖 😣 😞 😓 😩 😫 🥱 😤 😡 😠 🤬 😈 👿 💀 💩 🤡 👻 👽 🤖",
  "👍": "👍 👎 👌 ✌️ 🤞 🤟 🤘 🤙 👈 👉 👆 👇 ☝️ ✋ 🤚 🖐️ 🖖 👋 🤝 🙏 👏 🙌 👐 🤲 💪 ✍️ 🤳 🙋 🙆 🙅 🤷 🤦 🤗",
  "❤️": "❤️ 🧡 💛 💚 💙 💜 🖤 🤍 🤎 💔 ❣️ 💕 💞 💓 💗 💖 💘 💝 💟 ♥️ 💋 💯 💢 💥 💫 💦 💨 ✨ 🔥 ⭐ 🌟 🎉 🎊 🎁",
  "🐶": "🐶 🐱 🐭 🐹 🐰 🦊 🐻 🐼 🐨 🐯 🦁 🐮 🐷 🐸 🐵 🙈 🙉 🙊 🐔 🐧 🐦 🦆 🦉 🐺 🐴 🦄 🐝 🦋 🐢 🐍 🐙 🐬 🐳 🌸 🌹 🌻 🌴 🍀",
  "🍕": "🍎 🍊 🍌 🍉 🍇 🍓 🍒 🍑 🥭 🍍 🥥 🥑 🍅 🌽 🥕 🍞 🧀 🍳 🥞 🍔 🍟 🍕 🌭 🌮 🌯 🍝 🍜 🍣 🍦 🍩 🍪 🎂 🍫 🍿 ☕ 🍵 🥤 🍺 🍷",
  "⚽": "⚽ 🏀 🏈 ⚾ 🎾 🏐 🏏 🏑 🎱 🏓 🏸 🥊 🎯 🎮 🎲 🎵 🎶 🎤 🎧 🎸 🎬 📷 📱 💻 ⌚ 📚 ✏️ 💡 🔑 🚗 ✈️ 🚀 🏠 🌍 🌈 ☀️ 🌙 ⛄ 🇮🇳"
};
const emojiKeys = Object.keys(EMOJI);
let emojiCategory = emojiKeys[0];
function renderEmoji() {
  $("emojiTabs").innerHTML = emojiKeys.map(k =>
    `<button type="button" class="emoji-tab ${k===emojiCategory?"active":""}" data-cat="${k}" title="Category" aria-label="Emoji category ${k}">${k}</button>`).join("");
  $("emojiGrid").innerHTML = EMOJI[emojiCategory].split(" ").map(em =>
    `<button type="button" class="emoji-item" data-emoji="${em}" aria-label="${em}">${em}</button>`).join("");
  $("emojiGrid").scrollTop = 0;
}
function openEmoji() {
  renderEmoji();
  $("emojiPicker").classList.remove("hidden");
  $("emojiBtn").setAttribute("aria-expanded", "true");
}
function closeEmoji() {
  $("emojiPicker").classList.add("hidden");
  $("emojiBtn").setAttribute("aria-expanded", "false");
}
$("emojiBtn").addEventListener("click", () => {
  $("emojiPicker").classList.contains("hidden") ? openEmoji() : closeEmoji();
});
// keep focus/caret in the text box while tapping emoji
$("emojiPicker").addEventListener("mousedown", e => e.preventDefault());
$("emojiPicker").addEventListener("click", e => {
  const tab = e.target.closest("[data-cat]");
  if (tab) { emojiCategory = tab.dataset.cat; renderEmoji(); return; }
  const item = e.target.closest("[data-emoji]");
  if (!item) return;
  const input = $("message");
  const start = input.selectionStart ?? input.value.length;
  const end = input.selectionEnd ?? input.value.length;
  input.setRangeText(item.dataset.emoji, start, end, "end"); // picker stays open for multiple emojis
  input.focus({ preventScroll: true });
});
document.addEventListener("pointerdown", e => {
  if ($("emojiPicker").classList.contains("hidden")) return;
  if (e.target.closest("#emojiPicker") || e.target.closest("#emojiBtn")) return;
  closeEmoji();
});
document.addEventListener("keydown", e => {
  if (e.key !== "Escape") return;
  closeEmoji();
  closeModal($("contactModal"));
  if (!$("confirmModal").classList.contains("hidden")) { pendingDeleteId = null; closeModal($("confirmModal")); }
});
[$("contactModal"), $("confirmModal")].forEach(m => m.addEventListener("pointerdown", e => {
  if (e.target === m) { pendingDeleteId = null; closeModal(m); } // click on the dark backdrop
}));

/* ---------- Login (phone -> fake OTP -> app) / logout ---------- */
// OTP is generated locally and shown on screen as a demo "SMS". Nothing is sent anywhere.
const OTP_TTL = 5 * 60 * 1000, RESEND_WAIT = 30, MAX_TRIES = 5;
let otp = null, otpExpires = 0, otpTries = 0, pendingPhone = "", resendTimer = null;
function makeOtp() {
  const n = new Uint32Array(1);
  (window.crypto || window.msCrypto).getRandomValues(n);
  return String(100000 + (n[0] % 900000));
}
function startResendCountdown() {
  let left = RESEND_WAIT;
  const btn = $("otpResend");
  clearInterval(resendTimer);
  btn.disabled = true; btn.textContent = `Resend code in ${left}s`;
  resendTimer = setInterval(() => {
    left--;
    if (left <= 0) { clearInterval(resendTimer); btn.disabled = false; btn.textContent = "Resend code"; }
    else btn.textContent = `Resend code in ${left}s`;
  }, 1000);
}
function sendOtp() {
  otp = makeOtp(); otpExpires = Date.now() + OTP_TTL; otpTries = 0;
  $("fakeOtp").textContent = otp;
  $("otpInput").value = ""; $("otpError").textContent = "";
  startResendCountdown();
  $("otpInput").focus();
}
function backToPhone() {
  clearInterval(resendTimer);
  otp = null; pendingPhone = "";
  $("otpForm").classList.add("hidden");
  $("loginForm").classList.remove("hidden");
  $("phone").focus();
}
$("phone").addEventListener("input", () => { $("loginError").textContent = ""; });
$("loginForm").addEventListener("submit", event => {
  event.preventDefault();
  const phone = $("phone").value.trim();
  if (!phone) { $("loginError").textContent = "Enter your phone number."; return; }
  if (!isValidPhone(phone)) { $("loginError").textContent = "Enter a valid phone number (8–15 digits, e.g. +91 9876543210)."; return; }
  $("loginError").textContent = "";
  pendingPhone = phone;
  $("otpPhone").textContent = phone;
  $("loginForm").classList.add("hidden");
  $("otpForm").classList.remove("hidden");
  sendOtp();
});
$("otpInput").addEventListener("input", () => {
  $("otpInput").value = $("otpInput").value.replace(/\D/g, "").slice(0, 6);
  $("otpError").textContent = "";
});
$("otpResend").addEventListener("click", () => { sendOtp(); toast("New demo code generated"); });
$("otpChange").addEventListener("click", backToPhone);
$("otpForm").addEventListener("submit", event => {
  event.preventDefault();
  const code = $("otpInput").value.trim();
  if (!otp) { backToPhone(); return; }
  if (Date.now() > otpExpires) { $("otpError").textContent = "This code has expired. Tap Resend code."; return; }
  if (code.length !== 6) { $("otpError").textContent = "Enter the 6-digit code."; return; }
  if (code !== otp) {
    otpTries++;
    if (otpTries >= MAX_TRIES) { $("otpError").textContent = "Too many wrong attempts. A new code was generated."; sendOtp(); $("otpError").textContent = "Too many wrong attempts. A new code was generated."; }
    else $("otpError").textContent = `Incorrect code. ${MAX_TRIES - otpTries} attempt${MAX_TRIES - otpTries === 1 ? "" : "s"} left.`;
    $("otpInput").select();
    return;
  }
  currentUser = pendingPhone;
  store.set(KEYS.user, currentUser);
  clearInterval(resendTimer);
  otp = null; pendingPhone = "";
  $("otpForm").classList.add("hidden");
  $("loginForm").classList.remove("hidden");
  showApp();
});
$("logout").addEventListener("click", () => {
  store.remove(KEYS.user); // contacts and chats stay saved for the next login
  currentUser = "";
  activeId = null;
  $("chatScreen").classList.add("hidden");
  $("welcome").classList.remove("hidden");
  $("phone").value = "";
  backToPhone();
  showLogin();
});
$("search").addEventListener("input", renderContacts);
$("back").addEventListener("click", () => { closeEmoji(); $("app").classList.remove("show-chat"); });

if (currentUser) showApp();
