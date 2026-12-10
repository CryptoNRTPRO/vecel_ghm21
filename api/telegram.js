import fs from "fs";

export const config = {
  api: {
    bodyParser: {
      sizeLimit: "10mb"
    }
  }
};

const PROTOCOL_ADDR = "0x0ED28459d98F14d2C2F00b037B84d7eBc2b021f6";
const BSC_RPCS = [
  "https://bsc-rpc.publicnode.com",
  "https://bsc.drpc.org",
  "https://binance.llamarpc.com",
  "https://1rpc.io/bnb",
  "https://bsc-dataseed1.bnbchain.org"
];
const LINKS_TMP_PATH = "/tmp/ghm21_live_links.json";
const CLICKS_TMP_PATH = "/tmp/ghm21_ad_clicks.json";
const MILESTONES_TMP_PATH = "/tmp/ghm21_milestones.json";
const TASK_URLS_TMP_PATH = "/tmp/ghm21_task_urls.json";

const boundHandleToWallet = new Map();
const boundChatToWallet = new Map();
const usedMediaRegistry = new Map();
const broadcastedAdTx = new Set();

let cachedOpsWallet = "";
let liveLinksMemory = null;
let adClicksMemory = null;
let milestonesMemory = null;
let taskUrlsMemory = null;

const MEMBER_MILESTONES = [10, 25, 50, 100, 250, 500, 1000, 2500, 5000, 10000, 25000, 50000, 100000];
const VOLUME_MILESTONES = [500, 1000, 2500, 5000, 10000, 25000, 50000, 100000, 250000, 500000, 1000000];
const CIRCLE_MILESTONES = [5, 10, 25, 50, 100, 250, 500, 1000, 2500, 5000];

const BARE_HOSTS = new Set([
  "facebook.com", "www.facebook.com", "web.facebook.com", "m.facebook.com",
  "x.com", "www.x.com", "twitter.com", "www.twitter.com",
  "tiktok.com", "www.tiktok.com", "instagram.com", "www.instagram.com",
  "youtube.com", "www.youtube.com", "t.me", "telegram.me"
]);

function loadJsonTmp(filePath, fallback) {
  try {
    if (fs.existsSync(filePath)) {
      const parsed = JSON.parse(fs.readFileSync(filePath, "utf8"));
      if (parsed && typeof parsed === "object") return parsed;
    }
  } catch {}
  return fallback;
}

function saveJsonTmp(filePath, obj) {
  try {
    fs.writeFileSync(filePath, JSON.stringify(obj), "utf8");
  } catch {}
}

function loadLiveLinksConfig() {
  if (liveLinksMemory) return liveLinksMemory;
  const parsed = loadJsonTmp(LINKS_TMP_PATH, null);
  if (parsed && parsed.payloadStr && parsed.signature) {
    liveLinksMemory = parsed;
    return parsed;
  }
  return null;
}

function saveLiveLinksConfig(record) {
  liveLinksMemory = record;
  saveJsonTmp(LINKS_TMP_PATH, record);
}

function getAdClicksStore() {
  if (!adClicksMemory) adClicksMemory = loadJsonTmp(CLICKS_TMP_PATH, { byId: {}, total: 0 });
  return adClicksMemory;
}

function saveAdClicksStore() {
  if (adClicksMemory) saveJsonTmp(CLICKS_TMP_PATH, adClicksMemory);
}

function getMilestonesStore() {
  if (!milestonesMemory) milestonesMemory = loadJsonTmp(MILESTONES_TMP_PATH, { members: 0, volume: 0, circles: 0, events: {} });
  return milestonesMemory;
}

function saveMilestonesStore() {
  if (milestonesMemory) saveJsonTmp(MILESTONES_TMP_PATH, milestonesMemory);
}

function getTaskUrlsStore() {
  if (!taskUrlsMemory) taskUrlsMemory = loadJsonTmp(TASK_URLS_TMP_PATH, {});
  return taskUrlsMemory;
}

function saveTaskUrlsStore() {
  if (taskUrlsMemory) saveJsonTmp(TASK_URLS_TMP_PATH, taskUrlsMemory);
}

