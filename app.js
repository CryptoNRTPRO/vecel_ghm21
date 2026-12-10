const $ = id => document.getElementById(id);

const ADDR_USDT     = "0xd4747C71E24538Ae69Ac83cc04Ca0e7a4aD25219";
const ADDR_VAULT    = "0xEBa2c9be8b8596A9b6c34f0eEa7e291FB4f7A08C";
const ADDR_PROTOCOL = "0xc1589ddF086CFcF69daB2Bb6AA113133286A6A1D";

const CHAIN_ID = 56;
const CHAIN_HEX = "0x38";
const RPCS = [
  "https://bsc-rpc.publicnode.com",
  "https://1rpc.io/bnb",
  "https://bsc.drpc.org",
  "https://binance.llamarpc.com",
  "https://bsc-dataseed1.bnbchain.org",
  "https://bsc-dataseed1.defibit.io",
  "https://bsc-dataseed1.ninicoin.io"
];

const LOG_RPCS = [
  "https://bsc-rpc.publicnode.com",
  "https://bsc.drpc.org",
  "https://binance.llamarpc.com",
  "https://1rpc.io/bnb",
  "https://bsc-dataseed1.defibit.io"
];

const CYCLE_APPROVE_WEI = ethers.parseUnits("220", 18);

const CACHE_KEY       = "ghm21_cache_" + ADDR_PROTOCOL.slice(2, 10).toLowerCase();
const WAL_KIND_KEY    = "ghm21_wal_kind";
const WAL_ADDR_KEY    = "ghm21_wal_addr";
const WAL_MANUAL_OFF  = "ghm21_wal_off";
const SAVED_REF_KEY   = "ghm21_saved_sponsor_ref";
const TG_MAP_KEY      = "ghm21_alerts_tg_map";
const LOH_PROF_KEY    = "ghm21_loh_saved_profile";
const MEDIA_HASH_KEY  = "ghm21_used_media_sha256";
const PAY_ALERT_KEY   = "ghm21_last_paid_card_" + ADDR_PROTOCOL.slice(2, 8).toLowerCase();
const LIVE_LINKS_KEY  = "ghm21_live_links_cfg";
const PENDING_LOH_KEY = "ghm21_pending_loh_up";
const LAST_AD_KEY     = "ghm21_saved_last_ad";
const AD_DWELL_MS     = [4000, 5500, 7000, 9500, 12000];

const COMP_PRESETS = [
  { id: 1, title: "Starter Sprint (24h)", directs: 1, vol: 40, promos: 1, p1: 15, p2: 10, p3: 5, hrs: 24 },
  { id: 2, title: "Daily Builder (48h)", directs: 2, vol: 100, promos: 1, p1: 25, p2: 15, p3: 10, hrs: 48 },
  { id: 3, title: "Promo Boost (48h)", directs: 1, vol: 60, promos: 3, p1: 25, p2: 15, p3: 10, hrs: 48 },
  { id: 4, title: "Team Sprint (72h)", directs: 3, vol: 200, promos: 2, p1: 50, p2: 30, p3: 20, hrs: 72 }
];

const AD_PLAN_COSTS = ["0.5", "1", "2", "4", "8"];

const BLOCKED_AD_SHORTENERS = new Set([
  "bit.ly", "www.bit.ly", "tinyurl.com", "www.tinyurl.com", "cutt.ly", "www.cutt.ly",
  "rb.gy", "www.rb.gy", "is.gd", "www.is.gd", "shorturl.at", "www.shorturl.at"
]);

const BLOCKED_AD_PHRASES = [
  "seed phrase", "private key", "secret phrase", "recovery phrase", "12 words", "24 words",
  "claim airdrop", "airdrop claim", "sync wallet", "validate wallet", "restore wallet",
  "recover funds", "metamask support", "trustwallet support", "double your",
  "pornhub", "xvideos", "xnxx", "xhamster", "redtube", "youporn", "spankbang",
  "brazzers", "chaturbate", "stripchat", "onlyfans", "camgirl", "sexcam", "livejasmin",
  "adultvideo", "porn", "xxx", "nsfw", "hentai", "nude", "escort"
];

const BLOCKED_AD_TLDS = [".xxx", ".porn", ".sex", ".adult", ".cam"];

const BARE_SOCIAL_HOSTS = new Set([
  "facebook.com", "www.facebook.com", "web.facebook.com", "m.facebook.com",
  "x.com", "www.x.com", "twitter.com", "www.twitter.com",
  "tiktok.com", "www.tiktok.com", "instagram.com", "www.instagram.com",
  "youtube.com", "www.youtube.com", "t.me", "telegram.me"
]);

const ABI_USDT = [
  "function claimTestUsdt() external",
  "function approve(address spender, uint256 amount) external returns (bool)",
  "function allowance(address owner, address spender) external view returns (uint256)",
  "function balanceOf(address account) external view returns (uint256)"
];

const ABI_VAULT = [
  "function getVaultOverview() external view returns (tuple(uint256 burnerReady, uint256 stream1RelayAndFees, uint256 stream2Matrix, uint256 stream3Loh, uint256 stream4PassesTips, uint256 totalElasticPaid, uint256 bridgePool, uint256 compPool, uint256 compEscrow, uint256 mgrPool, uint256 safetyReserve, uint32 totalPromos, uint32 totalAds))",
  "function getRecentPromos(uint256 _limit) external view returns (tuple(uint32 id, address author, address verifier, string url, uint32 tipsCount, uint8 status, uint40 submittedAt)[])",
  "function getActiveAds(uint256 _limit) external view returns (tuple(uint32 id, address author, string text, string url, uint40 expiresAt, bool active)[])",
  "function getCompetitionSnapshot(address _u) external view returns (tuple(uint32 roundId, bool active, uint32 targetDirects, uint128 targetTeamVol, uint32 targetPromos, uint128 prize1, uint128 prize2, uint128 prize3, address winner1, address winner2, address winner3, uint8 claimedMask, uint8 winnersCount, uint32 entrants, uint40 endsAt) _r, tuple(uint32 roundId, bool entered, uint32 baselineDirects, uint128 baselineTeamVol, uint32 baselinePromos, uint8 podiumSpot) _p)",
  "function fundVaultPool(uint8 _poolId, uint256 _amount) external",
  "function isLocked() external view returns (bool)",
  "function getVaultBundle(address _u, uint256 _promoLimit, uint256 _adLimit) external view returns (tuple(uint256 burnerReady, uint256 stream1RelayAndFees, uint256 stream2Matrix, uint256 stream3Loh, uint256 stream4PassesTips, uint256 totalElasticPaid, uint256 bridgePool, uint256 compPool, uint256 compEscrow, uint256 mgrPool, uint256 safetyReserve, uint32 totalPromos, uint32 totalAds) overview, bool locked, tuple(uint32 roundId, bool active, uint32 targetDirects, uint128 targetTeamVol, uint32 targetPromos, uint128 prize1, uint128 prize2, uint128 prize3, address winner1, address winner2, address winner3, uint8 claimedMask, uint8 winnersCount, uint32 entrants, uint40 endsAt) compRound, tuple(uint32 roundId, bool entered, uint32 baselineDirects, uint128 baselineTeamVol, uint32 baselinePromos, uint8 podiumSpot) compProg, tuple(uint32 id, address author, address verifier, string url, uint32 tipsCount, uint8 status, uint40 submittedAt)[] promos, tuple(uint32 id, address author, string text, string url, uint40 expiresAt, bool active)[] ads)"
];

const ABI_PROTO = [
  "error UnauthorizedRole()",
  "error InvalidState()",
  "error AlreadyProcessed()",
  "error InsufficientRelayForLiveCard()",
  "error PendingLetterOfHappiness()",
  "error CooldownActive()",
  "error CircleDormantReactivate()",
  "error TransferFailed()",
  "function operationsWallet() external view returns (address)",
  "function provideHelp(uint256 _phAmount, address _sponsor) external",
  "function recommit1() external",
  "function recommit2() external",
  "function loh(string _handle, string _message) external",
  "function skipLoh() external",
  "function skipCooldown() external",
  "function skipAll() external",
  "function reactivate() external",
  "function buyPass() external",
  "function buyWeekPass() external",
  "function supportProtocol(uint256 _amount) external",
  "function submitTask(string _taskPayload) external",
  "function tipTask(uint32 _taskId) external",
  "function buyAd(uint8 _plan, string _text, string _url) external",
  "function joinComp() external",
  "function claimPrize() external",
  "function claimManager() external",
  "function claimBridge() external",
  "function sweepVault() external",
  "function claimSafety() external",
  "function systemSweep() external",
  "function setVerifier(address _v, bool _on) external",
  "function removeAd(uint32 _adId) external",
  "function verifyTask(uint32 _taskId, bool _approved, string _feedback) external",
  "function startComp(tuple(uint32 targetDirects, uint128 targetTeamVol, uint32 targetPromos, uint128 firstPrize, uint128 secondPrize, uint128 thirdPrize, uint32 durationHours) _cfg) external",
  "function endComp() external",
  "function setBridgeOffsets(bytes4 _sel, uint8 _sp, uint8 _dep, uint8 _rec) external",
  "function getSingleLineMarketplace(uint256 _limit, address _wallet, uint32 _cardId) external view returns (tuple(uint32 cardId, uint8 round, address wallet, uint96 phAmount, uint96 paidIn, uint96 targetGh, uint96 receivedGh, uint128 memberTotalPh, uint128 memberTotalGh)[])",
  "function getDashboardSnapshot(address _u) external view returns (tuple(uint256 totalVolume, uint32 liveCardId, uint32 tailCardId, uint32 cardsCleared, uint32 totalMembers, uint32 totalCircles, uint32 totalManagers, uint256 minAllowedPh, uint256 unlockedMaxPh, uint256 minNextRelayNeeded, uint256 currentRecommitBps, uint256 lastActivityTime, bool safetyNetActivated, address opsWallet, tuple(address sponsor, bool registered, bool pendingLoh, uint8 rank, uint8 circleRound, uint8 taskStrikes, uint32 activeCardRef, uint32 completedCircles, uint32 directs, uint32 verifiedPromos, uint40 cooldownUntil, uint40 greenLightUntil, uint40 readySince, uint40 lastTaskAt, uint96 circlePh, uint96 parityPh) member, tuple(uint128 teamVolume, uint128 totalPhPaid, uint128 totalGhReceived, uint128 totalReferralEarned, uint128 bridgeClaimed, uint40 lastManagerClaimDay, bool safetyClaimed) accounting, bool isCoordinator))",
  "event ProvideHelp(address indexed member, uint256 phAmount, uint256 welcomeRebate, uint256 targetGh, uint32 indexed cardId)",
  "event Recommit(address indexed member, uint8 indexed round, uint256 paidTotal, uint256 targetGh, uint32 indexed cardId)",
  "event SingleLinePayout(address indexed recipient, uint256 relayPaid, uint256 vaultTopUp, uint32 indexed cardId)",
  "event CircleGraduated(address indexed member, uint256 phAmount, uint32 totalCircles)",
  "event LohSubmitted(address indexed member, string handle, string message)",
  "event UtilityPaid(address indexed member, uint8 indexed kind, uint256 amount)",
  "event TaskSubmitted(uint32 indexed taskId, address indexed author, string url, bool instantCredit)",
  "event TaskVerified(uint32 indexed taskId, address indexed verifier, bool approved, string feedback)",
  "event PoolClaimed(uint8 indexed kind, address indexed member, uint256 amount)"
];

let readProv = null;
let logProv = null;
let isRefreshing = false;
let rawWal = null;
let userAddr = null;
let walChain = null;
let selUsd = 20;
let customPhRaw = "20";
let isTypingCustomPh = false;
let sponsorAddr = "0x0000000000000000000000000000000000000000";

let mainBtnBusyTxt = "";
let mainSubBusyHtml = "";
let deepSearchResults = null;
let deepSearchQuery = "";
let adRotIdx = 0;
let monTaskTab = 'review';
let eip6963Providers = [];
let alertsBotUsername = "";
let awaitingBotStartSync = false;

let adRotTimer = null;
let vipPriorityApplied = false;
let adClicksMap = {};
let totalAdClicks = 0;
let lastMilestoneSig = "";

let liveLinksCfg = {
  mainChannel: "@GHM21_CHNL",
  lohChannel: "@GHM21_loh",
  tasksChannel: "@GHM21_tasks",
  telegramUrl: "https://t.me/GHM21_CHNL",
  facebookUrl: "https://facebook.com",
  whatsappUrl: "https://whatsapp.com",
  tiktokUrl: "https://tiktok.com",
  signedPayloadStr: "",
  signature: ""
};

let selectedTaskFile = null;
let selectedTaskHash = "";
let selectedLohFile = null;
let selectedLohHash = "";

let st = {
  ops: "",
  vol: 0,
  liveCardId: 1,
  tailCardId: 1,
  cleared: 0,
  totalMembers: 1,
  totalCircles: 0,
  totalManagers: 1,
  minPh: 20,
  maxPh: 100,
  minNextRelay: 0,
  recommitBps: 7000,
  lastAct: 0,
  safetyActive: false,
  usdtBal: 0,
  mem: null,
  acc: null,
  isCoord: false,
  vault: null,
  vaultLocked: true,
  liveCard: null,
  completedCards: [],
  myOnChainCards: [],
  personalHistory: [],
  promos: [],
  ads: [],
  compRound: null,
  compProg: null,
  lastCycleEarnedUsd: 13
};

const numU = v => { try { return Number(ethers.formatUnits(v || 0n, 18)); } catch { return 0; } };
const fmtU = (v, d = 2) => numU(v).toFixed(d);
const sAddr = a => (!a || a.length < 10) ? "—" : (a.slice(0, 6) + "..." + a.slice(-4));

function syncStaticAddressLinks() {
  if ($('footProtoLnk')) {
    $('footProtoLnk').href = `https://bscscan.com/address/${ADDR_PROTOCOL}`;
    $('footProtoLnk').innerHTML = `${sAddr(ADDR_PROTOCOL)} &#8599;`;
  }
  if ($('vltAddrStatus')) {
    $('vltAddrStatus').href = `https://bscscan.com/address/${ADDR_VAULT}`;
    $('vltAddrStatus').innerHTML = `${sAddr(ADDR_VAULT)} (${st.vaultLocked ? 'Locked &#10003;' : 'UNLOCKED &mdash; Lock in Remix!'}) &#8599;`;
  }
}

function toggleMobMenu() {
  const nav = $('topNavMenu');
  if (nav) nav.classList.toggle('mob-open');
}

function closeMobMenu() {
  const nav = $('topNavMenu');
  if (nav) nav.classList.remove('mob-open');
}

function navOpenMod(id) {
  closeMobMenu();
  openMod(id);
}

document.addEventListener("click", ev => {
  const nav = $('topNavMenu');
  const btn = $('mobMenuBtn');
  if (nav && nav.classList.contains('mob-open')) {
    if (!nav.contains(ev.target) && (!btn || !btn.contains(ev.target))) {
      nav.classList.remove('mob-open');
    }
  }
});

function captureAndResolveSponsor() {
  try {
    const qRef = new URLSearchParams(window.location.search).get("ref");
    if (qRef && ethers.isAddress(qRef)) {
      const clean = ethers.getAddress(qRef);
      localStorage.setItem(SAVED_REF_KEY, clean);
      sponsorAddr = clean;
    } else {
      const saved = localStorage.getItem(SAVED_REF_KEY);
      if (saved && ethers.isAddress(saved)) sponsorAddr = ethers.getAddress(saved);
    }
    if (userAddr && sponsorAddr.toLowerCase() === userAddr.toLowerCase()) {
      sponsorAddr = "0x0000000000000000000000000000000000000000";
    }
  } catch {}
}

function getEffectiveSponsor() {
  captureAndResolveSponsor();
  if (userAddr && sponsorAddr.toLowerCase() === userAddr.toLowerCase()) {
    return "0x0000000000000000000000000000000000000000";
  }
  return sponsorAddr;
}

function toast(m, isWarn = false) {
  const w = $('toastWrap');
  if (!w) return;
  const d = document.createElement('div');
  d.className = 'toast-msg' + (isWarn ? ' warn' : '');
  d.innerText = m;
  w.appendChild(d);
  setTimeout(() => { if (d.parentNode) d.parentNode.removeChild(d); }, isWarn ? 4200 : 2800);
}

function setModalStatus(elId, msg = "", mode = "") {
  const el = $(elId);
  if (!el) return;
  if (!msg) {
    el.style.display = "none";
    el.innerText = "";
    return;
  }
  el.className = "inline-status-bar" + (mode ? ` ${mode}` : "");
  el.innerText = msg;
  el.style.display = "block";
}

async function testTelegramChannelsDiag(btn) {
  setBtnStep(btn, "Checking...");
  setModalStatus("monTgDiagBox", "Testing Telegram Bot & Channel Post permissions...", "");
  try {
    const mainC = normalizeChannelTag($('cfgMainChan')?.value || liveLinksCfg.mainChannel, "@GHM21_CHNL");
    const lohC = normalizeChannelTag($('cfgLohChan')?.value || liveLinksCfg.lohChannel, "@GHM21_loh");
    const tskC = normalizeChannelTag($('cfgTasksChan')?.value || liveLinksCfg.tasksChannel, "@GHM21_tasks");
    const res = await fetchJsonWithTimeout("/api/telegram", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "test_channels",
        mainChannelOverride: mainC,
        lohChannelOverride: lohC,
        tasksChannelOverride: tskC
      })
    }, 8500);
    if (!res) {
      setModalStatus("monTgDiagBox", "Could not reach /api/telegram endpoint. Confirm Vercel deployment finished.", "warn");
      resetBtnStep(btn, "Retry");
      return;
    }
    setModalStatus("monTgDiagBox", res.summary || "Check complete.", res.ok ? "ok" : "warn");
    toast(res.ok ? "All 3 Telegram channels ready ✓" : "Telegram config needs attention", !res.ok);
    resetBtnStep(btn, res.ok ? "✓ Ready" : "Check");
  } catch (e) {
    setModalStatus("monTgDiagBox", String(e?.message || "Diagnostic failed"), "warn");
    resetBtnStep(btn);
  }
}

function setMainBusy(btnText, subHtml = "") {
  mainBtnBusyTxt = btnText;
  mainSubBusyHtml = subHtml;
  renderHeaderAndDock();
}

function clearMainBusy() {
  mainBtnBusyTxt = "";
  mainSubBusyHtml = "";
  renderHeaderAndDock();
}

function setBtnStep(btn, txt, dis = true) {
  if (!btn) return;
  if (!btn.dataset.orig) btn.dataset.orig = btn.innerText;
  btn.innerText = txt;
  btn.disabled = dis;
}

function resetBtnStep(btn, doneTxt = "") {
  if (!btn) return;
  const orig = btn.dataset.orig || btn.innerText;
  if (doneTxt) {
    btn.innerText = doneTxt;
    setTimeout(() => {
      btn.innerText = orig;
      btn.disabled = false;
      delete btn.dataset.orig;
    }, 1500);
  } else {
    btn.innerText = orig;
    btn.disabled = false;
    delete btn.dataset.orig;
  }
}

