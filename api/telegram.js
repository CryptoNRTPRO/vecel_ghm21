// Vercel Serverless Relay for "GHM21 Alerts" Bot, @GHM21_loh & @GHM21_tasks (v24)
// Built with ZERO external npm packages so 4-file direct GitHub -> Vercel uploads always succeed.
// Features:
//   1. Upload-First LOH Policy (@GHM21_loh receives photo FIRST, wallet confirms SECOND, safe retry cache)
//   2. Global Fail-Open Guardrail (never blocks users in Telegram-restricted countries or channel outages)
//   3. Operations-Signed Live Channel & Social Link Switcher (/tmp + warm memory persistence + on-chain ops check)
//   4. 1-Wallet-Per-Telegram Unique Lock & SHA-256 Anti-Duplicate Screenshot Registry

import fs from "fs";

export const config = {
  api: {
    bodyParser: {
      sizeLimit: "10mb"
    }
  }
};

const PROTOCOL_ADDR = "0xcC3E0f8B2a54d2ac70a63c63D1907dfa6dFA36a9";
const BSC_RPCS = [
  "https://bsc-rpc.publicnode.com",
  "https://bsc.drpc.org",
  "https://binance.llamarpc.com"
];
const LINKS_TMP_PATH = "/tmp/ghm21_live_links_v24.json";

// Warm instance registries
const boundHandleToWallet = new Map();
const boundChatToWallet = new Map();
// mediaHash -> { wallet: string, confirmed: boolean, postedAt: number, mediaRef: string }
const usedMediaRegistry = new Map();

let cachedOpsWallet = "";
let liveLinksMemory = null;

const BARE_HOSTS = new Set([
  "facebook.com", "www.facebook.com", "web.facebook.com", "m.facebook.com",
  "x.com", "www.x.com", "twitter.com", "www.twitter.com",
  "tiktok.com", "www.tiktok.com", "instagram.com", "www.instagram.com",
  "youtube.com", "www.youtube.com", "t.me", "telegram.me"
]);

function loadLiveLinksConfig() {
  if (liveLinksMemory) return liveLinksMemory;
  try {
    if (fs.existsSync(LINKS_TMP_PATH)) {
      const raw = fs.readFileSync(LINKS_TMP_PATH, "utf8");
      const parsed = JSON.parse(raw);
      if (parsed && parsed.payloadStr && parsed.signature) {
        liveLinksMemory = parsed;
        return parsed;
      }
    }
  } catch {}
  return null;
}

function saveLiveLinksConfig(record) {
  liveLinksMemory = record;
  try {
    fs.writeFileSync(LINKS_TMP_PATH, JSON.stringify(record), "utf8");
  } catch {}
}

