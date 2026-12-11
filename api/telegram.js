const fs = require("fs");
const path = require("path");
const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || "";
const CH_MAIN  = process.env.TELEGRAM_CHANNEL_MAIN  || "@GHM21_CHNL";
const CH_LOH   = process.env.TELEGRAM_CHANNEL_LOH   || "@GHM21_loh";
const CH_TASKS = process.env.TELEGRAM_CHANNEL_TASKS || "@GHM21_tasks";
const STATE_FILE = path.join("/tmp", "ghm21_v29_state.json");
function loadState() {
  try { if (fs.existsSync(STATE_FILE)) return JSON.parse(fs.readFileSync(STATE_FILE, "utf8")); } catch (_) {}
  return { seeded: false, maxMem: 0, maxVol: 0, maxCir: 0, lastChPostAt: 0, bindings: {}, adMsgs: {}, ranks: {} };
}
function saveState(st) { try { fs.writeFileSync(STATE_FILE, JSON.stringify(st)); } catch (_) {} }
function esc(s) { return String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
async function tgCall(method, body) {
  if (!BOT_TOKEN) return { ok: false };
  const r = await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/${method}`, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body)
  });
  return r.json();
}
function resolveChat(st, wallet, fallbackChat) {
  const w = String(wallet || "").toLowerCase();
  if (fallbackChat) st.bindings[w] = String(fallbackChat).trim();
  let t = st.bindings[w] || "";
  if (!t) return "";
  if (/^\d+$/.test(t) || t.startsWith("-")) return t;
  return t.startsWith("@") ? t : "@" + t;
}
module.exports = async (req, res) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(200).end();
  if (req.method !== "POST") return res.status(405).json({ ok: false });
  const b = req.body || {};
  const action = String(b.action || "");
  const st = loadState();
  const now = Date.now();
  try {
    if (action === "BIND_TG") {
      const dest = resolveChat(st, b.wallet, b.chatId);
      saveState(st);
      if (dest) await tgCall("sendMessage", { chat_id: dest, parse_mode: "HTML", text: `✅ <b>GHM21 Alerts Linked</b>\nWallet: <code>${esc(b.wallet)}</code>` });
      return res.status(200).json({ ok: true });
    }
    if (action === "LOH_POST") {
      const caption = `📢 <b>Letter of Happiness</b>\nFrom: ${esc(b.name)} (${esc(b.country)})\nAmount: <b>$${esc(b.amount)} USDT</b>\nWallet: <code>${esc(b.wallet)}</code>\n\n${esc(b.message)}`;
      if (b.imageBase64 && BOT_TOKEN) {
        const buf = Buffer.from(String(b.imageBase64).replace(/^data:image\/\w+;base64,/, ""), "base64");
        const form = new FormData();
        form.append("chat_id", CH_LOH); form.append("caption", caption); form.append("parse_mode", "HTML");
        form.append("photo", new Blob([buf], { type: "image/jpeg" }), "loh.jpg");
        await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendPhoto`, { method: "POST", body: form });
      } else {
        await tgCall("sendMessage", { chat_id: CH_LOH, parse_mode: "HTML", text: caption });
      }
      return res.status(200).json({ ok: true });
    }
    if (action === "SEND_CANVAS_DM") {
      const dest = resolveChat(st, b.wallet, b.chatId);
      if (!dest || !b.imageBase64 || !BOT_TOKEN) return res.status(200).json({ ok: false });
      const buf = Buffer.from(String(b.imageBase64).replace(/^data:image\/\w+;base64,/, ""), "base64");
      const form = new FormData();
      form.append("chat_id", dest); form.append("caption", esc(b.caption || "GHM21 Verified Card"));
      form.append("photo", new Blob([buf], { type: "image/png" }), "ghm21-card.png");
      await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendPhoto`, { method: "POST", body: form });
      saveState(st);
      return res.status(200).json({ ok: true });
    }
    if (action === "TASK_POST") {
      await tgCall("sendMessage", { chat_id: CH_TASKS, parse_mode: "HTML", text: `🚀 <b>Community Task Proof #${esc(b.taskId)}</b>\nMember: <code>${esc(b.wallet)}</code>\nLink: ${esc(b.url)}` });
      return res.status(200).json({ ok: true });
    }
    if (action === "AD_NEW") {
      const out = await tgCall("sendMessage", { chat_id: CH_MAIN, parse_mode: "HTML", text: `⚡ <b>GHM21 Spotlight</b>\n${esc(b.text)}\n🔗 ${esc(b.url)}` });
      if (out && out.ok && out.result) {
        st.adMsgs[String(b.adId)] = out.result.message_id;
        if (Number(b.plan) >= 3) await tgCall("pinChatMessage", { chat_id: CH_MAIN, message_id: out.result.message_id, disable_notification: true });
        saveState(st);
      }
      return res.status(200).json({ ok: true });
    }
    if (action === "AD_REJECTED") {
      const k = String(b.adId || "");
      if (st.adMsgs[k]) { await tgCall("deleteMessage", { chat_id: CH_MAIN, message_id: st.adMsgs[k] }); delete st.adMsgs[k]; }
      const dest = resolveChat(st, b.author, b.chatId);
      if (dest) await tgCall("sendMessage", { chat_id: dest, parse_mode: "HTML", text: `⚠️ <b>Spotlight Ad #${esc(k)} Removed</b>\nWallet: <code>${esc(b.author)}</code>\nReason: ${esc(b.reason || "Moderation policy")}` });
      saveState(st);
      return res.status(200).json({ ok: true });
    }
    if (action === "PRIVATE_ALERT") {
      const dest = resolveChat(st, b.wallet, b.chatId);
      if (dest) await tgCall("sendMessage", { chat_id: dest, parse_mode: "HTML", text: b.html || esc(b.text) });
      if (b.kind === "WHALE_DONATION" && Number(b.amount) >= 25) {
        await tgCall("sendMessage", { chat_id: CH_MAIN, parse_mode: "HTML", text: `💎 <b>Elastic Vault Boost</b>\n<code>${esc(b.wallet)}</code> donated <b>+$${esc(b.amount)} USDT</b> to the Locked Elastic Vault!` });
      }
      saveState(st);
      return res.status(200).json({ ok: true });
    }
    if (action === "SYNC_PULSE") {
      const mem = Number(b.members || 0), vol = Number(b.volume || 0), cir = Number(b.circles || 0);
      if (!st.seeded) {
        st.seeded = true; st.maxMem = mem; st.maxVol = vol; st.maxCir = cir;
        if (b.wallet && Number(b.rank) >= 2) st.ranks[String(b.wallet).toLowerCase()] = Number(b.rank);
        saveState(st);
        return res.status(200).json({ ok: true });
      }
      const msgs = [];
      for (const m of [10,25,50,100,250,500,1000,2500,5000]) if (st.maxMem < m && mem >= m) msgs.push(`🎉 <b>Milestone Reached: ${m} Active Members!</b>\nGHM21 Single-Line P2P Rotation keeps growing organically.`);
      for (const v of [500,1000,2500,5000,10000,25000,50000]) if (st.maxVol < v && vol >= v) msgs.push(`🚀 <b>Volume Milestone: $${v.toLocaleString()} USDT!</b>\n100% Peer-to-Peer on BNB Smart Chain.`);
      for (const c of [5,10,25,50,100,250,500]) if (st.maxCir < c && cir >= c) msgs.push(`🎓 <b>${c} Completed 3-Round Circles!</b>\nCode is Law • Zero-Balance Protocol.`);
      if (mem > st.maxMem) st.maxMem = mem; if (vol > st.maxVol) st.maxVol = vol; if (cir > st.maxCir) st.maxCir = cir;
      if (b.wallet && Number(b.rank) >= 2) {
        const wk = String(b.wallet).toLowerCase();
        if (Number(b.rank) > (st.ranks[wk] || 0)) {
          st.ranks[wk] = Number(b.rank);
          msgs.push(`🏆 <b>New Leadership Promotion!</b>\n<code>${esc(b.wallet)}</code> achieved <b>${Number(b.rank) === 3 ? "👑 MANAGER" : "⭐ LEADER"}</b> rank on GHM21!`);
        }
      }
      if (msgs.length > 0 && now - st.lastChPostAt > 120000) { await tgCall("sendMessage", { chat_id: CH_MAIN, parse_mode: "HTML", text: msgs[0] }); st.lastChPostAt = now; }
      saveState(st);
    }
    return res.status(200).json({ ok: true });
  } catch (_) { return res.status(200).json({ ok: false }); }
};