async function computeFileSha256(file) {
  const buf = await file.arrayBuffer();
  const hashBuf = await crypto.subtle.digest("SHA-256", buf);
  return Array.from(new Uint8Array(hashBuf)).map(b => b.toString(16).padStart(2, "0")).join("");
}

function loadUsedMediaHashes() {
  try {
    const raw = localStorage.getItem(MEDIA_HASH_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function isMediaHashUsedLocal(hashHex) {
  if (!hashHex) return false;
  const map = loadUsedMediaHashes();
  return Boolean(map[hashHex.toLowerCase()]);
}

function recordMediaHashUsedLocal(hashHex, kind) {
  if (!hashHex) return;
  try {
    const map = loadUsedMediaHashes();
    map[hashHex.toLowerCase()] = { kind, at: Date.now() };
    localStorage.setItem(MEDIA_HASH_KEY, JSON.stringify(map));
  } catch {}
}

function loadTgRegistry() {
  try {
    const raw = localStorage.getItem(TG_MAP_KEY);
    return raw ? JSON.parse(raw) : { byWallet: {}, byHandle: {}, byChatId: {} };
  } catch {
    return { byWallet: {}, byHandle: {}, byChatId: {} };
  }
}

function saveTgRegistry(reg) {
  try { localStorage.setItem(TG_MAP_KEY, JSON.stringify(reg)); } catch {}
}

function getUserTgProfile(addr = userAddr) {
  if (!addr) return null;
  const reg = loadTgRegistry();
  return reg.byWallet?.[addr.toLowerCase()] || null;
}

async function fetchJsonWithTimeout(url, options = {}, timeoutMs = 6000) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...options, signal: ctrl.signal });
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function normalizeChannelTag(raw, fallback) {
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

function applyLiveLinksToDOM() {
  if ($('lohHdrChan')) $('lohHdrChan').innerText = liveLinksCfg.lohChannel;
  if ($('tasksHdrChan')) $('tasksHdrChan').innerText = liveLinksCfg.tasksChannel;
  if ($('footTgLnk') && liveLinksCfg.telegramUrl) $('footTgLnk').href = liveLinksCfg.telegramUrl;
  if ($('footFbLnk') && liveLinksCfg.facebookUrl) $('footFbLnk').href = liveLinksCfg.facebookUrl;
  if ($('footWaLnk') && liveLinksCfg.whatsappUrl) $('footWaLnk').href = liveLinksCfg.whatsappUrl;
  if ($('footTtLnk') && liveLinksCfg.tiktokUrl) $('footTtLnk').href = liveLinksCfg.tiktokUrl;
  updateAdAudienceBanner();
}

function populateMonitorLinksInputs() {
  if ($('cfgMainChan') && document.activeElement !== $('cfgMainChan')) $('cfgMainChan').value = liveLinksCfg.mainChannel;
  if ($('cfgLohChan') && document.activeElement !== $('cfgLohChan')) $('cfgLohChan').value = liveLinksCfg.lohChannel;
  if ($('cfgTasksChan') && document.activeElement !== $('cfgTasksChan')) $('cfgTasksChan').value = liveLinksCfg.tasksChannel;
  if ($('cfgTgUrl') && document.activeElement !== $('cfgTgUrl')) $('cfgTgUrl').value = liveLinksCfg.telegramUrl;
  if ($('cfgFbUrl') && document.activeElement !== $('cfgFbUrl')) $('cfgFbUrl').value = liveLinksCfg.facebookUrl;
  if ($('cfgWaUrl') && document.activeElement !== $('cfgWaUrl')) $('cfgWaUrl').value = liveLinksCfg.whatsappUrl;
  if ($('cfgTtUrl') && document.activeElement !== $('cfgTtUrl')) $('cfgTtUrl').value = liveLinksCfg.tiktokUrl;
}

function adoptSignedLiveLinksRecord(rec, expectedOps = "") {
  if (!rec || !rec.payloadStr || !rec.signature) return false;
  try {
    const recovered = ethers.verifyMessage(rec.payloadStr, rec.signature);
    const checkOps = expectedOps || st.ops;
    if (checkOps && recovered.toLowerCase() !== checkOps.toLowerCase()) return false;
    const p = JSON.parse(rec.payloadStr);
    if (!p || typeof p !== "object") return false;
    liveLinksCfg = {
      mainChannel: normalizeChannelTag(p.mainChannel, "@GHM21_CHNL"),
      lohChannel: normalizeChannelTag(p.lohChannel, "@GHM21_loh"),
      tasksChannel: normalizeChannelTag(p.tasksChannel, "@GHM21_tasks"),
      telegramUrl: /^https?:\/\//i.test(p.telegramUrl || "") ? String(p.telegramUrl).replace(/GHM21_cnl/ig, "GHM21_CHNL") : "https://t.me/GHM21_CHNL",
      facebookUrl: /^https?:\/\//i.test(p.facebookUrl || "") ? p.facebookUrl : "https://facebook.com",
      whatsappUrl: /^https?:\/\//i.test(p.whatsappUrl || "") ? p.whatsappUrl : "https://whatsapp.com",
      tiktokUrl: /^https?:\/\//i.test(p.tiktokUrl || "") ? p.tiktokUrl : "https://tiktok.com",
      signedPayloadStr: rec.payloadStr,
      signature: rec.signature
    };
    try { localStorage.setItem(LIVE_LINKS_KEY, JSON.stringify(rec)); } catch {}
    applyLiveLinksToDOM();
    populateMonitorLinksInputs();
    return true;
  } catch {
    return false;
  }
}

function loadCachedLiveLinks() {
  try {
    const raw = localStorage.getItem(LIVE_LINKS_KEY);
    if (raw) adoptSignedLiveLinksRecord(JSON.parse(raw));
  } catch {}
  applyLiveLinksToDOM();
}

function toggleLinksDrawer() {
  const el = $('monLinksDrawer');
  if (!el) return;
  const open = el.style.display === 'none';
  el.style.display = open ? 'flex' : 'none';
  if (open) populateMonitorLinksInputs();
}

async function saveLiveSocialLinks(btn) {
  if (!userAddr || !st.ops || userAddr.toLowerCase() !== st.ops.toLowerCase()) {
    return alert("Connect Operations Wallet to update global social & Telegram channel links.");
  }
  const mainChannel = normalizeChannelTag($('cfgMainChan')?.value, "@GHM21_CHNL");
  const lohChannel = normalizeChannelTag($('cfgLohChan')?.value, "@GHM21_loh");
  const tasksChannel = normalizeChannelTag($('cfgTasksChan')?.value, "@GHM21_tasks");
  const telegramUrl = ($('cfgTgUrl')?.value || "https://t.me/GHM21_CHNL").trim();
  const facebookUrl = ($('cfgFbUrl')?.value || "https://facebook.com").trim();
  const whatsappUrl = ($('cfgWaUrl')?.value || "https://whatsapp.com").trim();
  const tiktokUrl = ($('cfgTtUrl')?.value || "https://tiktok.com").trim();

  for (const [lbl, u] of [["Telegram", telegramUrl], ["Facebook", facebookUrl], ["WhatsApp", whatsappUrl], ["TikTok", tiktokUrl]]) {
    if (!/^https?:\/\/.{4,}/i.test(u)) return alert(`Enter a valid https:// URL for ${lbl}.`);
  }

  const s = await getSignerVerified();
  if (!s) return;

  try {
    setBtnStep(btn, "Sign (0 Gas)...");
    const payloadObj = { mainChannel, lohChannel, tasksChannel, telegramUrl, facebookUrl, whatsappUrl, tiktokUrl, ts: Date.now() };
    const payloadStr = JSON.stringify(payloadObj);
    const signature = await s.signMessage(payloadStr);

    setBtnStep(btn, "Saving Live...");
    const rec = { wallet: userAddr.toLowerCase(), payloadStr, signature };
    adoptSignedLiveLinksRecord(rec, st.ops);

    await fetchJsonWithTimeout("/api/telegram", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "update_links", wallet: userAddr, payloadStr, signature })
    }, 5500);

    if ($('monLinksBadge')) $('monLinksBadge').innerText = "Updated ✓";
    resetBtnStep(btn, "✓ Live Updated");
    toast(`Channels updated (${mainChannel} / ${lohChannel} / ${tasksChannel})`);
  } catch (e) {
    resetBtnStep(btn);
    alert(cleanErr(e));
  }
}

function loadPendingLohUpload() {
  try {
    const raw = localStorage.getItem(PENDING_LOH_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function savePendingLohUpload(wallet, hashHex) {
  try {
    localStorage.setItem(PENDING_LOH_KEY, JSON.stringify({
      wallet: String(wallet || "").toLowerCase(),
      hash: String(hashHex || "").toLowerCase(),
      at: Date.now()
    }));
  } catch {}
}

function clearPendingLohUpload() {
  try { localStorage.removeItem(PENDING_LOH_KEY); } catch {}
}

function updateAdAudienceBanner() {
  if ($('adAudienceBanner')) {
    $('adAudienceBanner').innerHTML = `Broadcasting live to <b class="green">${st.totalMembers.toLocaleString()}</b> USDT Members &amp; <b class="cyan">${escapeHtml(liveLinksCfg.mainChannel)}</b>`;
  }
  if ($('adTotalClicksBadge')) {
    $('adTotalClicksBadge').innerText = `${totalAdClicks} Click${totalAdClicks === 1 ? '' : 's'}`;
  }
}

function loadSavedLastAd() {
  try {
    const raw = localStorage.getItem(LAST_AD_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveLastAd(plan, text, url) {
  try {
    localStorage.setItem(LAST_AD_KEY, JSON.stringify({ plan, text, url, at: Date.now() }));
  } catch {}
}

function prepareAdModal() {
  updateAdAudienceBanner();
  const saved = loadSavedLastAd();
  if ($('adRefillBtn')) {
    $('adRefillBtn').style.display = saved ? 'inline-block' : 'none';
  }
  if (saved && $('adTextIn') && !$('adTextIn').value && $('adUrlIn') && !$('adUrlIn').value) {
    fillLastSavedAd();
  }
}

function fillLastSavedAd() {
  const saved = loadSavedLastAd();
  if (!saved) return;
  if ($('adPlanSel') && saved.plan !== undefined) $('adPlanSel').value = String(saved.plan);
  if ($('adTextIn')) $('adTextIn').value = saved.text || "";
  if ($('adUrlIn')) $('adUrlIn').value = saved.url || "";
  toast("Loaded your last Spotlight Ad");
}

function copyMyRefQuick(btn) {
  const orig = window.location.origin && window.location.origin !== "null" ? window.location.origin + window.location.pathname : "https://ghm21.io/";
  const lnk = userAddr ? `${orig}?ref=${userAddr}` : `${orig}`;
  copyTxt(lnk, btn);
  toast("Referral link copied!");
}

async function initAlertsBotInfo() {
  loadCachedLiveLinks();
  try {
    const res = await fetchJsonWithTimeout("/api/telegram?action=bot_info", {}, 5000);
    if (res?.ok) {
      if (res.username) alertsBotUsername = res.username.replace(/^@/, "");
      if (res.liveLinks) adoptSignedLiveLinksRecord(res.liveLinks);
      if (res.adClicks) adClicksMap = res.adClicks;
      if (res.totalAdClicks !== undefined) totalAdClicks = Number(res.totalAdClicks || 0);
      updateAdAudienceBanner();
    }
  } catch {}
}

function launchAlertsBotDeepLink() {
  const startTag = userAddr ? userAddr.slice(2, 12).toLowerCase() : "ghm21";
  awaitingBotStartSync = true;
  if (alertsBotUsername) {
    window.open(`https://t.me/${alertsBotUsername}?start=${startTag}`, "_blank", "noopener");
  } else {
    toast("Open 'GHM21 Alerts' on Telegram and tap /start, then return here.");
  }
}

async function saveTelegramProfile(btn, openBotAfter = false) {
  if (!userAddr) return openMod('walletModal');
  const val = ($('tgHandleIn')?.value || "").trim();
  if (val.length < 3) return alert("Enter your Telegram @username (or numeric Chat ID).");

  const wLow = userAddr.toLowerCase();
  const isNumeric = /^-?\d+$/.test(val);
  let chatId = isNumeric ? val : "";
  let normHandle = isNumeric ? "" : val.replace(/^@/, "").toLowerCase();
  let dispHandle = isNumeric ? `ID:${val}` : `@${normHandle}`;

  const reg = loadTgRegistry();
  if (!reg.byWallet) reg.byWallet = {};
  if (!reg.byHandle) reg.byHandle = {};
  if (!reg.byChatId) reg.byChatId = {};

  if (normHandle && reg.byHandle[normHandle] && reg.byHandle[normHandle] !== wLow) {
    return alert("This Telegram @username is already linked to another wallet. Each participant must use their own Telegram.");
  }
  if (chatId && reg.byChatId[chatId] && reg.byChatId[chatId] !== wLow) {
    return alert("This Telegram Chat ID is already linked to another wallet.");
  }

  setBtnStep(btn, "Linking...");
  try {

    const look = await fetch("/api/telegram", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "lookup_chat", handle: dispHandle, wallet: userAddr })
    }).then(r => r.json()).catch(() => null);

    if (look && look.ok === false && look.error) {
      resetBtnStep(btn);
      return alert(look.error);
    }

    if (look?.chatId) {
      if (reg.byChatId[String(look.chatId)] && reg.byChatId[String(look.chatId)] !== wLow) {
        resetBtnStep(btn);
        return alert("This Telegram account is already bound to another wallet.");
      }
      chatId = String(look.chatId);
      if (look.username) {
        dispHandle = look.username;
        normHandle = look.username.replace(/^@/, "").toLowerCase();
      }
    } else if (chatId) {
      await sendAlertsNotification("LOGIN", `✅ <b>GHM21 Alerts Linked!</b>
Wallet: <code>${userAddr}</code>`, "", chatId);
    }

    const prev = reg.byWallet[wLow];
    if (prev) {
      const oldH = (prev.handle || "").replace(/^@/, "").toLowerCase();
      if (oldH && reg.byHandle[oldH] === wLow) delete reg.byHandle[oldH];
      if (prev.chatId && reg.byChatId[prev.chatId] === wLow) delete reg.byChatId[prev.chatId];
    }

    reg.byWallet[wLow] = { handle: dispHandle, chatId, savedAt: Date.now() };
    if (normHandle) reg.byHandle[normHandle] = wLow;
    if (chatId) reg.byChatId[chatId] = wLow;
    saveTgRegistry(reg);

    resetBtnStep(btn, chatId ? "✓ Active" : "✓ Saved");
    renderModals();

    if (openBotAfter || !chatId) {
      launchAlertsBotDeepLink();
    } else {
      toast(`GHM21 Alerts active (${dispHandle})`);
    }
  } catch {
    resetBtnStep(btn);
  }
}

async function tryAutoSyncBotChatIdOnReturn() {
  if (!awaitingBotStartSync || !userAddr) return;
  const prof = getUserTgProfile();
  if (!prof || prof.chatId) { awaitingBotStartSync = false; return; }
  try {
    const look = await fetch("/api/telegram", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "lookup_chat", handle: prof.handle, wallet: userAddr })
    }).then(r => r.json()).catch(() => null);
    if (look?.ok && look.chatId) {
      const wLow = userAddr.toLowerCase();
      const reg = loadTgRegistry();
      if (!reg.byChatId[look.chatId] || reg.byChatId[look.chatId] === wLow) {
        reg.byWallet[wLow].chatId = String(look.chatId);
        reg.byChatId[String(look.chatId)] = wLow;
        saveTgRegistry(reg);
        awaitingBotStartSync = false;
        toast(`GHM21 Alerts DMs activated (${prof.handle})!`);
        renderModals();
      }
    }
  } catch {}
}

async function sendAlertsNotification(kind, text, txHash = "", overrideChatId = "", extra = {}) {
  try {
    const prof = getUserTgProfile(extra.targetWallet || userAddr);
    const chatId = overrideChatId || prof?.chatId || "";
    await fetch("/api/telegram", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "notify",
        kind,
        chatId,
        wallet: extra.targetWallet || userAddr || "",
        text,
        txHash,
        ...extra
      })
    });
  } catch {}
}

