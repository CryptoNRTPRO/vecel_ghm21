import fs from "fs";

export const config = {
  api: {
    bodyParser: {
      sizeLimit: "10mb"
    }
  }
};

const PROTOCOL_ADDR = "0xF7FC752561799283cE266C04C8789F3a21a460B6";
const OPS_FALLBACK_ADDR = "0xF926618D3Ff9302E5c11E3935FB6aD54Afc65dAD".toLowerCase();
const EXPLORER_BASE = "https://bscscan.com";
const BSC_RPCS = [
  "https://bsc-rpc.publicnode.com",
  "https://1rpc.io/bnb",
  "https://bsc.drpc.org",
  "https://binance.llamarpc.com",
  "https://bsc-dataseed1.bnbchain.org",
  "https://bsc-dataseed1.defibit.io",
  "https://bsc.meowrpc.com",
  "https://rpc.ankr.com/bsc"
];

const LINKS_TMP_PATH = "/tmp/ghm21_live_links_v31.json";
const CLICKS_TMP_PATH = "/tmp/ghm21_ad_clicks_v31.json";
const MILESTONES_TMP_PATH = "/tmp/ghm21_milestones_v31.json";
const TASK_URLS_TMP_PATH = "/tmp/ghm21_task_urls_v31.json";
const BINDINGS_TMP_PATH = "/tmp/ghm21_wallet_bindings_v31.json";
const AD_MSGS_TMP_PATH = "/tmp/ghm21_ad_messages_v31.json";
const CUSTOM_TASKS_TMP_PATH = "/tmp/ghm21_custom_tasks_v31.json";

const usedMediaRegistry = new Map();
const broadcastedAdTx = new Set();

let cachedOpsWallet = "";
let liveLinksMemory = null;
let adClicksMemory = null;
let milestonesMemory = null;
let taskUrlsMemory = null;
let bindingsMemory = null;
let adMsgsMemory = null;
let customTasksMemory = null;
const ipRateBuckets = new Map();

function checkApiRateLimit(req, action) {
  if (req.method === "GET" || action === "bot_info") return true;
  const xff = String(req.headers?.["x-forwarded-for"] || req.socket?.remoteAddress || "anon");
  const ip = xff.split(",")[0].trim().slice(0, 64) || "anon";
  const now = Date.now();
  let b = ipRateBuckets.get(ip);
  if (!b || now - b.winStart > 60000) {
    b = { winStart: now, count: 0 };
    ipRateBuckets.set(ip, b);
    if (ipRateBuckets.size > 4000) {
      for (const [k, v] of ipRateBuckets.entries()) {
        if (now - v.winStart > 120000) ipRateBuckets.delete(k);
      }
    }
  }
  b.count += 1;
  return b.count <= 28;
}

function loadCustomTasksConfig() {
  if (customTasksMemory) return customTasksMemory;
  const parsed = loadJsonTmp(CUSTOM_TASKS_TMP_PATH, null);
  if (parsed && parsed.payloadStr && parsed.signature) {
    customTasksMemory = parsed;
    return parsed;
  }
  return null;
}

function saveCustomTasksConfig(rec) {
  customTasksMemory = rec;
  saveJsonTmp(CUSTOM_TASKS_TMP_PATH, rec);
}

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
  if (!milestonesMemory) {
    const existed = fs.existsSync(MILESTONES_TMP_PATH);
    milestonesMemory = loadJsonTmp(MILESTONES_TMP_PATH, {
      initialized: existed,
      members: 0,
      volume: 0,
      circles: 0,
      events: {},
      rankUps: {}
    });
    if (!milestonesMemory.events) milestonesMemory.events = {};
    if (!milestonesMemory.rankUps) milestonesMemory.rankUps = {};
  }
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

