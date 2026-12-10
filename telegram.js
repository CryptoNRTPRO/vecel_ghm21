// Vercel Serverless Relay for "GHM21 Alerts" Telegram Bot & @GHM21_loh
// Environment Variables on Vercel:
//   TELEGRAM_BOT_TOKEN      = Your "GHM21 Alerts" BotFather token (required for live Telegram dispatch)
//   TELEGRAM_BOT_USERNAME   = Bot username without @ (optional; auto-detected via getMe if omitted)
//   TELEGRAM_LOH_CHAT       = Defaults to "@GHM21_loh"
//   TELEGRAM_ACTIVITY_CHAT  = Your testnet activity group/channel ID or @handle (optional)
//   TELEGRAM_TASKS_CHAT     = Channel/group ID where task proof photos/videos are stored (falls back to TELEGRAM_ACTIVITY_CHAT or TELEGRAM_LOH_CHAT)

export const config = {
  api: {
    bodyParser: {
      sizeLimit: "10mb"
    }
  }
};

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
  const actChat = process.env.TELEGRAM_ACTIVITY_CHAT || "";
  const taskChat = process.env.TELEGRAM_TASKS_CHAT || actChat || lohChat;

  try {
    const body = req.method === "GET" ? (req.query || {}) : (req.body || {});
    const action = body.action || "bot_info";

    // 1. Return GHM21 Alerts bot metadata
    if (action === "bot_info") {
      let username = (process.env.TELEGRAM_BOT_USERNAME || "").replace(/^@/, "");
      if (!username && token) {
        const me = await fetch(`https://api.telegram.org/bot${token}/getMe`).then(r => r.json()).catch(() => null);
        if (me?.ok && me.result?.username) username = me.result.username;
      }
      return res.status(200).json({ ok: true, configured: Boolean(token), botName: "GHM21 Alerts", username });
    }

    // 2. Layer 1 Automated Bot Pre-Check + Photo/Video Proof Upload
    if (action === "upload_task_media") {
      const postUrl = String(body.postUrl || "").trim();
      const mediaBase64 = String(body.mediaBase64 || "");
      const mimeType = String(body.mimeType || "image/jpeg");
      const wallet = String(body.wallet || "");
      const tgUser = String(body.tgChatId || body.tgHandle || "");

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

      // If bot token isn't configured in local preview yet, pass Layer 1 structural validation cleanly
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
        `📣 GHM21 Task Proof\nWallet: ${wallet}\nTelegram: ${tgUser}\nLink: ${postUrl}`
      );
      form.append(isVid ? "video" : "photo", new Blob([buf], { type: mimeType }), `proof.${ext}`);

      const endpoint = isVid ? "sendVideo" : "sendPhoto";
      const upRes = await fetch(`https://api.telegram.org/bot${token}/${endpoint}`, {
        method: "POST",
        body: form
      }).then(r => r.json());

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

    // 3. Resolve @username -> numeric Chat ID from recent /start messages to GHM21 Alerts
    if (action === "lookup_chat") {
      const handle = String(body.handle || "").trim().replace(/^@/, "").toLowerCase();
      const wallet = String(body.wallet || "").trim();
      if (!token) return res.status(200).json({ ok: true, configured: false, chatId: "" });

      const upd = await fetch(`https://api.telegram.org/bot${token}/getUpdates?limit=100`).then(r => r.json()).catch(() => null);
      let foundChatId = "";
      let foundUser = "";

      if (upd?.ok && Array.isArray(upd.result)) {
        for (let i = upd.result.length - 1; i >= 0; i--) {
          const m = upd.result[i].message || upd.result[i].edited_message;
          if (!m || !m.from) continue;
          const uName = String(m.from.username || "").toLowerCase();
          const txt = String(m.text || "").toLowerCase();
          if ((handle && uName === handle) || (wallet && txt.includes(wallet.slice(2, 10).toLowerCase()))) {
            foundChatId = String(m.chat.id);
            foundUser = m.from.username ? `@${m.from.username}` : String(m.from.first_name || "Member");
            break;
          }
        }
      }

      if (foundChatId) {
        await tgCall(token, "sendMessage", {
          chat_id: foundChatId,
          text: `✅ <b>GHM21 Alerts Connected!</b>\nWallet: <code>${wallet}</code>\nYou will now receive instant login, PH, 1:1 payout, and task notifications here.`,
          parse_mode: "HTML",
          disable_web_page_preview: true
        });
      }
      return res.status(200).json({ ok: true, configured: true, chatId: foundChatId, username: foundUser });
    }

    // 4. Unified Personal DM + @GHM21_loh + Activity Group Dispatcher
    if (action === "notify") {
      if (!token) return res.status(200).json({ ok: true, configured: false });

      const kind = String(body.kind || "");
      const chatId = String(body.chatId || "").trim();
      const wallet = String(body.wallet || "");
      const text = String(body.text || "");
      const txHash = String(body.txHash || "");
      const txLink = txHash ? `\n🔗 <a href="https://bscscan.com/tx/${txHash}">Verify on BscScan</a>` : "";

      // Personal DM via GHM21 Alerts (whenever numeric chatId is saved)
      if (chatId && /^-?\d+$/.test(chatId) && text) {
        await tgCall(token, "sendMessage", {
          chat_id: chatId,
          text: `🔔 <b>GHM21 Alerts</b>\n${text}${txLink}`,
          parse_mode: "HTML",
          disable_web_page_preview: true
        }).catch(() => null);
      }

      // Auto-post Letters of Happiness straight to @GHM21_loh
      if (kind === "LOH" && lohChat) {
        const handle = String(body.handle || wallet);
        const lohMsg = String(body.lohMsg || text);
        const earned = String(body.earned || "");
        await tgCall(token, "sendMessage", {
          chat_id: lohChat,
          text: `🌟 <b>GHM21 Letter of Happiness</b>\n👤 <b>${handle}</b>\n💰 Payout: <b>+${earned} USDT</b> (1:1 Instant)\n💬 "${lohMsg}"\n🔐 Wallet: <code>${wallet.slice(0, 6)}...${wallet.slice(-4)}</code>${txLink}`,
          parse_mode: "HTML",
          disable_web_page_preview: true
        }).catch(() => null);
      }

      // Broadcast PH / Recommit / Payout / Task / Comp events to Testnet Activity Group (if configured)
      if (actChat && ["PH", "RECOMMIT", "PAYOUT", "TASK", "AD", "COMP"].includes(kind)) {
        await tgCall(token, "sendMessage", {
          chat_id: actChat,
          text: `⚡ <b>GHM21 Live Activity</b>\n${text}${txLink}`,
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