function parseSpotlightAd(ad) {
  if (!ad) return null;
  const rawUrl = String(ad.url || "").trim();
  const tagMatch = rawUrl.match(/#p([0-4])$/);
  let tier = -1;
  let cleanUrl = rawUrl;
  const nowSec = Math.floor(Date.now() / 1000);
  const rem = Math.max(0, Number(ad.expiresAt || 0) - nowSec);
  if (tagMatch) {
    tier = Number(tagMatch[1]);
    cleanUrl = rawUrl.replace(/#p[0-4]$/, "");
  } else {
    tier = rem > 3 * 86400 ? 4 : (rem > 86400 ? 3 : (rem > 6 * 3600 ? 2 : (rem > 2 * 3600 ? 1 : 0)));
  }
  const remTxt = rem >= 86400 ? `${Math.floor(rem / 86400)}d ${Math.floor((rem % 86400) / 3600)}h` : (rem >= 3600 ? `${Math.floor(rem / 3600)}h ${Math.floor((rem % 3600) / 60)}m` : `${Math.max(1, Math.floor(rem / 60))}m`);
  const costTxt = AD_PLAN_COSTS[tier] || "2";
  return { id: Number(ad.id), author: ad.author, text: ad.text, cleanUrl, tier, remSec: rem, remTxt, costTxt };
}

function validateSpotlightAdGuardrails(text, rawUrl) {
  const t = String(text || "").trim();
  const uStr = String(rawUrl || "").trim();
  if (t.length < 4 || t.length > 70) return "Enter a short headline between 4 and 70 characters.";
  let parsed = null;
  try { parsed = new URL(uStr); } catch { return "Enter a valid https:// link."; }
  if (parsed.protocol !== "https:") return "Spotlight links must use secure https:// URLs.";
  const host = parsed.hostname.toLowerCase();
  if (/^\d+\.\d+\.\d+\.\d+$/.test(host)) return "Raw IP links are blocked by security guardrails.";
  if (BLOCKED_AD_SHORTENERS.has(host)) return "Shortened redirect links (bit.ly, tinyurl, etc.) are blocked — paste your direct channel or page link.";
  for (const tld of BLOCKED_AD_TLDS) {
    if (host.endsWith(tld)) return "Adult or restricted domains are not permitted on GHM21.";
  }
  if (/\.(apk|exe|scr|bat|msi|cmd|zip)(\?|$)/i.test(parsed.pathname || "")) return "Direct executable/archive download links are blocked.";
  const combinedLow = `${t} ${uStr}`.toLowerCase();
  for (const bad of BLOCKED_AD_PHRASES) {
    if (combinedLow.includes(bad)) return `Blocked by automated content & security guardrail ("${bad}").`;
  }
  return "";
}

function getCurrentSpotlightAd() {
  if (!st.ads || !st.ads.length) return null;
  return st.ads[adRotIdx % st.ads.length];
}

function renderSpotlightStrip(animateTransition = false) {
  const strip = $('spotlightStrip');
  const tagEl = $('spotTagEl');
  const el = $('spotLinkEl');
  if (!el) return;
  if (strip) strip.className = "spotlight-strip";

  const rawAd = getCurrentSpotlightAd();
  if (!rawAd) {
    if (tagEl) tagEl.innerHTML = "&#9889; AD";
    el.className = "spot-link";
    el.innerText = "Promote your channel, P2P desk or link to USDT members";
    el.href = "#";
  } else {
    const info = parseSpotlightAd(rawAd);
    const totalAds = st.ads.length;
    const posBadge = totalAds > 1 ? ` <span class="spot-rot-cnt">${(adRotIdx % totalAds) + 1}/${totalAds}</span>` : "";
    if (tagEl) {
      const lbl = info.tier >= 4 ? "&#128293; VIP" : (info.tier === 3 ? "&#9889; HOT" : "&#9889; AD");
      tagEl.innerHTML = `${lbl}${posBadge}`;
    }
    el.className = `spot-link word-tier-${info.tier}`;
    const clkCnt = Number(adClicksMap[String(info.id)] || 0);
    const clkTag = clkCnt > 0 ? ` <small class="muted-sm">(${clkCnt})</small>` : "";
    el.innerHTML = `<span class="spot-words">${escapeHtml(info.text)}</span>${clkTag} <span class="cyan">&#8599;</span>`;
    el.href = info.cleanUrl;

    if (animateTransition) {
      el.classList.remove("spot-enter");
      void el.offsetWidth;
      el.classList.add("spot-enter");
    }
  }
}

function applyVipFirstShowPriority() {
  if (vipPriorityApplied || !st.ads || !st.ads.length) return;
  vipPriorityApplied = true;
  let bestIdx = 0;
  let bestTier = -1;
  st.ads.forEach((a, idx) => {
    const inf = parseSpotlightAd(a);
    if (inf && inf.tier > bestTier) {
      bestTier = inf.tier;
      bestIdx = idx;
    }
  });
  adRotIdx = bestIdx;
}

function getCurrentAdDwellMs() {
  const rawAd = getCurrentSpotlightAd();
  if (!rawAd) return 6000;
  const inf = parseSpotlightAd(rawAd);
  return AD_DWELL_MS[inf.tier] || 7000;
}

function scheduleNextSpotlightRotation() {
  if (adRotTimer) clearTimeout(adRotTimer);
  const waitMs = getCurrentAdDwellMs();
  adRotTimer = setTimeout(() => {
    if (!document.hidden && st.ads && st.ads.length > 1) {
      adRotIdx = (adRotIdx + 1) % st.ads.length;
      renderSpotlightStrip(true);
    }
    scheduleNextSpotlightRotation();
  }, waitMs);
}

function onSpotlightClick(ev) {
  const rawAd = getCurrentSpotlightAd();
  if (!rawAd) {
    ev.preventDefault();
    openMod('adModal');
    return false;
  }
  const info = parseSpotlightAd(rawAd);
  ev.preventDefault();
  const ok = confirm(`Open external community Spotlight link?

${info.cleanUrl}

Safety Tip: Never enter your seed phrase or sign unknown approvals on external sites.`);
  if (ok) {
    adClicksMap[String(info.id)] = Number(adClicksMap[String(info.id)] || 0) + 1;
    totalAdClicks += 1;
    updateAdAudienceBanner();
    fetchJsonWithTimeout("/api/telegram", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "ad_click", adId: info.id })
    }, 3500).then(r => {
      if (r?.adClicks) adClicksMap = r.adClicks;
      if (r?.totalAdClicks !== undefined) totalAdClicks = Number(r.totalAdClicks);
      renderSpotlightStrip(false);
    });
    window.open(info.cleanUrl, "_blank", "noopener");
  }
  return false;
}

function escapeHtml(s) {
  return String(s || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function parseTaskPayload(raw) {
  const str = String(raw || "");
  const parts = str.split("|");
  return {
    postUrl: parts[0] || str,
    mediaUrl: parts[1] || ""
  };
}

function isDeepPostLink(rawUrl) {
  try {
    const u = new URL(rawUrl);
    if (u.protocol !== "https:" && u.protocol !== "http:") return false;
    const host = u.hostname.toLowerCase();
    const cleanPath = (u.pathname || "/").replace(/\/+$/, "");
    if (BARE_SOCIAL_HOSTS.has(host) && (!cleanPath || cleanPath === "")) return false;
    if (cleanPath.length < 2 && !u.search) return false;
    return true;
  } catch {
    return false;
  }
}

async function onTaskMediaSelected(inp) {
  const f = inp?.files?.[0] || null;
  selectedTaskFile = null;
  selectedTaskHash = "";
  const lbl = $('promoMediaLbl');
  if (!lbl) return;
  if (!f) {
    lbl.innerText = "📷 Attach Photo / Video";
    return;
  }
  const mb = (f.size / (1024 * 1024)).toFixed(1);
  if (f.size > 7 * 1024 * 1024) {
    alert("Please choose an image or short video clip under 7 MB.");
    inp.value = "";
    lbl.innerText = "📷 Attach Photo / Video";
    return;
  }
  const sha = await computeFileSha256(f);
  if (isMediaHashUsedLocal(sha)) {
    alert("Duplicate picture/video detected! You cannot upload an already submitted screenshot.");
    inp.value = "";
    lbl.innerText = "📷 Attach Photo / Video";
    return;
  }
  selectedTaskFile = f;
  selectedTaskHash = sha;
  const icon = f.type.startsWith("video/") ? "🎬" : "🖼️";
  lbl.innerText = `${icon} ${f.name.slice(0, 20)} (${mb}MB)`;
}

async function onLohPhotoSelected(inp) {
  const f = inp?.files?.[0] || null;
  selectedLohFile = null;
  selectedLohHash = "";
  const lbl = $('lohPhotoLbl');
  if (!lbl) return;
  if (!f) {
    lbl.innerText = "📷 Attach Payout Screenshot (Required for Free LOH)";
    return;
  }
  if (f.size > 6 * 1024 * 1024) {
    alert("Please choose a screenshot image under 6 MB.");
    inp.value = "";
    lbl.innerText = "📷 Attach Payout Screenshot (Required for Free LOH)";
    return;
  }
  const sha = await computeFileSha256(f);
  if (isMediaHashUsedLocal(sha)) {
    alert("This Letter of Happiness screenshot was already submitted! Please attach your fresh payout screenshot.");
    inp.value = "";
    lbl.innerText = "📷 Attach Payout Screenshot (Required for Free LOH)";
    return;
  }
  const srv = await fetchJsonWithTimeout("/api/telegram", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ action: "check_media_hash", mediaHash: sha, wallet: userAddr || "" })
  }, 5000);
  if (srv && srv.ok === false && srv.duplicate && srv.error) {
    alert(srv.error);
    inp.value = "";
    lbl.innerText = "📷 Attach Payout Screenshot (Required for Free LOH)";
    return;
  }
  selectedLohFile = f;
  selectedLohHash = sha;
  lbl.innerText = `🖼️ ${f.name.slice(0, 24)} (Verified Fresh ✓)`;
}

function fileToDataUrl(file) {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result || ""));
    r.onerror = () => reject(new Error("Failed to read media file."));
    r.readAsDataURL(file);
  });
}

async function compressImageForTelegram(file, maxDim = 1280, quality = 0.82) {
  if (!file || !String(file.type || "").startsWith("image/")) {
    return { dataUrl: await fileToDataUrl(file), mime: file?.type || "application/octet-stream" };
  }
  const rawUrl = await fileToDataUrl(file);
  return await new Promise(resolve => {
    const img = new Image();
    img.onload = () => {
      try {
        let w = img.naturalWidth || img.width || 800;
        let h = img.naturalHeight || img.height || 800;
        if (w > maxDim || h > maxDim) {
          const ratio = Math.min(maxDim / w, maxDim / h);
          w = Math.max(1, Math.round(w * ratio));
          h = Math.max(1, Math.round(h * ratio));
        }
        const cv = document.createElement("canvas");
        cv.width = w;
        cv.height = h;
        const ctx = cv.getContext("2d");
        ctx.fillStyle = "#080C11";
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        const jpgUrl = cv.toDataURL("image/jpeg", quality);
        resolve({ dataUrl: jpgUrl, mime: "image/jpeg" });
      } catch {
        resolve({ dataUrl: rawUrl, mime: file.type || "image/jpeg" });
      }
    };
    img.onerror = () => resolve({ dataUrl: rawUrl, mime: file.type || "image/jpeg" });
    img.src = rawUrl;
  });
}

function mapCardRecord(cr) {
  return {
    cardId: Number(cr.cardId),
    round: Number(cr.round),
    wallet: cr.wallet || ethers.ZeroAddress,
    phUsd: numU(cr.phAmount),
    paidUsd: numU(cr.paidIn),
    targetUsd: numU(cr.targetGh),
    recUsd: numU(cr.receivedGh),
    totPhUsd: numU(cr.memberTotalPh),
    totGhUsd: numU(cr.memberTotalGh)
  };
}

let searchTimer = null;
function onSearchInput() {
  const val = ($('cardSearchIn')?.value || "").trim();
  if ($('clearSearchBtn')) $('clearSearchBtn').style.display = val.length > 0 ? 'inline-flex' : 'none';
  if (!val) {
    deepSearchResults = null;
    deepSearchQuery = "";
    renderMarketplace();
    return;
  }
  renderMarketplace();
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => runOnChainSearch(val), 250);
}

function clearCardSearch() {
  if ($('cardSearchIn')) $('cardSearchIn').value = "";
  if ($('clearSearchBtn')) $('clearSearchBtn').style.display = 'none';
  deepSearchResults = null;
  deepSearchQuery = "";
  renderMarketplace();
}

async function runOnChainSearch(rawVal) {
  const q = rawVal.trim().replace(/^#/, "");
  const maxCompletedId = st.liveCardId - 1;
  try {
    const rp = await getReader();
    const proto = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTO, rp);

    if (/^\d+$/.test(q)) {
      const id = Number(q);
      if (id >= 1 && id <= maxCompletedId) {
        const res = await proto.getSingleLineMarketplace(1, ethers.ZeroAddress, id);
        if (res && res.length && Number(res[0].cardId) === id) {
          deepSearchQuery = q.toLowerCase();
          deepSearchResults = [mapCardRecord(res[0])];
          renderMarketplace();
        }
      }
    } else if (ethers.isAddress(rawVal.trim())) {
      const list = await proto.getSingleLineMarketplace(40, ethers.getAddress(rawVal.trim()), 0);
      deepSearchQuery = rawVal.trim().toLowerCase();
      deepSearchResults = list
        .map(cr => mapCardRecord(cr))
        .filter(c => c.cardId >= 1 && c.cardId <= maxCompletedId);
      renderMarketplace();
    }
  } catch {}
}

function detectDefaultCountry() {
  try {
    const tz = (Intl.DateTimeFormat().resolvedOptions().timeZone || "").toLowerCase();
    if (tz.includes("johannesburg") || tz.includes("maseru") || tz.includes("mbabane")) return "🇿🇦 South Africa";
    if (tz.includes("manila")) return "🇵🇭 Philippines";
    if (tz.includes("kolkata") || tz.includes("calcutta") || tz.includes("mumbai")) return "🇮🇳 India";
    if (tz.includes("lagos")) return "🇳🇬 Nigeria";
    if (tz.includes("nairobi")) return "🇰🇪 Kenya";
    if (tz.includes("harare")) return "🇿🇼 Zimbabwe";
    if (tz.includes("gaborone")) return "🇧🇼 Botswana";
    if (tz.includes("lusaka")) return "🇿🇲 Zambia";
    if (tz.includes("accra")) return "🇬🇭 Ghana";
    if (tz.includes("kampala")) return "🇺🇬 Uganda";
    if (tz.includes("dar_es_salaam")) return "🇹🇿 Tanzania";
    if (tz.includes("london")) return "🇬🇧 United Kingdom";
    if (tz.includes("america/")) return "🇺🇸 United States";
  } catch {}
  return "🌍 Global";
}

function loadSavedLohProfile() {
  try {
    const raw = localStorage.getItem(LOH_PROF_KEY);
    const map = raw ? JSON.parse(raw) : {};
    const key = userAddr ? userAddr.toLowerCase() : "_default";
    return map[key] || map._default || null;
  } catch {
    return null;
  }
}

function saveLohProfile(name, country) {
  try {
    const raw = localStorage.getItem(LOH_PROF_KEY);
    const map = raw ? JSON.parse(raw) : {};
    const key = userAddr ? userAddr.toLowerCase() : "_default";
    const prev = map[key] || {};
    map[key] = {
      name: name !== undefined ? name : (prev.name || ""),
      country: country || prev.country || detectDefaultCountry()
    };
    map._default = map[key];
    localStorage.setItem(LOH_PROF_KEY, JSON.stringify(map));
  } catch {}
}

function onLohProfileInput() {
  const name = ($('lohHandleIn')?.value || "").trim();
  const country = $('lohCountrySel') ? $('lohCountrySel').value : detectDefaultCountry();
  saveLohProfile(name, country);
  refreshLohAutoText();
  const hold1 = willRecommitWaitAfterSkip(0.80);
  const hold15 = willRecommitWaitAfterSkip(1.20);
  if ($('skipLohBtn')) $('skipLohBtn').classList.toggle('skip-hold-dim', hold1);
  if ($('skipAllBtn')) $('skipAllBtn').classList.toggle('skip-hold-dim', hold15);
  if (hold15) {
    setModalStatus("lohModalStatus", `Heads-up: Card #${st.liveCardId} currently needs $${st.minNextRelay.toFixed(2)} fresh PH — post Free LOH ($0) so you don't waste a paid skip!`, "warn");
  } else {
    setModalStatus("lohModalStatus", "");
  }
}

function getLatestTurnEarnedUsd() {
  if (st.lastCycleEarnedUsd && st.lastCycleEarnedUsd >= 1) return st.lastCycleEarnedUsd;
  const ph = st.mem ? numU(st.mem.circlePh) : 0;
  const rnd = st.mem ? Number(st.mem.circleRound) : 0;
  if (ph >= 20) return rnd === 1 ? (ph * 0.65) : ((ph * st.recommitBps) / 10000);
  const tot = st.acc ? numU(st.acc.totalGhReceived) : 0;
  return tot >= 1 ? tot : 14;
}

function refreshLohAutoText() {
  const earned = getLatestTurnEarnedUsd();
  const country = $('lohCountrySel') ? $('lohCountrySel').value : "🌍 Global";
  const handle = ($('lohHandleIn')?.value || "").trim();
  const dateStr = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
  if ($('lohEarnedBadge')) $('lohEarnedBadge').innerText = `+$${earned.toFixed(2)} USDT`;
  if ($('lohDateBadge')) $('lohDateBadge').innerText = dateStr;
  const whoPart = handle ? `${handle} (${country})` : country;
  if ($('lohMsgIn')) {
    $('lohMsgIn').value = `${whoPart} — Received +$${earned.toFixed(2)} USDT 1:1 payout directly to my wallet on GHM21! (${dateStr}) Code is Law!`;
  }
}

function prepareLohModal() {
  const saved = loadSavedLohProfile();
  const sel = $('lohCountrySel');
  if (sel) {
    sel.value = saved?.country || detectDefaultCountry();
  }
  if ($('lohHandleIn')) {
    if (saved?.name) {
      $('lohHandleIn').value = saved.name;
    } else {
      const tg = getUserTgProfile();
      if (tg?.handle && !tg.handle.startsWith("ID:")) $('lohHandleIn').value = tg.handle;
    }
  }
  refreshLohAutoText();
}

function openMod(id) {
  $(id).style.display = 'flex';
  if (id === 'certModal') drawCert();
  if (id === 'dashModal') {
    const prof = getUserTgProfile();
    if (prof && $('tgHandleIn')) {
      $('tgHandleIn').value = prof.handle || prof.chatId || "";
    }
    loadPersonalHistory();
  }
  if (id === 'lohModal') prepareLohModal();
  if (id === 'adModal') { setModalStatus('adModalStatus', ''); prepareAdModal(); }
  if (id === 'tasksModal') setModalStatus('taskModalStatus', '');
  if (id === 'monitorModal') populateMonitorLinksInputs();
  if (id === 'walletModal') {
    $('walSessionBox').style.display = userAddr ? 'flex' : 'none';
    if ($('walModalAddr')) $('walModalAddr').innerText = userAddr ? sAddr(userAddr) : "—";
  }
}
function closeMod(id) { $(id).style.display = 'none'; }

function onMonCompSelectChange(sel) {
  const el = $('customCompDrawer');
  if (el) el.style.display = (sel && sel.value === 'custom') ? 'block' : 'none';
}

function setMonTaskTab(tab) {
  monTaskTab = tab === 'audited' ? 'audited' : 'review';
  if ($('tabTaskRev')) $('tabTaskRev').classList.toggle('on', monTaskTab === 'review');
  if ($('tabTaskAud')) $('tabTaskAud').classList.toggle('on', monTaskTab === 'audited');
  renderModals();
}

async function startSelectedCompTx(btn) {
  const val = $('monCompSel') ? $('monCompSel').value : "1";
  if (val === 'custom') {
    return await startCustomCompTx(btn);
  }
  return await activatePresetComp(Number(val), btn);
}

function copyTxt(t, b) {
  if (navigator.clipboard) navigator.clipboard.writeText(t);
  if (b && b.tagName === 'BUTTON') {
    const o = b.innerText;
    b.innerText = "✓";
    setTimeout(() => b.innerText = o, 900);
  } else {
    toast("Copied: " + sAddr(t));
  }
}

function loadCardCache() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    return raw ? JSON.parse(raw) : { myEvs: {} };
  } catch {
    return { myEvs: {} };
  }
}

function saveCardCache(obj) {
  try { localStorage.setItem(CACHE_KEY, JSON.stringify(obj)); } catch {}
}

try {
  window.addEventListener("eip6963:announceProvider", ev => {
    if (ev?.detail?.provider) eip6963Providers.push(ev.detail);
  });
  window.dispatchEvent(new Event("eip6963:requestProvider"));
} catch {}

async function raceFastestRpc(urlList, testFn) {
  const probes = urlList.map(async u => {
    const p = new ethers.JsonRpcProvider(u, CHAIN_ID, { staticNetwork: true, batchMaxCount: 1 });
    const ok = await Promise.race([
      testFn(p),
      new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), 3200))
    ]);
    if (!ok) throw new Error("empty");
    return p;
  });
  try {
    return await Promise.any(probes);
  } catch {
    return new ethers.JsonRpcProvider(urlList[0], CHAIN_ID, { staticNetwork: true, batchMaxCount: 1 });
  }
}

async function getReader() {
  if (readProv) return readProv;
  readProv = await raceFastestRpc(RPCS, async p => {
    const c = await p.getCode(ADDR_PROTOCOL);
    return Boolean(c && c !== "0x");
  });
  return readProv;
}

async function getLogReader() {
  if (logProv) return logProv;
  logProv = await raceFastestRpc(LOG_RPCS, async p => {
    const blk = await p.getBlockNumber();
    await p.getLogs({ address: ADDR_PROTOCOL, fromBlock: Math.max(0, blk - 300), toBlock: blk });
    return true;
  });
  return logProv;
}