function getBindingsStore() {
  if (!bindingsMemory) {
    bindingsMemory = loadJsonTmp(BINDINGS_TMP_PATH, { byWallet: {}, byHandle: {}, byChatId: {}, byTag: {} });
    if (!bindingsMemory.byWallet) bindingsMemory.byWallet = {};
    if (!bindingsMemory.byHandle) bindingsMemory.byHandle = {};
    if (!bindingsMemory.byChatId) bindingsMemory.byChatId = {};
    if (!bindingsMemory.byTag) bindingsMemory.byTag = {};
  }
  return bindingsMemory;
}

function saveBindingsStore() {
  if (bindingsMemory) saveJsonTmp(BINDINGS_TMP_PATH, bindingsMemory);
}

function bindWalletServerSide(wallet, chatId = "", handle = "") {
  const wLow = String(wallet || "").trim().toLowerCase();
  if (!/^0x[0-9a-f]{40}$/.test(wLow)) return;
  const wTag = wLow.slice(2, 12);
  const b = getBindingsStore();
  const prev = b.byWallet[wLow] || {};
  const cleanChat = String(chatId || prev.chatId || "").trim();
  const cleanHandle = String(handle || prev.handle || "").trim();
  const normH = cleanHandle.replace(/^@/, "").toLowerCase();

  b.byWallet[wLow] = {
    chatId: cleanChat,
    handle: cleanHandle,
    updatedAt: Date.now()
  };
  b.byTag[wTag] = wLow;
  if (cleanChat && /^-?\d+$/.test(cleanChat)) b.byChatId[cleanChat] = wLow;
  if (normH && !normH.startsWith("id:")) b.byHandle[normH] = wLow;
  saveBindingsStore();
}

async function resolveChatIdForWallet(token, walletAddr, fallbackChatId = "") {
  if (fallbackChatId && /^-?\d+$/.test(String(fallbackChatId).trim())) {
    return String(fallbackChatId).trim();
  }
  const wLow = String(walletAddr || "").trim().toLowerCase();
  if (!/^0x[0-9a-f]{40}$/.test(wLow)) return "";
  const wTag = wLow.slice(2, 12);
  const b = getBindingsStore();
  if (b.byWallet[wLow]?.chatId && /^-?\d+$/.test(b.byWallet[wLow].chatId)) {
    return b.byWallet[wLow].chatId;
  }
  const savedHandle = (b.byWallet[wLow]?.handle || "").replace(/^@/, "").toLowerCase();
  if (!token) return "";

  const upd = await tgCall(token, "getUpdates", { limit: 100 }).catch(() => null);
  if (upd?.ok && Array.isArray(upd.result)) {
    for (let i = upd.result.length - 1; i >= 0; i--) {
      const m = upd.result[i].message || upd.result[i].edited_message;
      if (!m || !m.from || !m.chat) continue;
      const cId = String(m.chat.id);
      const uName = String(m.from.username || "").toLowerCase();
      const txt = String(m.text || "").toLowerCase();
      if ((wTag && txt.includes(wTag)) || (savedHandle && uName === savedHandle)) {
        bindWalletServerSide(wLow, cId, uName ? `@${m.from.username}` : "");
        return cId;
      }
    }
  }
  return "";
}

function getAdMsgsStore() {
  if (!adMsgsMemory) adMsgsMemory = loadJsonTmp(AD_MSGS_TMP_PATH, { items: [] });
  if (!Array.isArray(adMsgsMemory.items)) adMsgsMemory.items = [];
  return adMsgsMemory;
}