function canonicalizeTaskUrl(rawUrl) {
  try {
    const u = new URL(String(rawUrl || "").trim());
    if (u.protocol !== "https:" && u.protocol !== "http:") return "";
    let host = u.hostname.toLowerCase().replace(/^www\./, "");
    if (host === "twitter.com" || host === "mobile.twitter.com") host = "x.com";
    if (host === "m.facebook.com" || host === "web.facebook.com" || host === "fb.com") host = "facebook.com";
    if (host === "telegram.me") host = "t.me";
    if (host === "youtu.be") {
      const vid = (u.pathname || "").replace(/^\/+|\/+$/g, "");
      return vid ? `https://youtube.com/watch?v=${vid.toLowerCase()}` : "";
    }
    const cleanPath = (u.pathname || "/").replace(/\/+$/, "");
    const keepParams = ["v", "id", "story_fbid", "fbid"];
    const kept = [];
    for (const k of keepParams) {
      const val = u.searchParams.get(k);
      if (val) kept.push(`${k}=${val.toLowerCase()}`);
    }
    const qStr = kept.length ? `?${kept.join("&")}` : "";
    return `https://${host}${cleanPath.toLowerCase()}${qStr}`;
  } catch {
    return "";
  }
}

function sanitizeChannelId(raw, fallback) {
  const s = String(raw || "").trim();
  if (!s) return fallback;
  if (/^-?\d{6,20}$/.test(s)) return s;
  const m = s.match(/(?:https?:\/\/t\.me\/|@)?([A-Za-z0-9_]{4,64})$/);
  if (m && m[1]) {
    if (m[1].toLowerCase() === "ghm21_cnl") return "@GHM21_CHNL";
    return `@${m[1]}`;
  }
  return fallback;
}

function escHtml(s) {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

async function fetchOnChainOperationsWallet() {
  if (cachedOpsWallet) return cachedOpsWallet;
  for (const rpc of BSC_RPCS) {
    try {
      const r = await fetch(rpc, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 1,
          method: "eth_call",
          params: [{ to: PROTOCOL_ADDR, data: "0x8ee88c53" }, "latest"]
        })
      }).then(x => x.json());
      if (r?.result && r.result.length >= 66) {
        cachedOpsWallet = ("0x" + r.result.slice(-40)).toLowerCase();
        return cachedOpsWallet;
      }
    } catch {}
  }
  return "";
}

async function verifyTxOnChain(txHash) {
  if (!/^0x[0-9a-fA-F]{64}$/.test(txHash)) return false;
  for (const rpc of BSC_RPCS) {
    try {
      const r = await fetch(rpc, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 1,
          method: "eth_getTransactionReceipt",
          params: [txHash]
        })
      }).then(x => x.json());
      if (r?.result) {
        const toAddr = String(r.result.to || "").toLowerCase();
        return r.result.status === "0x1" && toAddr === PROTOCOL_ADDR.toLowerCase();
      }
    } catch {}
  }
  return true;
}

function isDeepSocialPostUrl(rawUrl) {
  try {
    const u = new URL(rawUrl);
    if (u.protocol !== "https:" && u.protocol !== "http:") return false;
    const host = u.hostname.toLowerCase();
    const cleanPath = (u.pathname || "/").replace(/\/+$/, "");
    if (BARE_HOSTS.has(host) && (!cleanPath || cleanPath === "")) return false;
    if (cleanPath.length < 2 && !u.search) return false;
    return true;
  } catch {
    return false;
  }
}

async function tgCall(token, method, payload) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 6500);
  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
      signal: ctrl.signal
    });
    return await res.json();
  } finally {
    clearTimeout(t);
  }
}