function getInjected(kind) {
  if (eip6963Providers.length) {
    const match6963 = eip6963Providers.find(d => {
      const n = `${d.info?.name || ""} ${d.info?.rdns || ""}`.toLowerCase();
      if (kind === 'tokenpocket') return n.includes("tokenpocket");
      if (kind === 'trust') return n.includes("trust");
      if (kind === 'safepal') return n.includes("safepal");
      if (kind === 'metamask') return n.includes("metamask");
      return false;
    });
    if (match6963?.provider) return match6963.provider;
  }
  if (kind === 'tokenpocket') {
    if (window.tokenpocket?.ethereum) return window.tokenpocket.ethereum;
    if (window.ethereum?.isTokenPocket) return window.ethereum;
  }
  if (kind === 'trust') {
    if (window.trustwallet) return window.trustwallet;
    if (window.ethereum?.isTrust || window.ethereum?.isTrustWallet) return window.ethereum;
  }
  if (kind === 'safepal') {
    if (window.safepalProvider) return window.safepalProvider;
    if (window.ethereum?.isSafePal) return window.ethereum;
  }
  if (window.ethereum?.providers?.length) {
    if (kind === 'tokenpocket') return window.ethereum.providers.find(p => p.isTokenPocket) || window.ethereum.providers[0];
    if (kind === 'trust') return window.ethereum.providers.find(p => p.isTrust || p.isTrustWallet) || window.ethereum.providers[0];
    if (kind === 'safepal') return window.ethereum.providers.find(p => p.isSafePal) || window.ethereum.providers[0];
    if (kind === 'metamask') return window.ethereum.providers.find(p => p.isMetaMask && !p.isTokenPocket) || window.ethereum.providers[0];
    return window.ethereum.providers[0];
  }
  return window.tokenpocket?.ethereum || window.trustwallet || window.safepalProvider || window.okxwallet || window.ethereum || null;
}

async function getWalChain(p) {
  if (!p) return null;
  try {
    const h = await p.request({ method: "eth_chainId" });
    return typeof h === "string" ? parseInt(h, 16) : Number(h);
  } catch {
    return null;
  }
}

function bindProviderEvents(p) {
  if (!p || !p.on || p._ghmBound) return;
  p._ghmBound = true;
  p.on("accountsChanged", accs => {
    if (accs && accs[0]) {
      userAddr = ethers.getAddress(accs[0]);
      try { localStorage.setItem(WAL_ADDR_KEY, userAddr); } catch {}
    } else {
      userAddr = null;
      try { localStorage.removeItem(WAL_ADDR_KEY); } catch {}
    }
    captureAndResolveSponsor();
    refreshAll();
  });
  p.on("chainChanged", h => {
    walChain = typeof h === "string" ? parseInt(h, 16) : Number(h);
    renderHeaderAndDock();
    refreshAll();
  });
}

async function trySilentWalletRestore() {
  try {
    if (localStorage.getItem(WAL_MANUAL_OFF) === "1") return false;
    const savedKind = localStorage.getItem(WAL_KIND_KEY) || "";
    const savedAddr = localStorage.getItem(WAL_ADDR_KEY) || "";
    const p = getInjected(savedKind);
    if (!p) {
      if (savedAddr && ethers.isAddress(savedAddr) && !userAddr) {
        userAddr = ethers.getAddress(savedAddr);
        renderHeaderAndDock();
      }
      return false;
    }

    const accs = await p.request({ method: "eth_accounts" });
    if (accs && accs.length > 0) {
      rawWal = p;
      userAddr = ethers.getAddress(accs[0]);
      walChain = await getWalChain(p);
      localStorage.setItem(WAL_ADDR_KEY, userAddr);
      bindProviderEvents(p);
      captureAndResolveSponsor();
      renderHeaderAndDock();
      return true;
    } else if (savedAddr && p.selectedAddress && ethers.isAddress(p.selectedAddress)) {
      rawWal = p;
      userAddr = ethers.getAddress(p.selectedAddress);
      walChain = await getWalChain(p);
      bindProviderEvents(p);
      captureAndResolveSponsor();
      renderHeaderAndDock();
      return true;
    }
  } catch {}
  return false;
}

async function switchChain() {
  const savedKind = localStorage.getItem(WAL_KIND_KEY) || "";
  const p = rawWal || getInjected(savedKind);
  if (!p) return openMod('walletModal');
  try {
    await p.request({ method: "wallet_switchEthereumChain", params: [{ chainId: CHAIN_HEX }] });
  } catch (e) {
    if (e.code === 4902) {
      try {
        await p.request({
          method: "wallet_addEthereumChain",
          params: [{
            chainId: CHAIN_HEX,
            chainName: "BNB Smart Chain",
            nativeCurrency: { name: "BNB", symbol: "BNB", decimals: 18 },
            rpcUrls: ["https://bsc-rpc.publicnode.com"],
            blockExplorerUrls: ["https://bscscan.com"]
          }]
        });
      } catch {}
    }
  }
  walChain = await getWalChain(p);
  renderHeaderAndDock();
}

async function connectWal(kind) {
  const p = getInjected(kind);
  if (!p) return alert("Open inside TokenPocket, Trust Wallet, SafePal, or MetaMask.");
  try {
    rawWal = p;
    const accs = await p.request({ method: "eth_requestAccounts" });
    if (!accs || !accs.length) return;
    userAddr = ethers.getAddress(accs[0]);
    walChain = await getWalChain(p);
    try {
      localStorage.setItem(WAL_KIND_KEY, kind);
      localStorage.setItem(WAL_ADDR_KEY, userAddr);
      localStorage.removeItem(WAL_MANUAL_OFF);
    } catch {}
    bindProviderEvents(p);
    captureAndResolveSponsor();
    closeMod('walletModal');
    renderHeaderAndDock();
    if (walChain !== CHAIN_ID) switchChain();
    refreshAll();
    sendAlertsNotification("LOGIN", `🔐 Wallet Connected: <code>${sAddr(userAddr)}</code> on BNB Smart Chain.`);
  } catch (e) {
    alert(e.message || "Connection cancelled.");
  }
}

function disconnectWal() {
  userAddr = null;
  rawWal = null;
  walChain = null;
  try {
    localStorage.removeItem(WAL_ADDR_KEY);
    localStorage.setItem(WAL_MANUAL_OFF, "1");
  } catch {}
  closeMod('walletModal');
  renderAll();
}

async function getSignerVerified() {
  const savedKind = localStorage.getItem(WAL_KIND_KEY) || "";
  const p = rawWal || getInjected(savedKind);
  if (!p) { openMod('walletModal'); return null; }
  if (!userAddr) {
    const accs = await p.request({ method: "eth_requestAccounts" });
    if (!accs?.length) return null;
    userAddr = ethers.getAddress(accs[0]);
  }
  rawWal = p;
  walChain = await getWalChain(p);
  if (walChain !== CHAIN_ID) {
    await switchChain();
    walChain = await getWalChain(p);
    if (walChain !== CHAIN_ID) { alert("Switch wallet network to BNB Smart Chain (56)."); return null; }
  }
  const bp = new ethers.BrowserProvider(p, CHAIN_ID);
  return await bp.getSigner();
}

async function ensureCycleApprove(signer, spender, reqWei, onStatusCb) {
  const rp = await getReader();
  const uRead = new ethers.Contract(ADDR_USDT, ABI_USDT, rp);
  const cur = await uRead.allowance(userAddr, spender);
  if (cur < reqWei) {
    const approveAmt = reqWei > CYCLE_APPROVE_WEI ? reqWei : CYCLE_APPROVE_WEI;
    if (onStatusCb) onStatusCb("Approving...", "Confirm bounded USDT cycle approval in wallet...");
    const uWrite = new ethers.Contract(ADDR_USDT, ABI_USDT, signer);
    const tx = await uWrite.approve(spender, approveAmt);
    if (onStatusCb) onStatusCb("Syncing...", "Waiting for USDT approval confirmation...");
    await tx.wait();
  }
}

function isZombieDormant(m, nowSec) {
  if (!m) return false;
  const cRnd = Number(m.circleRound);
  if ((cRnd !== 1 && cRnd !== 2) || Number(m.activeCardRef) > 0 || m.pendingLoh) return false;
  const rdy = Number(m.readySince || 0);
  if (rdy <= 0) return false;
  const cd = Number(m.cooldownUntil || 0);
  const anchor = cd > rdy ? cd : rdy;
  return nowSec > (anchor + 72 * 3600);
}

function getMinAllowedPhFromParity(m) {
  if (!m) return 20;
  const par = Math.round(numU(m.parityPh));
  if (par <= 0) return 20;
  let minStep = Math.floor(par / 20) * 10;
  if (minStep < 20) minStep = 20;
  if (minStep > st.maxPh) minStep = st.maxPh;
  return minStep;
}

function getVaultCeilingOnly() {
  const vRes = st.vault ? numU(st.vault.burnerReady) : 0;
  const byV = Math.floor((vRes * 2) / 50) * 10;
  const cap = byV > 100 ? byV : 100;
  return cap > 1000 ? 1000 : cap;
}

function validateCustomPh(valNum) {
  const m = st.mem;
  const minParity = getMinAllowedPhFromParity(m);
  const minRelayPh = Math.max(20, Math.ceil((st.minNextRelay / 0.72) / 10) * 10);
  const minReq = Math.max(20, minParity, minRelayPh);

  if (!Number.isFinite(valNum) || valNum <= 0) {
    return { ok: false, reason: `Enter PH ($${minReq} – $${st.maxPh} in $10s)`, rightTxt: `Min $${minReq}` };
  }
  if (valNum < 20) {
    return { ok: false, reason: `Minimum PH is <b>$20</b>`, rightTxt: `Min $20` };
  }
  if (valNum % 10 !== 0) {
    const near = Math.max(20, Math.min(st.maxPh, Math.round(valNum / 10) * 10));
    return { ok: false, reason: `Use <b>$10 multiples</b> (e.g. $${near})`, rightTxt: `$10 Steps` };
  }
  if (valNum > 1000) {
    return { ok: false, reason: `Protocol max ceiling is <b>$1,000</b>`, rightTxt: `Max $1,000` };
  }
  if (valNum > st.maxPh) {
    const vCap = getVaultCeilingOnly();
    const grads = m ? Number(m.completedCircles) : 0;
    if (valNum <= vCap && grads === 0 && valNum > 300) {
      return { ok: false, reason: `<b>$${valNum}</b> unlocks after <b>1 completed circle</b> (Max $${st.maxPh} now)`, rightTxt: `Need 1🎓` };
    }
    if (valNum <= vCap && grads === 1 && valNum > 500) {
      return { ok: false, reason: `<b>$${valNum}</b> unlocks after <b>2 completed circles</b> (Max $${st.maxPh} now)`, rightTxt: `Need 2🎓` };
    }
    const reqVault = Math.ceil(valNum * 2.5);
    return { ok: false, reason: `Max open: <b class="cyan">$${st.maxPh}</b> ($${valNum} unlocks @ <b>$${reqVault}</b> Vault)`, rightTxt: `Max $${st.maxPh}` };
  }
  if (valNum < minParity) {
    return { ok: false, reason: `Step-down floor is <b>$${minParity}</b> (50% of prior $${Math.round(numU(m.parityPh))} PH)`, rightTxt: `Min $${minParity}` };
  }
  if (valNum * 0.72 + 0.0001 < st.minNextRelay) {
    return { ok: false, reason: `Card #${st.liveCardId} needs <b>$${minRelayPh}+</b> PH for 1-hit clear`, rightTxt: `Min $${minRelayPh}` };
  }
  return { ok: true, reason: "", rightTxt: "" };
}

function selectAmt(usd) {
  const cRnd = st.mem ? Number(st.mem.circleRound) : 0;
  if (cRnd === 1 || cRnd === 2) return;
  if (usd > st.maxPh) return;
  const minParity = getMinAllowedPhFromParity(st.mem);
  if (usd < minParity) return;
  if (usd * 0.72 + 0.0001 < st.minNextRelay) return;
  selUsd = usd;
  customPhRaw = String(usd);
  if ($('customPhIn')) $('customPhIn').value = String(usd);
  renderHeaderAndDock();
}

function onCustomPhInput(inp) {
  const cRnd = st.mem ? Number(st.mem.circleRound) : 0;
  if (cRnd === 1 || cRnd === 2) return;
  isTypingCustomPh = true;
  customPhRaw = (inp?.value || "").trim();
  const parsed = Number(customPhRaw);
  if (Number.isFinite(parsed) && parsed > 0) {
    selUsd = Math.round(parsed);
  }
  renderHeaderAndDock();
}

async function onMainActionClick() {
  if (mainBtnBusyTxt) return;
  if (!userAddr) return openMod('walletModal');
  if (walChain && walChain !== CHAIN_ID) return await switchChain();

  const m = st.mem;
  if (m && Number(m.activeCardRef) > 0) return;
  if (m?.pendingLoh) return openMod('lohModal');

  const now = Math.floor(Date.now() / 1000);
  if (m && Number(m.cooldownUntil) > now) {
    return await skipCooldownTx();
  }

  if (isZombieDormant(m, now)) {
    return await reactivateTx();
  }

  const cRnd = m ? Number(m.circleRound) : 0;
  if (cRnd === 1 || cRnd === 2) {
    return await doRecommitRound();
  }

  const check = validateCustomPh(Number(customPhRaw || selUsd));
  if (!check.ok) {
    return alert(check.reason.replace(/<[^>]+>/g, ""));
  }
  await doProvideHelpRound1(Number(customPhRaw || selUsd));
}

async function refreshAll() {
  if (isRefreshing) return;
  isRefreshing = true;
  try {
    const rp = await getReader();
    const proto = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTO, rp);
    const vault = new ethers.Contract(ADDR_VAULT, ABI_VAULT, rp);
    const usdt  = new ethers.Contract(ADDR_USDT, ABI_USDT, rp);
    const who = userAddr || "0x0000000000000000000000000000000000000001";

    const calls = [
      proto.getDashboardSnapshot(who),
      proto.getSingleLineMarketplace(50, ethers.ZeroAddress, 0),
      vault.getVaultBundle(who, 45, 20)
    ];
    if (userAddr) {
      calls.push(usdt.balanceOf(userAddr));
      calls.push(proto.getSingleLineMarketplace(45, userAddr, 0));
    }

    const results = await Promise.allSettled(calls);
    const val = idx => (results[idx] && results[idx].status === "fulfilled") ? results[idx].value : null;

    const snap     = val(0);
    const cardsArr = val(1);
    const vBun     = val(2);
    const uBalWei  = userAddr ? val(3) : null;
    const myCards  = userAddr ? val(4) : null;

    if (!snap && !cardsArr) {
      readProv = null;
    }

    if (snap) {
      if (snap.opsWallet && snap.opsWallet !== ethers.ZeroAddress) {
        st.ops = snap.opsWallet;
        loadCachedLiveLinks();
      }
      st.vol = numU(snap.totalVolume);
      st.liveCardId = Number(snap.liveCardId);
      st.tailCardId = Number(snap.tailCardId);
      st.cleared = Number(snap.cardsCleared);
      st.totalMembers = Math.max(1, Number(snap.totalMembers || 1));
      st.totalCircles = Number(snap.totalCircles || 0);
      st.totalManagers = Math.max(1, Number(snap.totalManagers || 1));
      st.minPh = Math.max(20, Math.round(numU(snap.minAllowedPh)));
      st.maxPh = Math.max(20, Math.round(numU(snap.unlockedMaxPh)));
      st.minNextRelay = numU(snap.minNextRelayNeeded);
      st.recommitBps = Number(snap.currentRecommitBps) || 7000;
      st.lastAct = Number(snap.lastActivityTime);
      st.safetyActive = Boolean(snap.safetyNetActivated);
      st.mem = snap.member;
      st.acc = snap.accounting;
      st.isCoord = Boolean(snap.isCoordinator);
    }

    if (vBun) {
      st.vault = vBun.overview;
      st.vaultLocked = Boolean(vBun.locked);
      st.compRound = vBun.compRound;
      st.compProg = vBun.compProg;
      st.promos = vBun.promos || [];
      st.ads = vBun.ads || [];
      applyVipFirstShowPriority();
    }

    if (uBalWei !== null) st.usdtBal = numU(uBalWei);
    if (myCards) st.myOnChainCards = Array.from(myCards).map(cr => mapCardRecord(cr));

    const mSig = `${st.totalMembers}_${Math.floor(st.vol / 500)}_${st.totalCircles}`;
    if (snap && vBun && mSig !== lastMilestoneSig && (st.totalMembers >= 10 || st.vol >= 500 || st.totalCircles >= 5)) {
      lastMilestoneSig = mSig;
      fetchJsonWithTimeout("/api/telegram", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "milestone_sync",
          members: st.totalMembers,
          volume: st.vol,
          circles: st.totalCircles,
          vaultUsd: st.vault ? numU(st.vault.burnerReady) : 0,
          mainChannelOverride: liveLinksCfg.mainChannel
        })
      }, 4000);
    }

    if (cardsArr && cardsArr.length >= 1) {
      st.liveCard = mapCardRecord(cardsArr[0]);
      st.completedCards = cardsArr.slice(1).map(cr => mapCardRecord(cr));
    }

    if (userAddr) {
      if (rawWal) walChain = await getWalChain(rawWal);

      const myCleared = st.completedCards.find(c => c.wallet.toLowerCase() === userAddr.toLowerCase());
      if (myCleared) {
        const alertStorageKey = PAY_ALERT_KEY + "_" + userAddr.toLowerCase();
        const lastAlerted = Number(localStorage.getItem(alertStorageKey) || "0");
        if (myCleared.cardId > lastAlerted) {
          try { localStorage.setItem(alertStorageKey, String(myCleared.cardId)); } catch {}
          const gotAmt = (myCleared.recUsd > 0 ? myCleared.recUsd : myCleared.targetUsd).toFixed(2);
          st.lastCycleEarnedUsd = Number(gotAmt);
          if (lastAlerted > 0 || st.mem?.pendingLoh) {
            sendAlertsNotification(
              "PAYOUT",
              `💰 <b>1:1 Instant Payout Received!</b>
Card <b>#${myCleared.cardId} (R${myCleared.round}/3)</b> cleared for <b>+$${gotAmt} USDT</b> directly to your wallet!
Post your Letter of Happiness (@GHM21_loh) or tap $1.50 All to continue.`
            );
          }
        }
      }

      if ($('dashModal')?.style.display === 'flex' || st.mem?.pendingLoh) {
        await syncPersonalHistoryLogs();
      }
    }

    syncStaticAddressLinks();
    renderAll();
  } catch (e) {
    readProv = null;
    logProv = null;
    console.error("Sync err:", e);
  } finally {
    isRefreshing = false;
  }
}