function saveAdMsgsStore() {
  if (adMsgsMemory) {
    if (adMsgsMemory.items.length > 200) adMsgsMemory.items = adMsgsMemory.items.slice(-200);
    saveJsonTmp(AD_MSGS_TMP_PATH, adMsgsMemory);
  }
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
  const callData = "0xdf809fe0" + "0".repeat(64);
  for (const rpc of BSC_RPCS) {
    try {
      const r = await fetch(rpc, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          jsonrpc: "2.0",
          id: 1,
          method: "eth_call",
          params: [{ to: PROTOCOL_ADDR, data: callData }, "latest"]
        })
      }).then(x => x.json());
      if (r?.result && r.result.length >= 2 + 14 * 64) {
        const word13 = r.result.slice(2 + 13 * 64, 2 + 14 * 64);
        const addr = ("0x" + word13.slice(-40)).toLowerCase();
        if (/^0x[0-9a-f]{40}$/.test(addr) && addr !== "0x0000000000000000000000000000000000000000") {
          cachedOpsWallet = addr;
          return cachedOpsWallet;
        }
      }
    } catch {}
  }
  return cachedOpsWallet || OPS_FALLBACK_ADDR;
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
    if (!checkApiRateLimit(req, action)) {
      return res.status(429).json({ ok: false, error: "Too many requests — please wait a few seconds." });
    }
    const storedCustomTasksRec = loadCustomTasksConfig();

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
        customTasks: storedCustomTasksRec || null,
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
      const wallet = String(body.wallet || "").trim();
      const chatId = await resolveChatIdForWallet(token, wallet, String(body.chatId || "").trim());
      const certName = String(body.certName || "GHM21 LEADER").trim();
      const rankName = String(body.rankName || "MEMBER").trim();
      const cardMode = String(body.cardMode || "cert").trim();
      const payoutUsd = String(body.payoutUsd || "0.00").trim();
      const cardIdNum = String(body.cardId || "1").trim();
      const refUrl = String(body.refUrl || "").trim();
      const imageBase64 = String(body.imageBase64 || "");

      if (!chatId || !/^-?\d{5,20}$/.test(chatId)) {
        return res.status(200).json({
          ok: false,
          needStart: true,
          error: "Save your Telegram ID or @username in Dashboard and tap Start ↗ on GHM21 Alerts once so the bot can DM your card."
        });
      }
      if (!imageBase64 || imageBase64.length < 100) {
        return res.status(400).json({ ok: false, error: "Card image could not be encoded." });
      }

      const rawB64 = imageBase64.includes(",") ? imageBase64.split(",")[1] : imageBase64;
      const buf = Buffer.from(rawB64, "base64");
      const form = new FormData();
      form.append("chat_id", chatId);

      const caption = cardMode === "win"
        ? `🏆 GHM21 Official 1:1 Payout Receipt\n👤 Member: ${certName} (${rankName})\n💰 Payout: +$${payoutUsd} USDT (Card #${cardIdNum})\n🔐 Wallet: ${wallet}\n${refUrl ? "🔗 Join My Team: " + refUrl + "\n" : ""}\nCode is Law • Zero-Balance P2P Mutual Aid`
        : `🎓 GHM21 Official Web3 Leadership Certificate\n👤 Recipient: ${certName}\n🏅 Rank: ${rankName}\n🔐 Wallet: ${wallet.slice(0, 6)}...${wallet.slice(-4)}\n${refUrl ? "🔗 Invite Link: " + refUrl + "\n" : ""}\nCode is Law • Transparency is Trust`;

      form.append("caption", caption.slice(0, 1020));
      form.append("photo", new Blob([buf], { type: "image/png" }), cardMode === "win" ? "GHM21_Payout_Receipt.png" : "GHM21_Certificate.png");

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
      const adId = body.adId !== undefined && body.adId !== null ? Number(body.adId) : null;
      const authorWallet = String(body.wallet || "").trim().toLowerCase();
      const text = String(body.text || "").trim();
      const adUrl = String(body.adUrl || "").trim();
      const plan = Number(body.plan || 0);
      const costStr = String(body.costStr || "0.50");
      const membersCount = Math.max(1, Number(body.membersCount || 1));

      if (authorWallet && body.chatId) {
        bindWalletServerSide(authorWallet, String(body.chatId), String(body.tgHandle || ""));
      }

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
      const messageId = sent?.ok ? sent.result?.message_id : null;
      if (plan >= 3 && messageId) {
        const pinRes = await tgCall(token, "pinChatMessage", {
          chat_id: mainChat,
          message_id: messageId,
          disable_notification: true
        }).catch(() => null);
        pinned = Boolean(pinRes?.ok);
      }

      if (messageId) {
        const adStore = getAdMsgsStore();
        adStore.items.push({
          adId,
          txHash: txHash.toLowerCase(),
          authorWallet,
          text,
          adUrl,
          chatId: mainChat,
          messageId,
          pinned,
          deleted: false,
          postedAt: Date.now()
        });
        saveAdMsgsStore();
      }
      return res.status(200).json({ ok: true, posted: Boolean(sent?.ok), pinned, messageId, channel: mainChat });
    }

    if (action === "ad_removed") {
      if (!token) return res.status(200).json({ ok: true, configured: false });
      const adId = Number(body.adId ?? -1);
      const authorWallet = String(body.authorWallet || "").trim().toLowerCase();
      const adText = String(body.adText || "").trim();
      const adUrl = String(body.adUrl || "").trim();
      const reason = String(body.reason || "Removed by GHM21 Community Moderation / Policy Guardrails").trim();
      const txHash = String(body.txHash || "").trim();

      if (txHash) {
        const modOk = await verifyTxOnChain(txHash);
        if (!modOk) return res.status(400).json({ ok: false, error: "Moderation transaction not verified." });
      }

      let deletedFromChannel = false;
      const adStore = getAdMsgsStore();
      for (let i = adStore.items.length - 1; i >= 0; i--) {
        const rec = adStore.items[i];
        if (rec.deleted) continue;
        const matchById = adId >= 0 && rec.adId !== null && Number(rec.adId) === adId;
        const matchByMeta = authorWallet && rec.authorWallet === authorWallet && (
          (adText && rec.text === adText) || (adUrl && rec.adUrl === adUrl)
        );
        if (matchById || matchByMeta) {
          if (rec.pinned) {
            await tgCall(token, "unpinChatMessage", {
              chat_id: rec.chatId || mainChat,
              message_id: rec.messageId
            }).catch(() => null);
          }
          const delRes = await tgCall(token, "deleteMessage", {
            chat_id: rec.chatId || mainChat,
            message_id: rec.messageId
          }).catch(() => null);
          rec.deleted = true;
          deletedFromChannel = Boolean(delRes?.ok);
          saveAdMsgsStore();
          break;
        }
      }

      let dmSent = false;
      const advChatId = await resolveChatIdForWallet(token, authorWallet, String(body.chatId || ""));
      if (advChatId) {
        const txLink = txHash ? `\n🔗 <a href="${EXPLORER_BASE}/tx/${txHash}">Verify Moderation Tx</a>` : "";
        const dmRes = await tgCall(token, "sendMessage", {
          chat_id: advChatId,
          text: `🔔 <b>GHM21 Spotlight Moderation</b>\n⚠️ Your Spotlight Ad${adId >= 0 ? " #" + adId : ""}${adText ? ' ("' + escHtml(adText) + '")' : ""} was removed from the GHM21 board &amp; ${escHtml(mainChat)}.\n📋 Reason: ${escHtml(reason)}${txLink}`,
          parse_mode: "HTML",
          disable_web_page_preview: true
        }).catch(() => null);
        dmSent = Boolean(dmRes?.ok);
      }

      return res.status(200).json({ ok: true, deletedFromChannel, dmSent });
    }

    if (action === "milestone_sync" || action === "rank_up_sync") {
      if (!token) return res.status(200).json({ ok: true, configured: false });
      const members = Number(body.members || 0);
      const volume = Number(body.volume || 0);
      const circles = Number(body.circles || 0);
      const vaultUsd = Number(body.vaultUsd || 0);
      const eventKey = String(body.eventKey || "").trim();
      const eventHtml = String(body.eventHtml || "").trim();
      const rankUp = body.rankUp && typeof body.rankUp === "object" ? body.rankUp : null;

      const ms = getMilestonesStore();
      let fired = false;

      if (!ms.initialized) {
        let seedMem = 0;
        for (const t of MEMBER_MILESTONES) if (members >= t) seedMem = t;
        let seedVol = 0;
        for (const t of VOLUME_MILESTONES) if (volume >= t) seedVol = t;
        let seedCir = 0;
        for (const t of CIRCLE_MILESTONES) if (circles >= t) seedCir = t;

        ms.members = seedMem;
        ms.volume = seedVol;
        ms.circles = seedCir;
        ms.initialized = true;
        saveMilestonesStore();
      } else {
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
      }

      if (rankUp && rankUp.wallet) {
        const wLow = String(rankUp.wallet).trim().toLowerCase();
        const rkNum = Number(rankUp.rank || 0);
        const opsLow = await fetchOnChainOperationsWallet();
        if (/^0x[0-9a-f]{40}$/.test(wLow) && (rkNum === 2 || rkNum === 3) && (!opsLow || wLow !== opsLow)) {
          const rKey = `${wLow}_${rkNum}`;
          if (!ms.rankUps[rKey]) {
            ms.rankUps[rKey] = Date.now();
            fired = true;
            const rkTitle = rkNum === 3 ? "👑 NEW GHM21 MANAGER UNLOCKED!" : "🌟 NEW GHM21 LEADER UNLOCKED!";
            const rkBadge = rkNum === 3 ? "Manager (Rank 3 • L1–L5 Matrix + Daily Manager Pool)" : "Leader (Rank 2 • L1–L3 Matrix)";
            const sWal = `${rankUp.wallet.slice(0, 6)}...${rankUp.wallet.slice(-4)}`;
            await tgCall(token, "sendMessage", {
              chat_id: mainChat,
              text: `${rkTitle}\n\n🏅 Congratulations to <code>${escHtml(sWal)}</code> for achieving <b>${rkBadge}</b> on GHM21!\n👥 Directs: <b>${Number(rankUp.directs || 0)}</b> • 📊 Team Vol: <b>$${Number(rankUp.teamVol || 0).toLocaleString()} USDT</b>\n\n<i>Code is Law • Decentralized Leadership</i>`,
              parse_mode: "HTML",
              disable_web_page_preview: true
            }).catch(() => null);
          }
        }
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

    if (action === "update_custom_tasks") {
      const wallet = String(body.wallet || "").trim().toLowerCase();
      const payloadStr = String(body.payloadStr || "");
      const signature = String(body.signature || "");

      if (!/^0x[0-9a-f]{40}$/.test(wallet) || !/^0x[0-9a-fA-F]{130}$/.test(signature) || payloadStr.length < 10 || payloadStr.length > 3500) {
        return res.status(400).json({ ok: false, error: "Invalid signature or custom task payload." });
      }
      const opsOnChain = await fetchOnChainOperationsWallet();
      if (opsOnChain && wallet !== opsOnChain) {
        return res.status(403).json({ ok: false, error: "Only the Operations wallet can update custom tasks." });
      }
      let parsed = null;
      try { parsed = JSON.parse(payloadStr); } catch {}
      if (!parsed || typeof parsed !== "object") {
        return res.status(400).json({ ok: false, error: "Invalid custom tasks JSON." });
      }
      const rec = { wallet, payloadStr, signature, savedAt: Date.now() };
      saveCustomTasksConfig(rec);
      return res.status(200).json({ ok: true, customTasks: rec });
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

      const b = getBindingsStore();
      if (rawHandle && b.byHandle[rawHandle] && b.byHandle[rawHandle] !== wLow && b.byHandle[rawHandle] !== wTag) {
        return res.status(400).json({
          ok: false,
          error: "This Telegram @username is already linked to another wallet."
        });
      }
      if (directChatId && b.byChatId[directChatId] && b.byChatId[directChatId] !== wLow && b.byChatId[directChatId] !== wTag) {
        return res.status(400).json({
          ok: false,
          error: "This Telegram Account ID is already linked to another wallet."
        });
      }

      if (!token) {
        bindWalletServerSide(wLow, directChatId, rawHandle ? `@${rawHandle}` : "");
        return res.status(200).json({ ok: true, configured: false, chatId: directChatId });
      }

      if (directChatId) {
        bindWalletServerSide(wLow, directChatId, rawHandle ? `@${rawHandle}` : "");
      }

      const upd = await tgCall(token, "getUpdates", { limit: 100 }).catch(() => null);
      let foundChatId = directChatId || b.byWallet[wLow]?.chatId || "";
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
            const fullOwner = b.byTag[tag] || tag;
            if (!b.byChatId[cId]) b.byChatId[cId] = fullOwner;
            if (uName && !b.byHandle[uName]) b.byHandle[uName] = fullOwner;
          }
        }

        if (rawHandle && b.byHandle[rawHandle]) {
          const existingOwner = b.byHandle[rawHandle];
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
            const owner = b.byChatId[cId];
            if (owner && owner !== wLow && owner !== wTag) {
              return res.status(400).json({
                ok: false,
                error: "This Telegram Account ID is already bound to another wallet."
              });
            }
            foundChatId = cId;
            foundUser = m.from.username ? `@${m.from.username}` : (directChatId ? `ID:${cId}` : String(m.from.first_name || "Member"));
            bindWalletServerSide(wLow, cId, m.from.username ? `@${m.from.username}` : foundUser);
            break;
          }
        }
      }

      if (!foundChatId && rawHandle) {
        bindWalletServerSide(wLow, "", `@${rawHandle}`);
      }

      if (foundChatId && body.sendWelcome) {
        await tgCall(token, "sendMessage", {
          chat_id: foundChatId,
          text: `✅ <b>GHM21 Alerts Linked!</b>\nWallet: <code>${wallet}</code>\nPrivate login, PH, 1:1 payout, certificate, ad moderation, and task alerts are now active.`,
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
      const earned = String(body.earned || "0.00");
      const lohMsg = String(body.lohMsg || `Received my $${earned} USDT GHM21 payout! Code is Law!`).trim();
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

      const caption = `📢 Letter of Happiness\nFrom: ${handle}\nAmount: $${earned} USDT\nWallet: ${wallet}\n\n"${lohMsg}"`;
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
      const wallet = String(body.wallet || "").trim();
      const chatId = await resolveChatIdForWallet(token, wallet, String(body.chatId || "").trim());
      const earned = String(body.earned || "");
      const txHash = String(body.txHash || "");

      if (mediaHash && usedMediaRegistry.has(mediaHash)) {
        const rec = usedMediaRegistry.get(mediaHash);
        rec.confirmed = true;
        usedMediaRegistry.set(mediaHash, rec);
      }

      if (token && chatId && /^-?\d+$/.test(chatId)) {
        const txLink = txHash ? `\n🔗 <a href="${EXPLORER_BASE}/tx/${txHash}">Verify on BscScan</a>` : "";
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

      if (wLow && (body.tgChatId || body.tgHandle)) {
        bindWalletServerSide(wLow, String(body.tgChatId || ""), String(body.tgHandle || ""));
      }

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
      const wallet = String(body.wallet || "").trim();
      const chatId = await resolveChatIdForWallet(token, wallet, String(body.chatId || "").trim());
      const text = String(body.text || "");
      const txHash = String(body.txHash || "");
      const txLink = txHash ? `\n🔗 <a href="${EXPLORER_BASE}/tx/${txHash}">Verify on BscScan</a>` : "";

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