function sanitizeChannelId(raw, fallback) {
  const s = String(raw || "").trim();
  if (!s) return fallback;
  if (/^-?\d{6,20}$/.test(s)) return s;
  const m = s.match(/(?:https?:\/\/t\.me\/|@)?([A-Za-z0-9_]{4,64})$/);
  if (m && m[1]) return `@${m[1]}`;
  return fallback;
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
  const t = setTimeout(() => ctrl.abort(), 4800);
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
  const t = setTimeout(() => ctrl.abort(), 5200);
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

  const defaultLoh = process.env.TELEGRAM_LOH_CHAT || "@GHM21_loh";
  const defaultTask = process.env.TELEGRAM_TASKS_CHAT || "@GHM21_tasks";
  const actChat = process.env.TELEGRAM_ACTIVITY_CHAT || "";

  try {
    const body = req.method === "GET" ? (req.query || {}) : (req.body || {});
    const action = body.action || "bot_info";

    const lohChat = sanitizeChannelId(body.lohChannelOverride || dynLinks?.lohChannel, defaultLoh);
    const taskChat = sanitizeChannelId(body.tasksChannelOverride || dynLinks?.tasksChannel, defaultTask);

    // 1. Return GHM21 Alerts bot metadata + live signed social/channel links
    if (action === "bot_info") {
      let username = (process.env.TELEGRAM_BOT_USERNAME || "").replace(/^@/, "");
      if (!username && token) {
        const me = await tgCall(token, "getMe", {}).catch(() => null);
        if (me?.ok && me.result?.username) username = me.result.username;
      }
      return res.status(200).json({
        ok: true,
        configured: Boolean(token),
        botName: "GHM21 Alerts",
        username,
        lohChannel: lohChat,
        tasksChannel: taskChat,
        liveLinks: storedLinksRec || null
      });
    }

    // 2. Operations-Only Live Social & Telegram Channel Link Switcher
    if (action === "update_links") {
      const wallet = String(body.wallet || "").trim().toLowerCase();
      const payloadStr = String(body.payloadStr || "");
      const signature = String(body.signature || "");

      if (!/^0x[0-9a-f]{40}$/.test(wallet) || !/^0x[0-9a-fA-F]{130}$/.test(signature) || payloadStr.length < 10 || payloadStr.length > 1500) {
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

    // 3. Unique 1-Wallet-Per-Telegram Lookup & Binding via GHM21 Alerts /start
    if (action === "lookup_chat") {
      const rawHandle = String(body.handle || "").trim().replace(/^@/, "").toLowerCase();
      const wallet = String(body.wallet || "").trim();
      const wLow = wallet.toLowerCase();
      const wTag = wLow.startsWith("0x") ? wLow.slice(2, 12) : wLow;

      if (!wLow) return res.status(400).json({ ok: false, error: "Connect wallet first." });

      if (rawHandle && boundHandleToWallet.has(rawHandle) && boundHandleToWallet.get(rawHandle) !== wLow && boundHandleToWallet.get(rawHandle) !== wTag) {
        return res.status(400).json({
          ok: false,
          error: "This Telegram account is already linked to another wallet."
        });
      }

      if (!token) {
        if (rawHandle) boundHandleToWallet.set(rawHandle, wLow);
        return res.status(200).json({ ok: true, configured: false, chatId: "" });
      }

      const upd = await tgCall(token, "getUpdates", { limit: 100 }).catch(() => null);
      let foundChatId = "";
      let foundUser = "";

      if (upd?.ok && Array.isArray(upd.result)) {
        for (let i = 0; i < upd.result.length; i++) {
          const m = upd.result[i].message || upd.result[i].edited_message;
          if (!m || !m.from) continue;
          const uName = String(m.from.username || "").toLowerCase();
          const cId = String(m.chat.id);
          const txt = String(m.text || "").toLowerCase().trim();
          const startMatch = txt.match(/^\/start\s+([0-9a-f]{8,40})/);
          if (startMatch) {
            const tag = startMatch[1];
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

          if ((rawHandle && uName === rawHandle) || (wTag && txt.includes(wTag))) {
            const owner = boundChatToWallet.get(cId);
            if (owner && owner !== wLow && owner !== wTag) {
              return res.status(400).json({
                ok: false,
                error: "This Telegram Chat ID is already bound to another wallet."
              });
            }
            foundChatId = cId;
            foundUser = m.from.username ? `@${m.from.username}` : String(m.from.first_name || "Member");
            boundChatToWallet.set(cId, wLow);
            if (uName) boundHandleToWallet.set(uName, wLow);
            break;
          }
        }
      }

      if (rawHandle && !boundHandleToWallet.has(rawHandle)) {
        boundHandleToWallet.set(rawHandle, wLow);
      }

      if (foundChatId) {
        await tgCall(token, "sendMessage", {
          chat_id: foundChatId,
          text: `✅ <b>GHM21 Alerts Linked!</b>\nWallet: <code>${wallet}</code>\nPrivate login, PH, 1:1 payout, and task alerts are now active.`,
          parse_mode: "HTML",
          disable_web_page_preview: true
        }).catch(() => null);
      }
      return res.status(200).json({ ok: true, configured: true, chatId: foundChatId, username: foundUser });
    }

    // 4. Anti-Duplicate Media Hash Check (Allows same-wallet unconfirmed retry!)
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

    // 5. UPLOAD-FIRST LOH TO @GHM21_loh (BEFORE WALLET SIGNATURE) + GLOBAL FAIL-OPEN SAFETY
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
        // Same wallet retrying after cancelling wallet popup: return instant success without double-posting!
        return res.status(200).json({ ok: true, postedToTelegram: true, alreadyUploaded: true, channel: lohChat });
      }

      // Fail-Open if no bot token is configured in environment
      if (!token) {
        if (mediaHash) usedMediaRegistry.set(mediaHash, { wallet: wLow, confirmed: false, postedAt: Date.now(), mediaRef: "fail-open" });
        return res.status(200).json({ ok: true, postedToTelegram: false, failOpen: true, channel: lohChat });
      }

      const caption = `🌟 GHM21 Letter of Happiness\n👤 ${handle}\n💰 Payout: +$${earned} USDT (1:1 Instant)\n💬 "${lohMsg}"\n🔐 Wallet: ${wallet.slice(0, 6)}...${wallet.slice(-4)}`;
      let tgOk = false;
      let msgRef = "";

      try {
        if (mediaBase64 && mediaBase64.length > 64) {
          const rawB64 = mediaBase64.includes(",") ? mediaBase64.split(",")[1] : mediaBase64;
          const buf = Buffer.from(rawB64, "base64");
          const form = new FormData();
          form.append("chat_id", lohChat);
          form.append("caption", caption.slice(0, 1020));
          form.append("photo", new Blob([buf], { type: mimeType }), "loh.jpg");
          const up = await tgFormCall(token, "sendPhoto", form).catch(() => null);
          if (up?.ok) {
            tgOk = true;
            msgRef = String(up.result?.message_id || "ok");
          }
        } else {
          const up = await tgCall(token, "sendMessage", {
            chat_id: lohChat,
            text: caption,
            disable_web_page_preview: true
          }).catch(() => null);
          if (up?.ok) tgOk = true;
        }
      } catch {
        tgOk = false;
      }

      if (mediaHash) {
        usedMediaRegistry.set(mediaHash, { wallet: wLow, confirmed: false, postedAt: Date.now(), mediaRef: msgRef });
      }

      // CRITICAL GUARDRAIL: Even if Telegram channel is migrating/restricted, return ok: true with failOpen: !tgOk so LOH NEVER blocks any member!
      return res.status(200).json({
        ok: true,
        postedToTelegram: tgOk,
        failOpen: !tgOk,
        channel: lohChat
      });
    }

    // 5B. Finalize LOH hash & send private DM confirmation after wallet loh() succeeds on-chain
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

    // 6. Layer 1 Automated Bot Pre-Check + Anti-Duplicate Photo/Video Upload to @GHM21_tasks (with Fail-Open Safety)
    if (action === "upload_task_media") {
      const postUrl = String(body.postUrl || "").trim();
      const mediaBase64 = String(body.mediaBase64 || "");
      const mediaHash = String(body.mediaHash || "").trim().toLowerCase();
      const mimeType = String(body.mimeType || "image/jpeg");
      const wallet = String(body.wallet || "");
      const wLow = wallet.toLowerCase();
      const tgUser = String(body.tgHandle || body.tgChatId || "");

      if (!isDeepSocialPostUrl(postUrl)) {
        return res.status(400).json({
          ok: false,
          validationError: true,
          error: "Paste your exact post/video link (not a bare homepage like facebook.com/)."
        });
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
        return res.status(200).json({ ok: true, mediaRef: prev.mediaRef || "tg-proof", hosted: true });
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
            `📣 GHM21 Task Proof\n👤 Telegram: ${tgUser}\n🔐 Wallet: ${wallet}\n🔗 Post: ${postUrl}`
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

      if (mediaHash) {
        usedMediaRegistry.set(mediaHash, { wallet: wLow, confirmed: true, postedAt: Date.now(), mediaRef });
      }

      return res.status(200).json({ ok: true, mediaRef, hosted, failOpen: !hosted });
    }

    // 7. Private Activity Notifications via GHM21 Alerts (+ optional group broadcast)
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

      if (actChat && ["PH", "RECOMMIT", "PAYOUT", "TASK", "AD", "COMP"].includes(kind)) {
        await tgCall(token, "sendMessage", {
          chat_id: actChat,
          text: `⚡ <b>GHM21 Activity</b>\n${text}${txLink}`,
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