async function syncPersonalHistoryLogs() {
  if (!userAddr) return;
  try {
    const lp = await getLogReader();
    const proto = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTO, lp);
    const latestBlk = await lp.getBlockNumber();
    const cache = loadCardCache();
    if (!cache.myEvs) cache.myEvs = {};
    const uLow = userAddr.toLowerCase();
    if (!cache.myEvs[uLow]) cache.myEvs[uLow] = { syncedBlk: 0, items: {} };

    const uStore = cache.myEvs[uLow];
    const startBlk = uStore.syncedBlk ? Math.max(0, uStore.syncedBlk - 25) : Math.max(0, latestBlk - 12000);
    let cur = startBlk;

    while (cur <= latestBlk) {
      const end = Math.min(latestBlk, cur + 2000 - 1);
      const logs = await lp.getLogs({ address: ADDR_PROTOCOL, fromBlock: cur, toBlock: end });
      logs.forEach(lg => {
        let p = null;
        try { p = proto.interface.parseLog(lg); } catch {}
        if (!p) return;
        const idx = lg.index !== undefined ? lg.index : (lg.logIndex || 0);
        const k = `${lg.transactionHash}_${idx}`;

        if (p.name === "ProvideHelp" && p.args.member.toLowerCase() === uLow) {
          const phAmt = numU(p.args.phAmount);
          const reb = numU(p.args.welcomeRebate);
          uStore.items[k] = { kind: "PH1", blk: lg.blockNumber, idx, hash: lg.transactionHash, amt: reb, lbl: `R1/3 PH ($${phAmt.toFixed(0)} • +$${reb.toFixed(2)} Rebate)`, val: `-$${phAmt.toFixed(2)}`, cls: "cyan" };
        } else if (p.name === "Recommit" && p.args.member.toLowerCase() === uLow) {
          const rNo = Number(p.args.round);
          const pAmt = numU(p.args.paidTotal);
          uStore.items[k] = { kind: "REC", blk: lg.blockNumber, idx, hash: lg.transactionHash, amt: 0, lbl: `Recommit ${rNo - 1} • R${rNo}/3 (Card #${p.args.cardId})`, val: `-$${pAmt.toFixed(2)}`, cls: "cyan" };
        } else if (p.name === "SingleLinePayout" && p.args.recipient.toLowerCase() === uLow) {
          const tot = numU(p.args.relayPaid) + numU(p.args.vaultTopUp);
          uStore.items[k] = { kind: "GH", blk: lg.blockNumber, idx, hash: lg.transactionHash, amt: tot, lbl: `1:1 Card #${p.args.cardId} Payout`, val: `+$${tot.toFixed(2)}`, cls: "green" };
        } else if (p.name === "CircleGraduated" && p.args.member.toLowerCase() === uLow) {
          uStore.items[k] = { kind: "GRAD", blk: lg.blockNumber, idx, hash: lg.transactionHash, amt: 0, lbl: `🎓 Circle #${p.args.totalCircles} Graduated (PH $${numU(p.args.phAmount).toFixed(0)})`, val: `Complete`, cls: "gold" };
        } else if (p.name === "LohSubmitted" && p.args.member.toLowerCase() === uLow) {
          uStore.items[k] = { kind: "LOH", blk: lg.blockNumber, idx, hash: lg.transactionHash, amt: 0, lbl: `Letter of Happiness`, val: `Verified`, cls: "green" };
        } else if (p.name === "UtilityPaid" && p.args.member.toLowerCase() === uLow) {
          const kd = Number(p.args.kind);
          const uAmt = numU(p.args.amount);
          const names = {
            1: "Skip LOH",
            2: "Skip Cooldown",
            3: "Combo Skip (LOH + Cooldown)",
            4: "Circle Reactivation",
            5: "+24h Green Light Pass",
            6: "+7d Green Light Shield",
            7: "Creator Tip (Vault Share)",
            8: "Competition Ticket",
            9: "Spotlight Ad Published",
            10: "Protocol Support Contribution"
          };
          uStore.items[k] = { kind: kd === 1 || kd === 3 ? "SKIP" : "UTIL", blk: lg.blockNumber, idx, hash: lg.transactionHash, amt: 0, lbl: names[kd] || "Vault Booster", val: `-$${uAmt.toFixed(2)}`, cls: kd >= 8 ? "gold" : "cyan" };
        } else if (p.name === "PoolClaimed" && p.args.member.toLowerCase() === uLow) {
          const kd = Number(p.args.kind);
          const cAmt = numU(p.args.amount);
          const names = { 1: "Manager Daily Pool", 2: "Loyalty Bridge Claim", 3: "90d Safety Net", 4: "90d System Sweep", 5: "Competition Prize" };
          uStore.items[k] = { kind: "CLAIM", blk: lg.blockNumber, idx, hash: lg.transactionHash, amt: 0, lbl: names[kd] || "Pool Claim", val: `+$${cAmt.toFixed(2)}`, cls: "gold" };
        }
      });
      uStore.syncedBlk = end;
      cur = end + 1;
    }

    saveCardCache(cache);
    const arr = Object.values(uStore.items).sort((a, b) => (b.blk - a.blk) || (b.idx - a.idx));
    st.personalHistory = arr;

    let lastLohBlk = 0;
    arr.forEach(x => { if ((x.kind === "LOH" || x.kind === "SKIP") && x.blk > lastLohBlk) lastLohBlk = x.blk; });
    let earned = 0;
    arr.forEach(x => { if (x.kind === "GH" && x.blk >= lastLohBlk) earned += Number(x.amt || 0); });
    if (earned >= 1) st.lastCycleEarnedUsd = earned;

    renderPersonalHistoryDOM();
  } catch {
    renderPersonalHistoryDOM();
  }
}

async function loadPersonalHistory() {
  await syncPersonalHistoryLogs();
}

function buildPermanentCircleCardHistory() {
  if (!st.myOnChainCards || !st.myOnChainCards.length) return [];
  const asc = [...st.myOnChainCards].sort((a, b) => a.cardId - b.cardId);
  let cNum = 1;
  const tagged = asc.map((c, idx) => {
    if (idx > 0 && c.round === 1) cNum += 1;
    const stageName = c.round === 1 ? "PH" : `Recommit ${c.round - 1}`;
    const cTag = `C${cNum}`;
    const rows = [];
    if (c.recUsd > 0) {
      rows.push({
        sortKey: c.cardId * 10 + 2,
        htmlLbl: `<span class="tx-c-tag">${cTag} &bull; R${c.round}/3</span>Card #${c.cardId} Payout (${stageName})`,
        val: `+$${c.recUsd.toFixed(2)}`,
        cls: "green",
        lnk: `https://bscscan.com/address/${ADDR_PROTOCOL}`
      });
    }
    const rebNote = c.round === 1 ? ` (+$${(c.phUsd * 0.15).toFixed(2)} Reb)` : "";
    rows.push({
      sortKey: c.cardId * 10 + 1,
      htmlLbl: `<span class="tx-c-tag">${cTag} &bull; ${stageName}</span>Card #${c.cardId}${rebNote}`,
      val: `-$${c.paidUsd.toFixed(2)}`,
      cls: "cyan",
      lnk: `https://bscscan.com/address/${ADDR_PROTOCOL}`
    });
    return rows;
  }).flat();
  return tagged.sort((a, b) => b.sortKey - a.sortKey);
}

function renderPersonalHistoryDOM() {
  const box = $('myTxHistoryList');
  if (!box) return;
  if (!userAddr) {
    box.innerHTML = `<div class="empty-row">Connect your wallet to view your personal transaction history.</div>`;
    return;
  }
  const onChainRows = buildPermanentCircleCardHistory();
  const utilLogs = (st.personalHistory || []).filter(x => !["PH1", "REC", "GH"].includes(x.kind)).map(it => ({
    htmlLbl: escapeHtml(it.lbl),
    val: it.val,
    cls: it.cls,
    lnk: `https://bscscan.com/tx/${it.hash}`
  }));

  const combined = [...onChainRows, ...utilLogs];
  if (!combined.length) {
    box.innerHTML = `<div class="empty-row">No personal transactions recorded yet for ${sAddr(userAddr)}.</div>`;
    return;
  }
  box.innerHTML = combined.slice(0, 45).map(it => `
    <div class="tx-item">
      <span>${it.htmlLbl}</span>
      <span><b class="${it.cls}">${it.val}</b> <a href="${it.lnk}" target="_blank" rel="noopener" style="color:var(--cyan);margin-left:5px">&#8599;</a></span>
    </div>
  `).join("");
}

async function doProvideHelpRound1(phUsd) {
  const s = await getSignerVerified();
  if (!s) return;

  if (!st.vaultLocked) {
    return alert(`Vault is not locked yet! In Remix, call lockProtocolPermanently(${ADDR_PROTOCOL}) on GHM21Vault (${ADDR_VAULT}).`);
  }
  if (st.usdtBal < phUsd - 0.01) {
    openMod('dashModal');
    return alert(`Insufficient Mock USDT ($${st.usdtBal.toFixed(2)}). Tap '+1,000 Mock USDT' in Dashboard first.`);
  }

  const phWei = ethers.parseUnits(String(phUsd), 18);
  const reb = (phUsd * 0.15).toFixed(2);
  const gh65 = (phUsd * 0.65).toFixed(2);
  const chosenSponsor = getEffectiveSponsor();

  try {
    await ensureCycleApprove(s, ADDR_PROTOCOL, phWei, (btnTxt, subHtml) => setMainBusy(btnTxt, subHtml));

    setMainBusy("Provide Help...", `Confirm <b>$${phUsd}</b> PH (+$${reb} rebate) in wallet...`);
    const proto = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTO, s);
    const tx = await proto.provideHelp(phWei, chosenSponsor);

    setMainBusy("Syncing...", "Waiting for BNB Chain confirmation...");
    await tx.wait();

    isTypingCustomPh = false;
    setMainBusy("✓ Confirmed!", `<b class="green">+$${reb} Rebate sent &bull; Listed GH $${gh65}</b>`);
    sendAlertsNotification("PH", `🟢 <b>Provide Help (R1/3)</b>
Wallet <code>${sAddr(userAddr)}</code> contributed <b>$${phUsd.toFixed(2)} USDT</b> (+$${reb} instant rebate • GH: $${gh65}).`, tx.hash);
    await refreshAll();
    setTimeout(() => clearMainBusy(), 1600);
  } catch (e) {
    clearMainBusy();
    alert(cleanErr(e));
  }
}

async function doRecommitRound() {
  const s = await getSignerVerified();
  if (!s) return;
  const phUsd = st.mem ? numU(st.mem.circlePh) : 20;
  const nextRnd = (st.mem ? Number(st.mem.circleRound) : 1) + 1;
  const base50 = phUsd / 2;
  const totalPayUsd = Number((base50 * 1.08).toFixed(2));
  const payWei = ethers.parseUnits(totalPayUsd.toFixed(2), 18);

  if (st.usdtBal < totalPayUsd - 0.01) {
    openMod('dashModal');
    return alert(`Insufficient Mock USDT ($${st.usdtBal.toFixed(2)}). Tap '+1,000 Mock USDT' in Dashboard first.`);
  }
  if (base50 * 1.05 + 0.0001 < st.minNextRelay) {
    return alert(`Live Card #${st.liveCardId} needs $${st.minNextRelay.toFixed(2)} relay to clear 100% in 1 hit. Wait for a fresh PH to clear #${st.liveCardId} first!`);
  }

  try {
    await ensureCycleApprove(s, ADDR_PROTOCOL, payWei, (btnTxt, subHtml) => setMainBusy(btnTxt, subHtml));

    setMainBusy(`Rec ${nextRnd - 1}...`, `Confirm <b>$${totalPayUsd.toFixed(2)}</b> Recommit ${nextRnd - 1} in wallet...`);
    const proto = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTO, s);
    const tx = nextRnd === 2 ? await proto.recommit1() : await proto.recommit2();

    setMainBusy("Syncing...", "Waiting for BNB Chain confirmation...");
    await tx.wait();

    const listGh = ((phUsd * st.recommitBps) / 10000).toFixed(2);
    setMainBusy(`✓ R${nextRnd}/3 Live!`, `<b class="green">Recommit ${nextRnd - 1} listed (GH $${listGh})</b>`);
    sendAlertsNotification("RECOMMIT", `🔄 <b>Recommit ${nextRnd - 1} (R${nextRnd}/3)</b>
Wallet <code>${sAddr(userAddr)}</code> recommitted <b>$${totalPayUsd.toFixed(2)} USDT</b> (Listed GH: $${listGh}).`, tx.hash);
    await refreshAll();
    setTimeout(() => clearMainBusy(), 1600);
  } catch (e) {
    clearMainBusy();
    alert(cleanErr(e));
  }
}

function willRecommitWaitAfterSkip(vaultAddUsd = 0.8) {
  const m = st.mem;
  if (!m) return false;
  const cRnd = Number(m.circleRound || 0);
  if (cRnd !== 1 && cRnd !== 2) return false;
  const cPh = numU(m.circlePh) >= 20 ? Math.round(numU(m.circlePh)) : 20;
  const b50 = cPh / 2;
  const effRelayNeed = Math.max(0, st.minNextRelay - vaultAddUsd);
  return (b50 * 1.05 + 0.0001) < effRelayNeed;
}

async function skipCooldownTx() {
  if (willRecommitWaitAfterSkip(0.80)) {
    toast(`Save your $1! Card #${st.liveCardId} needs a larger fresh PH turn first — let cooldown run free.`, true);
    return;
  }
  const s = await getSignerVerified();
  if (!s) return;
  try {
    const w = ethers.parseUnits("1", 18);
    await ensureCycleApprove(s, ADDR_PROTOCOL, w, (btnTxt, subHtml) => setMainBusy(btnTxt, subHtml));
    setMainBusy("Skip ($1)...", "Confirm <b>$1.00 Cooldown Skip</b> in wallet...");
    const p = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTO, s);
    const tx = await p.skipCooldown();
    setMainBusy("Syncing...", "Waiting for confirmation...");
    await tx.wait();
    setMainBusy("✓ Ready!", `<b class="green">Cooldown cleared!</b>`);
    await refreshAll();
    setTimeout(() => clearMainBusy(), 1300);
  } catch (e) {
    clearMainBusy();
    alert(cleanErr(e));
  }
}

async function reactivateTx() {
  const s = await getSignerVerified();
  if (!s) return;
  try {
    const w = ethers.parseUnits("1", 18);
    await ensureCycleApprove(s, ADDR_PROTOCOL, w, (btnTxt, subHtml) => setMainBusy(btnTxt, subHtml));
    setMainBusy("Unlock ($1)...", "Confirm <b>$1.00 Circle Reactivation</b> in wallet...");
    const p = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTO, s);
    const tx = await p.reactivate();
    setMainBusy("Syncing...", "Waiting for confirmation...");
    await tx.wait();
    setMainBusy("✓ Unlocked!", `<b class="green">Circle reactivated!</b>`);
    await refreshAll();
    setTimeout(() => clearMainBusy(), 1300);
  } catch (e) {
    clearMainBusy();
    alert(cleanErr(e));
  }
}

async function mintMockUsdt(btn) {
  const s = await getSignerVerified(); if (!s) return;
  try {
    setBtnStep(btn, "Minting...");
    const u = new ethers.Contract(ADDR_USDT, ABI_USDT, s);
    const tx = await u.claimTestUsdt();
    setBtnStep(btn, "Syncing...");
    await tx.wait();
    resetBtnStep(btn, "✓ +1,000 Added");
    await refreshAll();
  } catch (e) { resetBtnStep(btn); alert(cleanErr(e)); }
}

async function freeLohTx(btn) {
  if (!selectedLohFile || !selectedLohHash) {
    return alert("Please attach your fresh payout screenshot image (or tap $1 Skip / $1.50 All).");
  }
  if (isMediaHashUsedLocal(selectedLohHash)) {
    return alert("This payout screenshot was already submitted. Attach a fresh screenshot.");
  }

  const s = await getSignerVerified(); if (!s) return;
  try {
    const country = $('lohCountrySel') ? $('lohCountrySel').value : "🌍 Global";
    const rawH = ($('lohHandleIn').value || "").trim();
    if (rawH) saveLohProfile(rawH, country);
    const dispName = rawH || sAddr(userAddr);
    const h = `${dispName} • ${country}`;
    if (!$('lohMsgIn').value.trim()) refreshLohAutoText();
    const m = ($('lohMsgIn').value || "Received 1:1 payout on GHM21!").trim();
    const earned = getLatestTurnEarnedUsd().toFixed(2);

    const pend = loadPendingLohUpload();
    const alreadyUploadedForThisTurn = Boolean(
      pend &&
      pend.wallet === userAddr.toLowerCase() &&
      pend.hash === selectedLohHash.toLowerCase() &&
      (Date.now() - Number(pend.at || 0) < 3600000)
    );

    let channelDelivered = alreadyUploadedForThisTurn;

    if (!alreadyUploadedForThisTurn) {
      setBtnStep(btn, `1/2 Uploading ${liveLinksCfg.lohChannel}...`);
      setModalStatus("lohModalStatus", `Optimizing & sending screenshot to ${liveLinksCfg.lohChannel}...`, "");
      const packed = await compressImageForTelegram(selectedLohFile, 1280, 0.82);
      const upRes = await fetchJsonWithTimeout("/api/telegram", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "upload_loh_first",
          wallet: userAddr,
          handle: h,
          lohMsg: m,
          earned,
          mediaBase64: packed.dataUrl,
          mimeType: packed.mime,
          mediaHash: selectedLohHash,
          lohChannelOverride: liveLinksCfg.lohChannel
        })
      }, 9500);

      if (upRes && upRes.ok === false && upRes.duplicate) {
        resetBtnStep(btn);
        setModalStatus("lohModalStatus", upRes.error || "Duplicate screenshot detected.", "warn");
        return toast(upRes.error || "Duplicate screenshot detected.", true);
      }

      if (upRes && upRes.postedToTelegram) {
        channelDelivered = true;
        savePendingLohUpload(userAddr, selectedLohHash);
        setModalStatus("lohModalStatus", `Posted to ${liveLinksCfg.lohChannel} ✓ Confirming in wallet...`, "ok");
      } else {
        const why = upRes?.reason ? ` (${upRes.reason})` : "";
        setModalStatus("lohModalStatus", `Telegram channel skipped${why} — verifying LOH on-chain...`, "warn");
        toast(`Proceeding to wallet verification${why}`, true);
      }
    }

    setBtnStep(btn, "2/2 Verify in Wallet...");
    const p = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTO, s);
    const tx = await p.loh(h, m);
    setBtnStep(btn, "Confirming Block...");
    await tx.wait();

    recordMediaHashUsedLocal(selectedLohHash, "LOH");
    clearPendingLohUpload();

    const tgProf = getUserTgProfile();
    fetchJsonWithTimeout("/api/telegram", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "confirm_loh_tx",
        wallet: userAddr,
        earned,
        txHash: tx.hash,
        chatId: tgProf?.chatId || "",
        mediaHash: selectedLohHash,
        lohChannelOverride: liveLinksCfg.lohChannel
      })
    }, 4500);

    if ($('lohPhotoFile')) $('lohPhotoFile').value = "";
    selectedLohFile = null;
    selectedLohHash = "";
    if ($('lohPhotoLbl')) $('lohPhotoLbl').innerText = "📷 Attach Payout Screenshot (Required for Free LOH)";

    setModalStatus("lohModalStatus", "");
    resetBtnStep(btn);
    closeMod('lohModal');
    toast(channelDelivered ? `Uploaded to ${liveLinksCfg.lohChannel} & Verified!` : "LOH Verified On-Chain!");
    await refreshAll();
  } catch (e) { resetBtnStep(btn); alert(cleanErr(e)); }
}