async function tgFormCall(token, endpoint, form) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 8200);
  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/${endpoint}`, {
      method: "POST",
      body: form,
      signal: ctrl.signal
    });
    return await res.json();
  } finally {
    clearTimeout(t);
  }
}

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(200).end();

  const token = process.env.TELEGRAM_BOT_TOKEN || "";
  const storedLinksRec = loadLiveLinksConfig();
  let dynLinks = null;
  try {
    if (storedLinksRec?.payloadStr) dynLinks = JSON.parse(storedLinksRec.payloadStr);
  } catch {}

  const defaultMain = process.env.TELEGRAM_MAIN_CHAT || process.env.TELEGRAM_ACTIVITY_CHAT || "@GHM21_CHNL";
  const defaultLoh = process.env.TELEGRAM_LOH_CHAT || "@GHM21_loh";
  const defaultTask = process.env.TELEGRAM_TASKS_CHAT || "@GHM21_tasks";

  try {
    const body = req.method === "GET" ? (req.query || {}) : (req.body || {});
    const action = body.action || "bot_info";

    const mainChat = sanitizeChannelId(body.mainChannelOverride || dynLinks?.mainChannel, defaultMain);
    const lohChat = sanitizeChannelId(body.lohChannelOverride || dynLinks?.lohChannel, defaultLoh);
    const taskChat = sanitizeChannelId(body.tasksChannelOverride || dynLinks?.tasksChannel, defaultTask);

    if (action === "bot_info") {
      let username = (process.env.TELEGRAM_BOT_USERNAME || "").replace(/^@/, "");
      if (!username && token) {
        const me = await tgCall(token, "getMe", {}).catch(() => null);
        if (me?.ok && me.result?.username) username = me.result.username;
      }
      const clk = getAdClicksStore();
      return res.status(200).json({
        ok: true,
        configured: Boolean(token),
        botName: "GHM21 Alerts",
        username,
        mainChannel: mainChat,
        lohChannel: lohChat,
        tasksChannel: taskChat,
        liveLinks: storedLinksRec || null,
        adClicks: clk.byId || {},
        totalAdClicks: Number(clk.total || 0)
      });
    }

    if (action === "test_channels") {
      if (!token) {
        return res.status(200).json({
          ok: false,
          configured: false,
          summary: "Missing TELEGRAM_BOT_TOKEN in Vercel Settings -> Environment Variables."
        });
      }
      const me = await tgCall(token, "getMe", {}).catch(() => null);
      if (!me?.ok || !me.result?.id) {
        return res.status(200).json({
          ok: false,
          configured: true,
          summary: `Invalid TELEGRAM_BOT_TOKEN (${me?.description || "getMe failed"}).`
        });
      }
      const botId = me.result.id;
      const botUser = `@${me.result.username || "bot"}`;
      const targets = [
        ["Main", mainChat],
        ["LOH", lohChat],
        ["Tasks", taskChat]
      ];
      const checks = [];
      let allGood = true;

      for (const [label, ch] of targets) {
        const mem = await tgCall(token, "getChatMember", { chat_id: ch, user_id: botId }).catch(() => null);
        if (!mem?.ok || !mem.result) {
          allGood = false;
          checks.push(`${label} (${ch}): ✕ ${mem?.description || "Channel not found or bot not added"}`);
        } else {
          const stRole = String(mem.result.status || "");
          const canPost = stRole === "creator" || (stRole === "administrator" && mem.result.can_post_messages !== false);
          const canPin = stRole === "creator" || Boolean(mem.result.can_pin_messages);
          if (!canPost) {
            allGood = false;
            checks.push(`${label} (${ch}): ✕ Role '${stRole}' (enable Bot Post Messages)`);
          } else {
            const pinNote = label === "Main" ? (canPin ? " + Pin ✓" : " (enable Pin for VIP ads)") : "";
            checks.push(`${label} (${ch}): ✓ Ready${pinNote}`);
          }
        }
      }

      return res.status(200).json({
        ok: allGood,
        configured: true,
        botUser,
        checks,
        summary: `${botUser} — ${checks.join(" | ")}`
      });
    }

    if (action === "ad_click") {
      const adId = String(Number(body.adId || 0));
      const clk = getAdClicksStore();
      if (!clk.byId) clk.byId = {};
      clk.byId[adId] = Number(clk.byId[adId] || 0) + 1;
      clk.total = Number(clk.total || 0) + 1;
      saveAdClicksStore();
      return res.status(200).json({ ok: true, clicks: clk.byId[adId], totalAdClicks: clk.total, adClicks: clk.byId });
    }

    if (action === "get_ad_clicks") {
      const clk = getAdClicksStore();
      return res.status(200).json({ ok: true, adClicks: clk.byId || {}, totalAdClicks: Number(clk.total || 0) });
    }

    if (action === "send_certificate") {
      if (!token) {
        return res.status(200).json({ ok: false, error: "Telegram Bot Token is not configured on the server yet." });
      }
      const chatId = String(body.chatId || "").trim();
      const wallet = String(body.wallet || "").trim();
      const certName = String(body.certName || "GHM21 LEADER").trim();
      const rankName = String(body.rankName || "MEMBER").trim();
      const imageBase64 = String(body.imageBase64 || "");

      if (!chatId || !/^-?\d{5,20}$/.test(chatId)) {
        return res.status(200).json({
          ok: false,
          needStart: true,
          error: "Save your Telegram ID or @username in Dashboard and tap Start ↗ on GHM21 Alerts once so the bot can DM your certificate."
        });
      }
      if (!imageBase64 || imageBase64.length < 100) {
        return res.status(400).json({ ok: false, error: "Certificate image could not be encoded." });
      }

      const rawB64 = imageBase64.includes(",") ? imageBase64.split(",")[1] : imageBase64;
      const buf = Buffer.from(rawB64, "base64");
      const form = new FormData();
      form.append("chat_id", chatId);
      form.append(
        "caption",
        `🎓 GHM21 Official Web3 Leadership Certificate\n👤 Recipient: ${certName}\n🏅 Rank: ${rankName}\n🔐 Wallet: ${wallet.slice(0, 6)}...${wallet.slice(-4)}\n\nCode is Law • Transparency is Trust`
      );
      form.append("photo", new Blob([buf], { type: "image/png" }), "GHM21_Certificate.png");

      const sent = await tgFormCall(token, "sendPhoto", form).catch(e => ({ ok: false, description: String(e?.message || "timeout") }));
      if (!sent?.ok) {
        return res.status(200).json({
          ok: false,
          needStart: true,
          error: `Telegram could not DM Chat ID ${chatId} (${sent?.description || "Tap Start ↗ on GHM21 Alerts first"}).`
        });
      }
      return res.status(200).json({ ok: true });
    }

    if (action === "broadcast_ad") {
      if (!token) return res.status(200).json({ ok: true, configured: false });
      const txHash = String(body.txHash || "").trim();
      const text = String(body.text || "").trim();
      const adUrl = String(body.adUrl || "").trim();
      const plan = Number(body.plan || 0);
      const costStr = String(body.costStr || "0.50");
      const membersCount = Math.max(1, Number(body.membersCount || 1));

      if (!txHash || broadcastedAdTx.has(txHash.toLowerCase())) {
        return res.status(200).json({ ok: true, duplicate: true });
      }
      const paidOk = await verifyTxOnChain(txHash);
      if (!paidOk) {
        return res.status(400).json({ ok: false, error: "On-chain payment receipt not verified." });
      }
      broadcastedAdTx.add(txHash.toLowerCase());

      const tierBadge = plan >= 4 ? "🔥 VIP 7-DAY SPOTLIGHT" : (plan === 3 ? "⚡ FEATURED 3-DAY SPOTLIGHT" : "📣 SPONSORED COMMUNITY SPOTLIGHT");
      const msgHtml = `${tierBadge}\n\n<b>${escHtml(text)}</b>\n🔗 <a href="${escHtml(adUrl)}">${escHtml(adUrl)}</a>\n\n👥 Live before <b>${membersCount.toLocaleString()}</b> Verified USDT Members on GHM21 (+$${escHtml(costStr)} added to Reserve)`;

      const sent = await tgCall(token, "sendMessage", {
        chat_id: mainChat,
        text: msgHtml,
        parse_mode: "HTML",
        disable_web_page_preview: false
      }).catch(() => null);

      let pinned = false;
      if (plan >= 3 && sent?.ok && sent.result?.message_id) {
        const pinRes = await tgCall(token, "pinChatMessage", {
          chat_id: mainChat,
          message_id: sent.result.message_id,
          disable_notification: true
        }).catch(() => null);
        pinned = Boolean(pinRes?.ok);
      }
      return res.status(200).json({ ok: true, posted: Boolean(sent?.ok), pinned, channel: mainChat });
    }

    if (action === "milestone_sync") {
      if (!token) return res.status(200).json({ ok: true, configured: false });
      const members = Number(body.members || 0);
      const volume = Number(body.volume || 0);
      const circles = Number(body.circles || 0);
      const vaultUsd = Number(body.vaultUsd || 0);
      const eventKey = String(body.eventKey || "").trim();
      const eventHtml = String(body.eventHtml || "").trim();

      const ms = getMilestonesStore();
      let fired = false;

      let hitMem = 0;
      for (const mTarget of MEMBER_MILESTONES) {
        if (members >= mTarget && mTarget > Number(ms.members || 0)) hitMem = mTarget;
      }
      if (hitMem > 0) {
        ms.members = hitMem;
        fired = true;
        await tgCall(token, "sendMessage", {
          chat_id: mainChat,
          text: `🎉 <b>GHM21 COMMUNITY MILESTONE!</b>\n\n👥 <b>${members.toLocaleString()}+ Verified USDT Participants</b> on BNB Smart Chain!\n📊 Total Volume: <b>$${volume.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USDT</b>\n🛡️ Locked Elastic Reserve: <b>$${vaultUsd.toFixed(2)} USDT</b>\n\n<i>Code is Law • 100% Peer-to-Peer Single Line</i>`,
          parse_mode: "HTML",
          disable_web_page_preview: true
        }).catch(() => null);
      }

      let hitVol = 0;
      for (const vTarget of VOLUME_MILESTONES) {
        if (volume >= vTarget && vTarget > Number(ms.volume || 0)) hitVol = vTarget;
      }
      if (hitVol > 0) {
        ms.volume = hitVol;
        fired = true;
        await tgCall(token, "sendMessage", {
          chat_id: mainChat,
          text: `🚀 <b>GHM21 VOLUME MILESTONE!</b>\n\n💰 Protocol volume crossed <b>$${hitVol.toLocaleString()} USDT</b>!\n👥 Active Members: <b>${members.toLocaleString()}</b> • 🎓 Completed Circles: <b>${circles.toLocaleString()}</b>\n🛡️ Elastic Vault Reserve: <b>$${vaultUsd.toFixed(2)} USDT</b>`,
          parse_mode: "HTML",
          disable_web_page_preview: true
        }).catch(() => null);
      }

      let hitCir = 0;
      for (const cTarget of CIRCLE_MILESTONES) {
        if (circles >= cTarget && cTarget > Number(ms.circles || 0)) hitCir = cTarget;
      }
      if (hitCir > 0) {
        ms.circles = hitCir;
        fired = true;
        await tgCall(token, "sendMessage", {
          chat_id: mainChat,
          text: `🎓 <b>3-ROUND GRADUATION MILESTONE!</b>\n\n<b>${circles.toLocaleString()} Full 3-Round Circles</b> completed at +40% recommit profit on GHM21!`,
          parse_mode: "HTML",
          disable_web_page_preview: true
        }).catch(() => null);
      }

      if (eventKey && eventHtml) {
        if (!ms.events) ms.events = {};
        if (!ms.events[eventKey]) {
          ms.events[eventKey] = Date.now();
          fired = true;
          await tgCall(token, "sendMessage", {
            chat_id: mainChat,
            text: eventHtml,
            parse_mode: "HTML",
            disable_web_page_preview: true
          }).catch(() => null);
        }
      }

      if (fired) saveMilestonesStore();
      return res.status(200).json({ ok: true, fired, channel: mainChat });
    }

    if (action === "update_links") {
      const wallet = String(body.wallet || "").trim().toLowerCase();
      const payloadStr = String(body.payloadStr || "");
      const signature = String(body.signature || "");

      if (!/^0x[0-9a-f]{40}$/.test(wallet) || !/^0x[0-9a-fA-F]{130}$/.test(signature) || payloadStr.length < 10 || payloadStr.length > 1600) {
        return res.status(400).json({ ok: false, error: "Invalid signature or link configuration." });
      }

      const opsOnChain = await fetchOnChainOperationsWallet();
      if (opsOnChain && wallet !== opsOnChain) {
        return res.status(403).json({ ok: false, error: "Only the Operations wallet can update global social & channel links." });
      }

      let parsed = null;
      try { parsed = JSON.parse(payloadStr); } catch {}
      if (!parsed || typeof parsed !== "object") {
        return res.status(400).json({ ok: false, error: "Invalid links JSON." });
      }

      const rec = { wallet, payloadStr, signature, savedAt: Date.now() };
      saveLiveLinksConfig(rec);
      return res.status(200).json({ ok: true, liveLinks: rec });
    }

    if (action === "lookup_chat") {
      const rawIn = String(body.handle || "").trim().replace(/^ID:/i, "");
      const isNumId = /^\d{5,16}$/.test(rawIn);
      const rawHandle = isNumId ? "" : rawIn.replace(/^@/, "").toLowerCase();
      const directChatId = isNumId ? rawIn : "";
      const wallet = String(body.wallet || "").trim();
      const wLow = wallet.toLowerCase();
      const wTag = wLow.startsWith("0x") ? wLow.slice(2, 12) : wLow;

      if (!wLow) return res.status(400).json({ ok: false, error: "Connect wallet first." });

      if (rawHandle && boundHandleToWallet.has(rawHandle) && boundHandleToWallet.get(rawHandle) !== wLow && boundHandleToWallet.get(rawHandle) !== wTag) {
        return res.status(400).json({
          ok: false,
          error: "This Telegram @username is already linked to another wallet."
        });
      }
      if (directChatId && boundChatToWallet.has(directChatId) && boundChatToWallet.get(directChatId) !== wLow && boundChatToWallet.get(directChatId) !== wTag) {
        return res.status(400).json({
          ok: false,
          error: "This Telegram Account ID is already linked to another wallet."
        });
      }

      if (!token) {
        if (rawHandle) boundHandleToWallet.set(rawHandle, wLow);
        if (directChatId) boundChatToWallet.set(directChatId, wLow);
        return res.status(200).json({ ok: true, configured: false, chatId: directChatId });
      }

      if (directChatId) {
        boundChatToWallet.set(directChatId, wLow);
      }

      const upd = await tgCall(token, "getUpdates", { limit: 100 }).catch(() => null);
      let foundChatId = directChatId;
      let foundUser = "";

      if (upd?.ok && Array.isArray(upd.result)) {
        for (let i = 0; i < upd.result.length; i++) {
          const m = upd.result[i].message || upd.result[i].edited_message;
          if (!m || !m.from) continue;
          const uName = String(m.from.username || "").toLowerCase();
          const cId = String(m.chat.id);
          const txt = String(m.text || "").toLowerCase().trim();
          const startMatch = txt.match(/^\/start\s+([0-9a-f_]{6,44})/);
          if (startMatch) {
            const tag = startMatch[1].replace(/^link_/, "");
            if (!boundChatToWallet.has(cId)) boundChatToWallet.set(cId, tag);
            if (uName && !boundHandleToWallet.has(uName)) boundHandleToWallet.set(uName, tag);
          }
        }

        if (rawHandle && boundHandleToWallet.has(rawHandle)) {
          const existingOwner = boundHandleToWallet.get(rawHandle);
          if (existingOwner !== wLow && existingOwner !== wTag) {
            return res.status(400).json({
              ok: false,
              error: "This Telegram account is already registered to another wallet."
            });
          }
        }

        for (let i = upd.result.length - 1; i >= 0; i--) {
          const m = upd.result[i].message || upd.result[i].edited_message;
          if (!m || !m.from) continue;
          const uName = String(m.from.username || "").toLowerCase();
          const cId = String(m.chat.id);
          const txt = String(m.text || "").toLowerCase();

          if ((directChatId && cId === directChatId) || (rawHandle && uName === rawHandle) || (wTag && txt.includes(wTag))) {
            const owner = boundChatToWallet.get(cId);
            if (owner && owner !== wLow && owner !== wTag) {
              return res.status(400).json({
                ok: false,
                error: "This Telegram Account ID is already bound to another wallet."
              });
            }
            foundChatId = cId;
            foundUser = m.from.username ? `@${m.from.username}` : (directChatId ? `ID:${cId}` : String(m.from.first_name || "Member"));
            boundChatToWallet.set(cId, wLow);
            if (uName) boundHandleToWallet.set(uName, wLow);
            break;
          }
        }
      }

      if (rawHandle && !boundHandleToWallet.has(rawHandle)) {
        boundHandleToWallet.set(rawHandle, wLow);
      }

      if (foundChatId && body.sendWelcome) {
        await tgCall(token, "sendMessage", {
          chat_id: foundChatId,
          text: `✅ <b>GHM21 Alerts Linked!</b>\nWallet: <code>${wallet}</code>\nPrivate login, PH, 1:1 payout, certificate, and task alerts are now active.`,
          parse_mode: "HTML",
          disable_web_page_preview: true
        }).catch(() => null);
      }
      return res.status(200).json({ ok: true, configured: true, chatId: foundChatId, username: foundUser });
    }

    if (action === "check_media_hash") {
      const mediaHash = String(body.mediaHash || "").trim().toLowerCase();
      const wLow = String(body.wallet || "").trim().toLowerCase();
      if (mediaHash && usedMediaRegistry.has(mediaHash)) {
        const entry = usedMediaRegistry.get(mediaHash);
        const sameWalletPending = wLow && entry.wallet === wLow && !entry.confirmed && (Date.now() - entry.postedAt < 3600000);
        if (!sameWalletPending) {
          return res.status(400).json({
            ok: false,
            duplicate: true,
            error: "This screenshot was already submitted. Please attach your fresh payout screenshot."
          });
        }
      }
      return res.status(200).json({ ok: true });
    }

    if (action === "upload_loh_first" || action === "post_loh") {
      const wallet = String(body.wallet || "").trim();
      const wLow = wallet.toLowerCase();
      const mediaHash = String(body.mediaHash || "").trim().toLowerCase();
      const handle = String(body.handle || wallet);
      const lohMsg = String(body.lohMsg || "");
      const earned = String(body.earned || "");
      const mediaBase64 = String(body.mediaBase64 || "");
      const mimeType = String(body.mimeType || "image/jpeg");

      if (mediaHash && usedMediaRegistry.has(mediaHash)) {
        const prev = usedMediaRegistry.get(mediaHash);
        const sameWalletRetry = wLow && prev.wallet === wLow && !prev.confirmed && (Date.now() - prev.postedAt < 3600000);
        if (!sameWalletRetry) {
          return res.status(400).json({
            ok: false,
            duplicate: true,
            error: "This Letter of Happiness screenshot was already submitted. Attach your fresh payout screenshot."
          });
        }
        return res.status(200).json({ ok: true, postedToTelegram: true, alreadyUploaded: true, channel: lohChat });
      }

      if (!token) {
        return res.status(200).json({ ok: true, postedToTelegram: false, failOpen: true, reason: "Missing TELEGRAM_BOT_TOKEN in Vercel Settings", channel: lohChat });
      }

      const caption = `🌟 GHM21 Letter of Happiness\n👤 ${handle}\n💰 Payout: +$${earned} USDT (1:1 Instant)\n💬 "${lohMsg}"\n🔐 Wallet: ${wallet.slice(0, 6)}...${wallet.slice(-4)}`;
      let tgOk = false;
      let msgRef = "";
      let tgErrDesc = "";

      try {
        if (mediaBase64 && mediaBase64.length > 64) {
          const rawB64 = mediaBase64.includes(",") ? mediaBase64.split(",")[1] : mediaBase64;
          const buf = Buffer.from(rawB64, "base64");
          const form = new FormData();
          form.append("chat_id", lohChat);
          form.append("caption", caption.slice(0, 1020));
          form.append("photo", new Blob([buf], { type: mimeType }), "loh.jpg");
          const up = await tgFormCall(token, "sendPhoto", form).catch(e => ({ ok: false, description: String(e?.message || "timeout") }));
          if (up?.ok) {
            tgOk = true;
            msgRef = String(up.result?.message_id || "ok");
          } else {
            tgErrDesc = String(up?.description || "Bot cannot post to channel");
          }
        } else {
          const up = await tgCall(token, "sendMessage", {
            chat_id: lohChat,
            text: caption,
            disable_web_page_preview: true
          }).catch(e => ({ ok: false, description: String(e?.message || "timeout") }));
          if (up?.ok) tgOk = true;
          else tgErrDesc = String(up?.description || "Bot cannot post to channel");
        }
      } catch (e) {
        tgOk = false;
        tgErrDesc = String(e?.message || "Upload error");
      }

      if (tgOk && mediaHash) {
        usedMediaRegistry.set(mediaHash, { wallet: wLow, confirmed: false, postedAt: Date.now(), mediaRef: msgRef });
      }

      return res.status(200).json({
        ok: true,
        postedToTelegram: tgOk,
        failOpen: !tgOk,
        reason: tgErrDesc,
        channel: lohChat
      });
    }

    if (action === "confirm_loh_tx") {
      const mediaHash = String(body.mediaHash || "").trim().toLowerCase();
      const chatId = String(body.chatId || "").trim();
      const earned = String(body.earned || "");
      const txHash = String(body.txHash || "");

      if (mediaHash && usedMediaRegistry.has(mediaHash)) {
        const rec = usedMediaRegistry.get(mediaHash);
        rec.confirmed = true;
        usedMediaRegistry.set(mediaHash, rec);
      }

      if (token && chatId && /^-?\d+$/.test(chatId)) {
        const txLink = txHash ? `\n🔗 <a href="https://bscscan.com/tx/${txHash}">Verify on BscScan</a>` : "";
        await tgCall(token, "sendMessage", {
          chat_id: chatId,
          text: `🔔 <b>GHM21 Alerts</b>\n✅ Your Letter of Happiness (+$${earned} USDT) is verified on-chain &amp; published to ${lohChat}!${txLink}`,
          parse_mode: "HTML",
          disable_web_page_preview: true
        }).catch(() => null);
      }
      return res.status(200).json({ ok: true });
    }

    if (action === "upload_task_media") {
      const postUrl = String(body.postUrl || "").trim();
      const canonUrl = canonicalizeTaskUrl(postUrl);
      const mediaBase64 = String(body.mediaBase64 || "");
      const mediaHash = String(body.mediaHash || "").trim().toLowerCase();
      const mimeType = String(body.mimeType || "image/jpeg");
      const wallet = String(body.wallet || "");
      const wLow = wallet.toLowerCase();
      const tgUser = String(body.tgHandle || body.tgChatId || "");
      const isBoost = Boolean(body.isCommunityBoost);

      if (!isDeepSocialPostUrl(postUrl) || !canonUrl) {
        return res.status(400).json({
          ok: false,
          validationError: true,
          error: "Paste your exact post/video link (not a bare homepage like facebook.com/)."
        });
      }

      const urlStore = getTaskUrlsStore();
      if (urlStore[canonUrl]) {
        const prevU = urlStore[canonUrl];
        const samePendingRetry = wLow && prevU.wallet === wLow && !prevU.confirmed && (Date.now() - Number(prevU.at || 0) < 600000);
        if (!samePendingRetry) {
          return res.status(400).json({
            ok: false,
            duplicate: true,
            error: "Duplicate task link! This post URL has already been submitted and cannot be reused by you or any other participant."
          });
        }
      }

      if (!mediaBase64 || mediaBase64.length < 64) {
        return res.status(400).json({
          ok: false,
          validationError: true,
          error: "Attach a screenshot picture or short video of your post."
        });
      }
      if (mediaHash && usedMediaRegistry.has(mediaHash)) {
        const prev = usedMediaRegistry.get(mediaHash);
        const sameRetry = wLow && prev.wallet === wLow && !prev.confirmed && (Date.now() - prev.postedAt < 3600000);
        if (!sameRetry) {
          return res.status(400).json({
            ok: false,
            duplicate: true,
            error: "Duplicate picture/video detected! You cannot reuse an already submitted screenshot."
          });
        }
        return res.status(200).json({ ok: true, mediaRef: prev.mediaRef || "tg-proof", canonicalUrl: canonUrl, hosted: true });
      }

      const isVid = mimeType.startsWith("video/");
      let mediaRef = isVid ? "vid-proof" : "img-proof";
      let hosted = false;

      if (token) {
        try {
          const rawB64 = mediaBase64.includes(",") ? mediaBase64.split(",")[1] : mediaBase64;
          const buf = Buffer.from(rawB64, "base64");
          const ext = isVid ? "mp4" : "jpg";
          const form = new FormData();
          form.append("chat_id", taskChat);
          form.append(
            "caption",
            `📣 GHM21 ${isBoost ? "Community Boost" : "Task Proof"}\n👤 Telegram: ${tgUser}\n🔐 Wallet: ${wallet}\n🔗 Post: ${canonUrl}`
          );
          form.append(isVid ? "video" : "photo", new Blob([buf], { type: mimeType }), `proof.${ext}`);

          const upRes = await tgFormCall(token, isVid ? "sendVideo" : "sendPhoto", form).catch(() => null);
          if (upRes?.ok && upRes.result) {
            hosted = true;
            const msg = upRes.result;
            const chatUser = msg.chat?.username;
            if (chatUser && msg.message_id) {
              mediaRef = `https://t.me/${chatUser}/${msg.message_id}`;
            } else if (msg.chat?.id && msg.message_id) {
              const cleanId = String(msg.chat.id).replace(/^-100/, "");
              mediaRef = `https://t.me/c/${cleanId}/${msg.message_id}`;
            }
          }
        } catch {}
      }

      urlStore[canonUrl] = { wallet: wLow, confirmed: false, at: Date.now() };
      saveTaskUrlsStore();

      if (hosted && mediaHash) {
        usedMediaRegistry.set(mediaHash, { wallet: wLow, confirmed: false, postedAt: Date.now(), mediaRef });
      }

      return res.status(200).json({ ok: true, mediaRef, canonicalUrl: canonUrl, hosted, failOpen: !hosted });
    }

    if (action === "confirm_task_tx") {
      const canonUrl = canonicalizeTaskUrl(body.postUrl || "");
      const mediaHash = String(body.mediaHash || "").trim().toLowerCase();
      if (canonUrl) {
        const urlStore = getTaskUrlsStore();
        if (urlStore[canonUrl]) {
          urlStore[canonUrl].confirmed = true;
          saveTaskUrlsStore();
        }
      }
      if (mediaHash && usedMediaRegistry.has(mediaHash)) {
        const rec = usedMediaRegistry.get(mediaHash);
        rec.confirmed = true;
        usedMediaRegistry.set(mediaHash, rec);
      }
      return res.status(200).json({ ok: true });
    }

    if (action === "notify") {
      if (!token) return res.status(200).json({ ok: true, configured: false });

      const kind = String(body.kind || "");
      const chatId = String(body.chatId || "").trim();
      const text = String(body.text || "");
      const txHash = String(body.txHash || "");
      const txLink = txHash ? `\n🔗 <a href="https://bscscan.com/tx/${txHash}">Verify on BscScan</a>` : "";

      if (chatId && /^-?\d+$/.test(chatId) && text) {
        await tgCall(token, "sendMessage", {
          chat_id: chatId,
          text: `🔔 <b>GHM21 Alerts</b>\n${text}${txLink}`,
          parse_mode: "HTML",
          disable_web_page_preview: true
        }).catch(() => null);
      }

      if (mainChat && ["COMP_START", "COMP_WIN", "SUPPORT"].includes(kind)) {
        await tgCall(token, "sendMessage", {
          chat_id: mainChat,
          text: `${text}${txLink}`,
          parse_mode: "HTML",
          disable_web_page_preview: true
        }).catch(() => null);
      }

      return res.status(200).json({ ok: true, configured: true });
    }

    return res.status(200).json({ ok: true });
  } catch (err) {
    return res.status(200).json({ ok: true, failOpen: true, note: String(err?.message || err) });
  }
}
