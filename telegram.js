// Vercel Serverless Relay for "GHM21 Alerts" Bot, @GHM21_loh & @GHM21_tasks
// Pre-wired Testnet Channels (Zero Project Settings Required for Channels!):
//   Letters of Happiness -> @GHM21_loh
//   Tasks Proof & Media  -> @GHM21_tasks
//   Personal Activity DM -> GHM21 Alerts (1 unique wallet per Telegram account)

export const config = {
  api: {
    bodyParser: {
      sizeLimit: "10mb"
    }
  }
};

// Warm instance registries for 1-Wallet-Per-Telegram uniqueness & SHA-256 anti-duplicate media
const boundHandleToWallet = new Map();
const boundChatToWallet = new Map();
const usedMediaSha256 = new Set();

const BARE_HOSTS = new Set([
  "facebook.com", "www.facebook.com", "web.facebook.com", "m.facebook.com",
  "x.com", "www.x.com", "twitter.com", "www.twitter.com",
  "tiktok.com", "www.tiktok.com", "instagram.com", "www.instagram.com",
  "youtube.com", "www.youtube.com", "t.me", "telegram.me"
]);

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
  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  return await res.json();
}

export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,POST,OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.status(200).end();

  const token = process.env.TELEGRAM_BOT_TOKEN || "";
  const lohChat = process.env.TELEGRAM_LOH_CHAT || "@GHM21_loh";
  const taskChat = process.env.TELEGRAM_TASKS_CHAT || "@GHM21_tasks";
  const actChat = process.env.TELEGRAM_ACTIVITY_CHAT || "";

  try {
    const body = req.method === "GET" ? (req.query || {}) : (req.body || {});
    const action = body.action || "bot_info";

    // 1. Return GHM21 Alerts bot username for direct /start deep-link
    if (action === "bot_info") {
      let username = (process.env.TELEGRAM_BOT_USERNAME || "").replace(/^@/, "");
      if (!username && token) {
        const me = await fetch(`https://api.telegram.org/bot${token}/getMe`).then(r => r.json()).catch(() => null);
        if (me?.ok && me.result?.username) username = me.result.username;
      }
      return res.status(200).json({
        ok: true,
        configured: Boolean(token),
        botName: "GHM21 Alerts",
        username,
        lohChannel: lohChat,
        tasksChannel: taskChat
      });
    }

    // 2. Unique 1-Wallet-Per-Telegram Lookup & Binding via GHM21 Alerts /start
    if (action === "lookup_chat") {
      const rawHandle = String(body.handle || "").trim().replace(/^@/, "").toLowerCase();
      const wallet = String(body.wallet || "").trim();
      const wLow = wallet.toLowerCase();
      const wTag = wLow.startsWith("0x") ? wLow.slice(2, 12) : wLow;

      if (!wLow) return res.status(400).json({ ok: false, error: "Connect wallet first." });

      if (rawHandle && boundHandleToWallet.has(rawHandle) && boundHandleToWallet.get(rawHandle) !== wLow) {
        return res.status(400).json({
          ok: false,
          error: "This Telegram account is already linked to another wallet."
        });
      }

      if (!token) {
        if (rawHandle) boundHandleToWallet.set(rawHandle, wLow);
        return res.status(200).json({ ok: true, configured: false, chatId: "" });
      }

      const upd = await fetch(`https://api.telegram.org/bot${token}/getUpdates?limit=100`).then(r => r.json()).catch(() => null);
      let foundChatId = "";
      let foundUser = "";

      if (upd?.ok && Array.isArray(upd.result)) {
        // First scan updates to populate /start <walletTag> bindings so nobody can hijack someone else's Telegram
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

        // Check if requested handle was bound to a different wallet via /start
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

    // 3. Layer 1 Automated Bot Pre-Check + Anti-Duplicate Photo/Video Upload to @GHM21_tasks
    if (action === "upload_task_media") {
      const postUrl = String(body.postUrl || "").trim();
      const mediaBase64 = String(body.mediaBase64 || "");
      const mediaHash = String(body.mediaHash || "").trim().toLowerCase();
      const mimeType = String(body.mimeType || "image/jpeg");
      const wallet = String(body.wallet || "");
      const tgUser = String(body.tgHandle || body.tgChatId || "");

      if (!isDeepSocialPostUrl(postUrl)) {
        return res.status(400).json({
          ok: false,
          error: "Paste your exact post/video link (not a bare homepage like facebook.com/)."
        });
      }
      if (!mediaBase64 || mediaBase64.length < 64) {
        return res.status(400).json({
          ok: false,
          error: "Attach a screenshot picture or short video of your post."
        });
      }
      if (mediaHash && usedMediaSha256.has(mediaHash)) {
        return res.status(400).json({
          ok: false,
          error: "Duplicate picture/video detected! You cannot reuse an already submitted screenshot."
        });
      }
      if (mediaHash) usedMediaSha256.add(mediaHash);

      if (!token) {
        const tag = mimeType.startsWith("video/") ? "vid-proof" : "img-proof";
        return res.status(200).json({ ok: true, mediaRef: tag, hosted: false });
      }

      const rawB64 = mediaBase64.includes(",") ? mediaBase64.split(",")[1] : mediaBase64;
      const buf = Buffer.from(rawB64, "base64");
      const isVid = mimeType.startsWith("video/");
      const ext = isVid ? "mp4" : "jpg";

      const form = new FormData();
      form.append("chat_id", taskChat);
      form.append(
        "caption",
        `📣 GHM21 Task Proof\n👤 Telegram: ${tgUser}\n🔐 Wallet: ${wallet}\n🔗 Post: ${postUrl}`
      );
      form.append(isVid ? "video" : "photo", new Blob([buf], { type: mimeType }), `proof.${ext}`);

      const endpoint = isVid ? "sendVideo" : "sendPhoto";
      const upRes = await fetch(`https://api.telegram.org/bot${token}/${endpoint}`, {
        method: "POST",
        body: form
      }).then(r => r.json()).catch(() => null);

      let mediaRef = isVid ? "tg-video" : "tg-photo";
      if (upRes?.ok && upRes.result) {
        const msg = upRes.result;
        const chatUser = msg.chat?.username;
        if (chatUser && msg.message_id) {
          mediaRef = `https://t.me/${chatUser}/${msg.message_id}`;
        } else if (msg.chat?.id && msg.message_id) {
          const cleanId = String(msg.chat.id).replace(/^-100/, "");
          mediaRef = `https://t.me/c/${cleanId}/${msg.message_id}`;
        }
      }

      return res.status(200).json({ ok: true, mediaRef, hosted: Boolean(upRes?.ok) });
    }

    // 4. LOH Anti-Duplicate Screenshot Check & Direct Photo Post to @GHM21_loh
    if (action === "check_media_hash") {
      const mediaHash = String(body.mediaHash || "").trim().toLowerCase();
      if (mediaHash && usedMediaSha256.has(mediaHash)) {
        return res.status(400).json({
          ok: false,
          error: "This Letter of Happiness screenshot was already submitted. Please attach your new payout screenshot."
        });
      }
      return res.status(200).json({ ok: true });
    }

    if (action === "post_loh") {
      const mediaHash = String(body.mediaHash || "").trim().toLowerCase();
      if (mediaHash) usedMediaSha256.add(mediaHash);
      if (!token) return res.status(200).json({ ok: true, configured: false });

      const wallet = String(body.wallet || "");
      const handle = String(body.handle || wallet);
      const lohMsg = String(body.lohMsg || "");
      const earned = String(body.earned || "");
      const txHash = String(body.txHash || "");
      const chatId = String(body.chatId || "").trim();
      const mediaBase64 = String(body.mediaBase64 || "");
      const mimeType = String(body.mimeType || "image/jpeg");
      const txUrl = txHash ? `https://bscscan.com/tx/${txHash}` : "";

      const caption = `🌟 GHM21 Letter of Happiness\n👤 ${handle}\n💰 Payout: +$${earned} USDT (1:1 Instant)\n💬 "${lohMsg}"\n🔐 Wallet: ${wallet.slice(0, 6)}...${wallet.slice(-4)}${txUrl ? "\n🔗 " + txUrl : ""}`;

      if (mediaBase64 && mediaBase64.length > 64) {
        const rawB64 = mediaBase64.includes(",") ? mediaBase64.split(",")[1] : mediaBase64;
        const buf = Buffer.from(rawB64, "base64");
        const form = new FormData();
        form.append("chat_id", lohChat);
        form.append("caption", caption.slice(0, 1020));
        form.append("photo", new Blob([buf], { type: mimeType }), "loh.jpg");
        await fetch(`https://api.telegram.org/bot${token}/sendPhoto`, { method: "POST", body: form }).catch(() => null);
      } else {
        await tgCall(token, "sendMessage", {
          chat_id: lohChat,
          text: caption,
          disable_web_page_preview: true
        }).catch(() => null);
      }

      if (chatId && /^-?\d+$/.test(chatId)) {
        await tgCall(token, "sendMessage", {
          chat_id: chatId,
          text: `🔔 <b>GHM21 Alerts</b>\n✅ Your Letter of Happiness (+$${earned} USDT) was published to ${lohChat}!`,
          parse_mode: "HTML",
          disable_web_page_preview: true
        }).catch(() => null);
      }

      return res.status(200).json({ ok: true, configured: true });
    }

    // 5. Private Activity Notifications via GHM21 Alerts (+ optional group broadcast)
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
    return res.status(200).json({ ok: false, error: String(err?.message || err) });
  }
}