async function skipLohTx(btn) {
  if (willRecommitWaitAfterSkip(0.80)) {
    const msg = `Save your $1! Even after skipping, Recommit waits for Card #${st.liveCardId} ($${st.minNextRelay.toFixed(2)} relay needed) — use Free LOH ($0).`;
    setModalStatus("lohModalStatus", msg, "warn");
    toast("Save $1 — Post Free LOH ($0) while Card #" + st.liveCardId + " awaits fresh PH", true);
    return;
  }
  const s = await getSignerVerified(); if (!s) return;
  try {
    const w = ethers.parseUnits("1", 18);
    await ensureCycleApprove(s, ADDR_PROTOCOL, w, t => setBtnStep(btn, t));
    setBtnStep(btn, "$1...");
    const p = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTO, s);
    const tx = await p.skipLoh();
    setBtnStep(btn, "Syncing...");
    await tx.wait();
    resetBtnStep(btn);
    closeMod('lohModal');
    await refreshAll();
  } catch (e) { resetBtnStep(btn); alert(cleanErr(e)); }
}

async function skipAllTx(btn) {
  if (willRecommitWaitAfterSkip(1.20)) {
    const msg = `Save your $1.50! Even after skipping, your Recommit will wait for Card #${st.liveCardId} ($${st.minNextRelay.toFixed(2)} relay needed) — post Free LOH ($0) instead.`;
    setModalStatus("lohModalStatus", msg, "warn");
    toast("Save $1.50 — Card #" + st.liveCardId + " needs a larger fresh PH first", true);
    return;
  }
  const s = await getSignerVerified(); if (!s) return;
  try {
    const w = ethers.parseUnits("1.5", 18);
    await ensureCycleApprove(s, ADDR_PROTOCOL, w, t => setBtnStep(btn, t));
    setBtnStep(btn, "$1.50...");
    const p = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTO, s);
    const tx = await p.skipAll();
    setBtnStep(btn, "Unlocking...");
    await tx.wait();
    resetBtnStep(btn, "✓ Ready!");
    closeMod('lohModal');
    toast("LOH + 15m Cooldown skipped!");
    await refreshAll();
  } catch (e) { resetBtnStep(btn); alert(cleanErr(e)); }
}

async function buyPassTx(btn) {
  const s = await getSignerVerified(); if (!s) return;
  try {
    const w = ethers.parseUnits("2", 18);
    await ensureCycleApprove(s, ADDR_PROTOCOL, w, t => setBtnStep(btn, t));
    setBtnStep(btn, "$2...");
    const p = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTO, s);
    const tx = await p.buyPass();
    setBtnStep(btn, "Syncing...");
    await tx.wait();
    resetBtnStep(btn, "✓ +24h");
    await refreshAll();
  } catch (e) { resetBtnStep(btn); alert(cleanErr(e)); }
}

async function buyWeekPassTx(btn) {
  const s = await getSignerVerified(); if (!s) return;
  try {
    const w = ethers.parseUnits("5", 18);
    await ensureCycleApprove(s, ADDR_PROTOCOL, w, t => setBtnStep(btn, t));
    setBtnStep(btn, "$5...");
    const p = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTO, s);
    const tx = await p.buyWeekPass();
    setBtnStep(btn, "Syncing...");
    await tx.wait();
    resetBtnStep(btn, "✓ +7d");
    await refreshAll();
  } catch (e) { resetBtnStep(btn); alert(cleanErr(e)); }
}

async function supportProtocolTx(btn) {
  const s = await getSignerVerified(); if (!s) return;
  const amtNum = Math.max(1, Math.round(Number($('supportUsdIn')?.value || 5)));
  try {
    const w = ethers.parseUnits(String(amtNum), 18);
    await ensureCycleApprove(s, ADDR_PROTOCOL, w, t => setBtnStep(btn, t));
    setBtnStep(btn, `$${amtNum}...`);
    const p = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTO, s);
    const tx = await p.supportProtocol(w);
    setBtnStep(btn, "Syncing...");
    await tx.wait();
    sendAlertsNotification("SUPPORT", `💚 <b>Community Vault Support!</b>
<code>${sAddr(userAddr)}</code> contributed <b>+$${amtNum} USDT</b> to strengthen the GHM21 Reserve!`, tx.hash);
    resetBtnStep(btn, "✓ Thank You!");
    toast(`+$${amtNum} Support contributed!`);
    await refreshAll();
  } catch (e) { resetBtnStep(btn); alert(cleanErr(e)); }
}

async function submitPromoTx(btn) {
  if (!userAddr) return openMod('walletModal');
  if (!st.mem?.registered) {
    return alert("Complete your first Round 1 Provide Help ($20+) before submitting tasks.");
  }

  const tgProf = getUserTgProfile();
  if (!tgProf || !tgProf.handle) {
    closeMod('tasksModal');
    openMod('dashModal');
    return alert("Save your unique GHM21 Alerts Telegram in Dashboard before submitting tasks.");
  }

  const now = Math.floor(Date.now() / 1000);
  const lastT = Number(st.mem.lastTaskAt || 0);
  const isCommunityBoost = (lastT > 0 && now < lastT + 20 * 3600);
  if (isCommunityBoost) {
    const remH = Math.ceil((lastT + 20 * 3600 - now) / 3600);
    if (!confirm(`You already earned your +24h task point within the last 20h (${remH}h left). Post this as a Community Boost / Charity share (eligible for $1 peer tips, 0 extra rank points)?`)) {
      return;
    }
  }

  const u = ($('promoUrlField').value || "").trim();
  if (!isDeepPostLink(u)) {
    return alert("Paste the direct link to your post or video (not a bare homepage like https://web.facebook.com/).");
  }
  if (!selectedTaskFile || !selectedTaskHash) {
    return alert("Attach a fresh screenshot picture or short video proof of your post.");
  }
  if (isMediaHashUsedLocal(selectedTaskHash)) {
    return alert("Duplicate picture/video detected! Upload a fresh screenshot.");
  }

  const s = await getSignerVerified(); if (!s) return;

  try {
    setBtnStep(btn, "Uploading...");
    setModalStatus("taskModalStatus", `Uploading proof to ${liveLinksCfg.tasksChannel}...`, "");
    const packedTask = await compressImageForTelegram(selectedTaskFile, 1280, 0.82);

    let mediaRef = selectedTaskFile.type.startsWith("video/") ? "vid-proof" : "img-proof";
    const pre = await fetchJsonWithTimeout("/api/telegram", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "upload_task_media",
        postUrl: u,
        mediaBase64: packedTask.dataUrl,
        mediaHash: selectedTaskHash,
        mimeType: packedTask.mime,
        wallet: userAddr,
        tgHandle: tgProf.handle,
        tgChatId: tgProf.chatId,
        tasksChannelOverride: liveLinksCfg.tasksChannel,
        isCommunityBoost
      })
    }, 9500);

    if (pre && pre.ok === false && (pre.duplicate || pre.validationError) && pre.error) {
      resetBtnStep(btn);
      return alert(pre.error);
    }
    if (pre?.mediaRef) mediaRef = pre.mediaRef;

    let payload = `${u}|${mediaRef}`;
    if (payload.length > 338) payload = u.slice(0, 338);

    setBtnStep(btn, "Confirming...");
    const p = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTO, s);
    const tx = await p.submitTask(payload);
    setBtnStep(btn, "Syncing...");
    await tx.wait();

    recordMediaHashUsedLocal(selectedTaskHash, "TASK");
    $('promoUrlField').value = "";
    if ($('promoMediaFile')) $('promoMediaFile').value = "";
    selectedTaskFile = null;
    selectedTaskHash = "";
    if ($('promoMediaLbl')) $('promoMediaLbl').innerText = "📷 Attach Photo / Video";

    const instant = !isCommunityBoost && Number(st.mem.taskStrikes || 0) === 0;
    sendAlertsNotification(
      "TASK",
      isCommunityBoost
        ? `💚 <b>Community Boost Shared to ${liveLinksCfg.tasksChannel}</b>
Eligible for $1 peer tips!
Post: ${u}`
        : (instant
          ? `✅ <b>Task Posted to ${liveLinksCfg.tasksChannel} (+24h Green Light Instant!)</b>
Post: ${u}`
          : `⏳ <b>Task Sent to ${liveLinksCfg.tasksChannel} for Verifier Review</b>
Post: ${u}`),
      tx.hash
    );

    setModalStatus("taskModalStatus", "");
    resetBtnStep(btn, isCommunityBoost ? "✓ Shared" : (instant ? "✓ +24h" : "✓ Sent"));
    await refreshAll();
  } catch (e) {
    resetBtnStep(btn);
    alert(cleanErr(e));
  }
}

async function tipTx(id, btn) {
  const s = await getSignerVerified(); if (!s) return;
  try {
    await ensureCycleApprove(s, ADDR_PROTOCOL, ethers.parseUnits("1", 18), t => setBtnStep(btn, t));
    setBtnStep(btn, "$1...");
    const p = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTO, s);
    const tx = await p.tipTask(id);
    await tx.wait();
    resetBtnStep(btn, "✓ Tipped");
    await refreshAll();
  } catch (e) { resetBtnStep(btn); alert(cleanErr(e)); }
}

async function buyAdTx(btn) {
  if (!userAddr) return openMod('walletModal');
  if (!st.mem?.registered) return alert("Complete at least one Round 1 PH ($20+) to publish a Spotlight Ad.");
  const plan = Number($('adPlanSel')?.value || "2");
  const text = ($('adTextIn')?.value || "").trim();
  const rawUrl = ($('adUrlIn')?.value || "").trim().replace(/#p[0-4]$/, "");

  const guardErr = validateSpotlightAdGuardrails(text, rawUrl);
  if (guardErr) return alert(guardErr);

  const taggedUrl = (!rawUrl.includes("#") && rawUrl.length <= 176) ? `${rawUrl}#p${plan}` : rawUrl;
  const costStr = AD_PLAN_COSTS[plan] || "2";
  const s = await getSignerVerified(); if (!s) return;
  try {
    const w = ethers.parseUnits(costStr, 18);
    await ensureCycleApprove(s, ADDR_PROTOCOL, w, t => setBtnStep(btn, t));
    setBtnStep(btn, `Publishing ($${costStr})...`);
    const p = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTO, s);
    const tx = await p.buyAd(plan, text, taggedUrl);
    setBtnStep(btn, "Syncing...");
    await tx.wait();

    saveLastAd(plan, text, rawUrl);
    $('adTextIn').value = "";
    $('adUrlIn').value = "";
    fetchJsonWithTimeout("/api/telegram", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "broadcast_ad",
        txHash: tx.hash,
        plan,
        costStr,
        text,
        adUrl: rawUrl,
        membersCount: st.totalMembers,
        mainChannelOverride: liveLinksCfg.mainChannel
      })
    }, 5500);
    sendAlertsNotification("AD", `⚡ <b>Dual Spotlight Ad Live ($${costStr})</b>\nLive on Web &amp; ${liveLinksCfg.mainChannel}: "${text}" — ${rawUrl}`, tx.hash);
    vipPriorityApplied = false;
    resetBtnStep(btn, "✓ Live!");
    closeMod('adModal');
    await refreshAll();
  } catch (e) { resetBtnStep(btn); alert(cleanErr(e)); }
}

async function removeAdTx(adId, btn) {
  const s = await getSignerVerified(); if (!s) return;
  try {
    setBtnStep(btn, "...");
    const p = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTO, s);
    const tx = await p.removeAd(adId);
    await tx.wait();
    resetBtnStep(btn);
    await refreshAll();
  } catch (e) { resetBtnStep(btn); alert(cleanErr(e)); }
}

async function compActionTx(btn) {
  const s = await getSignerVerified(); if (!s) return;
  const r = st.compRound, cp = st.compProg;
  if (!r || !r.active) return alert("No active competition right now.");
  try {
    const p = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTO, s);
    if (cp && Number(cp.roundId) === Number(r.roundId) && cp.entered && Number(cp.podiumSpot) >= 1) {
      setBtnStep(btn, "Claiming...");
      const tx = await p.claimPrize();
      await tx.wait();
      sendAlertsNotification("COMP_WIN", `🏆 <b>Sprint Competition Winner!</b>\n<code>${sAddr(userAddr)}</code> claimed <b>Podium #${cp.podiumSpot}</b> prize in Round #${r.roundId}!`, tx.hash);
    } else {
      const w = ethers.parseUnits("2", 18);
      await ensureCycleApprove(s, ADDR_PROTOCOL, w, t => setBtnStep(btn, t));
      setBtnStep(btn, "Joining ($2)...");
      const tx = await p.joinComp();
      await tx.wait();
      sendAlertsNotification("COMP", `🎟️ Joined Competition Round #${r.roundId} (+$1 Pot / +$1 Vault)!`, tx.hash);
    }
    resetBtnStep(btn, "✓ Done");
    await refreshAll();
  } catch (e) { resetBtnStep(btn); alert(cleanErr(e)); }
}

async function claimMgrTx(btn) {
  const s = await getSignerVerified(); if (!s) return;
  try { setBtnStep(btn, "Claiming..."); const p = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTO, s); const tx = await p.claimManager(); await tx.wait(); resetBtnStep(btn, "✓ Claimed"); await refreshAll(); } catch (e) { resetBtnStep(btn); alert(cleanErr(e)); }
}

async function claimBridgeTx(btn) {
  const s = await getSignerVerified(); if (!s) return;
  try { setBtnStep(btn, "Claiming..."); const p = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTO, s); const tx = await p.claimBridge(); await tx.wait(); resetBtnStep(btn, "✓ Claimed"); await refreshAll(); } catch (e) { resetBtnStep(btn); alert(cleanErr(e)); }
}

async function clearExcessTx(btn) {
  const s = await getSignerVerified(); if (!s) return;
  try { setBtnStep(btn, "Sweeping..."); const p = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTO, s); const tx = await p.sweepVault(); await tx.wait(); resetBtnStep(btn, "✓ Synced"); await refreshAll(); } catch (e) { resetBtnStep(btn); alert(cleanErr(e)); }
}

async function claimSafetyTx(btn) {
  const s = await getSignerVerified(); if (!s) return;
  try { setBtnStep(btn, "Claiming..."); const p = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTO, s); const tx = await p.claimSafety(); await tx.wait(); resetBtnStep(btn, "✓ Claimed"); await refreshAll(); } catch (e) { resetBtnStep(btn); alert(cleanErr(e)); }
}

async function systemSweepTx(btn) {
  const s = await getSignerVerified(); if (!s) return;
  if (!confirm("Execute 90-Day Dormancy System Sweep to Operations Wallet?")) return;
  try { setBtnStep(btn, "Sweeping..."); const p = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTO, s); const tx = await p.systemSweep(); await tx.wait(); resetBtnStep(btn, "✓ Swept"); await refreshAll(); } catch (e) { resetBtnStep(btn); alert(cleanErr(e)); }
}

async function activatePresetComp(presetIdx, btn) {
  const pr = COMP_PRESETS[presetIdx];
  if (!pr) return;
  const s = await getSignerVerified(); if (!s) return;
  try {
    const totalPrizeUsd = pr.p1 + pr.p2 + pr.p3;
    const availPool = st.vault ? numU(st.vault.compPool) : 0;

    if (availPool < totalPrizeUsd) {
      const shortfall = Math.ceil(totalPrizeUsd - availPool);
      if (!confirm(`Competition Pool has $${availPool.toFixed(2)} and needs $${totalPrizeUsd} seed. Fund $${shortfall} and activate "${pr.title}"?`)) return;
      const fundWei = ethers.parseUnits(String(shortfall), 18);
      await ensureCycleApprove(s, ADDR_VAULT, fundWei, t => setBtnStep(btn, t));
      setBtnStep(btn, `Funding $${shortfall}...`);
      const vaultWrite = new ethers.Contract(ADDR_VAULT, ABI_VAULT, s);
      const fTx = await vaultWrite.fundVaultPool(3, fundWei);
      await fTx.wait();
    }

    setBtnStep(btn, "Starting...");
    const cfg = {
      targetDirects: pr.directs,
      targetTeamVol: ethers.parseUnits(String(pr.vol), 18),
      targetPromos: pr.promos,
      firstPrize: ethers.parseUnits(String(pr.p1), 18),
      secondPrize: ethers.parseUnits(String(pr.p2), 18),
      thirdPrize: ethers.parseUnits(String(pr.p3), 18),
      durationHours: pr.hrs
    };
    const proto = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTO, s);
    const tx = await proto.startComp(cfg);
    await tx.wait();
    fetchJsonWithTimeout("/api/telegram", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: "milestone_sync", members: st.totalMembers, volume: st.vol, circles: st.totalCircles, vaultUsd: st.vault ? numU(st.vault.burnerReady) : 0, eventKey: `comp_start_${tx.hash}`, eventHtml: `🏆 <b>NEW SPRINT COMPETITION LIVE!</b>\n\n<b>${escapeHtml(pr.title)}</b> — <b>$${totalPrizeUsd}+ Prize Pool</b> ($${pr.p1} / $${pr.p2} / $${pr.p3})!\n🎯 Goal: ${pr.directs} Directs • $${pr.vol} Vol • ${pr.promos} Tasks`, mainChannelOverride: liveLinksCfg.mainChannel }) }, 4500);
    resetBtnStep(btn, "● LIVE");
    await refreshAll();
  } catch (e) { resetBtnStep(btn); alert(cleanErr(e)); }
}

async function startCustomCompTx(btn) {
  const s = await getSignerVerified(); if (!s) return;
  try {
    const goalDir = Math.max(1, Number($('cfgGoalDir').value || 2));
    const totalPool = Math.max(5, Number($('cfgPoolUsd').value || 30));
    const hrs = Math.max(1, Number($('cfgHrs').value || 48));

    const p1 = Number((totalPool * 0.50).toFixed(2));
    const p2 = Number((totalPool * 0.30).toFixed(2));
    const p3 = Number((totalPool - p1 - p2).toFixed(2));

    const avail = st.vault ? numU(st.vault.compPool) : 0;
    if (avail < totalPool) {
      const diff = Math.ceil(totalPool - avail);
      const fundWei = ethers.parseUnits(String(diff), 18);
      await ensureCycleApprove(s, ADDR_VAULT, fundWei, t => setBtnStep(btn, t));
      setBtnStep(btn, `Funding $${diff}...`);
      const v = new ethers.Contract(ADDR_VAULT, ABI_VAULT, s);
      const ft = await v.fundVaultPool(3, fundWei);
      await ft.wait();
    }

    setBtnStep(btn, "Starting...");
    const cfg = {
      targetDirects: goalDir,
      targetTeamVol: 0n,
      targetPromos: 1,
      firstPrize: ethers.parseUnits(p1.toFixed(2), 18),
      secondPrize: ethers.parseUnits(p2.toFixed(2), 18),
      thirdPrize: ethers.parseUnits(p3.toFixed(2), 18),
      durationHours: hrs
    };
    const p = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTO, s);
    const tx = await p.startComp(cfg);
    await tx.wait();
    resetBtnStep(btn, "✓ Started");
    await refreshAll();
  } catch (e) { resetBtnStep(btn); alert(cleanErr(e)); }
}

async function verifyPromoTx(id, ok, authorAddr, btn) {
  const s = await getSignerVerified(); if (!s) return;
  const note = ok ? "Confirmed" : (prompt("Short rejection reason (sent via GHM21 Alerts):", "Post link or screenshot invalid") || "Invalid proof");
  try {
    setBtnStep(btn, "...");
    const p = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTO, s);
    const tx = await p.verifyTask(id, ok, note);
    await tx.wait();

    sendAlertsNotification(
      "TASK_VERIFY",
      ok
        ? `✅ Task #${id} confirmed by Verifier.`
        : `❌ Task #${id} revoked by Verifier (+24h removed).
Reason: ${note}`,
      tx.hash,
      "",
      { targetWallet: authorAddr }
    );

    resetBtnStep(btn);
    await refreshAll();
  } catch (e) { resetBtnStep(btn); alert(cleanErr(e)); }
}

async function sponsorPoolTx(poolId, btn) {
  const s = await getSignerVerified(); if (!s) return;
  const amt = prompt(poolId === 1 ? "Amount to add to Elastic Vault Reserve:" : "Amount to add to Competition Pool:", "100");
  if (!amt || Number(amt) <= 0) return;
  try {
    const w = ethers.parseUnits(amt, 18);
    await ensureCycleApprove(s, ADDR_VAULT, w, t => setBtnStep(btn, t));
    setBtnStep(btn, "Funding...");
    const v = new ethers.Contract(ADDR_VAULT, ABI_VAULT, s);
    const tx = await v.fundVaultPool(poolId, w);
    await tx.wait();
    resetBtnStep(btn, "✓ Funded");
    await refreshAll();
  } catch (e) { resetBtnStep(btn); alert(cleanErr(e)); }
}

async function finalizeCompTx(btn) {
  const s = await getSignerVerified(); if (!s) return;
  try { setBtnStep(btn, "Ending..."); const p = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTO, s); const tx = await p.endComp(); await tx.wait(); resetBtnStep(btn, "✓ Ended"); await refreshAll(); } catch (e) { resetBtnStep(btn); alert(cleanErr(e)); }
}

async function setAuditorTx(active, btn) {
  const s = await getSignerVerified(); if (!s) return;
  const a = ($('audAddrIn').value || "").trim();
  if (!ethers.isAddress(a)) return alert("Invalid 0x address.");
  try { setBtnStep(btn, "..."); const p = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTO, s); const tx = await p.setVerifier(a, active); await tx.wait(); resetBtnStep(btn, "✓"); $('audAddrIn').value = ""; } catch (e) { resetBtnStep(btn); alert(cleanErr(e)); }
}

function cleanErr(err) {
  const r = String(err?.shortMessage || err?.reason || err?.message || err);
  if (r.includes("user rejected") || r.includes("User denied")) return "Transaction cancelled in wallet.";
  if (r.includes("PendingLetterOfHappiness")) return "Submit your Letter of Happiness first ($0 Free, $1 Skip, or $1.50 All).";
  if (r.includes("CooldownActive")) return "15-minute cooldown is active (or tap Skip $1).";
  if (r.includes("CircleDormantReactivate")) return "Circle was idle >72 hours — tap Unlock ($1 to Vault) first.";
  if (r.includes("InsufficientRelayForLiveCard")) return `Live Card #${st.liveCardId} needs $${st.minNextRelay.toFixed(2)} incoming relay to clear 100% in 1 hit.`;
  if (r.includes("AlreadyProcessed") || r.includes("Duplicate task")) return "Already processed or duplicate link.";
  if (r.includes("UnauthorizedRole")) return "Coordinator / Verifier wallet required.";
  if (r.includes("Only locked protocol") || r.includes("no data present")) return `Check Remix: 1) Confirm lockProtocolPermanently(${ADDR_PROTOCOL}) was called on Vault (${ADDR_VAULT}), and 2) Confirm your wallet has Mock USDT.`;
  if (r.includes("InvalidState")) return "Action unavailable right now (check active card, PH gate, 20h task cooldown, or pending LOH).";
  return r.slice(0, 180);
}

function getGovernorInfo() {
  const winTxt = st.minPh >= st.maxPh ? `$${st.maxPh} Open` : `$${st.minPh}–$${st.maxPh}`;
  return { label: "+40%", pill: `+40% • ${winTxt}`, hot: true };
}

function renderHeaderAndDock() {
  const now = Math.floor(Date.now() / 1000);
  const badNet = Boolean(userAddr && walChain && walChain !== CHAIN_ID);

  $('walDot').className = 'status-dot' + (userAddr ? (badNet ? ' warn' : ' live') : '');
  $('walAddrTxt').innerText = userAddr ? sAddr(userAddr) : "Connect";
  $('monitorNavBtn').style.display = st.isCoord ? 'inline-block' : 'none';

  $('hdrVolTxt').innerText = `$${st.vol.toLocaleString('en-US', { minimumFractionDigits: st.vol >= 1000 ? 0 : 2, maximumFractionDigits: st.vol >= 1000 ? 0 : 2 })}`;
  $('hdrVaultTxt').innerText = `$${st.vault ? fmtU(st.vault.burnerReady) : '0.00'}`;
  if ($('hdrMembersTxt')) $('hdrMembersTxt').innerText = st.totalMembers.toLocaleString('en-US');
  if (st.lastAct > 0) $('hdrActTxt').innerText = `${Math.max(0, Math.floor((now - st.lastAct)/60))}m • BNB`;

  const m = st.mem;
  const activeRef = m ? Number(m.activeCardRef) : 0;
  const cRnd = m ? Number(m.circleRound) : 0;
  const cPh = (m && numU(m.circlePh) >= 20) ? Math.round(numU(m.circlePh)) : 20;
  const grads = m ? Number(m.completedCircles) : 0;
  const inCd = Boolean(m && Number(m.cooldownUntil) > now);
  const oweLoh = Boolean(m && m.pendingLoh);
  const dormant72 = isZombieDormant(m, now);
  const isRecommitStage = (activeRef === 0 && (cRnd === 1 || cRnd === 2));
  const minParityPh = getMinAllowedPhFromParity(m);

  const minRelayPh = Math.max(20, Math.ceil((st.minNextRelay / 0.72) / 10) * 10);
  const autoFloorPh = Math.min(st.maxPh, Math.max(20, minParityPh, minRelayPh));

  if (!isRecommitStage && !isTypingCustomPh) {
    if (selUsd < autoFloorPh || selUsd > st.maxPh || selUsd % 10 !== 0) {
      selUsd = autoFloorPh;
    }
    customPhRaw = String(selUsd);
  }
  const typedNum = Number(customPhRaw);
  const dispPh = isRecommitStage ? cPh : (Number.isFinite(typedNum) && typedNum > 0 ? Math.round(typedNum) : selUsd);

  [20, 50, 100].forEach(a => {
    const b = $('amt_' + a);
    if (!b) return;
    const lockedByVault = a > st.maxPh;
    const lockedByParity = !isRecommitStage && a < minParityPh;
    const lockedByRelay = !isRecommitStage && (a * 0.72 + 0.0001 < st.minNextRelay);
    const lockedByCircle = isRecommitStage && a !== cPh;
    b.disabled = Boolean(mainBtnBusyTxt) || activeRef > 0 || lockedByVault || lockedByParity || lockedByRelay || lockedByCircle;
    b.classList.toggle('selected', dispPh === a && (!customPhRaw || Number(customPhRaw) === a));
  });

  const cIn = $('customPhIn');
  const isRound1InputOpen = (!isRecommitStage && activeRef === 0 && !oweLoh && !inCd && !dormant72 && !badNet);
  const phValidation = isRound1InputOpen
    ? validateCustomPh(customPhRaw === "" ? NaN : Number(customPhRaw))
    : { ok: true, reason: "", rightTxt: "" };

  if (cIn) {
    cIn.style.display = isRound1InputOpen ? 'inline-block' : 'none';
    cIn.disabled = Boolean(mainBtnBusyTxt) || !isRound1InputOpen;
    cIn.max = String(st.maxPh);
    if (!isRound1InputOpen) {
      cIn.value = "";
      cIn.classList.remove('in-warn');
    } else {
      if (document.activeElement !== cIn) {
        cIn.value = customPhRaw;
      }
      cIn.classList.toggle('in-warn', !phValidation.ok);
    }
  }

  const mainBtn = $('mainActionBtn');
  mainBtn.className = 'dock-main-btn';

  if (mainBtnBusyTxt) {
    mainBtn.innerText = mainBtnBusyTxt;
    mainBtn.classList.add('busy-state');
    mainBtn.disabled = true;
    if (mainSubBusyHtml) $('phDynamicLine').innerHTML = mainSubBusyHtml;
    return;
  }

  if (badNet) {
    mainBtn.innerText = "Switch BNB";
    mainBtn.classList.add('net-state');
    mainBtn.disabled = false;
    $('phDynamicLine').innerHTML = `Switch wallet to <b>BNB Chain (56)</b>`;
    $('phOpenTxt').innerText = `Chain ${walChain}`;
  } else if (activeRef > 0) {
    mainBtn.innerText = `Card #${activeRef} Live`;
    mainBtn.disabled = true;
    $('phDynamicLine').innerHTML = `Card <b class="green">#${activeRef}</b> at #1 &bull; Clears 100% in 1 hit`;
    $('phOpenTxt').innerText = `R${cRnd}/3 Live`;
  } else if (oweLoh) {
    const earned = getLatestTurnEarnedUsd();
    mainBtn.innerText = "LOH / Skip";
    mainBtn.classList.add('loh-state', 'blink');
    mainBtn.disabled = false;
    $('phDynamicLine').innerHTML = `Paid <b class="green">+$${earned.toFixed(2)}</b> &bull; Post LOH ($0)`;
    $('phOpenTxt').innerText = willRecommitWaitAfterSkip(1.20) ? `Free LOH $0` : `Skip All $1.50`;
  } else if (inCd) {
    const s = Number(m.cooldownUntil) - now;
    const mm = Math.floor(s / 60), ss = s % 60;
    const tStr = `${mm}m ${ss < 10 ? '0' : ''}${ss}s`;
    const skipWouldWait = willRecommitWaitAfterSkip(0.80);
    mainBtn.innerText = skipWouldWait ? `Wait #${st.liveCardId}` : `Skip ($1)`;
    mainBtn.classList.add(skipWouldWait ? 'recommit-state' : 'cd-skip-state');
    mainBtn.disabled = skipWouldWait;
    $('phDynamicLine').innerHTML = skipWouldWait
      ? `Cooldown <b class="cyan">${tStr}</b> &bull; Card #${st.liveCardId} awaits fresh PH`
      : `Cooldown <b class="cyan">${tStr}</b>`;
    $('phOpenTxt').innerText = skipWouldWait ? `Save $1 Skip` : `Skip $1.00`;
  } else if (dormant72) {
    mainBtn.innerText = `Unlock ($1)`;
    mainBtn.classList.add('cd-skip-state');
    mainBtn.disabled = false;
    $('phDynamicLine').innerHTML = `Idle &gt;72h &bull; Reactivate R${cRnd + 1}/3`;
    $('phOpenTxt').innerText = `$1 to Vault`;
  } else if (isRecommitStage) {
    const nextR = cRnd + 1;
    const recNum = cRnd;
    const base50 = cPh / 2;
    const payTotal = base50 * 1.08;
    const listTarget = (cPh * st.recommitBps) / 10000;
    const canClearHead = (base50 * 1.05 + 0.0001 >= st.minNextRelay);
    const gov = getGovernorInfo(st.recommitBps);

    mainBtn.innerText = canClearHead
      ? `Recommit ${recNum} ($${payTotal % 1 === 0 ? payTotal.toFixed(0) : payTotal.toFixed(2)})`
      : `Wait (#${st.liveCardId})`;
    mainBtn.classList.add('recommit-state');
    mainBtn.disabled = !canClearHead;

    $('phDynamicLine').innerHTML = canClearHead
      ? `R${nextR}/3 &bull; Pay <b>$${payTotal.toFixed(2)}</b> (${gov.label})`
      : `Card #${st.liveCardId} needs <b>$${st.minNextRelay.toFixed(2)}</b> fresh PH`;
    $('phOpenTxt').innerText = `GH: $${listTarget.toFixed(2)}`;
  } else {
    if (!phValidation.ok) {
      mainBtn.innerText = `Max $${st.maxPh}`;
      mainBtn.disabled = true;
      $('phDynamicLine').innerHTML = phValidation.reason;
      $('phOpenTxt').innerText = phValidation.rightTxt;
    } else {
      const useAmt = Number(customPhRaw || selUsd);
      const reb15 = useAmt * 0.15;
      const list65 = useAmt * 0.65;
      const stdNet = useAmt * 0.12;
      mainBtn.innerText = "Provide Help";
      mainBtn.disabled = false;
      $('phDynamicLine').innerHTML = `R1/3 &bull; <b class="cyan">+$${reb15 % 1 === 0 ? reb15.toFixed(0) : reb15.toFixed(2)}</b> Rebate &bull; GH <b class="green">$${list65 % 1 === 0 ? list65.toFixed(0) : list65.toFixed(2)}</b>`;
      $('phOpenTxt').innerText = grads > 0 ? `Net +$${stdNet.toFixed(2)} • ${grads}🎓` : `Net +$${stdNet.toFixed(2)}`;
    }
  }
}

function buildSingleCardRowHtml(c, isCompleted) {
  const isVault = c.wallet.toLowerCase() === ADDR_VAULT.toLowerCase();
  const me = userAddr && c.wallet.toLowerCase() === userAddr.toLowerCase();
  const disp = isVault ? "Vault Seed" : sAddr(c.wallet);
  const rndLbl = isVault ? "GENESIS" : `R${c.round}/3`;
  const totPh = c.totPhUsd > 0 ? c.totPhUsd : c.paidUsd;
  const totGh = c.totGhUsd;
  const metaTxt = isVault
    ? (isCompleted ? `+$${c.recUsd.toFixed(2)} to Vault` : `72% seeds Elastic Vault`)
    : `PH:$${totPh.toFixed(totPh % 1 === 0 ? 0 : 1)} &bull; GH:$${totGh.toFixed(totGh % 1 === 0 ? 0 : 1)}`;

  return `
    <div class="c-single-line">
      <span class="c-badge">#${c.cardId}</span>
      <span class="rnd-tag">${rndLbl}</span>
      <span class="addr-inline${me ? ' me' : ''}${isVault ? ' ice' : ''}" onclick="copyTxt('${c.wallet}')" title="${c.wallet}">${disp}</span>
      <span class="card-meta-txt">${metaTxt}</span>
    </div>
  `;
}

function renderMarketplace() {
  const lc = st.liveCard;
  const vRes = st.vault ? numU(st.vault.burnerReady) : 0;
  const gov = getGovernorInfo(st.recommitBps);

  const badge = $('closerHeaderBadge');
  if (badge) {
    badge.className = `closer-pill${gov.hot ? ' hot' : ''}`;
    badge.innerText = gov.pill;
  }

  $('phCardNum').innerText = st.liveCardId;

  if (!lc || lc.cardId === 0) {
    $('phPctLbl').innerText = "";
    $('phInnerRow').innerHTML = `<div class="c-single-line"><span class="c-badge">#${st.liveCardId}</span><span class="muted-xs">Syncing BNB Chain...</span></div><span class="c-right-tag">&mdash;</span>`;
  } else if (lc.cardId === 1 && lc.wallet.toLowerCase() === ADDR_VAULT.toLowerCase() && lc.targetUsd === 0) {
    $('phPctLbl').innerText = "• Genesis";
    $('phInnerRow').innerHTML = `
      ${buildSingleCardRowHtml(lc, false)}
      <span class="c-right-tag">1st PH Opens</span>
    `;
  } else {
    $('phPctLbl').innerText = "• 1:1";
    $('phInnerRow').innerHTML = `
      ${buildSingleCardRowHtml(lc, false)}
      <span class="c-right-tag">Seeking: $${lc.targetUsd.toFixed(2)}</span>
    `;
  }

  if ($('recTargetTxt')) {
    $('recTargetTxt').innerText = `$${vRes.toFixed(2)} Ready • 100% 1-Hit Clear`;
  }

  const q = ($('cardSearchIn')?.value || "").trim().toLowerCase().replace(/^#/, "");
  let sourceList = st.completedCards || [];

  if (q && deepSearchResults && deepSearchQuery === q) {
    const mapById = {};
    sourceList.forEach(c => { mapById[c.cardId] = c; });
    deepSearchResults.forEach(c => { mapById[c.cardId] = c; });
    sourceList = Object.values(mapById).sort((a, b) => b.cardId - a.cardId);
  }

  const filtered = sourceList.filter(c => {
    if (!q) return true;
    if (String(c.cardId) === q || String(c.cardId).includes(q)) return true;
    const isV = c.wallet.toLowerCase() === ADDR_VAULT.toLowerCase();
    return c.wallet.toLowerCase().includes(q) || (isV && "vault seed".includes(q));
  });

  if (!filtered.length) {
    $('completedCardsStream').innerHTML = `<div class="u-card stepped-faded"><div class="empty-row">${q ? 'No matching card found.' : 'Cleared 1:1 cards appear here.'}</div></div>`;
  } else {
    $('completedCardsStream').innerHTML = filtered.slice(0, 60).map(c => {
      const mine = userAddr && c.wallet.toLowerCase() === userAddr.toLowerCase();
      const paidDisp = c.recUsd > 0 ? c.recUsd : c.targetUsd;
      const hashUrl = `https://bscscan.com/address/${ADDR_PROTOCOL}`;
      return `
        <div class="u-card stepped-faded${mine ? ' mine' : ''}">
          ${buildSingleCardRowHtml(c, true)}
          <a href="${hashUrl}" target="_blank" rel="noopener" class="card-status-lnk" title="Verify on BscScan">+$${paidDisp.toFixed(2)} &#8599;</a>
        </div>
      `;
    }).join("");
  }
}

function renderModals() {
  const now = Math.floor(Date.now() / 1000);
  const m = st.mem, acc = st.acc, v = st.vault;

  $('dshUsdtBal').innerText = `$${st.usdtBal.toFixed(2)}`;
  const totPhVal = acc ? numU(acc.totalPhPaid) : 0;
  const totGhVal = acc ? numU(acc.totalGhReceived) : 0;
  const totRefVal = acc ? numU(acc.totalReferralEarned) : 0;
  $('dshTotPh').innerText = `$${totPhVal.toFixed(2)}`;
  $('dshTotGh').innerText = `$${totGhVal.toFixed(2)}`;

  const cRnd = m ? Number(m.circleRound) : 0;
  const grads = m ? Number(m.completedCircles) : 0;
  const actRef = m ? Number(m.activeCardRef) : 0;
  const nextStageLbl = actRef > 0 ? `R${cRnd}/3 Live` : (cRnd === 0 ? "R1/3" : `R${cRnd + 1}/3`);
  $('dshActiveOwed').innerText = `${nextStageLbl} • ${grads}🎓`;

  if (m?.pendingLoh) $('dshNodeState').innerText = "Pending LOH";
  else if (actRef > 0) $('dshNodeState').innerText = `Card #${actRef} Live`;
  else if (cRnd === 1 || cRnd === 2) $('dshNodeState').innerText = `Ready for Recommit ${cRnd}`;
  else $('dshNodeState').innerText = "Ready for R1/3";

  if ($('dshCapTxt')) {
    let nxtNote = " (Max $1,000 Reached)";
    if (st.maxPh < 1000) {
      const vCap = getVaultCeilingOnly();
      if (grads === 0 && vCap > 300 && st.maxPh === 300) nxtNote = " ($310–$500 @ 1🎓)";
      else if (grads === 1 && vCap > 500 && st.maxPh === 500) nxtNote = " ($510–$1,000 @ 2🎓)";
      else nxtNote = ` ($${st.maxPh + 10} @ $${Math.ceil((st.maxPh + 10) * 2.5)} Vault)`;
    }
    $('dshCapTxt').innerText = `$${st.minPh}–$${st.maxPh} ($10 steps)${nxtNote}`;
  }
  if ($('dshCardRefBadge')) {
    const cap25 = totPhVal * 2.5;
    const used25 = totGhVal + totRefVal;
    $('dshCardRefBadge').innerText = cap25 > 0 ? `2.5x Cap: $${used25.toFixed(0)}/$${cap25.toFixed(0)}` : `Active: None`;
  }

  const tgProf = getUserTgProfile();
  if ($('tgStatusBadge')) {
    $('tgStatusBadge').className = tgProf ? 'tag-green' : 'tag-gold';
    $('tgStatusBadge').innerText = tgProf ? (tgProf.chatId ? `${tgProf.handle} • DM Live ✓` : `${tgProf.handle} ✓`) : "Not Linked";
  }
  if ($('taskTgGateBox')) {
    $('taskTgGateBox').style.display = tgProf ? 'none' : 'flex';
  }

  $('dshBridgePool').innerText = `$${v ? fmtU(v.bridgePool) : '0.00'}`;
  $('dshBridgeGot').innerText = `$${acc ? fmtU(acc.bridgeClaimed) : '0.00'}`;
  renderPersonalHistoryDOM();

  const rNames = ["Member", "Guider", "Leader", "Manager"];
  const rk = m ? Number(m.rank) : 0;
  $('tmRankTxt').innerText = rNames[rk] || "Member";
  $('tmDirTxt').innerText = m ? Number(m.directs) : 0;
  $('tmVolTxt').innerText = `$${acc ? numU(acc.teamVolume).toFixed(0) : '0'}`;
  $('tmRefEarned').innerText = `$${totRefVal.toFixed(2)}`;
  const gl = m ? Math.max(0, Number(m.greenLightUntil) - now) : 0;
  $('tmGreenTxt').innerText = gl > 0 ? (gl > 3000000 ? "Permanent ✓" : `${Math.floor(gl/3600)}h ${Math.floor((gl%3600)/60)}m`) : "Expired";

  if ($('tmSponsorNote')) {
    const effRef = getEffectiveSponsor();
    const spOnChain = (m && m.registered && m.sponsor && m.sponsor !== ethers.ZeroAddress)
      ? sAddr(m.sponsor)
      : (effRef !== ethers.ZeroAddress ? `${sAddr(effRef)} (Link Ready ✓)` : "Operations Default");
    const parPh = m && numU(m.parityPh) >= 20 ? `$${numU(m.parityPh).toFixed(0)}` : "$20";
    $('tmSponsorNote').innerText = `Sponsor: ${spOnChain} • Parity Cap: PH ${parPh} • 10-Hop Dynamic Compression`;
  }

  const maxLv = rk === 0 ? 1 : (rk === 1 ? 2 : (rk === 2 ? 3 : 5));
  for (let i = 1; i <= 5; i++) $('lv' + i).classList.toggle('on', i <= maxLv);
  const orig = window.location.origin && window.location.origin !== "null" ? window.location.origin + window.location.pathname : "https://ghm21.io/";
  $('refLinkField').value = userAddr ? `${orig}?ref=${userAddr}` : `${orig}?ref=`;
  $('tmMgrPool').innerText = `$${v ? fmtU(v.mgrPool) : '0.00'}`;
  $('tmMgrBtn').disabled = !(rk === 3 && gl > 0);

  $('tskVerCnt').innerText = `${m ? Number(m.verifiedPromos) : 0} Verified`;
  $('communityFeedBox').innerHTML = st.promos.length ? st.promos.map(p => {
    const s = Number(p.status);
    const b = (s === 1 || s === 3) ? '✅' : (s === 4 ? '💚' : (s === 2 ? '❌' : '⏳'));
    const parsed = parseTaskPayload(p.url);
    const mediaHtml = parsed.mediaUrl && parsed.mediaUrl.startsWith("http")
      ? `<a href="${escapeHtml(parsed.mediaUrl)}" target="_blank" rel="noopener" class="media-pill">&#128247; @GHM21_tasks Proof &#8599;</a>`
      : (parsed.mediaUrl ? `<span class="media-pill">&#128247; ${escapeHtml(parsed.mediaUrl)}</span>` : "");
    return `
      <div class="feed-card">
        <div style="min-width:0">
          <b>${b} ${sAddr(p.author)}</b>
          <a href="${escapeHtml(parsed.postUrl)}" target="_blank" rel="noopener" style="display:block;color:var(--cyan);max-width:240px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escapeHtml(parsed.postUrl)}</a>
          ${mediaHtml}
        </div>
        <button class="sm-btn cyan" ${s === 2 ? 'disabled' : ''} onclick="tipTx(${Number(p.id)}, this)">$1 Tip (${Number(p.tipsCount)})</button>
      </div>
    `;
  }).join("") : `<div class="empty-row">No tasks submitted yet.</div>`;

  const dormant90Unlocked = st.lastAct > 0 && (now >= st.lastAct + 90 * 86400);
  if ($('safetyClaimBtn')) $('safetyClaimBtn').style.display = (dormant90Unlocked || st.safetyActive) ? 'inline-block' : 'none';

  if (v) {
    $('vltRes').innerText = `$${fmtU(v.burnerReady)}`;
    $('vltCleared').innerText = `$${fmtU(v.totalElasticPaid)}`;
    $('vltWait').innerText = getGovernorInfo(st.recommitBps).label;
    $('vltSafe').innerText = `$${(numU(v.compPool) + numU(v.compEscrow) + numU(v.mgrPool)).toFixed(2)}`;
    $('vltS1').innerText = `$${fmtU(v.stream1RelayAndFees)}`;
    $('vltS2').innerText = `$${fmtU(v.stream2Matrix)}`;
    $('vltS3').innerText = `$${fmtU(v.stream3Loh)}`;
    $('vltS4').innerText = `$${fmtU(v.stream4PassesTips)}`;
  }

  const cr = st.compRound, cp = st.compProg;
  const compRunning = Boolean(cr && cr.active && Number(cr.endsAt) > now && Number(cr.winnersCount) < 3);

  if (st.isCoord) {
    const streamsIn = v ? (numU(v.stream1RelayAndFees) + numU(v.stream2Matrix) + numU(v.stream3Loh) + numU(v.stream4PassesTips)) : 0;
    const paidOut = v ? numU(v.totalElasticPaid) : 0;
    const pendCount = st.promos.filter(p => Number(p.status) === 0 || Number(p.status) === 1).length;
    const totPromosCount = v ? Number(v.totalPromos || st.promos.length) : st.promos.length;
    const totAdsCount = v ? Number(v.totalAds || st.ads.length) : st.ads.length;

    if ($('monMembersTxt')) $('monMembersTxt').innerText = `${st.totalCircles}🎓 / ${st.totalManagers} Mgr`;
    if ($('monVolStatTxt')) $('monVolStatTxt').innerText = `$${st.vol.toFixed(0)}`;
    $('monCardTxt').innerText = `#${st.liveCardId} / ${st.cleared} (${st.totalCircles}🎓)`;
    $('monResTxt').innerText = `$${v ? fmtU(v.burnerReady) : '0.00'}`;
    if ($('monFlowTxt')) $('monFlowTxt').innerText = `+$${streamsIn.toFixed(0)} / -$${paidOut.toFixed(0)}`;
    $('monWaitTxt').innerText = st.minPh >= st.maxPh ? `$${st.maxPh}` : `$${st.minPh}–$${st.maxPh}`;
    $('monCompTxt').innerText = v ? `$${numU(v.compPool).toFixed(0)} / $${numU(v.mgrPool).toFixed(0)} / $${numU(v.safetyReserve).toFixed(0)}` : "$0 / $0 / $0";
    if ($('monOpsWorkTxt')) $('monOpsWorkTxt').innerText = `${pendCount} Rev (${totPromosCount}) / ${st.ads.length} Ads`;

    if (compRunning) {
      const remS = Math.max(0, Number(cr.endsAt) - now);
      const remH = Math.floor(remS / 3600);
      const entCnt = Number(cr.entrants || 0);
      $('monActiveCompBadge').innerText = `R#${Number(cr.roundId)} LIVE • ${entCnt} In • ${remH}h left`;
    } else {
      $('monActiveCompBadge').innerText = "Idle";
    }
    if ($('monStartCompBtn') && !$('monStartCompBtn').dataset.orig) {
      $('monStartCompBtn').disabled = compRunning;
      $('monStartCompBtn').innerText = compRunning ? "● LIVE" : "Start";
    }

    const isOps = Boolean(userAddr && st.ops && userAddr.toLowerCase() === st.ops.toLowerCase());
    $('monOpsOnlyBox').style.display = isOps ? 'flex' : 'none';
    if ($('monSysSweepBtn')) $('monSysSweepBtn').style.display = (isOps && dormant90Unlocked) ? 'inline-block' : 'none';

    const reviewList = st.promos.filter(p => Number(p.status) === 0 || Number(p.status) === 1);
    const auditedList = st.promos.filter(p => Number(p.status) === 2 || Number(p.status) === 3);
    if ($('tabTaskRev')) $('tabTaskRev').innerText = `Needs Review (${reviewList.length})`;
    if ($('tabTaskAud')) $('tabTaskAud').innerText = `Audited (${auditedList.length})`;

    const activeTaskList = monTaskTab === 'audited' ? auditedList : reviewList;
    $('monPendingPromos').innerHTML = activeTaskList.length ? activeTaskList.map(p => {
      const sCode = Number(p.status);
      const parsed = parseTaskPayload(p.url);
      const mediaLnk = parsed.mediaUrl && parsed.mediaUrl.startsWith("http")
        ? `<a href="${escapeHtml(parsed.mediaUrl)}" target="_blank" rel="noopener" class="media-pill">&#128247; Proof &#8599;</a>`
        : "";

      if (monTaskTab === 'audited') {
        const verAddr = p.verifier && p.verifier !== ethers.ZeroAddress ? p.verifier : "";
        const isOpsVer = verAddr && st.ops && verAddr.toLowerCase() === st.ops.toLowerCase();
        const verLabel = verAddr ? (isOpsVer ? `Ops (${sAddr(verAddr)})` : sAddr(verAddr)) : "Verifier";
        const auditBadge = sCode === 3
          ? `<span class="tag-green" title="${verAddr}">&#10003; By ${verLabel}</span>`
          : `<span class="tag-gold" style="color:var(--red)" title="${verAddr}">&#10005; By ${verLabel}</span>`;
        return `
          <div class="feed-card">
            <div style="min-width:0">
              <b>#${Number(p.id)} ${sAddr(p.author)}</b>
              <a href="${escapeHtml(parsed.postUrl)}" target="_blank" rel="noopener" style="display:block;color:var(--cyan);max-width:215px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escapeHtml(parsed.postUrl)}</a>
              ${mediaLnk}
            </div>
            ${auditBadge}
          </div>
        `;
      }

      const stTag = sCode === 1 ? '<span class="green">+24h Live</span>' : '<span class="gold">Pending</span>';
      return `
        <div class="feed-card">
          <div style="min-width:0">
            <b>#${Number(p.id)} ${sAddr(p.author)} (${stTag})</b>
            <a href="${escapeHtml(parsed.postUrl)}" target="_blank" rel="noopener" style="display:block;color:var(--cyan);max-width:215px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escapeHtml(parsed.postUrl)}</a>
            ${mediaLnk}
          </div>
          <div class="copy-bar">
            <button class="sm-btn" onclick="verifyPromoTx(${Number(p.id)},true,'${p.author}',this)" title="Confirm">&#10003;</button>
            <button class="sm-btn cyan" onclick="verifyPromoTx(${Number(p.id)},false,'${p.author}',this)" title="Revoke +24h">&#10005;</button>
          </div>
        </div>
      `;
    }).join("") : `<div class="empty-row">${monTaskTab === 'audited' ? 'No audited tasks yet' : 'All tasks reviewed'}</div>`;

    if ($('monAdMetaTxt')) $('monAdMetaTxt').innerText = `${st.ads.length} Live • ${totalAdClicks} Clicks`;
    $('monActiveAdsBox').innerHTML = st.ads.length ? st.ads.map(a => {
      const info = parseSpotlightAd(a);
      return `
        <div class="feed-card">
          <div style="min-width:0">
            <b>#${info.id} [$${info.costTxt} &bull; ${info.remTxt} left &bull; ${Number(adClicksMap[String(info.id)] || 0)} clk] ${escapeHtml(info.text)}</b>
            <small class="muted-sm" style="display:block">By ${sAddr(info.author)} &bull; <a href="${escapeHtml(info.cleanUrl)}" target="_blank" rel="noopener" style="color:var(--cyan)">${escapeHtml(info.cleanUrl)}</a></small>
          </div>
          <button class="sm-btn cyan" onclick="removeAdTx(${info.id}, this)" title="Remove Ad">&#10005;</button>
        </div>
      `;
    }).join("") : `<div class="empty-row">No active Spotlight ads</div>`;
  }

  if (cr && Number(cr.roundId) > 0) {
    $('cmpTitle').innerText = `Round #${Number(cr.roundId)} ${compRunning ? '● LIVE ($2 Ticket: +$1 Pot / +$1 Vault)' : '(Ended)'}`;
    $('cmpEscrow').innerText = `Escrow: $${v ? fmtU(v.compEscrow) : '0.00'}`;
    const volReq = numU(cr.targetTeamVol);
    $('cmpDesc').innerText = `Goal: ${Number(cr.targetDirects)}+ Directs${volReq > 0 ? ' • $' + volReq.toFixed(0) + '+ Vol' : ''} • ${Number(cr.targetPromos)}+ Tasks`;
    $('cmpP1').innerText = `$${numU(cr.prize1).toFixed(2)}`;
    $('cmpP2').innerText = `$${numU(cr.prize2).toFixed(2)}`;
    $('cmpP3').innerText = `$${numU(cr.prize3).toFixed(2)}`;
    $('cmpS1').innerText = cr.winner1 !== ethers.ZeroAddress ? sAddr(cr.winner1) : "OPEN";
    $('cmpS2').innerText = cr.winner2 !== ethers.ZeroAddress ? sAddr(cr.winner2) : "OPEN";
    $('cmpS3').innerText = cr.winner3 !== ethers.ZeroAddress ? sAddr(cr.winner3) : "OPEN";

    const ent = cp && Number(cp.roundId) === Number(cr.roundId) && cp.entered;
    if (ent && m && acc) {
      const dG = Math.max(0, Number(m.directs) - Number(cp.baselineDirects));
      const vG = Math.max(0, numU(acc.teamVolume) - numU(cp.baselineTeamVol));
      const pG = Math.max(0, Number(m.verifiedPromos) - Number(cp.baselinePromos));
      $('cmpProg').innerText = `Progress: ${dG}/${Number(cr.targetDirects)} Dir${volReq > 0 ? ' • $' + vG.toFixed(0) + '/$' + volReq.toFixed(0) : ''} • ${pG}/${Number(cr.targetPromos)} Tasks`;
    } else {
      $('cmpProg').innerText = "$2 Ticket adds +$1.00 to prizes & +$1.00 to Elastic Vault.";
    }

    const spot = ent ? Number(cp.podiumSpot) : 0;
    const mask = Number(cr.claimedMask || 0);
    const alreadyClaimed = spot >= 1 && ((mask & (1 << spot)) !== 0);
    const btn = $('cmpBtn');
    if (!btn.dataset.orig) {
      if (alreadyClaimed) { btn.innerText = "Claimed ✓"; btn.disabled = true; }
      else if (spot >= 1) { btn.innerText = `Claim #${spot} Prize!`; btn.disabled = false; }
      else if (ent) { btn.innerText = "Auto-Tracking ✓"; btn.disabled = true; }
      else { btn.innerText = "Join Comp ($2)"; btn.disabled = !compRunning; }
    }
  }
}

function renderAll() {
  renderHeaderAndDock();
  renderSpotlightStrip();
  renderMarketplace();
  renderModals();
  if ($('lohModal')?.style.display === 'flex' && $('lohEarnedBadge')) {
    $('lohEarnedBadge').innerText = `+$${getLatestTurnEarnedUsd().toFixed(2)} USDT`;
  }
}

function drawCert() {
  const cv = $('certCv'); if (!cv) return;
  const ctx = cv.getContext('2d'), W = cv.width, H = cv.height;
  const rNames = ["MEMBER", "GUIDER", "LEADER", "MANAGER"];
  const rk = st.mem ? Number(st.mem.rank) : 0;
  ctx.fillStyle = "#05080B"; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = "#00FFA3"; ctx.lineWidth = 3; ctx.strokeRect(24, 24, W - 48, H - 48);
  ctx.textAlign = "center";
  ctx.fillStyle = "#00FFA3"; ctx.font = "800 15px monospace"; ctx.fillText("GHM21 // MUTUAL AID MARKETPLACE PROTOCOL", W/2, 95);
  ctx.fillStyle = "#FFF"; ctx.font = "900 34px system-ui, sans-serif"; ctx.fillText("CERTIFICATE OF LEADERSHIP", W/2, 150);
  ctx.fillStyle = "#FFD700"; ctx.font = "900 36px system-ui, sans-serif"; ctx.fillText((($('certNameIn')?.value || "GHM21 LEADER").trim()).toUpperCase(), W/2, 235);
  ctx.fillStyle = "#7B8C9E"; ctx.font = "700 16px monospace"; ctx.fillText(`WALLET: ${userAddr ? sAddr(userAddr) : '0x...'} • RANK: ${rNames[rk]}`, W/2, 300);
  ctx.fillStyle = "#00FFA3"; ctx.font = "800 13px monospace"; ctx.fillText("CODE IS LAW • TRANSPARENCY IS TRUST", W/2, 510);
}
function dlCert() { drawCert(); const a = document.createElement('a'); a.download = "GHM21_Certificate.png"; a.href = $('certCv').toDataURL("image/png"); a.click(); }

window.onload = async () => {
  captureAndResolveSponsor();
  syncStaticAddressLinks();
  renderAll();
  initAlertsBotInfo();

  const rpcPromise = getReader();
  const restored = await trySilentWalletRestore();
  if (!restored) {
    setTimeout(async () => { if (!rawWal && await trySilentWalletRestore()) refreshAll(); }, 220);
    setTimeout(async () => { if (!rawWal && await trySilentWalletRestore()) refreshAll(); }, 650);
  }

  await rpcPromise;
  await refreshAll();

  setInterval(() => {
    if (!document.hidden) refreshAll();
  }, 8000);

  scheduleNextSpotlightRotation();

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) {
      tryAutoSyncBotChatIdOnReturn();
      refreshAll();
    }
  });
  window.addEventListener("focus", () => {
    tryAutoSyncBotChatIdOnReturn();
    refreshAll();
  });

  setInterval(() => renderHeaderAndDock(), 1000);
};
