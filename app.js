const $ = id => document.getElementById(id);

const ADDR_OPS_STATIC = "0xF926618D3Ff9302E5c11E3935FB6aD54Afc65dAD";
const ADDR_USDT       = "0x261e9D3CCaBD4d9695406dE22E877cF927a13016";
const ADDR_VAULT      = "0xfe1d4cd48D318382655765aEd5fcd07124d42C60";
const ADDR_PROTOCOL   = "0xF7FC752561799283cE266C04C8789F3a21a460B6";
const ADDR_BRIDGE_SRC = "0xa0528ffC65E899FF8e62a1A331d3A252E81a236c";
const EXPLORER_BASE   = "https://bscscan.com";

const CHAIN_ID = 56;
const CHAIN_HEX = "0x38";
const RPCS = [
  "https://bsc-rpc.publicnode.com",
  "https://1rpc.io/bnb",
  "https://bsc.drpc.org",
  "https://binance.llamarpc.com",
  "https://bsc-dataseed1.bnbchain.org",
  "https://bsc-dataseed1.defibit.io",
  "https://bsc-dataseed1.ninicoin.io",
  "https://bsc.meowrpc.com",
  "https://rpc.ankr.com/bsc"
];

const LOG_RPCS = [
  "https://bsc-rpc.publicnode.com",
  "https://bsc.drpc.org",
  "https://binance.llamarpc.com",
  "https://1rpc.io/bnb",
  "https://bsc-dataseed1.defibit.io"
];

const MIN_APPROVE_WEI = ethers.parseUnits("1000", 18);
const IDLE_LOGOUT_MS  = 30 * 60 * 1000;

const CACHE_KEY       = "ghm21_cache_c56_" + ADDR_PROTOCOL.slice(2, 10).toLowerCase();
const WAL_KIND_KEY    = "ghm21_wal_kind";
const WAL_ADDR_KEY    = "ghm21_wal_addr";
const WAL_MANUAL_OFF  = "ghm21_wal_off";
const WAL_LAST_ACT_KEY = "ghm21_wal_last_act_ms";
const SAVED_REF_KEY   = "ghm21_saved_sponsor_ref";
const TG_MAP_KEY      = "ghm21_alerts_tg_map";
const LOH_PROF_KEY    = "ghm21_loh_saved_profile";
const MEDIA_HASH_KEY  = "ghm21_used_media_sha256";
const TASK_URL_KEY    = "ghm21_used_task_urls";
const VER_LIST_KEY    = "ghm21_verifiers_" + ADDR_PROTOCOL.slice(2, 8).toLowerCase();
const PAY_ALERT_KEY   = "ghm21_last_paid_card_" + ADDR_PROTOCOL.slice(2, 8).toLowerCase();
const LIVE_LINKS_KEY  = "ghm21_live_links_cfg";
const CUSTOM_TASKS_KEY = "ghm21_custom_tasks_cfg";
const QUEUED_PROOFS_KEY = "ghm21_queued_tg_proofs";
const PENDING_LOH_KEY = "ghm21_pending_loh_up";
const LAST_AD_KEY     = "ghm21_saved_last_ad";
const SNAP_HYDRATE_KEY = "ghm21_snap_v31_" + ADDR_PROTOCOL.slice(2, 10).toLowerCase();
const PLEDGE_KEY_PREF  = "ghm21_pledge_v29_";
const RANK_SEEN_PREF   = "ghm21_rank_v29_" + ADDR_PROTOCOL.slice(2, 8).toLowerCase() + "_";
const AD_DWELL_MS     = [9500, 11000, 13000, 15500, 18000];

const COMP_PRESETS = [
  { mode: 2, freeEntry: true,  maxWinners: 0,  title: "24h Unlimited Task Rally", directs: 1, vol: 0,   promos: 1, p1: 30, p2: 0,  p3: 0,  hrs: 24 },
  { mode: 0, freeEntry: false, maxWinners: 3,  title: "48h Builder Podium",       directs: 2, vol: 100, promos: 1, p1: 25, p2: 15, p3: 10, hrs: 48 },
  { mode: 1, freeEntry: true,  maxWinners: 10, title: "3-Day Top 10 Bounty",      directs: 1, vol: 0,   promos: 2, p1: 50, p2: 0,  p3: 0,  hrs: 72 },
  { mode: 0, freeEntry: false, maxWinners: 3,  title: "7-Day Leader Podium",      directs: 3, vol: 200, promos: 2, p1: 50, p2: 30, p3: 20, hrs: 168 }
];

let AD_PLAN_COSTS = ["0.50", "1.00", "2.00", "4.00", "8.00"];
const DEFAULT_TASK_SLOT_TITLES = ["", "Task 1 — X (Twitter) Post / Thread", "Task 2 — Facebook Post / Group Share", "Task 3 — Telegram / WhatsApp Share", "Task 4 — TikTok / YouTube Short Video", "Task 5 — P2P Testimonial / Invite"];
let TASK_SLOT_TITLES = [...DEFAULT_TASK_SLOT_TITLES];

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

const PLACEHOLDER_SOCIAL_URLS = new Set([
  "https://facebook.com", "https://facebook.com/", "https://www.facebook.com", "https://www.facebook.com/",
  "https://whatsapp.com", "https://whatsapp.com/", "https://www.whatsapp.com", "https://www.whatsapp.com/",
  "https://tiktok.com", "https://tiktok.com/", "https://www.tiktok.com", "https://www.tiktok.com/"
]);

const ABI_USDT = [
  "function approve(address spender, uint256 amount) external returns (bool)",
  "function allowance(address owner, address spender) external view returns (uint256)",
  "function balanceOf(address account) external view returns (uint256)"
];

const ABI_VAULT = [
  "error Err()",
  "function fundVaultPool(uint8 _poolId, uint256 _amount) external",
  "function isLocked() external view returns (bool)",
  "function getPoolBalance(uint8 _poolId) external view returns (uint256)",
  "function readBridgeProfile(address _src, address _u) external view returns (address sp, uint8 rk)",
  "function previewUserHub(address _src, address _u) external view returns (tuple(uint256 bridgeRem, uint40 bridgeNext, uint32 taskPts, uint8 lockedSlot, uint40 taskTenthAt, uint128 taskClaimed))",
  "function getVaultBundle(address _u, uint256 _promoLimit, uint256 _adLimit) external view returns (tuple(uint256 burnerReady, uint256 stream1RelayAndFees, uint256 stream2Matrix, uint256 stream3Loh, uint256 stream4PassesTips, uint256 totalElasticPaid, uint256 bridgePool, uint256 compPool, uint256 compEscrow, uint256 mgrPool, uint256 taskPool, uint256 safetyReserve, uint32 totalPromos, uint32 totalAds) overview, bool locked, tuple(uint32 roundId, bool active, uint8 mode, bool freeEntry, uint32 maxWinners, uint32 targetDirects, uint128 targetTeamVol, uint32 targetPromos, uint128 totalPot, uint128 paidPot, uint128 prize1, uint128 prize2, uint128 prize3, address winner1, address winner2, address winner3, uint32 winnersCount, uint32 claimedCount, uint32 entrants, uint40 endsAt) compRound, tuple(uint32 roundId, bool entered, bool claimed, uint32 baselineDirects, uint128 baselineTeamVol, uint32 baselinePromos, uint32 winRank) compProg, tuple(uint32 id, address author, address verifier, string url, uint32 tipsCount, uint8 status, uint8 taskSlot, uint40 submittedAt)[] promos, tuple(uint32 id, address author, string text, string url, uint40 expiresAt, bool active)[] ads)"
];

const ABI_PROTO = [
  "error Err()",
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
  "function claimTaskReward() external",
  "function tipTask(uint32 _taskId) external",
  "function buyAd(uint8 _plan, string _text, string _url) external",
  "function joinComp() external",
  "function claimPrize() external",
  "function claimManager() external",
  "function claimBridge() external",
  "function sweepVault() external",
  "function systemSweep() external",
  "function setAuditor(address _auditor) external",
  "function setVerifier(address _v, bool _on) external",
  "function updatePricing(uint256 _packed) external",
  "function removeAd(uint32 _adId) external",
  "function verifyTask(uint32 _taskId, bool _approved, string _feedback) external",
  "function startComp(tuple(uint8 mode, bool freeEntry, uint32 maxWinners, uint32 targetDirects, uint128 targetTeamVol, uint32 targetPromos, uint128 firstPrize, uint128 secondPrize, uint128 thirdPrize, uint40 endsAt) _cfg) external",
  "function endComp() external",
  "function setBridgeOffsets(bytes4 _sel, uint8 _sp, uint8 _dep, uint8 _rec, uint8 _rk) external",
  "function getSingleLineMarketplace(uint256 _limit, address _wallet, uint32 _cardId) external view returns (tuple(uint32 cardId, uint8 round, uint8 memberRank, uint32 memberCircles, address wallet, uint96 phAmount, uint96 paidIn, uint96 targetGh, uint96 receivedGh, uint128 memberTotalPh, uint128 memberTotalGh)[])",
  "function getDashboardSnapshot(address _u) external view returns (tuple(uint256 totalVolume, uint32 liveCardId, uint32 tailCardId, uint32 cardsCleared, uint32 totalMembers, uint32 totalCircles, uint32 totalManagers, uint256 minAllowedPh, uint256 unlockedMaxPh, uint256 pricingPacked, uint256 currentRecommitBps, uint256 lastActivityTime, bool safetyNetActivated, address opsWallet, address auditorWallet, uint8 roleCode, uint8 recStreak, tuple(address sponsor, bool registered, bool pendingLoh, bool freeCdReady, bool v3MgrOk, uint8 rank, uint8 circleRound, uint8 taskStrikes, uint8 fastStreak, uint32 activeCardRef, uint32 completedCircles, uint32 directs, uint32 verifiedPromos, uint40 cooldownUntil, uint40 greenLightUntil, uint40 readySince, uint40 lastTaskAt, uint96 circlePh, uint96 parityPh) member, tuple(uint128 teamVolume, uint128 totalPhPaid, uint128 totalGhReceived, uint128 totalReferralEarned, uint128 bridgeClaimed, uint40 lastManagerClaimAt, uint40 lastGradAt, uint40 lastTurnAt, bool gate72Ok) accounting, bool isCoordinator))",
  "event ProvideHelp(address indexed member, uint256 phAmount, uint256 welcomeRebate, uint256 targetGh, uint32 indexed cardId)",
  "event Recommit(address indexed member, uint8 indexed round, uint256 paidTotal, uint256 targetGh, uint32 indexed cardId)",
  "event SingleLinePayout(address indexed recipient, uint256 relayPaid, uint256 vaultTopUp, uint32 indexed cardId)",
  "event CircleGraduated(address indexed member, uint256 phAmount, uint32 totalCircles)",
  "event LohSubmitted(address indexed member)",
  "event UtilityPaid(address indexed member, uint8 indexed kind, uint256 amount)",
  "event TaskSubmitted(uint32 indexed taskId, address indexed author, bool instantCredit)",
  "event TaskVerified(uint32 indexed taskId, address indexed verifier, bool approved)",
  "event AdRemoved(uint32 indexed adId, address indexed author, address indexed moderator)",
  "event PoolClaimed(uint8 indexed kind, address indexed member, uint256 amount)"
];

let readProv = null;
let logProv = null;
let isRefreshing = false;
let pendingRefresh = false;
let hasSyncedOnce = false;
let rawWal = null;
let userAddr = null;
let walChain = null;
let selUsd = 20;
let customPhRaw = "20";
let isTypingCustomPh = false;
let sponsorAddr = ethers.ZeroAddress;

let mainBtnBusyTxt = "";
let mainSubBusyHtml = "";
let deepSearchResults = null;
let deepSearchQuery = "";
let adRotIdx = 0;
let monTaskTab = "review";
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
  facebookUrl: "",
  whatsappUrl: "",
  tiktokUrl: "",
  signedPayloadStr: "",
  signature: ""
};

let customTasksCfg = {
  enabled: false,
  slot: 5,
  title: "",
  desc: "",
  targetUrl: "",
  slotTitles: ["", "", "", "", "", ""],
  signedPayloadStr: "",
  signature: ""
};

const v2RankCache = {};
let deferredPwaPrompt = null;

let selectedTaskFile = null;
let selectedTaskHash = "";
let selectedLohFile = null;
let selectedLohHash = "";

let prevLiveCardId = 0;
let pledgeReadOnlyMode = false;
let certCanvasMode = "cert";
let activeSponsorResolvedAddr = "";

let st = {
  ops: ADDR_OPS_STATIC,
  auditor: ethers.ZeroAddress,
  bridgeSrc: ADDR_BRIDGE_SRC,
  bridgeRem: 0,
  bridgeNextAt: 0,
  bridgedRank: 0,
  taskPoints: 0,
  lockedTaskSlot: 0,
  taskTenthAt: 0,
  totalTaskClaimed: 0,
  taskReward10: 1.00,
  adCosts: ["0.50", "1.00", "2.00", "4.00", "8.00"],
  recStreak: 0,
  protoUsdtBal: 0,
  roleCode: 0,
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
  lastCycleEarnedUsd: 0
};

const numU = v => { try { return Number(ethers.formatUnits(v || 0n, 18)); } catch { return 0; } };
const fmtU = (v, d = 2) => numU(v).toFixed(d);
const sAddr = a => (!a || a.length < 10 || a === ethers.ZeroAddress) ? "—" : (a.slice(0, 6) + "..." + a.slice(-4));

function syncStaticAddressLinks() {
  if ($("footProtoLnk")) {
    $("footProtoLnk").href = `${EXPLORER_BASE}/address/${ADDR_PROTOCOL}`;
    $("footProtoLnk").innerHTML = `${sAddr(ADDR_PROTOCOL)} &#8599;`;
  }
  if ($("vltAddrStatus")) {
    $("vltAddrStatus").href = `${EXPLORER_BASE}/address/${ADDR_VAULT}`;
    $("vltAddrStatus").innerHTML = `${sAddr(ADDR_VAULT)} (${st.vaultLocked ? "Locked &#10003;" : "Unlocked"}) &#8599;`;
  }
}

const COPY_SVG_HTML = '<svg viewBox="0 0 16 16" width="11" height="11" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" style="display:block"><rect x="5.5" y="5.5" width="8.5" height="8.5" rx="1.6"/><path d="M10.5 5.5V3.4C10.5 2.6 9.9 2 9.1 2H3.4C2.6 2 2 2.6 2 3.4v5.7c0 .8.6 1.4 1.4 1.4h2.1"/></svg>';

function miniCopyBtnHtml(addr) {
  if (!addr || addr === ethers.ZeroAddress || addr.length < 10) return "";
  return `<button type="button" class="copy-ic sm-cp" onclick="event.stopPropagation();copyTxt('${addr}', this)" title="Copy ${addr}">${COPY_SVG_HTML}</button>`;
}

function unpackPricingWord(packedRaw) {
  try {
    const p = BigInt(packedRaw || 0);
    if (p === 0n) return;
    const mask = 0xFFFFFFFFn;
    const nextAds = [];
    for (let i = 0; i < 5; i++) {
      const cents = Number((p >> BigInt(i * 32)) & mask);
      nextAds.push(cents >= 10 ? (cents / 100).toFixed(cents % 10 === 0 && cents % 100 === 0 ? 2 : 2) : AD_PLAN_COSTS[i]);
    }
    const tCents = Number((p >> 160n) & mask);
    st.adCosts = nextAds;
    AD_PLAN_COSTS = nextAds;
    if (tCents >= 10) st.taskReward10 = tCents / 100;
  } catch {}
}

function syncDynamicPricingDOM() {
  const c = st.adCosts || AD_PLAN_COSTS;
  if ($("spotBuyBtn")) $("spotBuyBtn").innerText = `+Ad $${Number(c[0]).toFixed(2)}`;
  const sel = $("adPlanSel");
  if (sel && sel.options && sel.options.length >= 5) {
    const labels = [
      `2 Hours — $${Number(c[0]).toFixed(2)} USDT (4s Turn • Soft Glow)`,
      `6 Hours — $${Number(c[1]).toFixed(2)} USDT (5.5s Turn • Cyan Glow)`,
      `24 Hours — $${Number(c[2]).toFixed(2)} USDT (7s Turn • Emerald Shimmer)`,
      `3 Days — $${Number(c[3]).toFixed(2)} USDT (9.5s Turn • Dual Sweep + Pin)`,
      `7 Days VIP — $${Number(c[4]).toFixed(2)} USDT (12s Turn • Gold Sweep + Pin)`
    ];
    for (let i = 0; i < 5; i++) sel.options[i].text = labels[i];
  }
  if ($("tskRewardRateTxt")) $("tskRewardRateTxt").innerText = `$${Number(st.taskReward10 || 1).toFixed(2)}`;
  if ($("monPricingStatTxt")) $("monPricingStatTxt").innerText = `$${Number(st.taskReward10 || 1).toFixed(2)} / $${Number(c[0]).toFixed(2)}`;
  for (let i = 0; i < 5; i++) {
    const inp = $("cfgAdP" + i);
    if (inp && document.activeElement !== inp && !inp.dataset.dirty) inp.value = Number(c[i]).toFixed(2);
  }
  const tInp = $("cfgTaskR10");
  if (tInp && document.activeElement !== tInp && !tInp.dataset.dirty) tInp.value = Number(st.taskReward10 || 1).toFixed(2);
}

let lastActWriteMs = 0;
function markUserActiveNow() {
  const nowMs = Date.now();
  if (nowMs - lastActWriteMs > 8000) {
    lastActWriteMs = nowMs;
    try { localStorage.setItem(WAL_LAST_ACT_KEY, String(nowMs)); } catch {}
  }
}

function isSessionExpiredByIdle() {
  try {
    const lastMs = Number(localStorage.getItem(WAL_LAST_ACT_KEY) || "0");
    if (lastMs > 0 && (Date.now() - lastMs) > IDLE_LOGOUT_MS) return true;
  } catch {}
  return false;
}

function silentAutoLogoutSession() {
  if (!userAddr && !rawWal) return;
  userAddr = null;
  rawWal = null;
  walChain = null;
  st.roleCode = 0;
  st.usdtBal = 0;
  st.mem = null;
  st.acc = null;
  st.bridgeRem = 0;
  st.taskPoints = 0;
  st.lockedTaskSlot = 0;
  try {
    localStorage.removeItem(WAL_ADDR_KEY);
  } catch {}
  renderAll();
}

function copySponsorAddr(btn) {
  if (activeSponsorResolvedAddr && ethers.isAddress(activeSponsorResolvedAddr)) {
    copyTxt(activeSponsorResolvedAddr, btn);
  }
}

function getRankSvgBadgeHtml(rankNum) {
  const rk = Math.max(0, Math.min(3, Number(rankNum || 0)));
  const names = ["Member", "Guider", "Leader", "Manager"];
  const svgs = [
    '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="8" cy="5.3" r="2.5"/><path d="M3.3 13.4c.7-2.4 2.4-3.6 4.7-3.6s4 1.2 4.7 3.6"/></svg>',
    '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="8" cy="8" r="5.8"/><polygon points="10.6,5.4 8.9,8.9 5.4,10.6 7.1,7.1" fill="currentColor" stroke="none"/></svg>',
    '<svg viewBox="0 0 16 16" fill="currentColor"><path d="M8 1.6l1.95 3.95 4.35.63-3.15 3.07.74 4.34L8 11.54l-3.89 2.05.74-4.34L1.7 6.18l4.35-.63L8 1.6z"/></svg>',
    '<svg viewBox="0 0 16 16" fill="currentColor"><path d="M1.8 12.6h12.4v1.6H1.8v-1.6zm.6-1.4L1.3 4.5l3.9 2.6L8 2.6l2.8 4.5 3.9-2.6-1.1 6.7H2.4z"/></svg>'
  ];
  return `<span class="rank-ic rk-${rk}" title="${names[rk]} (Rank ${rk})">${svgs[rk]}</span>`;
}

function getEffectiveUserRank() {
  const onChainRk = st.mem ? Number(st.mem.rank || 0) : 0;
  const cachedV2 = userAddr ? Number(v2RankCache[userAddr.toLowerCase()] || 0) : 0;
  return Math.max(onChainRk, Number(st.bridgedRank || 0), cachedV2);
}

function resolveAuthorRankIcon(addr, fallbackRk = 0) {
  if (!addr || addr === ethers.ZeroAddress) return getRankSvgBadgeHtml(0);
  const low = addr.toLowerCase();
  let best = Number(fallbackRk || 0);
  if (userAddr && low === userAddr.toLowerCase()) best = Math.max(best, getEffectiveUserRank());
  if (st.ops && low === st.ops.toLowerCase()) best = 3;
  if (v2RankCache[low] !== undefined) best = Math.max(best, Number(v2RankCache[low]));
  if (st.liveCard && st.liveCard.wallet && st.liveCard.wallet.toLowerCase() === low) {
    best = Math.max(best, Number(st.liveCard.memberRank || 0));
  }
  for (let i = 0; i < (st.completedCards || []).length; i++) {
    const cc = st.completedCards[i];
    if (cc.wallet && cc.wallet.toLowerCase() === low) {
      best = Math.max(best, Number(cc.memberRank || 0));
      break;
    }
  }
  return getRankSvgBadgeHtml(best);
}

async function probeV2RankFallback(addr) {
  if (!addr || !ethers.isAddress(addr) || !ADDR_BRIDGE_SRC || ADDR_BRIDGE_SRC === ethers.ZeroAddress) return 0;
  const low = addr.toLowerCase();
  if (v2RankCache[low] !== undefined) return v2RankCache[low];
  v2RankCache[low] = 0;
  try {
    const rp = await getReader();
    const vault = new ethers.Contract(ADDR_VAULT, ABI_VAULT, rp);
    const prof = await vault.readBridgeProfile(ADDR_BRIDGE_SRC, addr).catch(() => null);
    let rk = prof ? Number(prof.rk || prof[1] || 0) : 0;

    if (rk === 0) {
      const padded = addr.toLowerCase().replace(/^0x/, "").padStart(64, "0");
      for (const sel of ["0xa87430ba", "0x5a46d3b5"]) {
        const rawHex = await rp.call({ to: ADDR_BRIDGE_SRC, data: sel + padded }).catch(() => "0x");
        if (rawHex && rawHex.length >= 2 + 6 * 64) {
          const words = [];
          const hexBody = rawHex.slice(2);
          for (let w = 0; w + 64 <= hexBody.length && w < 14 * 64; w += 64) {
            words.push(BigInt("0x" + hexBody.slice(w, w + 64)));
          }
          for (const idx of [4, 3, 2, 1]) {
            if (words[idx] !== undefined && words[idx] >= 1n && words[idx] <= 3n) {
              rk = Math.max(rk, Number(words[idx]));
            }
          }
          for (const wVal of words) {
            if (wVal >= 1000n * 10n ** 18n && wVal < 10000000n * 10n ** 18n) rk = Math.max(rk, 3);
            else if (wVal >= 300n * 10n ** 18n && wVal < 1000n * 10n ** 18n) rk = Math.max(rk, 2);
            else if (wVal >= 100n * 10n ** 18n && wVal < 300n * 10n ** 18n) rk = Math.max(rk, 1);
          }
          break;
        }
      }
    }
    if (rk > 0) {
      v2RankCache[low] = rk;
      if (userAddr && userAddr.toLowerCase() === low) {
        st.bridgedRank = Math.max(st.bridgedRank, rk);
      }
      renderAll();
    }
    return rk;
  } catch {
    return 0;
  }
}

function isRunningStandalonePwa() {
  return Boolean(
    window.matchMedia?.("(display-mode: standalone)")?.matches ||
    window.navigator?.standalone === true
  );
}

function syncPwaInstallButtonsVisibility() {
  const hide = isRunningStandalonePwa();
  if ($("footInstallAppBtn")) $("footInstallAppBtn").style.display = hide ? "none" : "inline-block";
  if ($("navInstallAppBtn")) $("navInstallAppBtn").style.display = hide ? "none" : "inline-block";
}

function populatePwaInstallModal() {
  const ua = (navigator.userAgent || "").toLowerCase();
  const isIos = /iphone|ipad|ipod/.test(ua);
  const inWal = Boolean(window.tokenpocket || window.trustwallet || window.safepalProvider || window.ethereum?.isTokenPocket || window.ethereum?.isTrust || window.ethereum?.isMetaMask && isMobileDevice());

  if ($("pwaNativeInstallBox")) {
    $("pwaNativeInstallBox").style.display = deferredPwaPrompt ? "block" : "none";
  }
  if ($("pwaGuideTitleTxt") && $("pwaGuideStepsHtml")) {
    if (isIos) {
      $("pwaGuideTitleTxt").innerText = "iPhone / iPad Home-Screen Install";
      $("pwaGuideStepsHtml").innerHTML = `1. Tap Safari&rsquo;s <b>Share (&#8593;)</b> icon at the bottom bar.<br>2. Scroll down and tap <b>Add to Home Screen</b> &rarr; <b>Add</b> for instant 1-tap GHM21 launch!`;
    } else if (inWal && isMobileDevice()) {
      $("pwaGuideTitleTxt").innerText = "Web3 Wallet Browser Favorite / Shortcut";
      $("pwaGuideStepsHtml").innerHTML = `1. Tap the <b>&#8943;</b> or <b>&#8942;</b> menu at the top-right of your wallet browser.<br>2. Tap <b>&#9733; Add Bookmark / Favorite</b> (or <b>Open in Chrome &rarr; Add to Home Screen</b>) so GHM21 stays 1 tap away!`;
    } else {
      $("pwaGuideTitleTxt").innerText = "Add GHM21 Shortcut to Home Screen";
      $("pwaGuideStepsHtml").innerHTML = `1. Tap your browser&rsquo;s top-right <b>Menu (&#8942;)</b>.<br>2. Tap <b>Install App</b> or <b>Add to Home Screen</b> for a dedicated GHM21 Home-Screen icon!`;
    }
  }
}

async function triggerInstallAppFlow() {
  closeMobMenu();
  if (deferredPwaPrompt) {
    try {
      deferredPwaPrompt.prompt();
      const choice = await deferredPwaPrompt.userChoice;
      if (choice && choice.outcome === "accepted") {
        deferredPwaPrompt = null;
        toast("GHM21 App added to your Home Screen!");
        syncPwaInstallButtonsVisibility();
        return;
      }
    } catch {}
  }
  populatePwaInstallModal();
  openMod("installAppModal");
}

async function confirmNativePwaInstall() {
  if (!deferredPwaPrompt) return;
  try {
    deferredPwaPrompt.prompt();
    const choice = await deferredPwaPrompt.userChoice;
    if (choice && choice.outcome === "accepted") {
      deferredPwaPrompt = null;
      closeMod("installAppModal");
      toast("GHM21 App installed!");
      syncPwaInstallButtonsVisibility();
    }
  } catch {}
}

function copyAppLaunchUrl(btn) {
  const url = window.location.origin + window.location.pathname;
  copyTxt(url, btn);
  toast("GHM21 App URL copied!");
}

function showOkAlert(msg, title = "GHM21 Protocol Notice") {
  if ($("okAlertTitle")) $("okAlertTitle").innerText = title;
  if ($("okAlertMsg")) $("okAlertMsg").innerText = String(msg || "Action unavailable right now.");
  if ($("okAlertModal")) $("okAlertModal").style.display = "flex";
}

function closeOkAlert() {
  if ($("okAlertModal")) $("okAlertModal").style.display = "none";
}

function hasAcceptedPledge(addr = userAddr) {
  if (!addr) return false;
  try {
    return localStorage.getItem(PLEDGE_KEY_PREF + addr.toLowerCase()) === "1";
  } catch {
    return false;
  }
}

function openPledgeModal(readOnly = false) {
  pledgeReadOnlyMode = Boolean(readOnly);
  const mod = $("pledgeModal");
  if (!mod) return;
  const closeX = $("pledgeCloseX");
  const chkWrap = $("pledgeChkWrap");
  const chk = $("pledgeAgreeChk");
  const roBadge = $("pledgeReadOnlyBadge");
  const btn = $("pledgePrimaryBtn");

  if (pledgeReadOnlyMode) {
    if (closeX) closeX.style.display = "inline-block";
    if (chkWrap) chkWrap.style.display = "none";
    if (roBadge) {
      roBadge.style.display = "flex";
      const accepted = userAddr ? hasAcceptedPledge(userAddr) : false;
      if ($("pledgeAcceptedStatusTxt")) {
        $("pledgeAcceptedStatusTxt").innerText = accepted
          ? `Accepted by ${sAddr(userAddr)} ✓`
          : "Zero-Balance P2P Mutual Aid Pledge ✓";
      }
    }
    if (btn) {
      btn.disabled = false;
      btn.innerText = "Close Pledge";
    }
  } else {
    if (closeX) closeX.style.display = "none";
    if (roBadge) roBadge.style.display = "none";
    if (chkWrap) chkWrap.style.display = "flex";
    if (chk) chk.checked = false;
    if (btn) {
      btn.disabled = true;
      btn.innerText = "Agree & Continue";
    }
  }
  mod.style.display = "flex";
}

function onPledgeTickChange() {
  if (pledgeReadOnlyMode) return;
  const chk = $("pledgeAgreeChk");
  const btn = $("pledgePrimaryBtn");
  if (btn) btn.disabled = !Boolean(chk?.checked);
}

function onPledgePrimaryClick() {
  if (pledgeReadOnlyMode) {
    closeMod("pledgeModal");
    return;
  }
  const chk = $("pledgeAgreeChk");
  if (!chk?.checked) return;
  if (userAddr) {
    try { localStorage.setItem(PLEDGE_KEY_PREF + userAddr.toLowerCase(), "1"); } catch {}
  }
  closeMod("pledgeModal");
}

function onPledgeBackdropClick(ev) {
  if (ev.target === $("pledgeModal") && pledgeReadOnlyMode) {
    closeMod("pledgeModal");
  }
}

function checkWalletPledgeGate() {
  if (userAddr && !hasAcceptedPledge(userAddr)) {
    openPledgeModal(false);
    return false;
  }
  return true;
}

function serializeBigObj(obj) {
  if (obj === null || obj === undefined) return null;
  if (typeof obj === "bigint") return obj.toString();
  if (Array.isArray(obj)) return obj.map(serializeBigObj);
  if (typeof obj === "object") {
    const out = {};
    for (const k of Object.keys(obj)) {
      if (!/^\d+$/.test(k)) out[k] = serializeBigObj(obj[k]);
    }
    return out;
  }
  return obj;
}

function saveSnapshotHydration() {
  try {
    const payload = {
      ts: Date.now(),
      ops: st.ops,
      auditor: st.auditor,
      vol: st.vol,
      liveCardId: st.liveCardId,
      tailCardId: st.tailCardId,
      cleared: st.cleared,
      totalMembers: st.totalMembers,
      totalCircles: st.totalCircles,
      totalManagers: st.totalManagers,
      maxPh: st.maxPh,
      recommitBps: st.recommitBps,
      lastAct: st.lastAct,
      recStreak: st.recStreak,
      protoUsdtBal: st.protoUsdtBal,
      vaultLocked: st.vaultLocked,
      vault: serializeBigObj(st.vault),
      liveCard: st.liveCard,
      completedCards: (st.completedCards || []).slice(0, 35),
      ads: serializeBigObj((st.ads || []).slice(0, 15)),
      promos: serializeBigObj((st.promos || []).slice(0, 25)),
      compRound: serializeBigObj(st.compRound),
      userWallet: userAddr ? userAddr.toLowerCase() : "",
      roleCode: st.roleCode,
      usdtBal: st.usdtBal,
      adCosts: st.adCosts,
      taskReward10: st.taskReward10,
      bridgeRem: st.bridgeRem,
      bridgeNextAt: st.bridgeNextAt,
      taskPoints: st.taskPoints,
      lockedTaskSlot: st.lockedTaskSlot,
      taskTenthAt: st.taskTenthAt,
      totalTaskClaimed: st.totalTaskClaimed,
      mem: serializeBigObj(st.mem),
      acc: serializeBigObj(st.acc),
      myOnChainCards: (st.myOnChainCards || []).slice(0, 25)
    };
    localStorage.setItem(SNAP_HYDRATE_KEY, JSON.stringify(payload));
  } catch {}
}

function hydrateSnapshot0ms() {
  try {
    const raw = localStorage.getItem(SNAP_HYDRATE_KEY);
    if (!raw) return;
    const p = JSON.parse(raw);
    if (!p || typeof p !== "object") return;
    hasSyncedOnce = true;
    if (p.ops) st.ops = p.ops;
    if (p.auditor) st.auditor = p.auditor;
    st.vol = Number(p.vol || 0);
    st.liveCardId = Number(p.liveCardId || 1);
    prevLiveCardId = st.liveCardId;
    st.tailCardId = Number(p.tailCardId || 1);
    st.cleared = Number(p.cleared || 0);
    st.totalMembers = Math.max(1, Number(p.totalMembers || 1));
    st.totalCircles = Number(p.totalCircles || 0);
    st.totalManagers = Math.max(1, Number(p.totalManagers || 1));
    st.maxPh = Math.max(100, Number(p.maxPh || 100));
    st.recommitBps = Number(p.recommitBps || 7000);
    st.lastAct = Number(p.lastAct || 0);
    st.recStreak = Number(p.recStreak || 0);
    st.protoUsdtBal = Number(p.protoUsdtBal || 0);
    st.vaultLocked = p.vaultLocked !== false;
    if (p.vault) st.vault = p.vault;
    if (p.liveCard) st.liveCard = p.liveCard;
    if (Array.isArray(p.completedCards)) st.completedCards = p.completedCards;
    if (Array.isArray(p.ads)) st.ads = p.ads;
    if (Array.isArray(p.promos)) st.promos = p.promos;
    if (p.compRound) st.compRound = p.compRound;
    if (Array.isArray(p.adCosts) && p.adCosts.length === 5) {
      st.adCosts = p.adCosts;
      AD_PLAN_COSTS = p.adCosts;
    }
    if (p.taskReward10) st.taskReward10 = Number(p.taskReward10);

    const savedWal = isSessionExpiredByIdle() ? "" : (localStorage.getItem(WAL_ADDR_KEY) || "").toLowerCase();
    if (savedWal && localStorage.getItem(WAL_MANUAL_OFF) !== "1" && p.userWallet === savedWal) {
      st.roleCode = Number(p.roleCode || 0);
      st.usdtBal = Number(p.usdtBal || 0);
      st.bridgeRem = Number(p.bridgeRem || 0);
      st.bridgeNextAt = Number(p.bridgeNextAt || 0);
      st.taskPoints = Number(p.taskPoints || 0);
      st.lockedTaskSlot = Number(p.lockedTaskSlot || 0);
      st.taskTenthAt = Number(p.taskTenthAt || 0);
      st.totalTaskClaimed = Number(p.totalTaskClaimed || 0);
      if (p.mem) st.mem = p.mem;
      if (p.acc) st.acc = p.acc;
      if (Array.isArray(p.myOnChainCards)) st.myOnChainCards = p.myOnChainCards;
    }
  } catch {}
}

function toggleMobMenu() {
  const nav = $("topNavMenu");
  if (nav) nav.classList.toggle("mob-open");
}

function closeMobMenu() {
  const nav = $("topNavMenu");
  if (nav) nav.classList.remove("mob-open");
}

function navOpenMod(id) {
  closeMobMenu();
  openMod(id);
}

document.addEventListener("click", ev => {
  const nav = $("topNavMenu");
  const btn = $("mobMenuBtn");
  if (nav && nav.classList.contains("mob-open")) {
    if (!nav.contains(ev.target) && (!btn || !btn.contains(ev.target))) {
      nav.classList.remove("mob-open");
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
      sponsorAddr = ethers.ZeroAddress;
    }
  } catch {}
}

function getEffectiveSponsor() {
  captureAndResolveSponsor();
  if (userAddr && sponsorAddr.toLowerCase() === userAddr.toLowerCase()) {
    return ethers.ZeroAddress;
  }
  return sponsorAddr;
}

function toast(m, isWarn = false) {
  if (isWarn) {
    showOkAlert(m, "GHM21 Protocol Notice");
    return;
  }
  const w = $("toastWrap");
  if (!w) return;
  const d = document.createElement("div");
  d.className = "toast-msg";
  d.innerText = m;
  w.appendChild(d);
  setTimeout(() => { if (d.parentNode) d.parentNode.removeChild(d); }, 2400);
}

function setModalStatus(elId, msg = "", mode = "") {
  const el = $(elId);
  if (mode === "warn" && msg) {
    if (el) {
      el.style.display = "none";
      el.innerText = "";
    }
    showOkAlert(msg, "GHM21 Action Required");
    return;
  }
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

function isTaskUrlAlreadyUsed(canonUrl) {
  if (!canonUrl) return false;
  try {
    const localMap = JSON.parse(localStorage.getItem(TASK_URL_KEY) || "{}");
    if (localMap[canonUrl]) return true;
  } catch {}
  if (st.promos && st.promos.length) {
    for (const p of st.promos) {
      const parsed = parseTaskPayload(p.url);
      if (canonicalizeTaskUrl(parsed.postUrl) === canonUrl) return true;
    }
  }
  return false;
}

function recordTaskUrlUsedLocal(canonUrl) {
  if (!canonUrl) return;
  try {
    const localMap = JSON.parse(localStorage.getItem(TASK_URL_KEY) || "{}");
    localMap[canonUrl] = Date.now();
    localStorage.setItem(TASK_URL_KEY, JSON.stringify(localMap));
  } catch {}
}

function loadSavedVerifiersList() {
  try {
    const raw = localStorage.getItem(VER_LIST_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveVerifiersList(list) {
  try { localStorage.setItem(VER_LIST_KEY, JSON.stringify(list)); } catch {}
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

function isConfiguredSocialUrl(u) {
  const s = String(u || "").trim();
  if (!/^https?:\/\/.{5,}/i.test(s)) return false;
  return !PLACEHOLDER_SOCIAL_URLS.has(s.toLowerCase());
}

function applyLiveLinksToDOM() {
  if ($("lohHdrChan")) $("lohHdrChan").innerText = liveLinksCfg.lohChannel;
  if ($("tasksHdrChan")) $("tasksHdrChan").innerText = liveLinksCfg.tasksChannel;
  if ($("footTgLnk") && liveLinksCfg.telegramUrl) $("footTgLnk").href = liveLinksCfg.telegramUrl;

  const setOptSocial = (elId, url) => {
    const el = $(elId);
    if (!el) return;
    if (isConfiguredSocialUrl(url)) {
      el.href = url;
      el.style.display = "inline-flex";
    } else {
      el.style.display = "none";
    }
  };
  setOptSocial("footFbLnk", liveLinksCfg.facebookUrl);
  setOptSocial("footWaLnk", liveLinksCfg.whatsappUrl);
  setOptSocial("footTtLnk", liveLinksCfg.tiktokUrl);
  updateAdAudienceBanner();
}

function populateMonitorLinksInputs() {
  if ($("cfgMainChan") && document.activeElement !== $("cfgMainChan")) $("cfgMainChan").value = liveLinksCfg.mainChannel;
  if ($("cfgLohChan") && document.activeElement !== $("cfgLohChan")) $("cfgLohChan").value = liveLinksCfg.lohChannel;
  if ($("cfgTasksChan") && document.activeElement !== $("cfgTasksChan")) $("cfgTasksChan").value = liveLinksCfg.tasksChannel;
  if ($("cfgTgUrl") && document.activeElement !== $("cfgTgUrl")) $("cfgTgUrl").value = liveLinksCfg.telegramUrl;
  if ($("cfgFbUrl") && document.activeElement !== $("cfgFbUrl")) $("cfgFbUrl").value = isConfiguredSocialUrl(liveLinksCfg.facebookUrl) ? liveLinksCfg.facebookUrl : "";
  if ($("cfgWaUrl") && document.activeElement !== $("cfgWaUrl")) $("cfgWaUrl").value = isConfiguredSocialUrl(liveLinksCfg.whatsappUrl) ? liveLinksCfg.whatsappUrl : "";
  if ($("cfgTtUrl") && document.activeElement !== $("cfgTtUrl")) $("cfgTtUrl").value = isConfiguredSocialUrl(liveLinksCfg.tiktokUrl) ? liveLinksCfg.tiktokUrl : "";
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
      facebookUrl: isConfiguredSocialUrl(p.facebookUrl) ? p.facebookUrl : "",
      whatsappUrl: isConfiguredSocialUrl(p.whatsappUrl) ? p.whatsappUrl : "",
      tiktokUrl: isConfiguredSocialUrl(p.tiktokUrl) ? p.tiktokUrl : "",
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
  try {
    const rawTasks = localStorage.getItem(CUSTOM_TASKS_KEY);
    if (rawTasks) adoptSignedCustomTasksRecord(JSON.parse(rawTasks));
  } catch {}
  applyLiveLinksToDOM();
  applyCustomTasksToDOM();
}

function applyCustomTasksToDOM() {
  for (let s = 1; s <= 5; s++) {
    const customLbl = (customTasksCfg.slotTitles?.[s] || "").trim();
    TASK_SLOT_TITLES[s] = customLbl ? `Task ${s} — ${customLbl.replace(/^Task\s*\d+\s*[-—:]\s*/i, "")}` : DEFAULT_TASK_SLOT_TITLES[s];
  }
  if (customTasksCfg.enabled && customTasksCfg.title) {
    const cSlot = Math.max(1, Math.min(5, Number(customTasksCfg.slot || 5)));
    TASK_SLOT_TITLES[cSlot] = `⚡ Task ${cSlot} (Custom) — ${customTasksCfg.title}`;
  }

  const box = $("customTaskBannerBox");
  if (box) {
    if (customTasksCfg.enabled && customTasksCfg.title) {
      const cSlot = Math.max(1, Math.min(5, Number(customTasksCfg.slot || 5)));
      box.style.display = "block";
      if ($("custTaskTitleTxt")) $("custTaskTitleTxt").innerText = `⚡ ${customTasksCfg.title}`;
      if ($("custTaskSlotTag")) $("custTaskSlotTag").innerText = `Task Slot ${cSlot}`;
      if ($("custTaskDescTxt")) {
        $("custTaskDescTxt").innerText = customTasksCfg.desc || "Complete this special community task and submit your proof link + screenshot below.";
      }
      const lnk = $("custTaskTargetLnk");
      if (lnk) {
        if (customTasksCfg.targetUrl && /^https?:\/\//i.test(customTasksCfg.targetUrl)) {
          lnk.href = customTasksCfg.targetUrl;
          lnk.style.display = "inline-flex";
        } else {
          lnk.style.display = "none";
        }
      }
    } else {
      box.style.display = "none";
    }
  }

  if ($("monCustomTaskBadge")) {
    $("monCustomTaskBadge").innerText = (customTasksCfg.enabled && customTasksCfg.title)
      ? `Custom T${customTasksCfg.slot || 5} Live ✓`
      : "Standard 5";
  }
  syncTaskRotationSelectDOM();
}

function populateMonitorCustomTasksInputs() {
  if ($("cfgCustTaskOn")) $("cfgCustTaskOn").checked = Boolean(customTasksCfg.enabled);
  if ($("cfgCustTaskSlot")) $("cfgCustTaskSlot").value = String(customTasksCfg.slot || 5);
  if ($("cfgCustTaskTitle")) $("cfgCustTaskTitle").value = customTasksCfg.title || "";
  if ($("cfgCustTaskDesc")) $("cfgCustTaskDesc").value = customTasksCfg.desc || "";
  if ($("cfgCustTaskUrl")) $("cfgCustTaskUrl").value = customTasksCfg.targetUrl || "";
  for (let s = 1; s <= 5; s++) {
    const inp = $("cfgSlotTitle" + s);
    if (inp) inp.value = customTasksCfg.slotTitles?.[s] || "";
  }
}

function toggleCustomTasksDrawer() {
  const el = $("monCustomTasksDrawer");
  if (!el) return;
  const open = el.style.display === "none";
  el.style.display = open ? "flex" : "none";
  if (open) populateMonitorCustomTasksInputs();
}

function selectOperatorCustomTask() {
  const cSlot = Math.max(1, Math.min(5, Number(customTasksCfg.slot || 5)));
  const sel = $("promoSlotSel");
  if (sel) {
    if (isPointTaskTurnNow() && Number(st.lockedTaskSlot) === cSlot) {
      toast(`You completed Task ${cSlot} on your previous 24h turn — wait for Charity Mode or rotate another task first!`, true);
      return;
    }
    sel.value = String(cSlot);
    onTaskSlotChange();
    if ($("promoUrlField")) $("promoUrlField").focus();
  }
}

function adoptSignedCustomTasksRecord(rec, expectedOps = "") {
  if (!rec || !rec.payloadStr || !rec.signature) return false;
  try {
    const recovered = ethers.verifyMessage(rec.payloadStr, rec.signature);
    const checkOps = expectedOps || st.ops || ADDR_OPS_STATIC;
    if (checkOps && recovered.toLowerCase() !== checkOps.toLowerCase()) return false;
    const p = JSON.parse(rec.payloadStr);
    if (!p || typeof p !== "object") return false;
    const slotArr = ["", "", "", "", "", ""];
    if (Array.isArray(p.slotTitles)) {
      for (let s = 1; s <= 5; s++) slotArr[s] = String(p.slotTitles[s] || "").trim().slice(0, 65);
    }
    customTasksCfg = {
      enabled: Boolean(p.enabled),
      slot: Math.max(1, Math.min(5, Number(p.slot || 5))),
      title: String(p.title || "").trim().slice(0, 75),
      desc: String(p.desc || "").trim().slice(0, 160),
      targetUrl: /^https?:\/\/.{4,}/i.test(p.targetUrl || "") ? String(p.targetUrl).trim().slice(0, 180) : "",
      slotTitles: slotArr,
      signedPayloadStr: rec.payloadStr,
      signature: rec.signature
    };
    try { localStorage.setItem(CUSTOM_TASKS_KEY, JSON.stringify(rec)); } catch {}
    applyCustomTasksToDOM();
    return true;
  } catch {
    return false;
  }
}

async function saveLiveCustomTasks(btn) {
  if (!userAddr || st.roleCode !== 3) {
    return toast("Connect Operations Wallet to configure Custom Tasks & Task Titles.", true);
  }
  const enabled = Boolean($("cfgCustTaskOn")?.checked);
  const slot = Math.max(1, Math.min(5, Number($("cfgCustTaskSlot")?.value || 5)));
  const title = ($("cfgCustTaskTitle")?.value || "").trim().slice(0, 75);
  const desc = ($("cfgCustTaskDesc")?.value || "").trim().slice(0, 160);
  const targetUrl = ($("cfgCustTaskUrl")?.value || "").trim().slice(0, 180);

  if (enabled && title.length < 3) {
    return toast("Enter a Custom Task Title (at least 3 characters) when enabling the Featured Custom Task.", true);
  }
  if (targetUrl && !/^https?:\/\/.{4,}/i.test(targetUrl)) {
    return toast("Custom Task Target Link must start with https:// (or leave blank).", true);
  }

  const slotTitles = [""];
  for (let s = 1; s <= 5; s++) {
    slotTitles.push(($("cfgSlotTitle" + s)?.value || "").trim().slice(0, 65));
  }

  const s = await getSignerVerified();
  if (!s) return;

  try {
    setBtnStep(btn, "Sign (0 Gas)...");
    const payloadObj = { enabled, slot, title, desc, targetUrl, slotTitles, ts: Date.now() };
    const payloadStr = JSON.stringify(payloadObj);
    const signature = await s.signMessage(payloadStr);

    setBtnStep(btn, "Publishing...");
    const rec = { wallet: userAddr.toLowerCase(), payloadStr, signature };
    adoptSignedCustomTasksRecord(rec, st.ops);

    await fetchJsonWithTimeout("/api/telegram", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "update_custom_tasks", wallet: userAddr, payloadStr, signature })
    }, 5500);

    resetBtnStep(btn, "✓ Saved Live");
    toast(enabled ? `Custom Task live on Slot ${slot}!` : "Task titles updated live!");
  } catch (e) {
    resetBtnStep(btn);
    toast(cleanErr(e), true);
  }
}

function toggleLinksDrawer() {
  const el = $("monLinksDrawer");
  if (!el) return;
  const open = el.style.display === "none";
  el.style.display = open ? "flex" : "none";
  if (open) populateMonitorLinksInputs();
}

async function saveLiveSocialLinks(btn) {
  if (!userAddr || st.roleCode !== 3) {
    return toast("Connect Operations Wallet to update global social & channel links.", true);
  }
  const mainChannel = normalizeChannelTag($("cfgMainChan")?.value, "@GHM21_CHNL");
  const lohChannel = normalizeChannelTag($("cfgLohChan")?.value, "@GHM21_loh");
  const tasksChannel = normalizeChannelTag($("cfgTasksChan")?.value, "@GHM21_tasks");
  const telegramUrl = ($("cfgTgUrl")?.value || "https://t.me/GHM21_CHNL").trim();
  const facebookUrl = ($("cfgFbUrl")?.value || "").trim();
  const whatsappUrl = ($("cfgWaUrl")?.value || "").trim();
  const tiktokUrl = ($("cfgTtUrl")?.value || "").trim();

  if (!/^https?:\/\/.{4,}/i.test(telegramUrl)) return toast("Enter a valid https:// URL for Telegram.", true);
  for (const [lbl, u] of [["Facebook", facebookUrl], ["WhatsApp", whatsappUrl], ["TikTok", tiktokUrl]]) {
    if (u && !/^https?:\/\/.{4,}/i.test(u)) return toast(`Enter a valid https:// URL for ${lbl} (or leave blank to hide).`, true);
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

    if ($("monLinksBadge")) $("monLinksBadge").innerText = "Updated ✓";
    resetBtnStep(btn, "✓ Live Updated");
    toast(`Channels updated (${mainChannel} / ${lohChannel} / ${tasksChannel})`);
  } catch (e) {
    resetBtnStep(btn);
    toast(cleanErr(e), true);
  }
}

async function testTelegramChannelsDiag(btn) {
  setBtnStep(btn, "Checking...");
  setModalStatus("monTgDiagBox", "Testing Telegram Bot & Channel Post permissions...", "");
  try {
    const mainC = normalizeChannelTag($("cfgMainChan")?.value || liveLinksCfg.mainChannel, "@GHM21_CHNL");
    const lohC = normalizeChannelTag($("cfgLohChan")?.value || liveLinksCfg.lohChannel, "@GHM21_loh");
    const tskC = normalizeChannelTag($("cfgTasksChan")?.value || liveLinksCfg.tasksChannel, "@GHM21_tasks");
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
  if ($("adAudienceBanner")) {
    const memDisp = hasSyncedOnce ? st.totalMembers.toLocaleString() : "—";
    $("adAudienceBanner").innerHTML = `Broadcasting live to <b class="green">${memDisp}</b> USDT Members &amp; <b class="cyan">${escapeHtml(liveLinksCfg.mainChannel)}</b>`;
  }
  if ($("adTotalClicksBadge")) {
    $("adTotalClicksBadge").innerText = `${totalAdClicks} Click${totalAdClicks === 1 ? "" : "s"}`;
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
  if ($("adRefillBtn")) {
    $("adRefillBtn").style.display = saved ? "inline-block" : "none";
  }
  if (saved && $("adTextIn") && !$("adTextIn").value && $("adUrlIn") && !$("adUrlIn").value) {
    fillLastSavedAd();
  }
}

function fillLastSavedAd() {
  const saved = loadSavedLastAd();
  if (!saved) return;
  if ($("adPlanSel") && saved.plan !== undefined) $("adPlanSel").value = String(saved.plan);
  if ($("adTextIn")) $("adTextIn").value = saved.text || "";
  if ($("adUrlIn")) $("adUrlIn").value = saved.url || "";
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
      if (res.customTasks) adoptSignedCustomTasksRecord(res.customTasks);
      if (res.adClicks) adClicksMap = res.adClicks;
      if (res.totalAdClicks !== undefined) totalAdClicks = Number(res.totalAdClicks || 0);
      updateAdAudienceBanner();
    }
  } catch {}
}

function launchAlertsBotDeepLink() {
  const startTag = userAddr ? "link_" + userAddr.slice(2, 12).toLowerCase() : "ghm21";
  awaitingBotStartSync = true;
  if (alertsBotUsername) {
    window.open(`https://t.me/${alertsBotUsername}?start=${startTag}`, "_blank", "noopener");
  } else {
    toast("Open 'GHM21 Alerts' on Telegram and tap /start, then return here.");
  }
}

function parseTelegramInput(rawVal) {
  const cleaned = String(rawVal || "").trim().replace(/^ID:/i, "").trim();
  if (!cleaned) return null;
  if (/^\d{5,16}$/.test(cleaned)) {
    return { isNumeric: true, isAltSocial: false, chatId: cleaned, normHandle: "", dispHandle: `ID:${cleaned}` };
  }
  const alt = cleaned.match(/^(x|tw|fb|wa|tt|ig|yt):@?([A-Za-z0-9_.+-]{2,64})$/i);
  if (alt && alt[1] && alt[2]) {
    const plat = alt[1].toLowerCase();
    const usr = alt[2];
    return { isNumeric: false, isAltSocial: true, chatId: "", normHandle: `${plat}:${usr.toLowerCase()}`, dispHandle: `${plat.toUpperCase()}:@${usr}` };
  }
  const m = cleaned.match(/^(?:https?:\/\/(?:t\.me|x\.com|twitter\.com|facebook\.com)\/|@)?([A-Za-z0-9_.]{3,64})$/);
  if (!m || !m[1]) return null;
  const h = m[1].toLowerCase();
  return { isNumeric: false, isAltSocial: false, chatId: "", normHandle: h, dispHandle: `@${m[1]}` };
}

async function saveTelegramProfile(btn) {
  if (!userAddr) return openMod("walletModal");
  const rawVal = ($("tgHandleIn")?.value || "").trim();
  const parsed = parseTelegramInput(rawVal);
  if (!parsed) {
    setModalStatus("dashTgStatus", "Enter a valid Telegram @username (e.g. @username) or numeric Telegram ID (5-16 digits).", "warn");
    return;
  }

  const wLow = userAddr.toLowerCase();
  let { chatId, normHandle, dispHandle } = parsed;

  const reg = loadTgRegistry();
  if (!reg.byWallet) reg.byWallet = {};
  if (!reg.byHandle) reg.byHandle = {};
  if (!reg.byChatId) reg.byChatId = {};

  if (normHandle && reg.byHandle[normHandle] && reg.byHandle[normHandle] !== wLow) {
    setModalStatus("dashTgStatus", "This Telegram @username is already linked to another wallet.", "warn");
    return;
  }
  if (chatId && reg.byChatId[chatId] && reg.byChatId[chatId] !== wLow) {
    setModalStatus("dashTgStatus", "This Telegram Account ID is already linked to another wallet.", "warn");
    return;
  }

  setBtnStep(btn, "Saving...");
  try {
    const look = await fetchJsonWithTimeout("/api/telegram", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "lookup_chat", handle: chatId || dispHandle, wallet: userAddr, sendWelcome: false })
    }, 5000);

    if (look && look.ok === false && look.alreadyBound && look.error) {
      resetBtnStep(btn);
      setModalStatus("dashTgStatus", look.error, "warn");
      return;
    }

    if (look?.chatId) {
      const cStr = String(look.chatId);
      if (reg.byChatId[cStr] && reg.byChatId[cStr] !== wLow) {
        resetBtnStep(btn);
        setModalStatus("dashTgStatus", "This Telegram account is already bound to another wallet.", "warn");
        return;
      }
      chatId = cStr;
      if (look.username && look.username.startsWith("@")) {
        dispHandle = look.username;
        normHandle = look.username.replace(/^@/, "").toLowerCase();
      }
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

    resetBtnStep(btn, "✓ Saved");
    renderModals();
    setModalStatus(
      "dashTgStatus",
      chatId
        ? `Saved (${dispHandle}) ✓ Tap Start ↗ once to ensure GHM21 Alerts DMs are open.`
        : `Saved (${dispHandle}) ✓ Now tap Start ↗ whenever you want to activate GHM21 Alerts.`,
      "ok"
    );
    toast(`Telegram saved (${dispHandle})`);
  } catch {
    resetBtnStep(btn);
  }
}

async function startTelegramBot(btn) {
  if (!userAddr) return openMod("walletModal");
  const typed = ($("tgHandleIn")?.value || "").trim();
  const prof = getUserTgProfile();
  if (typed && (!prof || typed.replace(/^ID:/i, "") !== (prof.handle || "").replace(/^ID:/i, ""))) {
    await saveTelegramProfile(btn);
  }
  launchAlertsBotDeepLink();
}

async function tryAutoSyncBotChatIdOnReturn() {
  if (!awaitingBotStartSync || !userAddr) return;
  const prof = getUserTgProfile();
  if (!prof) { awaitingBotStartSync = false; return; }
  try {
    const look = await fetchJsonWithTimeout("/api/telegram", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "lookup_chat", handle: prof.chatId || prof.handle, wallet: userAddr, sendWelcome: true })
    }, 5000);
    if (look?.ok && look.chatId) {
      const wLow = userAddr.toLowerCase();
      const reg = loadTgRegistry();
      if (!reg.byChatId[look.chatId] || reg.byChatId[look.chatId] === wLow) {
        if (!reg.byWallet[wLow]) reg.byWallet[wLow] = { handle: prof.handle, savedAt: Date.now() };
        reg.byWallet[wLow].chatId = String(look.chatId);
        reg.byChatId[String(look.chatId)] = wLow;
        saveTgRegistry(reg);
        awaitingBotStartSync = false;
        setModalStatus("dashTgStatus", `GHM21 Alerts DMs activated (${prof.handle}) ✓`, "ok");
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

function buildMarqueeDualHtml(innerSegHtml) {
  return `<span class="spot-marquee-seg">${innerSegHtml}</span><span class="spot-marquee-seg" aria-hidden="true">${innerSegHtml}</span>`;
}

function renderSpotlightStrip(animateTransition = false) {
  const strip = $("spotlightStrip");
  const tagEl = $("spotTagEl");
  const el = $("spotLinkEl");
  if (!el) return;
  if (strip) strip.className = "spotlight-strip";

  const rawAd = getCurrentSpotlightAd();
  if (!rawAd) {
    if (tagEl) tagEl.innerHTML = "&#9889; AD";
    const minCost = Number((st.adCosts && st.adCosts[0]) || 0.50).toFixed(2);
    const inviteTxt = `Promote your channel, P2P desk or link to active USDT members — Dual Web + ${liveLinksCfg.mainChannel} Spotlight from $${minCost} — Tap +Ad to broadcast live!`;
    const durSec = Math.max(13, Math.round(inviteTxt.length * 0.14));
    el.style.setProperty("--spot-marquee-dur", `${durSec}s`);
    el.className = "spot-link spot-marquee-track word-tier-default";
    el.innerHTML = buildMarqueeDualHtml(`<span class="spot-words">${escapeHtml(inviteTxt)}</span>`);
    el.href = "#";
  } else {
    const info = parseSpotlightAd(rawAd);
    const totalAds = st.ads.length;
    const posBadge = totalAds > 1 ? ` <span class="spot-rot-cnt">${(adRotIdx % totalAds) + 1}/${totalAds}</span>` : "";
    if (tagEl) {
      const lbl = info.tier >= 4 ? "&#128293; VIP" : (info.tier === 3 ? "&#9889; HOT" : "&#9889; AD");
      tagEl.innerHTML = `${lbl}${posBadge}`;
    }
    const clkCnt = Number(adClicksMap[String(info.id)] || 0);
    const clkTag = clkCnt > 0 ? ` <small class="muted-sm">(${clkCnt} clicks)</small>` : "";
    const segHtml = `<span class="spot-words">${escapeHtml(info.text)}</span>${clkTag} <span class="cyan">&#8599;</span> &nbsp;&bull;&nbsp; <span class="spot-words">${escapeHtml(info.text)}</span>${clkTag} <span class="cyan">&#8599;</span>`;
    const durSec = Math.max(11, Math.round((info.text.length * 2 + 24) * 0.14));
    el.style.setProperty("--spot-marquee-dur", `${durSec}s`);
    el.className = `spot-link spot-marquee-track word-tier-${info.tier}`;
    el.innerHTML = buildMarqueeDualHtml(segHtml);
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
    openMod("adModal");
    return false;
  }
  const info = parseSpotlightAd(rawAd);
  ev.preventDefault();
  const ok = confirm(`Open external community Spotlight link?\n\n${info.cleanUrl}\n\nSafety Tip: Never enter your seed phrase or sign unknown approvals on external sites.`);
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
  let str = String(raw || "");
  let slot = 0;
  const sm = str.match(/^#T([1-5]):/i);
  if (sm) {
    slot = Number(sm[1]);
    str = str.slice(4);
  }
  const parts = str.split("|");
  return {
    slot,
    postUrl: parts[0] || str,
    mediaUrl: parts[1] || ""
  };
}

function isPointTaskTurnNow() {
  const m = st.mem;
  if (!m || !m.registered) return true;
  const lastAt = Number(m.lastTaskAt || 0);
  const now = Math.floor(Date.now() / 1000);
  return lastAt === 0 || now >= lastAt + 24 * 3600;
}

function syncTaskRotationSelectDOM() {
  const sel = $("promoSlotSel");
  if (!sel) return;
  const ptTurn = isPointTaskTurnNow();
  const locked = Number(st.lockedTaskSlot || 0);
  const now = Math.floor(Date.now() / 1000);
  const lastAt = st.mem ? Number(st.mem.lastTaskAt || 0) : 0;

  for (let i = 0; i < sel.options.length; i++) {
    const opt = sel.options[i];
    const sNum = Number(opt.value);
    const baseTitle = TASK_SLOT_TITLES[sNum] || `Task ${sNum}`;
    if (ptTurn && locked === sNum) {
      opt.disabled = true;
      opt.text = `🔒 ${baseTitle} (Completed Last Turn — Rotate Today)`;
    } else if (!ptTurn) {
      opt.disabled = false;
      opt.text = `${baseTitle} (Charity Mode • $1 Tips)`;
    } else {
      opt.disabled = false;
      opt.text = `${baseTitle} (+1 Pt & +24h Active)`;
    }
  }

  if (ptTurn && locked > 0 && Number(sel.value) === locked) {
    const nextOpen = (locked % 5) + 1;
    sel.value = String(nextOpen);
  }

  if ($("tskTurnHdrTxt")) {
    $("tskTurnHdrTxt").innerText = ptTurn
      ? "Compulsory 24h Task (+1 Pt & +24h Green Light)"
      : "Charity / Boost Mode (Open for $1 Peer Tips • 0 Pts)";
  }
  if ($("tskRotationHint")) {
    if (ptTurn) {
      $("tskRotationHint").innerText = locked > 0
        ? `Task ${locked} is locked from your last point turn — pick any of the other 4 tasks for +1 Pt & +24h Green Light!`
        : "Pick any Task (1–5) to earn +1 Task Point & +24h Green Light for Matrix bonuses!";
    } else {
      const remS = Math.max(0, (lastAt + 24 * 3600) - now);
      const rh = Math.floor(remS / 3600), rm = Math.floor((remS % 3600) / 60);
      $("tskRotationHint").innerText = `Next +1 Pt / +24h turn opens in ${rh}h ${rm}m. Any extra task submitted right now shares for Charity & $1 peer tips!`;
    }
  }
}

function onTaskSlotChange() {
  syncTaskRotationSelectDOM();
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
  const lbl = $("promoMediaLbl");
  if (!lbl) return;
  if (!f) {
    lbl.innerText = "📷 Attach Photo / Video";
    return;
  }
  const mb = (f.size / (1024 * 1024)).toFixed(1);
  if (f.size > 7 * 1024 * 1024) {
    toast("Please choose an image or short video clip under 7 MB.", true);
    inp.value = "";
    lbl.innerText = "📷 Attach Photo / Video";
    return;
  }
  const sha = await computeFileSha256(f);
  if (isMediaHashUsedLocal(sha)) {
    toast("Duplicate picture/video detected! Upload a fresh screenshot.", true);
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
  const lbl = $("lohPhotoLbl");
  if (!lbl) return;
  if (!f) {
    lbl.innerText = "📷 Attach Payout Screenshot (Required for Free LOH)";
    return;
  }
  if (f.size > 6 * 1024 * 1024) {
    toast("Please choose a screenshot image under 6 MB.", true);
    inp.value = "";
    lbl.innerText = "📷 Attach Payout Screenshot (Required for Free LOH)";
    return;
  }
  const sha = await computeFileSha256(f);
  if (isMediaHashUsedLocal(sha)) {
    toast("This Letter of Happiness screenshot was already submitted! Attach a fresh payout screenshot.", true);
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
    toast(srv.error, true);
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
    memberRank: Number(cr.memberRank || 0),
    memberCircles: Number(cr.memberCircles || 0),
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
  const val = ($("cardSearchIn")?.value || "").trim();
  if ($("clearSearchBtn")) $("clearSearchBtn").style.display = val.length > 0 ? "inline-flex" : "none";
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
  if ($("cardSearchIn")) $("cardSearchIn").value = "";
  if ($("clearSearchBtn")) $("clearSearchBtn").style.display = "none";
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
  const name = ($("lohHandleIn")?.value || "").trim();
  const country = $("lohCountrySel") ? $("lohCountrySel").value : detectDefaultCountry();
  saveLohProfile(name, country);
  refreshLohAutoText();
}

function getLatestTurnEarnedUsd() {
  if (st.lastCycleEarnedUsd && st.lastCycleEarnedUsd >= 1) return st.lastCycleEarnedUsd;
  const ph = st.mem ? numU(st.mem.circlePh) : 0;
  const rnd = st.mem ? Number(st.mem.circleRound) : 0;
  if (ph >= 20) return rnd === 1 ? (ph * 0.65) : ((ph * st.recommitBps) / 10000);
  const tot = st.acc ? numU(st.acc.totalGhReceived) : 0;
  return tot >= 1 ? tot : 13;
}

function refreshLohAutoText() {
  const earned = getLatestTurnEarnedUsd();
  const dateStr = new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
  if ($("lohEarnedBadge")) $("lohEarnedBadge").innerText = `+$${earned.toFixed(2)} USDT`;
  if ($("lohDateBadge")) $("lohDateBadge").innerText = dateStr;
  if ($("lohMsgIn")) {
    $("lohMsgIn").value = `Received my $${earned.toFixed(2)} USDT GHM21 payout! Code is Law!`;
  }
}

function prepareLohModal() {
  const saved = loadSavedLohProfile();
  const sel = $("lohCountrySel");
  if (sel) {
    sel.value = saved?.country || detectDefaultCountry();
  }
  if ($("lohHandleIn")) {
    if (saved?.name) {
      $("lohHandleIn").value = saved.name;
    } else {
      const tg = getUserTgProfile();
      if (tg?.handle && !tg.handle.startsWith("ID:")) $("lohHandleIn").value = tg.handle;
    }
  }
  refreshLohAutoText();
  setModalStatus("lohModalStatus", "");
}

function isMobileDevice() {
  return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || "");
}

function refreshDetectedWalletBadges() {
  const mob = isMobileDevice();
  const map = {
    metamask: Boolean(findSpecificProvider("metamask")),
    trust: Boolean(findSpecificProvider("trust")),
    tokenpocket: Boolean(findSpecificProvider("tokenpocket")),
    safepal: Boolean(findSpecificProvider("safepal")),
    okx: Boolean(findSpecificProvider("okx")),
    binance: Boolean(findSpecificProvider("binance")),
    imtoken: Boolean(findSpecificProvider("imtoken"))
  };
  Object.keys(map).forEach(k => {
    const el = $("walTag_" + k);
    if (el) el.innerText = map[k] ? "Detected ✓" : (mob ? "Open App ↗" : "BNB Chain");
  });
}

function openCertModalLead() {
  certCanvasMode = "cert";
  openMod("certModal");
}

function openShareWinModal() {
  certCanvasMode = "win";
  openMod("certModal");
}

function setCertCanvasMode(mode) {
  certCanvasMode = mode === "win" ? "win" : "cert";
  if ($("tabCertLead")) $("tabCertLead").classList.toggle("on", certCanvasMode === "cert");
  if ($("tabCertWin")) $("tabCertWin").classList.toggle("on", certCanvasMode === "win");
  if ($("certModalHdrTxt")) {
    $("certModalHdrTxt").innerText = certCanvasMode === "win"
      ? "GHM21 Branded Payout Receipt Card"
      : "Official GHM21 Web3 Certificate";
  }
  drawActiveCardCanvas();
}

function openMod(id) {
  $(id).style.display = "flex";
  if (["dashModal", "teamModal", "tasksModal", "compModal", "vaultModal", "monitorModal"].includes(id)) {
    refreshAll().catch(() => null);
  }
  if (id === "certModal") {
    setModalStatus("certModalStatus", "");
    const saved = loadSavedLohProfile();
    if ($("certNameIn") && $("certNameIn").value === "GHM21 LEADER" && saved?.name) {
      $("certNameIn").value = saved.name.toUpperCase();
    }
    setCertCanvasMode(certCanvasMode);
  }
  if (id === "dashModal") {
    setModalStatus("dashTgStatus", "");
    const prof = getUserTgProfile();
    if (prof && $("tgHandleIn")) {
      $("tgHandleIn").value = (prof.handle || prof.chatId || "").replace(/^ID:/i, "");
    }
    loadPersonalHistory();
  }
  if (id === "lohModal") prepareLohModal();
  if (id === "adModal") { setModalStatus("adModalStatus", ""); syncDynamicPricingDOM(); prepareAdModal(); }
  if (id === "tasksModal") { setModalStatus("taskModalStatus", ""); syncTaskRotationSelectDOM(); }
  if (id === "monitorModal") {
    populateMonitorLinksInputs();
    populateMonitorCustomTasksInputs();
    syncDynamicPricingDOM();
    renderVerifierChips();
  }
  if (id === "walletModal") {
    try { window.dispatchEvent(new Event("eip6963:requestProvider")); } catch {}
    refreshDetectedWalletBadges();
    setTimeout(() => refreshDetectedWalletBadges(), 350);
    $("walSessionBox").style.display = userAddr ? "flex" : "none";
    if ($("walModalAddr")) $("walModalAddr").innerText = userAddr ? sAddr(userAddr) : "—";
  }
}

function closeMod(id) { $(id).style.display = "none"; }

function onMonCompSelectChange(sel) {
  const el = $("customCompDrawer");
  if (el) el.style.display = (sel && sel.value === "custom") ? "block" : "none";
  onCustomCompModeChange();
  onCompDurModeChange();
}

function onCustomCompModeChange() {
  const m = Number($("cfgCompMode")?.value || "2");
  if ($("cfgMaxSpots")) $("cfgMaxSpots").style.display = m === 1 ? "inline-block" : "none";
}

function onCompDurModeChange() {
  const v = $("cfgDurMode")?.value || "72";
  const dt = $("cfgExactDate");
  if (!dt) return;
  dt.style.display = v === "date" ? "inline-block" : "none";
  if (v === "date" && !dt.value) {
    const d = new Date(Date.now() + 72 * 3600 * 1000);
    const pad = n => String(n).padStart(2, "0");
    dt.value = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:00`;
  }
}

function setMonTaskTab(tab) {
  monTaskTab = tab === "audited" ? "audited" : "review";
  if ($("tabTaskRev")) $("tabTaskRev").classList.toggle("on", monTaskTab === "review");
  if ($("tabTaskAud")) $("tabTaskAud").classList.toggle("on", monTaskTab === "audited");
  renderModals();
}

async function startSelectedCompTx(btn) {
  const val = $("monCompSel") ? $("monCompSel").value : "1";
  if (val === "custom") {
    return await startCustomCompTx(btn);
  }
  return await activatePresetComp(Number(val), btn);
}

function copyTxt(t, b) {
  if (navigator.clipboard) navigator.clipboard.writeText(t);
  if (b && b.tagName === "BUTTON") {
    if (!b.dataset.origHtml) b.dataset.origHtml = b.innerHTML;
    b.innerText = "✓";
    setTimeout(() => {
      if (b.dataset.origHtml) {
        b.innerHTML = b.dataset.origHtml;
        delete b.dataset.origHtml;
      }
    }, 900);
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
    if (ev?.detail?.provider && !eip6963Providers.some(x => x.provider === ev.detail.provider)) {
      eip6963Providers.push(ev.detail);
      if ($("walletModal")?.style.display === "flex") refreshDetectedWalletBadges();
    }
  });
  window.addEventListener("ethereum#initialized", () => {
    try { window.dispatchEvent(new Event("eip6963:requestProvider")); } catch {}
    if ($("walletModal")?.style.display === "flex") refreshDetectedWalletBadges();
  }, { once: true });
  window.dispatchEvent(new Event("eip6963:requestProvider"));
} catch {}

function shuffleArrayCopy(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

async function raceFastestRpc(urlList, testFn) {
  const shuffled = shuffleArrayCopy(urlList);
  const probes = shuffled.map(async u => {
    const p = new ethers.JsonRpcProvider(u, CHAIN_ID, { staticNetwork: true, batchMaxCount: 1 });
    const ok = await Promise.race([
      testFn(p),
      new Promise((_, rej) => setTimeout(() => rej(new Error("timeout")), 2500))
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

function isEip1193(obj) {
  return Boolean(obj && typeof obj.request === "function");
}

function findSpecificProvider(kind) {
  if (eip6963Providers.length) {
    const match6963 = eip6963Providers.find(d => {
      const n = `${d.info?.name || ""} ${d.info?.rdns || ""}`.toLowerCase();
      if (kind === "tokenpocket") return n.includes("tokenpocket") || n.includes("tp");
      if (kind === "trust") return n.includes("trust");
      if (kind === "safepal") return n.includes("safepal");
      if (kind === "okx") return n.includes("okx") || n.includes("okex");
      if (kind === "binance") return n.includes("binance");
      if (kind === "imtoken") return n.includes("imtoken");
      if (kind === "metamask") return n.includes("metamask") || n.includes("rabby") || n.includes("brave") || n.includes("opera") || n.includes("frame");
      return false;
    });
    if (isEip1193(match6963?.provider)) return match6963.provider;
  }

  const provArr = Array.isArray(window.ethereum?.providers) ? window.ethereum.providers : [];

  if (kind === "tokenpocket") {
    if (isEip1193(window.tokenpocket?.ethereum)) return window.tokenpocket.ethereum;
    if (isEip1193(window.tokenpocket)) return window.tokenpocket;
    if (isEip1193(window.tp?.ethereum)) return window.tp.ethereum;
    const hit = provArr.find(p => isEip1193(p) && (p.isTokenPocket || p.isTP));
    if (hit) return hit;
    if (isEip1193(window.ethereum) && (window.ethereum.isTokenPocket || window.ethereum.isTP)) return window.ethereum;
  }
  if (kind === "trust") {
    if (isEip1193(window.trustwallet?.Provider)) return window.trustwallet.Provider;
    if (isEip1193(window.trustwallet?.ethereum)) return window.trustwallet.ethereum;
    if (isEip1193(window.trustwallet)) return window.trustwallet;
    const hit = provArr.find(p => isEip1193(p) && (p.isTrust || p.isTrustWallet));
    if (hit) return hit;
    if (isEip1193(window.ethereum) && (window.ethereum.isTrust || window.ethereum.isTrustWallet)) return window.ethereum;
  }
  if (kind === "safepal") {
    if (isEip1193(window.safepalProvider)) return window.safepalProvider;
    if (isEip1193(window.safepal?.ethereum)) return window.safepal.ethereum;
    const hit = provArr.find(p => isEip1193(p) && p.isSafePal);
    if (hit) return hit;
    if (isEip1193(window.ethereum) && window.ethereum.isSafePal) return window.ethereum;
  }
  if (kind === "okx") {
    if (isEip1193(window.okxwallet)) return window.okxwallet;
    if (isEip1193(window.okexchain)) return window.okexchain;
    const hit = provArr.find(p => isEip1193(p) && (p.isOkxWallet || p.isOKExWallet));
    if (hit) return hit;
    if (isEip1193(window.ethereum) && (window.ethereum.isOkxWallet || window.ethereum.isOKExWallet)) return window.ethereum;
  }
  if (kind === "binance") {
    if (isEip1193(window.binancew3w?.ethereum)) return window.binancew3w.ethereum;
    if (isEip1193(window.BinanceChain)) return window.BinanceChain;
    const hit = provArr.find(p => isEip1193(p) && p.isBinance);
    if (hit) return hit;
    if (isEip1193(window.ethereum) && window.ethereum.isBinance) return window.ethereum;
  }
  if (kind === "imtoken") {
    if (isEip1193(window.imToken)) return window.imToken;
    const hit = provArr.find(p => isEip1193(p) && p.isImToken);
    if (hit) return hit;
    if (isEip1193(window.ethereum) && (window.ethereum.isImToken || window.imToken)) return window.ethereum;
  }
  if (kind === "metamask") {
    if (isEip1193(window.rabby)) return window.rabby;
    const hit = provArr.find(p => isEip1193(p) && (p.isMetaMask || p.isRabby || p.isBraveWallet || p.isOpera) && !p.isTokenPocket);
    if (hit) return hit;
    if (isEip1193(window.ethereum) && (window.ethereum.isMetaMask || window.ethereum.isRabby || window.ethereum.isBraveWallet || window.ethereum.isOpera || navigator.userAgent.includes("OPR/") || navigator.userAgent.includes("Edg/"))) {
      return window.ethereum;
    }
  }
  return null;
}

function getAnyActiveProvider() {
  if (isEip1193(rawWal)) return rawWal;
  if (eip6963Providers.length && isEip1193(eip6963Providers[0]?.provider)) return eip6963Providers[0].provider;
  if (Array.isArray(window.ethereum?.providers) && isEip1193(window.ethereum.providers[0])) return window.ethereum.providers[0];
  const candidates = [
    window.tokenpocket?.ethereum,
    window.tokenpocket,
    window.trustwallet?.Provider,
    window.trustwallet,
    window.safepalProvider,
    window.okxwallet,
    window.binancew3w?.ethereum,
    window.BinanceChain,
    window.rabby,
    window.ethereum
  ];
  return candidates.find(isEip1193) || null;
}

async function awaitProviderInjection(kind, maxWaitMs = 850) {
  let p = findSpecificProvider(kind) || (!isMobileDevice() ? getAnyActiveProvider() : null);
  if (p) return p;
  const started = Date.now();
  while (Date.now() - started < maxWaitMs) {
    try { window.dispatchEvent(new Event("eip6963:requestProvider")); } catch {}
    await new Promise(r => setTimeout(r, 85));
    p = findSpecificProvider(kind) || (!isMobileDevice() ? getAnyActiveProvider() : null);
    if (p) return p;
  }
  return null;
}

function buildDappTargetUrlWithRef() {
  try {
    const u = new URL(window.location.href);
    if (!u.searchParams.get("ref")) {
      const savedRef = localStorage.getItem(SAVED_REF_KEY);
      if (savedRef && ethers.isAddress(savedRef)) {
        u.searchParams.set("ref", ethers.getAddress(savedRef));
      }
    }
    return u.toString();
  } catch {
    return window.location.href;
  }
}

function openMobileWalletDeepLink(kind) {
  const fullUrl = buildDappTargetUrlWithRef();
  const encUrl = encodeURIComponent(fullUrl);
  const noProto = fullUrl.replace(/^https?:\/\//i, "");
  let deep = "";

  if (kind === "metamask") {
    deep = `https://metamask.app.link/dapp/${noProto}`;
  } else if (kind === "trust") {
    deep = `https://link.trustwallet.com/open_url?coin_id=20000714&url=${encUrl}`;
  } else if (kind === "tokenpocket") {
    const tpParam = encodeURIComponent(JSON.stringify({ url: fullUrl, chain: "BSC", source: "GHM21" }));
    deep = `tpoutside://pull.activity?param=${tpParam}`;
  } else if (kind === "safepal") {
    deep = `https://link.safepal.io/dapp?url=${encUrl}`;
  } else if (kind === "okx") {
    deep = `okx://wallet/dapp/url?dappUrl=${encUrl}`;
  } else if (kind === "binance") {
    deep = `bnc://app.binance.com/mp/app?appId=Xo4p6Jc2n2&startPagePath=cGFnZXMvYnJvd3Nlci9pbmRleA==&startPageQuery=${encodeURIComponent("url=" + encUrl)}`;
  } else if (kind === "imtoken") {
    deep = `imtokenv2://navigate/DappView?url=${encUrl}`;
  }
  if (deep) {
    window.location.href = deep;
    return true;
  }
  return false;
}

function getInjected(kind) {
  if (kind) {
    const exact = findSpecificProvider(kind);
    if (exact) return exact;
  }
  return getAnyActiveProvider();
}

async function findConnectedProviderMatching(targetAddr) {
  const candidates = [];
  if (rawWal) candidates.push(rawWal);
  const savedKind = localStorage.getItem(WAL_KIND_KEY) || "";
  const byKind = findSpecificProvider(savedKind);
  if (byKind && !candidates.includes(byKind)) candidates.push(byKind);
  eip6963Providers.forEach(d => { if (d?.provider && !candidates.includes(d.provider)) candidates.push(d.provider); });
  if (window.ethereum?.providers?.length) {
    window.ethereum.providers.forEach(p => { if (p && !candidates.includes(p)) candidates.push(p); });
  }
  const fall = getAnyActiveProvider();
  if (fall && !candidates.includes(fall)) candidates.push(fall);

  const want = targetAddr ? targetAddr.toLowerCase() : "";
  for (const p of candidates) {
    try {
      const accs = await p.request({ method: "eth_accounts" });
      if (accs && accs.length) {
        if (!want || accs.some(a => String(a).toLowerCase() === want)) return p;
      }
    } catch {}
  }
  return candidates[0] || null;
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

async function checkWalletSessionAlive() {
  if (!userAddr) return false;
  if (isSessionExpiredByIdle()) {
    silentAutoLogoutSession();
    return false;
  }
  if (rawWal && isEip1193(rawWal)) {
    try {
      const accs = await rawWal.request({ method: "eth_accounts" });
      if (!accs || accs.length === 0) {
        silentAutoLogoutSession();
        return false;
      }
      const cur = ethers.getAddress(accs[0]);
      if (cur.toLowerCase() !== userAddr.toLowerCase()) {
        userAddr = cur;
        try { localStorage.setItem(WAL_ADDR_KEY, userAddr); } catch {}
      }
      return true;
    } catch {}
  }
  return true;
}

async function trySilentWalletRestore() {
  try {
    try { window.dispatchEvent(new Event("eip6963:requestProvider")); } catch {}
    if (localStorage.getItem(WAL_MANUAL_OFF) === "1") return false;
    if (isSessionExpiredByIdle()) {
      try { localStorage.removeItem(WAL_ADDR_KEY); } catch {}
      return false;
    }
    const savedAddr = localStorage.getItem(WAL_ADDR_KEY) || "";
    const p = await findConnectedProviderMatching(savedAddr);
    if (!p) return false;

    const accs = await p.request({ method: "eth_accounts" });
    if (accs && accs.length > 0) {
      rawWal = p;
      const match = savedAddr ? accs.find(a => a.toLowerCase() === savedAddr.toLowerCase()) : accs[0];
      userAddr = ethers.getAddress(match || accs[0]);
      walChain = await getWalChain(p);
      localStorage.setItem(WAL_ADDR_KEY, userAddr);
      markUserActiveNow();
      bindProviderEvents(p);
      captureAndResolveSponsor();
      renderHeaderAndDock();
      checkWalletPledgeGate();
      return true;
    } else if (savedAddr) {
      try { localStorage.removeItem(WAL_ADDR_KEY); } catch {}
    }
  } catch {}
  return false;
}

async function switchChain() {
  const p = await findConnectedProviderMatching(userAddr);
  if (!p) return openMod("walletModal");
  try {
    await p.request({ method: "wallet_switchEthereumChain", params: [{ chainId: CHAIN_HEX }] });
  } catch (e) {
    if (e.code === 4902 || String(e?.message || "").includes("Unrecognized chain")) {
      try {
        await p.request({
          method: "wallet_addEthereumChain",
          params: [{
            chainId: CHAIN_HEX,
            chainName: "BNB Smart Chain",
            nativeCurrency: { name: "BNB", symbol: "BNB", decimals: 18 },
            rpcUrls: ["https://bsc-rpc.publicnode.com"],
            blockExplorerUrls: [EXPLORER_BASE]
          }]
        });
      } catch {}
    }
  }
  walChain = await getWalChain(p);
  renderHeaderAndDock();
}

async function connectWal(kind) {
  markUserActiveNow();
  const p = await awaitProviderInjection(kind, 850);
  if (!p) {
    if (isMobileDevice() && openMobileWalletDeepLink(kind)) {
      return;
    }
    toast("Wallet extension not injected into this tab yet. If TokenPocket / MetaMask is installed in Edge or Chrome, click its toolbar icon once (set Site Access to 'On all sites'), unlock it, and refresh this page.", true);
    return;
  }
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
    markUserActiveNow();
    bindProviderEvents(p);
    captureAndResolveSponsor();
    closeMod("walletModal");
    renderHeaderAndDock();
    checkWalletPledgeGate();
    if (walChain !== CHAIN_ID) await switchChain();
    refreshAll();
    sendAlertsNotification("LOGIN", `🔐 Wallet Connected: <code>${sAddr(userAddr)}</code> on BNB Smart Chain.`);
  } catch (e) {
    toast(cleanErr(e), true);
  }
}

function disconnectWal() {
  userAddr = null;
  rawWal = null;
  walChain = null;
  st.roleCode = 0;
  st.usdtBal = 0;
  st.mem = null;
  st.acc = null;
  try {
    localStorage.removeItem(WAL_ADDR_KEY);
    localStorage.setItem(WAL_MANUAL_OFF, "1");
  } catch {}
  closeMod("walletModal");
  renderAll();
}

async function getSignerVerified() {
  try { window.dispatchEvent(new Event("eip6963:requestProvider")); } catch {}
  const p = await findConnectedProviderMatching(userAddr);
  if (!p) {
    openMod("walletModal");
    return null;
  }
  rawWal = p;
  let accs = [];
  try { accs = await p.request({ method: "eth_accounts" }); } catch {}
  if (!accs || !accs.length) {
    accs = await p.request({ method: "eth_requestAccounts" });
    if (!accs?.length) return null;
  }
  userAddr = ethers.getAddress(accs[0]);
  bindProviderEvents(p);

  walChain = await getWalChain(p);
  if (walChain !== CHAIN_ID) {
    await switchChain();
    walChain = await getWalChain(p);
    if (walChain !== CHAIN_ID) {
      toast("Switch wallet network to BNB Smart Chain (56).", true);
      return null;
    }
  }
  const bp = new ethers.BrowserProvider(p, CHAIN_ID);
  return await bp.getSigner();
}

async function ensureCycleApprove(signer, spender, reqWei, onStatusCb) {
  markUserActiveNow();
  const rp = await getReader();
  const uRead = new ethers.Contract(ADDR_USDT, ABI_USDT, rp);
  const cur = await uRead.allowance(userAddr, spender);
  if (cur < reqWei) {
    const cycleScaled = (reqWei * 30n) / 10n;
    const approveAmt = cycleScaled > MIN_APPROVE_WEI ? cycleScaled : MIN_APPROVE_WEI;
    if (onStatusCb) onStatusCb("Approving...", "Confirm USDT cycle approval in wallet...");
    const uWrite = new ethers.Contract(ADDR_USDT, ABI_USDT, signer);
    let tx;
    try {
      tx = await uWrite.approve(spender, approveAmt);
    } catch (e) {
      if (String(e?.message || "").includes("missing revert data")) {
        tx = await uWrite.approve(spender, approveAmt, { gasLimit: 90000n });
      } else throw e;
    }
    if (onStatusCb) onStatusCb("Syncing...", "Waiting for USDT approval confirmation...");
    await tx.wait();
    for (let w = 0; w < 5; w++) {
      try {
        const chk = await uRead.allowance(userAddr, spender);
        if (chk >= reqWei) break;
      } catch {}
      await new Promise(r => setTimeout(r, 450));
    }
  }
}

const SAFE_FALLBACK_GAS = {
  provideHelp: 420000n,
  recommit1: 360000n,
  recommit2: 360000n,
  loh: 140000n,
  skipLoh: 220000n,
  skipCooldown: 220000n,
  skipAll: 260000n,
  reactivate: 220000n,
  buyPass: 220000n,
  buyWeekPass: 220000n,
  supportProtocol: 220000n,
  submitTask: 320000n,
  claimTaskReward: 240000n,
  tipTask: 240000n,
  buyAd: 300000n,
  joinComp: 300000n,
  claimPrize: 250000n,
  claimManager: 260000n,
  claimBridge: 280000n,
  sweepVault: 180000n,
  systemSweep: 280000n,
  setAuditor: 120000n,
  setVerifier: 120000n,
  updatePricing: 140000n,
  removeAd: 160000n,
  startComp: 320000n,
  endComp: 220000n,
  verifyTask: 260000n
};

function diagnoseProtoRevertHuman(fnName) {
  const now = Math.floor(Date.now() / 1000);
  const m = st.mem;
  if (!st.vaultLocked) return `Vault lock pending — call lockProtocolPermanently(${sAddr(ADDR_PROTOCOL)}) on Vault first.`;
  if (fnName === "joinComp") {
    if (!m?.registered) return "Complete your first Round 1 Provide Help ($20+) to register before joining a Competition.";
    const lastTurn = st.acc ? Number(st.acc.lastTurnAt || 0) : 0;
    if (Number(m.activeCardRef) === 0 && (lastTurn === 0 || now > lastTurn + 14 * 86400)) {
      return "Active participation required: open a circle (or have an active PH/Recommit within the last 14 days) to join a Competition.";
    }
    if (!st.compRound || !st.compRound.active || Number(st.compRound.endsAt) <= now) return "No active Competition round is open right now (click Start in Monitor first).";
    if (st.compProg && Number(st.compProg.roundId) === Number(st.compRound.roundId) && st.compProg.entered) return `You have already joined Competition Round #${Number(st.compRound.roundId)}.`;
    if (Number(st.compRound.mode) === 2 && now + 1800 >= Number(st.compRound.endsAt)) return "Unlimited Rally entries close 30 minutes before the timer ends.";
    if (Number(st.compRound.mode) < 2 && Number(st.compRound.winnersCount) >= Number(st.compRound.maxWinners)) return "All winning spots for this round have already been filled.";
  }
  if (fnName === "claimPrize") {
    return "Prize is not claimable yet (verify 30m task audit buffer, active 14d V3 circle, or wait for Unlimited round timer to end).";
  }
  if (fnName === "claimTaskReward") {
    const tPool = st.vault ? numU(st.vault.taskPool) : 0;
    if (st.taskPoints < 10) return `Collect 10 Task Points first (currently ${st.taskPoints}/10).`;
    if (tPool < 1) return "Task Rewards Vault currently holds less than $1.00 — awaiting Task Vault refill.";
    if (m && Number(m.taskStrikes) > 0) return "Task claim blocked due to task verification strikes on this wallet.";
    if (st.taskTenthAt > 0 && now < st.taskTenthAt + 86400) return "24-hour audit maturity window is still active on your 10th Task Point.";
    return "Ensure you have an active circle (or PH/Recommit within the last 14 days) and no overdue LOH.";
  }
  if (fnName === "claimManager") {
    if (!m || Number(m.rank) < 3) return "Reach Manager (Rank 3) to claim from the 24h Daily Manager Pool.";
    if (!m.v3MgrOk) return "Your V2 Manager badge & L1–L5 Matrix are active! Complete V3 Manager qualification (21 V3 Directs, $20,000 V3 Team Vol, 21 V3 Tasks) to unlock Daily Manager Pool claims.";
    if (Number(m.greenLightUntil) < now) return "Your Green Light is expired — complete a 24h Task or activate a Pass first.";
    const mPool = st.vault ? numU(st.vault.mgrPool) : 0;
    if (mPool < 1) return "Manager Pool requires at least $1.00 USDT to claim.";
    return "You already claimed from the Manager Pool within the last 24 hours (or hit your 2.5x passive cap).";
  }
  if (fnName === "skipLoh" && !m?.pendingLoh) return "No pending Letter of Happiness on this wallet.";
  if (fnName === "skipCooldown") {
    if (m?.pendingLoh) return "Clear your Letter of Happiness first (or tap ⚡ $1.50 All).";
    if (!m || Number(m.cooldownUntil) <= now) return "Your cooldown timer has already finished!";
  }
  if (fnName === "skipAll" && !m?.pendingLoh && (!m || Number(m.cooldownUntil) <= now)) {
    return "Both LOH and cooldown are already clear — you are ready for your next round!";
  }
  if (fnName === "submitTask") {
    return "Task blocked: verify your post URL is unique across all wallets and you rotated to an unlocked Task slot (1–5).";
  }
  if (m?.pendingLoh && ["provideHelp", "recommit1", "recommit2"].includes(fnName)) {
    return "Submit your Letter of Happiness first ($0 Free, $1 Skip, or $1.50 All).";
  }
  if (m && Number(m.cooldownUntil) > now && ["provideHelp", "recommit1", "recommit2"].includes(fnName)) {
    return "Cooldown timer is active (wait for timer or tap Skip $1).";
  }
  if (isZombieDormant(m, now) && ["recommit1", "recommit2"].includes(fnName)) {
    return "Circle was idle >72 hours — tap Unlock ($1 to Vault) first.";
  }
  if (m && Number(m.activeCardRef) > 0 && ["provideHelp", "recommit1", "recommit2"].includes(fnName)) {
    return `Card #${Number(m.activeCardRef)} is currently active on the board.`;
  }
  if (["recommit1", "recommit2"].includes(fnName)) {
    const vRes = st.vault ? numU(st.vault.burnerReady) : 0;
    const lcNeed = st.liveCard ? Math.max(0, st.liveCard.targetUsd - st.liveCard.recUsd) : 0;
    const myRel = m ? (numU(m.circlePh) / 2) : 10;
    if (lcNeed > myRel && vRes < (lcNeed - myRel) + 25) {
      return "Elastic Vault $25 Floor Shield active: awaiting 1 Fresh Round-1 PH (currently rewarded with 17% Instant Closer Rebate + 0m Cooldown!) before releasing this Recommit.";
    }
  }
  return "";
}

async function preSimProto(signer, fnName, args = []) {
  markUserActiveNow();
  const rp = await getReader();
  const iface = new ethers.Interface(ABI_PROTO);
  const data = iface.encodeFunctionData(fnName, args);

  try {
    await rp.call({ to: ADDR_PROTOCOL, from: userAddr, data });
  } catch (simErr) {
    await refreshAll();
    const human = diagnoseProtoRevertHuman(fnName);
    if (human) throw new Error(human);
    throw simErr;
  }

  const rawProto = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTO, signer);
  return new Proxy(rawProto, {
    get(target, prop) {
      if (prop === fnName) {
        return async (...callArgs) => {
          try {
            const est = await target[fnName].estimateGas(...callArgs);
            const padded = (est * 125n) / 100n;
            return await target[fnName](...callArgs, { gasLimit: padded });
          } catch (estErr) {
            const msg = String(estErr?.shortMessage || estErr?.message || estErr);
            if (msg.includes("user rejected") || msg.includes("User denied") || msg.includes("ACTION_REJECTED")) {
              throw estErr;
            }
            const safeGas = SAFE_FALLBACK_GAS[fnName] || 300000n;
            return await target[fnName](...callArgs, { gasLimit: safeGas });
          }
        };
      }
      return target[prop];
    }
  });
}

function isZombieDormant(m, nowSec) {
  if (!m || st.acc?.gate72Ok) return false;
  const cRnd = Number(m.circleRound);
  if ((cRnd !== 1 && cRnd !== 2) || Number(m.activeCardRef) > 0 || m.pendingLoh) return false;
  const rdy = Number(m.readySince || 0);
  if (rdy <= 0) return false;
  const cd = Number(m.cooldownUntil || 0);
  const anchor = cd > rdy ? cd : rdy;
  return nowSec > (anchor + 72 * 3600);
}

function getVaultCeilingOnly() {
  const vRes = st.vault ? numU(st.vault.burnerReady) : 0;
  if (vRes <= 250) return 100;
  let raw = 100;
  if (vRes <= 2500) raw = (vRes * 2) / 5;
  else if (vRes <= 7500) raw = vRes / 3;
  else if (vRes <= 17500) raw = (vRes * 2) / 7;
  else raw = vRes / 4;
  const stepped = Math.floor(raw / 10) * 10;
  return Math.max(100, Math.min(10000, stepped));
}

function requiredVaultForPh(valNum) {
  if (valNum <= 100) return 0;
  if (valNum <= 1000) return Math.ceil(valNum * 2.5);
  if (valNum <= 2500) return Math.ceil(valNum * 3.0);
  if (valNum <= 5000) return Math.ceil(valNum * 3.5);
  return Math.ceil(valNum * 4.0);
}

function validateCustomPh(valNum) {
  const m = st.mem;
  if (!Number.isFinite(valNum) || valNum <= 0) {
    return { ok: false, reason: `Enter PH ($20 – $${st.maxPh.toLocaleString()} in $10s)`, rightTxt: `Min $20` };
  }
  if (valNum < 20) {
    return { ok: false, reason: `Minimum PH is <b>$20</b>`, rightTxt: `Min $20` };
  }
  if (valNum % 10 !== 0) {
    const near = Math.max(20, Math.min(st.maxPh, Math.round(valNum / 10) * 10));
    return { ok: false, reason: `Use <b>$10 multiples</b> (e.g. $${near})`, rightTxt: `$10 Steps` };
  }
  if (valNum > 10000) {
    return { ok: false, reason: `Protocol max ceiling is <b>$10,000</b>`, rightTxt: `Max $10,000` };
  }
  if (valNum > st.maxPh) {
    const vCap = getVaultCeilingOnly();
    const grads = m ? Number(m.completedCircles) : 0;
    if (valNum <= vCap) {
      const needG = valNum > 5000 ? 5 : (valNum > 2500 ? 3 : (valNum > 1000 ? 2 : 1));
      if (grads < needG) {
        return { ok: false, reason: `<b>$${valNum.toLocaleString()}</b> unlocks after <b>${needG} completed circle${needG > 1 ? "s" : ""}</b> (Max $${st.maxPh.toLocaleString()} now)`, rightTxt: `Need ${needG}🎓` };
      }
    }
    const reqV = requiredVaultForPh(valNum);
    return { ok: false, reason: `Max open: <b class="cyan">$${st.maxPh.toLocaleString()}</b> ($${valNum.toLocaleString()} unlocks @ <b>$${reqV.toLocaleString()}</b> Vault)`, rightTxt: `Max $${st.maxPh.toLocaleString()}` };
  }
  return { ok: true, reason: "", rightTxt: "" };
}

function selectAmt(usd) {
  const cRnd = st.mem ? Number(st.mem.circleRound) : 0;
  if (cRnd === 1 || cRnd === 2) return;
  if (usd > st.maxPh) return;
  selUsd = usd;
  customPhRaw = String(usd);
  if ($("customPhIn")) $("customPhIn").value = String(usd);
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
  if (!userAddr) return openMod("walletModal");
  if (!checkWalletPledgeGate()) return;
  if (walChain && walChain !== CHAIN_ID) return await switchChain();

  const m = st.mem;
  if (m && Number(m.activeCardRef) > 0) return;
  if (m?.pendingLoh) return openMod("lohModal");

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
    return toast(check.reason.replace(/<[^>]+>/g, ""), true);
  }
  await doProvideHelpRound1(Number(customPhRaw || selUsd));
}

function resolveClientRoleFallback() {
  if (!userAddr) return 0;
  const uLow = userAddr.toLowerCase();
  if ((st.ops && uLow === st.ops.toLowerCase()) || uLow === ADDR_OPS_STATIC.toLowerCase()) return 3;
  if (st.auditor && st.auditor !== ethers.ZeroAddress && uLow === st.auditor.toLowerCase()) return Math.max(2, st.roleCode);
  return st.roleCode;
}

async function ensureFreshUsdtBalance(minNeeded) {
  if (st.usdtBal >= minNeeded - 0.01) return true;
  if (!userAddr) return false;
  try {
    const rp = await getReader();
    const uRead = new ethers.Contract(ADDR_USDT, ABI_USDT, rp);
    const freshWei = await uRead.balanceOf(userAddr);
    st.usdtBal = numU(freshWei);
    if ($("dshUsdtBal")) $("dshUsdtBal").innerText = `$${st.usdtBal.toFixed(2)}`;
  } catch {}
  return st.usdtBal >= minNeeded - 0.01;
}

async function refreshAll() {
  if (isRefreshing) {
    pendingRefresh = true;
    return;
  }
  isRefreshing = true;
  const queriedUser = userAddr;
  try {
    const rp = await getReader();
    const proto = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTO, rp);
    const vault = new ethers.Contract(ADDR_VAULT, ABI_VAULT, rp);
    const usdt  = new ethers.Contract(ADDR_USDT, ABI_USDT, rp);
    const who = queriedUser || "0x0000000000000000000000000000000000000001";

    const calls = [
      proto.getDashboardSnapshot(who),
      proto.getSingleLineMarketplace(50, ethers.ZeroAddress, 0),
      vault.getVaultBundle(who, 45, 20),
      usdt.balanceOf(ADDR_PROTOCOL)
    ];
    const syncStartMs = Date.now();
    if (queriedUser) {
      calls.push(usdt.balanceOf(queriedUser));
      calls.push(proto.getSingleLineMarketplace(45, queriedUser, 0));
      calls.push(vault.previewUserHub(ADDR_BRIDGE_SRC, queriedUser));
      calls.push(vault.readBridgeProfile(ADDR_BRIDGE_SRC, queriedUser));
    }

    const results = await Promise.allSettled(calls);
    if (Date.now() - syncStartMs > 2800) {
      readProv = null;
    }
    const val = idx => (results[idx] && results[idx].status === "fulfilled") ? results[idx].value : null;

    const snap     = val(0);
    const cardsArr = val(1);
    const vBun     = val(2);
    const pBalWei  = val(3);
    const uBalWei  = queriedUser ? val(4) : null;
    const myCards  = queriedUser ? val(5) : null;
    const uHub     = queriedUser ? val(6) : null;
    const bProf    = queriedUser ? val(7) : null;
    const userChangedMidFlight = (userAddr || "") !== (queriedUser || "");
    if (userChangedMidFlight) pendingRefresh = true;

    if (!snap && !cardsArr) {
      readProv = null;
    }

    st.bridgeSrc = ADDR_BRIDGE_SRC;
    if (pBalWei !== null) st.protoUsdtBal = numU(pBalWei);

    if (snap) {
      hasSyncedOnce = true;
      if (snap.opsWallet && snap.opsWallet !== ethers.ZeroAddress) {
        st.ops = snap.opsWallet;
        loadCachedLiveLinks();
      }
      st.auditor = snap.auditorWallet || ethers.ZeroAddress;
      if (!userChangedMidFlight) {
        st.roleCode = Number(snap.roleCode || 0);
      }
      st.roleCode = resolveClientRoleFallback();
      st.vol = numU(snap.totalVolume);

      const incomingLiveId = Number(snap.liveCardId);
      if (prevLiveCardId > 0 && incomingLiveId > prevLiveCardId) {
        const box = $("phCardBox");
        if (box) {
          box.classList.remove("card-advance-flash");
          void box.offsetWidth;
          box.classList.add("card-advance-flash");
          setTimeout(() => box.classList.remove("card-advance-flash"), 750);
        }
      }
      prevLiveCardId = incomingLiveId;
      st.liveCardId = incomingLiveId;

      st.tailCardId = Number(snap.tailCardId);
      st.cleared = Number(snap.cardsCleared);
      st.totalMembers = Math.max(1, Number(snap.totalMembers || 1));
      st.totalCircles = Number(snap.totalCircles || 0);
      st.totalManagers = Math.max(1, Number(snap.totalManagers || 1));
      st.minPh = 20;
      st.maxPh = Math.max(100, Math.round(numU(snap.unlockedMaxPh)));
      unpackPricingWord(snap.pricingPacked);
      st.recStreak = Number(snap.recStreak || 0);
      st.minNextRelay = 0;
      st.recommitBps = Number(snap.currentRecommitBps) || 7000;
      st.lastAct = Number(snap.lastActivityTime);
      st.safetyActive = Boolean(snap.safetyNetActivated);
      if (!userChangedMidFlight) {
        st.mem = snap.member;
        st.acc = snap.accounting;
        st.isCoord = Boolean(snap.isCoordinator) || st.roleCode > 0;
      }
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

    if (!userChangedMidFlight) {
      if (uBalWei !== null) st.usdtBal = numU(uBalWei);
      if (myCards) st.myOnChainCards = Array.from(myCards).map(cr => mapCardRecord(cr));
      if (uHub) {
        st.bridgeRem = numU(uHub.bridgeRem);
        st.bridgeNextAt = Number(uHub.bridgeNext || 0);
        st.taskPoints = Number(uHub.taskPts || 0);
        st.lockedTaskSlot = Number(uHub.lockedSlot || 0);
        st.taskTenthAt = Number(uHub.taskTenthAt || 0);
        st.totalTaskClaimed = numU(uHub.taskClaimed);
      }
      if (bProf) {
        const brk = Number(bProf.rk || bProf[1] || 0);
        if (brk > 0) {
          st.bridgedRank = brk;
          if (queriedUser) v2RankCache[queriedUser.toLowerCase()] = brk;
        } else if (queriedUser && (!st.mem || Number(st.mem.rank || 0) === 0)) {
          probeV2RankFallback(queriedUser);
        }
      }
    }

    const actEl = $("hdrActTxt");
    if (actEl && hasSyncedOnce) {
      actEl.classList.remove("sync-flash");
      void actEl.offsetWidth;
      actEl.classList.add("sync-flash");
    }
    if ($("dashModal")?.style.display === "flex" && userAddr) {
      syncPersonalHistoryLogs().catch(() => null);
    }

    let rankUpPayload = null;
    if (userAddr && st.mem && st.mem.registered) {
      const uLow = userAddr.toLowerCase();
      const isOpsWal = st.ops && uLow === st.ops.toLowerCase();
      const curRk = Number(st.mem.rank || 0);
      const rkStoreKey = RANK_SEEN_PREF + uLow;
      const prevSeenRaw = localStorage.getItem(rkStoreKey);
      if (prevSeenRaw === null) {
        try { localStorage.setItem(rkStoreKey, String(curRk)); } catch {}
      } else {
        const prevRk = Number(prevSeenRaw);
        if (curRk > prevRk) {
          try { localStorage.setItem(rkStoreKey, String(curRk)); } catch {}
          if (!isOpsWal && (curRk === 2 || curRk === 3)) {
            rankUpPayload = {
              wallet: userAddr,
              rank: curRk,
              directs: Number(st.mem.directs || 0),
              teamVol: st.acc ? Math.round(numU(st.acc.teamVolume)) : 0
            };
          }
        }
      }
    }

    const mSig = `${st.totalMembers}_${Math.floor(st.vol / 500)}_${st.totalCircles}_${rankUpPayload ? rankUpPayload.rank : 0}`;
    if (snap && vBun && (mSig !== lastMilestoneSig || rankUpPayload)) {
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
          rankUp: rankUpPayload,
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
              `💰 <b>1:1 Instant Payout Received!</b>\nCard <b>#${myCleared.cardId} (R${myCleared.round}/3)</b> cleared for <b>+$${gotAmt} USDT</b> directly to your wallet!\nPost your Letter of Happiness (${liveLinksCfg.lohChannel}) or tap $1.50 All to continue.`
            );
          }
        }
      }

      if ($("dashModal")?.style.display === "flex" || st.mem?.pendingLoh) {
        await syncPersonalHistoryLogs();
      }
    }

    saveSnapshotHydration();
    syncStaticAddressLinks();
    renderAll();
  } catch (e) {
    readProv = null;
    logProv = null;
    console.error("Sync err:", e);
  } finally {
    isRefreshing = false;
    if (pendingRefresh) {
      pendingRefresh = false;
      setTimeout(() => refreshAll(), 20);
    }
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
            10: "Vault Donation"
          };
          uStore.items[k] = { kind: kd === 1 || kd === 3 ? "SKIP" : "UTIL", blk: lg.blockNumber, idx, hash: lg.transactionHash, amt: 0, lbl: names[kd] || "Vault Booster", val: `-$${uAmt.toFixed(2)}`, cls: kd >= 8 ? "gold" : "cyan" };
        } else if (p.name === "PoolClaimed" && p.args.member.toLowerCase() === uLow) {
          const kd = Number(p.args.kind);
          const cAmt = numU(p.args.amount);
          const names = { 1: "Manager Daily Pool", 2: "Loyalty Bridge Claim", 3: "10-Point Task Vault Claim", 4: "90d System Sweep", 5: "Competition Prize" };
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
        lnk: `${EXPLORER_BASE}/address/${ADDR_PROTOCOL}`
      });
    }
    const rebNote = c.round === 1 ? ` (+$${(c.phUsd * 0.15).toFixed(2)} Reb)` : "";
    rows.push({
      sortKey: c.cardId * 10 + 1,
      htmlLbl: `<span class="tx-c-tag">${cTag} &bull; ${stageName}</span>Card #${c.cardId}${rebNote}`,
      val: `-$${c.paidUsd.toFixed(2)}`,
      cls: "cyan",
      lnk: `${EXPLORER_BASE}/address/${ADDR_PROTOCOL}`
    });
    return rows;
  }).flat();
  return tagged.sort((a, b) => b.sortKey - a.sortKey);
}

function renderPersonalHistoryDOM() {
  const box = $("myTxHistoryList");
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
    lnk: `${EXPLORER_BASE}/tx/${it.hash}`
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
    return toast(`Vault lock pending on ${sAddr(ADDR_VAULT)}.`, true);
  }
  if (!(await ensureFreshUsdtBalance(phUsd))) {
    return toast(`Insufficient USDT balance in wallet ($${st.usdtBal.toFixed(2)} available, $${phUsd.toFixed(2)} needed).`, true);
  }

  const phWei = ethers.parseUnits(String(phUsd), 18);
  const reb = (phUsd * 0.15).toFixed(2);
  const gh65 = (phUsd * 0.65).toFixed(2);
  const chosenSponsor = getEffectiveSponsor();

  try {
    await ensureCycleApprove(s, ADDR_PROTOCOL, phWei, (btnTxt, subHtml) => setMainBusy(btnTxt, subHtml));
    const proto = await preSimProto(s, "provideHelp", [phWei, chosenSponsor]);

    setMainBusy("Provide Help...", `Confirm <b>$${phUsd}</b> PH (+$${reb} rebate) in wallet...`);
    const tx = await proto.provideHelp(phWei, chosenSponsor);

    setMainBusy("Syncing...", "Waiting for BNB Chain confirmation...");
    await tx.wait();

    isTypingCustomPh = false;
    setMainBusy("✓ Confirmed!", `<b class="green">+$${reb} Rebate sent &bull; Listed GH $${gh65}</b>`);
    sendAlertsNotification("PH", `🟢 <b>Provide Help (R1/3)</b>\nWallet <code>${sAddr(userAddr)}</code> contributed <b>$${phUsd.toFixed(2)} USDT</b> (+$${reb} instant rebate • GH: $${gh65}).`, tx.hash);
    await refreshAll();
    setTimeout(() => clearMainBusy(), 1600);
  } catch (e) {
    clearMainBusy();
    await refreshAll();
    toast(cleanErr(e), true);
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

  if (!(await ensureFreshUsdtBalance(totalPayUsd))) {
    return toast(`Insufficient USDT balance in wallet ($${st.usdtBal.toFixed(2)} available, $${totalPayUsd.toFixed(2)} needed).`, true);
  }

  try {
    await ensureCycleApprove(s, ADDR_PROTOCOL, payWei, (btnTxt, subHtml) => setMainBusy(btnTxt, subHtml));
    const fnName = nextRnd === 2 ? "recommit1" : "recommit2";
    const proto = await preSimProto(s, fnName, []);

    setMainBusy(`Rec ${nextRnd - 1}...`, `Confirm <b>$${totalPayUsd.toFixed(2)}</b> Recommit ${nextRnd - 1} in wallet...`);
    const tx = await proto[fnName]();

    setMainBusy("Syncing...", "Waiting for BNB Chain confirmation...");
    await tx.wait();

    const listGh = ((phUsd * st.recommitBps) / 10000).toFixed(2);
    setMainBusy(`✓ R${nextRnd}/3 Live!`, `<b class="green">Recommit ${nextRnd - 1} listed (GH $${listGh})</b>`);
    sendAlertsNotification("RECOMMIT", `🔄 <b>Recommit ${nextRnd - 1} (R${nextRnd}/3)</b>\nWallet <code>${sAddr(userAddr)}</code> recommitted <b>$${totalPayUsd.toFixed(2)} USDT</b> (Listed GH: $${listGh}).`, tx.hash);
    await refreshAll();
    setTimeout(() => clearMainBusy(), 1600);
  } catch (e) {
    clearMainBusy();
    await refreshAll();
    toast(cleanErr(e), true);
  }
}

async function skipCooldownTx() {
  const s = await getSignerVerified();
  if (!s) return;
  if (!(await ensureFreshUsdtBalance(1))) return toast("Insufficient USDT balance ($1.00 needed to skip cooldown).", true);
  try {
    const w = ethers.parseUnits("1", 18);
    await ensureCycleApprove(s, ADDR_PROTOCOL, w, (btnTxt, subHtml) => setMainBusy(btnTxt, subHtml));
    const p = await preSimProto(s, "skipCooldown", []);
    setMainBusy("Skip ($1)...", "Confirm <b>$1.00 Cooldown Skip</b> in wallet...");
    const tx = await p.skipCooldown();
    setMainBusy("Syncing...", "Waiting for confirmation...");
    await tx.wait();
    setMainBusy("✓ Ready!", `<b class="green">Cooldown cleared!</b>`);
    await refreshAll();
    setTimeout(() => clearMainBusy(), 1300);
  } catch (e) {
    clearMainBusy();
    toast(cleanErr(e), true);
  }
}

async function reactivateTx() {
  const s = await getSignerVerified();
  if (!s) return;
  if (!(await ensureFreshUsdtBalance(1))) return toast("Insufficient USDT balance ($1.00 needed to reactivate).", true);
  try {
    const w = ethers.parseUnits("1", 18);
    await ensureCycleApprove(s, ADDR_PROTOCOL, w, (btnTxt, subHtml) => setMainBusy(btnTxt, subHtml));
    const p = await preSimProto(s, "reactivate", []);
    setMainBusy("Unlock ($1)...", "Confirm <b>$1.00 Circle Reactivation</b> in wallet...");
    const tx = await p.reactivate();
    setMainBusy("Syncing...", "Waiting for confirmation...");
    await tx.wait();
    setMainBusy("✓ Unlocked!", `<b class="green">Circle reactivated!</b>`);
    await refreshAll();
    setTimeout(() => clearMainBusy(), 1300);
  } catch (e) {
    clearMainBusy();
    toast(cleanErr(e), true);
  }
}

function queueOfflineProofForRetry(item) {
  try {
    const raw = localStorage.getItem(QUEUED_PROOFS_KEY);
    const list = raw ? JSON.parse(raw) : [];
    list.push({ ...item, queuedAt: Date.now() });
    while (list.length > 15) list.shift();
    localStorage.setItem(QUEUED_PROOFS_KEY, JSON.stringify(list));
  } catch {}
}

async function freeLohTx(btn) {
  if (!selectedLohFile || !selectedLohHash) {
    setModalStatus("lohModalStatus", "Attach your fresh payout screenshot image first (or tap $1 Skip / $1.50 All).", "warn");
    return;
  }
  if (isMediaHashUsedLocal(selectedLohHash)) {
    setModalStatus("lohModalStatus", "This payout screenshot was already submitted. Attach a fresh screenshot.", "warn");
    return;
  }

  const s = await getSignerVerified(); if (!s) return;
  try {
    const country = $("lohCountrySel") ? $("lohCountrySel").value : "🌍 Global";
    const rawH = ($("lohHandleIn").value || "").trim();
    if (rawH) saveLohProfile(rawH, country);
    const dispName = rawH || sAddr(userAddr);
    const h = `${dispName} • ${country}`.slice(0, 62);
    if (!$("lohMsgIn").value.trim()) refreshLohAutoText();
    const m = ($("lohMsgIn").value || "Received 1:1 payout on GHM21!").trim().slice(0, 275);
    const earned = getLatestTurnEarnedUsd().toFixed(2);

    await preSimProto(s, "loh", [h, m]);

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
      }
    }

    if (!channelDelivered) {
      queueOfflineProofForRetry({ kind: "LOH", wallet: userAddr, handle: h, lohMsg: m, earned, mediaHash: selectedLohHash });
    }
    setBtnStep(btn, "2/2 Verify in Wallet...");
    const p = await preSimProto(s, "loh", [h, m]);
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

    if ($("lohPhotoFile")) $("lohPhotoFile").value = "";
    selectedLohFile = null;
    selectedLohHash = "";
    if ($("lohPhotoLbl")) $("lohPhotoLbl").innerText = "📷 Attach Payout Screenshot (Required for Free LOH)";

    setModalStatus("lohModalStatus", "");
    resetBtnStep(btn);
    closeMod("lohModal");
    toast(channelDelivered ? `Uploaded to ${liveLinksCfg.lohChannel} & Verified!` : "LOH Verified On-Chain!");
    await refreshAll();
  } catch (e) { resetBtnStep(btn); toast(cleanErr(e), true); }
}

async function skipLohTx(btn) {
  const s = await getSignerVerified(); if (!s) return;
  if (!(await ensureFreshUsdtBalance(1))) return toast("Insufficient USDT balance ($1.00 needed).", true);
  try {
    const w = ethers.parseUnits("1", 18);
    await ensureCycleApprove(s, ADDR_PROTOCOL, w, t => setBtnStep(btn, t));
    const p = await preSimProto(s, "skipLoh", []);
    setBtnStep(btn, "$1...");
    const tx = await p.skipLoh();
    setBtnStep(btn, "Syncing...");
    await tx.wait();
    resetBtnStep(btn);
    closeMod("lohModal");
    await refreshAll();
  } catch (e) { resetBtnStep(btn); toast(cleanErr(e), true); }
}

async function skipAllTx(btn) {
  const s = await getSignerVerified(); if (!s) return;
  if (!(await ensureFreshUsdtBalance(1.5))) return toast("Insufficient USDT balance ($1.50 needed).", true);
  try {
    const w = ethers.parseUnits("1.5", 18);
    await ensureCycleApprove(s, ADDR_PROTOCOL, w, t => setBtnStep(btn, t));
    const p = await preSimProto(s, "skipAll", []);
    setBtnStep(btn, "$1.50...");
    const tx = await p.skipAll();
    setBtnStep(btn, "Unlocking...");
    await tx.wait();
    resetBtnStep(btn, "✓ Ready!");
    closeMod("lohModal");
    toast("LOH + 15m Cooldown skipped!");
    await refreshAll();
  } catch (e) { resetBtnStep(btn); toast(cleanErr(e), true); }
}

async function buyPassTx(btn) {
  const s = await getSignerVerified(); if (!s) return;
  if (!(await ensureFreshUsdtBalance(2))) return toast("Insufficient USDT balance ($2.00 needed).", true);
  try {
    const w = ethers.parseUnits("2", 18);
    await ensureCycleApprove(s, ADDR_PROTOCOL, w, t => setBtnStep(btn, t));
    const p = await preSimProto(s, "buyPass", []);
    setBtnStep(btn, "$2...");
    const tx = await p.buyPass();
    setBtnStep(btn, "Syncing...");
    await tx.wait();
    resetBtnStep(btn, "✓ +24h");
    await refreshAll();
  } catch (e) { resetBtnStep(btn); toast(cleanErr(e), true); }
}

async function buyWeekPassTx(btn) {
  const s = await getSignerVerified(); if (!s) return;
  if (!(await ensureFreshUsdtBalance(5))) return toast("Insufficient USDT balance ($5.00 needed).", true);
  try {
    const w = ethers.parseUnits("5", 18);
    await ensureCycleApprove(s, ADDR_PROTOCOL, w, t => setBtnStep(btn, t));
    const p = await preSimProto(s, "buyWeekPass", []);
    setBtnStep(btn, "$5...");
    const tx = await p.buyWeekPass();
    setBtnStep(btn, "Syncing...");
    await tx.wait();
    resetBtnStep(btn, "✓ +7d");
    await refreshAll();
  } catch (e) { resetBtnStep(btn); toast(cleanErr(e), true); }
}

async function supportProtocolTx(btn) {
  const s = await getSignerVerified(); if (!s) return;
  const amtNum = Math.max(1, Math.round(Number($("supportUsdIn")?.value || 5)));
  if (!(await ensureFreshUsdtBalance(amtNum))) return toast(`Insufficient USDT balance ($${amtNum} needed).`, true);
  try {
    const w = ethers.parseUnits(String(amtNum), 18);
    await ensureCycleApprove(s, ADDR_PROTOCOL, w, t => setBtnStep(btn, t));
    const p = await preSimProto(s, "supportProtocol", [w]);
    setBtnStep(btn, `$${amtNum}...`);
    const tx = await p.supportProtocol(w);
    setBtnStep(btn, "Syncing...");
    await tx.wait();
    sendAlertsNotification("SUPPORT", `💚 <b>Community Vault Donation!</b>\n<code>${sAddr(userAddr)}</code> donated <b>+$${amtNum} USDT</b> to strengthen the GHM21 Reserve!`, tx.hash);
    resetBtnStep(btn, "✓ Thank You!");
    toast(`+$${amtNum} Donation confirmed!`);
    await refreshAll();
  } catch (e) { resetBtnStep(btn); toast(cleanErr(e), true); }
}

async function submitPromoTx(btn) {
  if (!userAddr) return openMod("walletModal");
  if (!st.mem?.registered) {
    return toast("Complete your first Round 1 Provide Help ($20+) before submitting tasks.", true);
  }

  let tgProf = getUserTgProfile();
  if (!tgProf || (!tgProf.handle && !tgProf.chatId)) {
    const savedLoh = loadSavedLohProfile();
    if (savedLoh?.name && savedLoh.name.length >= 2) {
      tgProf = { handle: savedLoh.name.startsWith("@") ? savedLoh.name : `@${savedLoh.name}`, chatId: "" };
    } else {
      closeMod("tasksModal");
      openMod("dashModal");
      if ($("tgHandleIn")) $("tgHandleIn").focus();
      setModalStatus("dashTgStatus", "Save your Telegram @username, ID, or social handle (e.g. x:@name or wa:name) here once to submit tasks.", "warn");
      toast("Save your Telegram @username or social handle in Dashboard first.", true);
      return;
    }
  }

  const rawInputUrl = ($("promoUrlField").value || "").trim();
  if (!isDeepPostLink(rawInputUrl)) {
    setModalStatus("taskModalStatus", "Paste the direct link to your post or video (not a bare homepage like facebook.com/).", "warn");
    return;
  }
  const canonUrl = canonicalizeTaskUrl(rawInputUrl);
  if (!canonUrl || isTaskUrlAlreadyUsed(canonUrl)) {
    setModalStatus("taskModalStatus", "Duplicate task link! This post URL has already been submitted and cannot be reused.", "warn");
    toast("Duplicate task link blocked — paste a fresh post link.", true);
    return;
  }

  if (!selectedTaskFile || !selectedTaskHash) {
    setModalStatus("taskModalStatus", "Attach a fresh screenshot picture or short video proof of your post.", "warn");
    return;
  }
  if (isMediaHashUsedLocal(selectedTaskHash)) {
    setModalStatus("taskModalStatus", "Duplicate picture/video detected! Upload a fresh screenshot.", "warn");
    return;
  }

  const chosenSlot = Math.max(1, Math.min(5, Number($("promoSlotSel")?.value || 1)));
  const now = Math.floor(Date.now() / 1000);
  const lastT = Number(st.mem.lastTaskAt || 0);
  const isCommunityBoost = (lastT > 0 && now < lastT + 24 * 3600);
  if (!isCommunityBoost && st.lockedTaskSlot > 0 && chosenSlot === st.lockedTaskSlot) {
    return toast(`Task ${chosenSlot} was completed on your last 24h point turn and is locked — pick any of the other 4 Tasks to rotate!`, true);
  }
  if (isCommunityBoost) {
    const remH = Math.ceil((lastT + 24 * 3600 - now) / 3600);
    if (!confirm(`You already earned your compulsory +24h point within the last 24h (~${remH}h left). Share Task ${chosenSlot} in Charity Mode (eligible for $1 peer tips, 0 extra points)?`)) {
      return;
    }
  }

  const s = await getSignerVerified(); if (!s) return;

  try {
    setBtnStep(btn, "Uploading...");
    setModalStatus("taskModalStatus", `Stripping EXIF metadata & uploading proof to ${liveLinksCfg.tasksChannel}...`, "");
    const packedTask = await compressImageForTelegram(selectedTaskFile, 1280, 0.82);

    const shortSha = selectedTaskHash ? selectedTaskHash.slice(0, 14) : "proof";
    let mediaRef = selectedTaskFile.type.startsWith("video/") ? `vid-${shortSha}` : `img-${shortSha}`;
    const pre = await fetchJsonWithTimeout("/api/telegram", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "upload_task_media",
        postUrl: canonUrl,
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
      setModalStatus("taskModalStatus", pre.error, "warn");
      return toast(pre.error, true);
    }
    if (pre?.mediaRef) mediaRef = pre.mediaRef;

    let payload = `#T${chosenSlot}:${canonUrl}|${mediaRef}`;
    if (payload.length > 346) payload = `#T${chosenSlot}:${canonUrl}`.slice(0, 346);

    const p = await preSimProto(s, "submitTask", [payload]);
    setBtnStep(btn, "Confirming...");
    const tx = await p.submitTask(payload);
    setBtnStep(btn, "Syncing...");
    await tx.wait();

    recordMediaHashUsedLocal(selectedTaskHash, "TASK");
    recordTaskUrlUsedLocal(canonUrl);
    fetchJsonWithTimeout("/api/telegram", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "confirm_task_tx", postUrl: canonUrl, mediaHash: selectedTaskHash })
    }, 4000);

    $("promoUrlField").value = "";
    if ($("promoMediaFile")) $("promoMediaFile").value = "";
    selectedTaskFile = null;
    selectedTaskHash = "";
    if ($("promoMediaLbl")) $("promoMediaLbl").innerText = "📷 Attach Photo / Video";

    const instant = !isCommunityBoost && Number(st.mem.taskStrikes || 0) === 0;
    sendAlertsNotification(
      "TASK",
      isCommunityBoost
        ? `💚 <b>Community Boost Shared to ${liveLinksCfg.tasksChannel}</b>\nEligible for $1 peer tips!\nPost: ${canonUrl}`
        : (instant
          ? `✅ <b>Task Posted to ${liveLinksCfg.tasksChannel} (+24h Green Light Instant!)</b>\nPost: ${canonUrl}`
          : `⏳ <b>Task Sent to ${liveLinksCfg.tasksChannel} for Verifier Review</b>\nPost: ${canonUrl}`),
      tx.hash
    );

    setModalStatus("taskModalStatus", "");
    resetBtnStep(btn, isCommunityBoost ? "✓ Shared" : (instant ? "✓ +24h" : "✓ Sent"));
    await refreshAll();
  } catch (e) {
    resetBtnStep(btn);
    setModalStatus("taskModalStatus", cleanErr(e), "warn");
    toast(cleanErr(e), true);
  }
}

async function claimTaskRewardTx(btn) {
  if (!userAddr) return openMod("walletModal");
  const tPool = st.vault ? numU(st.vault.taskPool) : 0;
  if (st.taskPoints < 10) return toast(`Collect at least 10 Task Points to claim (currently ${st.taskPoints}/10).`, true);
  if (tPool < 1) return toast("Task Rewards Vault currently holds under $1.00 — claim unlocks automatically once funded.", true);
  const now = Math.floor(Date.now() / 1000);
  if (st.taskTenthAt > 0 && now < st.taskTenthAt + 86400) {
    const remH = Math.ceil((st.taskTenthAt + 86400 - now) / 3600);
    return toast(`10th Task Point 24h audit window completes in ~${remH}h.`, true);
  }
  const s = await getSignerVerified(); if (!s) return;
  try {
    const p = await preSimProto(s, "claimTaskReward", []);
    setBtnStep(btn, "Claiming...");
    const tx = await p.claimTaskReward();
    await tx.wait();
    resetBtnStep(btn, "✓ Claimed!");
    toast("10-Point Task Reward claimed directly to your wallet!");
    await refreshAll();
  } catch (e) { resetBtnStep(btn); toast(cleanErr(e), true); }
}

async function tipTx(id, btn) {
  const s = await getSignerVerified(); if (!s) return;
  if (!(await ensureFreshUsdtBalance(1))) return toast("Insufficient USDT balance ($1.00 needed to tip).", true);
  try {
    await ensureCycleApprove(s, ADDR_PROTOCOL, ethers.parseUnits("1", 18), t => setBtnStep(btn, t));
    const p = await preSimProto(s, "tipTask", [id]);
    setBtnStep(btn, "$1...");
    const tx = await p.tipTask(id);
    await tx.wait();
    resetBtnStep(btn, "✓ Tipped");
    await refreshAll();
  } catch (e) { resetBtnStep(btn); toast(cleanErr(e), true); }
}

async function buyAdTx(btn) {
  if (!userAddr) return openMod("walletModal");
  if (!st.mem?.registered) return toast("Complete at least one Round 1 PH ($20+) to publish a Spotlight Ad.", true);
  const plan = Number($("adPlanSel")?.value || "2");
  const text = ($("adTextIn")?.value || "").trim();
  const rawUrl = ($("adUrlIn")?.value || "").trim().replace(/#p[0-4]$/, "");

  const guardErr = validateSpotlightAdGuardrails(text, rawUrl);
  if (guardErr) {
    setModalStatus("adModalStatus", guardErr, "warn");
    return toast(guardErr, true);
  }

  const taggedUrl = (!rawUrl.includes("#") && rawUrl.length <= 176) ? `${rawUrl}#p${plan}` : rawUrl;
  const costStr = AD_PLAN_COSTS[plan] || "2";
  if (!(await ensureFreshUsdtBalance(Number(costStr)))) return toast(`Insufficient USDT balance ($${costStr} needed).`, true);

  const s = await getSignerVerified(); if (!s) return;
  try {
    const w = ethers.parseUnits(costStr, 18);
    await ensureCycleApprove(s, ADDR_PROTOCOL, w, t => setBtnStep(btn, t));
    const p = await preSimProto(s, "buyAd", [plan, text, taggedUrl]);
    setBtnStep(btn, `Publishing ($${costStr})...`);
    const tx = await p.buyAd(plan, text, taggedUrl);
    setBtnStep(btn, "Syncing...");
    await tx.wait();

    const predictedAdId = st.vault ? Number(st.vault.totalAds || 0) : null;
    const tgProf = getUserTgProfile();
    saveLastAd(plan, text, rawUrl);
    $("adTextIn").value = "";
    $("adUrlIn").value = "";
    fetchJsonWithTimeout("/api/telegram", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "broadcast_ad",
        txHash: tx.hash,
        adId: predictedAdId,
        wallet: userAddr,
        chatId: tgProf?.chatId || "",
        tgHandle: tgProf?.handle || "",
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
    closeMod("adModal");
    await refreshAll();
  } catch (e) { resetBtnStep(btn); toast(cleanErr(e), true); }
}

async function removeAdTx(adId, btn) {
  const s = await getSignerVerified(); if (!s) return;
  const targetRaw = (st.ads || []).find(a => Number(a.id) === Number(adId));
  const adInfo = targetRaw ? parseSpotlightAd(targetRaw) : null;
  const reason = prompt("Moderation reason (sent via private Telegram DM to advertiser & removes ad from channel):", "Policy / Content Guardrail Violation");
  if (reason === null) return;
  try {
    setBtnStep(btn, "...");
    const p = await preSimProto(s, "removeAd", [adId]);
    const tx = await p.removeAd(adId);
    await tx.wait();

    fetchJsonWithTimeout("/api/telegram", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "ad_removed",
        adId: Number(adId),
        authorWallet: adInfo?.author || "",
        adText: adInfo?.text || "",
        adUrl: adInfo?.cleanUrl || "",
        reason: reason.trim() || "Removed by GHM21 Moderator",
        txHash: tx.hash,
        mainChannelOverride: liveLinksCfg.mainChannel
      })
    }, 6000);

    resetBtnStep(btn);
    toast(`Ad #${adId} removed & advertiser notified`);
    await refreshAll();
  } catch (e) { resetBtnStep(btn); toast(cleanErr(e), true); }
}

async function compActionTx(btn) {
  const s = await getSignerVerified(); if (!s) return;
  const r = st.compRound, cp = st.compProg;
  if (!r || !r.active) return toast("No active competition right now.", true);
  try {
    const ent = cp && Number(cp.roundId) === Number(r.roundId) && cp.entered;
    const spot = ent ? Number(cp.winRank || 0) : 0;
    const now = Math.floor(Date.now() / 1000);
    const canClaimNow = ent && spot >= 1 && !cp.claimed && (Number(r.mode) < 2 || now >= Number(r.endsAt));

    if (canClaimNow) {
      const p = await preSimProto(s, "claimPrize", []);
      setBtnStep(btn, "Claiming...");
      const tx = await p.claimPrize();
      await tx.wait();
      sendAlertsNotification("COMP_WIN", `🏆 <b>Competition Winner!</b>\n<code>${sAddr(userAddr)}</code> claimed Winner Rank <b>#${spot}</b> prize in Round #${r.roundId}!`, tx.hash);
    } else {
      if (!r.freeEntry) {
        if (!(await ensureFreshUsdtBalance(2))) return toast("Insufficient USDT balance ($2.00 ticket needed).", true);
        const w = ethers.parseUnits("2", 18);
        await ensureCycleApprove(s, ADDR_PROTOCOL, w, t => setBtnStep(btn, t));
      }
      const p = await preSimProto(s, "joinComp", []);
      setBtnStep(btn, r.freeEntry ? "Joining ($0)..." : "Joining ($2)...");
      const tx = await p.joinComp();
      await tx.wait();
      sendAlertsNotification("COMP", `🎟️ Joined Competition Round #${r.roundId} (${r.freeEntry ? "Free Entry" : "$2 Ticket"})!`, tx.hash);
    }
    resetBtnStep(btn, "✓ Done");
    await refreshAll();
  } catch (e) { resetBtnStep(btn); toast(cleanErr(e), true); }
}

async function claimMgrTx(btn) {
  const s = await getSignerVerified(); if (!s) return;
  try {
    const p = await preSimProto(s, "claimManager", []);
    setBtnStep(btn, "Claiming...");
    const tx = await p.claimManager();
    await tx.wait();
    resetBtnStep(btn, "✓ Claimed");
    await refreshAll();
  } catch (e) { resetBtnStep(btn); toast(cleanErr(e), true); }
}

async function claimBridgeTx(btn) {
  const vPool = st.vault ? numU(st.vault.bridgePool) : 0;
  if (st.bridgeRem <= 0) {
    return toast("No remaining V2 Loyalty Bridge balance on this wallet.", true);
  }
  if (vPool < 1) {
    return toast("V2 Loyalty Bridge requires at least $1.00 in the Bridge Pool.", true);
  }
  const now = Math.floor(Date.now() / 1000);
  if (st.bridgeNextAt > now) {
    const remH = Math.ceil((st.bridgeNextAt - now) / 3600);
    return toast(`Next V2 Loyalty Bridge slice unlocks in ~${remH}h (24h claim interval).`, true);
  }
  const s = await getSignerVerified(); if (!s) return;
  try {
    const p = await preSimProto(s, "claimBridge", []);
    setBtnStep(btn, "Claiming...");
    const tx = await p.claimBridge();
    await tx.wait();
    resetBtnStep(btn, "✓ Claimed");
    toast("V2 Loyalty Bridge slice claimed!");
    await refreshAll();
  } catch (e) { resetBtnStep(btn); toast(cleanErr(e), true); }
}

async function clearExcessTx(btn) {
  const s = await getSignerVerified(); if (!s) return;
  try {
    const p = await preSimProto(s, "sweepVault", []);
    setBtnStep(btn, "Sweeping...");
    const tx = await p.sweepVault();
    await tx.wait();
    resetBtnStep(btn, "✓ Synced");
    await refreshAll();
  } catch (e) { resetBtnStep(btn); toast(cleanErr(e), true); }
}

async function systemSweepTx(btn) {
  const s = await getSignerVerified(); if (!s) return;
  if (!confirm("Execute 90-Day Dormancy System Sweep to Operations Wallet?")) return;
  try {
    const p = await preSimProto(s, "systemSweep", []);
    setBtnStep(btn, "Sweeping...");
    const tx = await p.systemSweep();
    await tx.wait();
    resetBtnStep(btn, "✓ Swept");
    await refreshAll();
  } catch (e) { resetBtnStep(btn); toast(cleanErr(e), true); }
}

async function ensureCompSeedAndStart(cfg, totalPrizeUsd, titleStr, btn) {
  const s = await getSignerVerified(); if (!s) return;
  try {
    const availPool = st.vault ? numU(st.vault.compPool) : 0;
    if (availPool < totalPrizeUsd) {
      const shortfall = Math.ceil(totalPrizeUsd - availPool);
      if (!(await ensureFreshUsdtBalance(shortfall))) {
        return toast(`Comp Pool has $${availPool.toFixed(2)} (needs +$${shortfall} USDT in wallet to seed "${titleStr}").`, true);
      }
      if (!confirm(`Competition Pool has $${availPool.toFixed(2)} and needs $${totalPrizeUsd}. Seed $${shortfall} USDT and launch "${titleStr}"?`)) return;
      const fundWei = ethers.parseUnits(String(shortfall), 18);
      await ensureCycleApprove(s, ADDR_VAULT, fundWei, t => setBtnStep(btn, t));
      setBtnStep(btn, `Seeding $${shortfall}...`);
      const vaultWrite = new ethers.Contract(ADDR_VAULT, ABI_VAULT, s);
      let fTx;
      try {
        const est = await vaultWrite.fundVaultPool.estimateGas(3, fundWei);
        fTx = await vaultWrite.fundVaultPool(3, fundWei, { gasLimit: (est * 125n) / 100n });
      } catch {
        fTx = await vaultWrite.fundVaultPool(3, fundWei, { gasLimit: 180000n });
      }
      await fTx.wait();
    }

    const proto = await preSimProto(s, "startComp", [cfg]);
    setBtnStep(btn, "Starting...");
    const tx = await proto.startComp(cfg);
    await tx.wait();

    const modeDesc = cfg.mode === 2 ? "Unlimited Winners Split Pot" : (cfg.mode === 1 ? `Top ${cfg.maxWinners} Instant Finishers` : "Top 3 Podium");
    const entryDesc = cfg.freeEntry ? "$0 Free Entry" : "$2 Ticket (+$1 Pot)";
    fetchJsonWithTimeout("/api/telegram", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "milestone_sync",
        members: st.totalMembers,
        volume: st.vol,
        circles: st.totalCircles,
        vaultUsd: st.vault ? numU(st.vault.burnerReady) : 0,
        eventKey: `comp_start_${tx.hash}`,
        eventHtml: `🏆 <b>NEW GHM21 COMPETITION LIVE!</b>\n\n<b>${escapeHtml(titleStr)}</b> — <b>$${totalPrizeUsd}+ Prize Pool</b> (${modeDesc} • ${entryDesc})!\n🎯 Goal: ${cfg.targetDirects} Directs${numU(cfg.targetTeamVol) > 0 ? " • $" + numU(cfg.targetTeamVol).toFixed(0) + " Vol" : ""} • ${cfg.targetPromos} Tasks`,
        mainChannelOverride: liveLinksCfg.mainChannel
      })
    }, 4500);

    resetBtnStep(btn, "● LIVE");
    toast(`Competition "${titleStr}" is LIVE!`);
    await refreshAll();
  } catch (e) { resetBtnStep(btn); toast(cleanErr(e), true); }
}

async function activatePresetComp(presetIdx, btn) {
  const pr = COMP_PRESETS[presetIdx];
  if (!pr) return;
  const totalPrizeUsd = pr.mode === 0 ? (pr.p1 + pr.p2 + pr.p3) : pr.p1;
  const endTs = Math.floor(Date.now() / 1000) + pr.hrs * 3600;
  const cfg = {
    mode: pr.mode,
    freeEntry: pr.freeEntry,
    maxWinners: pr.maxWinners,
    targetDirects: pr.directs,
    targetTeamVol: ethers.parseUnits(String(pr.vol), 18),
    targetPromos: pr.promos,
    firstPrize: ethers.parseUnits(String(pr.p1), 18),
    secondPrize: ethers.parseUnits(String(pr.p2), 18),
    thirdPrize: ethers.parseUnits(String(pr.p3), 18),
    endsAt: endTs
  };
  await ensureCompSeedAndStart(cfg, totalPrizeUsd, pr.title, btn);
}

async function startCustomCompTx(btn) {
  const mode = Number($("cfgCompMode")?.value || "2");
  const freeEntry = ($("cfgCompEntry")?.value || "free") === "free";
  const maxWinners = mode === 0 ? 3 : (mode === 1 ? Math.max(1, Math.min(500, Number($("cfgMaxSpots")?.value || 20))) : 0);
  const totalPool = Math.max(5, Number($("cfgPoolUsd")?.value || 50));
  const goalDir = Math.max(0, Number($("cfgGoalDir")?.value || 0));
  const goalVol = Math.max(0, Number($("cfgGoalVol")?.value || 0));
  const goalTasks = Math.max(0, Number($("cfgGoalTasks")?.value || 0));

  if (goalDir === 0 && goalVol === 0 && goalTasks === 0) {
    return toast("Set at least 1 Direct, Volume, or Task goal for the competition.", true);
  }

  const durVal = $("cfgDurMode")?.value || "72";
  let endTs = 0;
  const nowSec = Math.floor(Date.now() / 1000);
  if (durVal === "date") {
    const rawDt = $("cfgExactDate")?.value || "";
    const parsedMs = Date.parse(rawDt);
    if (!Number.isFinite(parsedMs)) return toast("Pick a valid end date & time.", true);
    endTs = Math.floor(parsedMs / 1000);
    if (endTs < nowSec + 3700) return toast("End date/time must be at least 1 hour and 5 minutes in the future.", true);
    if (endTs > nowSec + 30 * 86400) return toast("Competition duration cannot exceed 30 days.", true);
  } else {
    endTs = nowSec + Math.max(1, Number(durVal)) * 3600;
  }

  let p1 = totalPool, p2 = 0, p3 = 0;
  if (mode === 0) {
    p1 = Number((totalPool * 0.50).toFixed(2));
    p2 = Number((totalPool * 0.30).toFixed(2));
    p3 = Number((totalPool - p1 - p2).toFixed(2));
  }

  const cfg = {
    mode,
    freeEntry,
    maxWinners,
    targetDirects: goalDir,
    targetTeamVol: ethers.parseUnits(String(goalVol), 18),
    targetPromos: goalTasks,
    firstPrize: ethers.parseUnits(p1.toFixed(2), 18),
    secondPrize: ethers.parseUnits(p2.toFixed(2), 18),
    thirdPrize: ethers.parseUnits(p3.toFixed(2), 18),
    endsAt: endTs
  };
  const titleStr = mode === 2 ? "Unlimited Community Rally" : (mode === 1 ? `Top ${maxWinners} Bounty` : "Custom Podium Sprint");
  await ensureCompSeedAndStart(cfg, totalPool, titleStr, btn);
}

async function verifyPromoTx(id, ok, authorAddr, btn) {
  const s = await getSignerVerified(); if (!s) return;
  const note = ok ? "Confirmed" : (prompt("Short rejection reason (sent via GHM21 Alerts):", "Post link or screenshot invalid") || "Invalid proof");
  try {
    setBtnStep(btn, "...");
    const p = await preSimProto(s, "verifyTask", [id, ok, note]);
    const tx = await p.verifyTask(id, ok, note);
    await tx.wait();

    sendAlertsNotification(
      "TASK_VERIFY",
      ok
        ? `✅ Task #${id} confirmed by Verifier.`
        : `❌ Task #${id} revoked by Verifier (+24h removed).\nReason: ${note}`,
      tx.hash,
      "",
      { targetWallet: authorAddr }
    );

    resetBtnStep(btn);
    await refreshAll();
  } catch (e) { resetBtnStep(btn); toast(cleanErr(e), true); }
}

async function sponsorPoolTx(poolId, btn) {
  const s = await getSignerVerified(); if (!s) return;
  const poolLabels = {
    1: "Elastic Seeker Reserve",
    2: "V2 Loyalty Bridge Pool",
    3: "Competition Marketing Pool",
    4: "Daily Manager Pool",
    5: "10-Point Task Rewards Vault"
  };
  const lbl = poolLabels[poolId] || "Vault Pool";
  const amt = prompt(`Optional USDT amount to add to ${lbl}:`, poolId === 5 ? "25" : "50");
  if (!amt || Number(amt) <= 0) return;
  if (!(await ensureFreshUsdtBalance(Number(amt)))) {
    return toast(`Insufficient USDT balance in wallet ($${st.usdtBal.toFixed(2)} available, $${Number(amt).toFixed(2)} needed).`, true);
  }
  try {
    const w = ethers.parseUnits(String(amt), 18);
    await ensureCycleApprove(s, ADDR_VAULT, w, t => setBtnStep(btn, t));
    setBtnStep(btn, "Funding...");
    const v = new ethers.Contract(ADDR_VAULT, ABI_VAULT, s);
    let tx;
    try {
      const est = await v.fundVaultPool.estimateGas(poolId, w);
      tx = await v.fundVaultPool(poolId, w, { gasLimit: (est * 125n) / 100n });
    } catch {
      tx = await v.fundVaultPool(poolId, w, { gasLimit: 180000n });
    }
    await tx.wait();
    resetBtnStep(btn, "✓ Funded");
    toast(`+$${Number(amt).toFixed(2)} funded into ${lbl}!`);
    await refreshAll();
  } catch (e) { resetBtnStep(btn); toast(cleanErr(e), true); }
}

async function saveOnChainPricingTx(btn) {
  if (!userAddr || st.roleCode !== 3) {
    return toast("Connect Operations Wallet to update Spotlight Ad & Task pricing.", true);
  }
  const vals = [];
  for (let i = 0; i < 5; i++) {
    const v = Number($("cfgAdP" + i)?.value || st.adCosts[i] || 1);
    if (!Number.isFinite(v) || v < 0.1 || v > 500) {
      return toast(`Ad Plan ${i + 1} price must be between $0.10 and $500.00 USDT.`, true);
    }
    vals.push(Math.round(v * 100));
  }
  const tVal = Number($("cfgTaskR10")?.value || st.taskReward10 || 1);
  if (!Number.isFinite(tVal) || tVal < 0.2 || tVal > 50) {
    return toast("10-Point Task Reward must be between $0.20 and $50.00 USDT.", true);
  }
  vals.push(Math.round(tVal * 100));

  let packed = 0n;
  for (let i = 0; i < 6; i++) {
    packed |= (BigInt(vals[i]) << BigInt(i * 32));
  }

  const s = await getSignerVerified(); if (!s) return;
  try {
    const p = await preSimProto(s, "updatePricing", [packed]);
    setBtnStep(btn, "Saving...");
    const tx = await p.updatePricing(packed);
    await tx.wait();
    for (let i = 0; i < 5; i++) { const el = $("cfgAdP" + i); if (el) delete el.dataset.dirty; }
    if ($("cfgTaskR10")) delete $("cfgTaskR10").dataset.dirty;
    resetBtnStep(btn, "✓ Updated!");
    toast("Spotlight Ad & 10-Point Task pricing updated on-chain!");
    await refreshAll();
  } catch (e) { resetBtnStep(btn); toast(cleanErr(e), true); }
}

async function finalizeCompTx(btn) {
  const s = await getSignerVerified(); if (!s) return;
  try {
    const p = await preSimProto(s, "endComp", []);
    setBtnStep(btn, "Ending...");
    const tx = await p.endComp();
    await tx.wait();
    resetBtnStep(btn, "✓ Ended");
    await refreshAll();
  } catch (e) { resetBtnStep(btn); toast(cleanErr(e), true); }
}

function renderVerifierChips() {
  const box = $("verListChips");
  if (!box) return;
  const list = loadSavedVerifiersList();
  if (!list.length) {
    box.style.display = "none";
    box.innerHTML = "";
    return;
  }
  box.style.display = "flex";
  box.innerHTML = list.map(a => `
    <span class="ver-chip" title="${a}">
      ${sAddr(a)}
      ${miniCopyBtnHtml(a)}
      <button type="button" onclick="quickRevokeVerifier('${a}', this)" title="Revoke Task Verifier">&#10005;</button>
    </span>
  `).join("");
}

async function setVerifierRoleTx(active, btn, overrideAddr = "") {
  const s = await getSignerVerified(); if (!s) return;
  const a = (overrideAddr || $("verAddrIn")?.value || "").trim();
  if (!ethers.isAddress(a)) return toast("Enter a valid 0x Task Verifier address.", true);
  const cleanA = ethers.getAddress(a);
  try {
    const p = await preSimProto(s, "setVerifier", [cleanA, active]);
    setBtnStep(btn, "...");
    const tx = await p.setVerifier(cleanA, active);
    await tx.wait();

    let list = loadSavedVerifiersList().filter(x => x.toLowerCase() !== cleanA.toLowerCase());
    if (active) list.push(cleanA);
    saveVerifiersList(list);
    renderVerifierChips();

    resetBtnStep(btn, "✓");
    if ($("verAddrIn") && !overrideAddr) $("verAddrIn").value = "";
    toast(active ? `Task Verifier added (${sAddr(cleanA)})` : `Task Verifier removed (${sAddr(cleanA)})`);
    await refreshAll();
  } catch (e) { resetBtnStep(btn); toast(cleanErr(e), true); }
}

async function quickRevokeVerifier(addr, btn) {
  await setVerifierRoleTx(false, btn, addr);
}

async function rotateAuditorTx(assign, btn) {
  const s = await getSignerVerified(); if (!s) return;
  let target = ethers.ZeroAddress;
  if (assign) {
    const raw = ($("rotAudAddrIn")?.value || "").trim();
    if (!ethers.isAddress(raw)) return toast("Enter a valid 0x Auditor wallet address.", true);
    target = ethers.getAddress(raw);
    if (st.ops && target.toLowerCase() === st.ops.toLowerCase()) {
      return toast("Operations wallet already has permanent full Monitor control — choose a different wallet to rotate as Auditor.", true);
    }
  }
  try {
    const p = await preSimProto(s, "setAuditor", [target]);
    setBtnStep(btn, "...");
    const tx = await p.setAuditor(target);
    await tx.wait();
    resetBtnStep(btn, "✓");
    if ($("rotAudAddrIn")) $("rotAudAddrIn").value = "";
    toast(assign ? `Auditor rotated to ${sAddr(target)}` : "Rotated Auditor cleared");
    await refreshAll();
  } catch (e) { resetBtnStep(btn); toast(cleanErr(e), true); }
}

function cleanErr(err) {
  const r = String(err?.shortMessage || err?.reason || err?.message || err);
  if (r.includes("user rejected") || r.includes("User denied") || r.includes("ACTION_REJECTED")) return "Transaction cancelled in wallet.";
  if (r.includes("LowPool") || r.includes("InsufficientPool")) return "Pool balance is currently below the required minimum ($1.00+).";
  if (r.includes("Denied") || r.includes("UnauthorizedRole") || r.includes("VaultRestricted")) return "Restricted action: verify wallet permissions and Vault lock status.";
  if (r.includes("BadInput") || r.includes("DuplicateTaskLink")) return "Invalid or duplicate input (check unique post link, competition timer, or 24h claim window).";
  if (r.includes("missing revert data") || r.includes("CALL_EXCEPTION") || r.includes("Err") || r.includes("execution reverted")) {
    const now = Math.floor(Date.now() / 1000);
    if (st.mem?.pendingLoh) return "Submit your Letter of Happiness first ($0 Free, $1 Skip, or $1.50 All).";
    if (st.mem && Number(st.mem.cooldownUntil) > now) return "Cooldown timer is active (wait for timer or tap Skip $1).";
    if (isZombieDormant(st.mem, now)) return "Circle was idle >72 hours — tap Unlock ($1 to Vault) first.";
    if (st.mem && Number(st.mem.activeCardRef) > 0) return `Card #${Number(st.mem.activeCardRef)} is currently active in the Single Line.`;
    return "Action blocked by smart contract guard (verify active turn, USDT balance, Green Light status, or role permissions).";
  }
  return r.slice(0, 180);
}

function isCloserBonusActiveNow() {
  const vRes = st.vault ? numU(st.vault.burnerReady) : 0;
  return Boolean(st.recStreak >= 3 || (st.liveCardId > 1 && hasSyncedOnce && vRes < 150));
}

function getGovernorInfo() {
  const maxTxt = `$${st.maxPh.toLocaleString()}`;
  if (isCloserBonusActiveNow() && st.maxPh >= 50) {
    return { label: "+40%", pill: `🔥 17% Rebate ($50+) • $20–${maxTxt}`, hot: true, closer: true };
  }
  return { label: "+40%", pill: `+40% • $20–${maxTxt}`, hot: true, closer: false };
}

function renderHeaderAndDock() {
  const now = Math.floor(Date.now() / 1000);
  const badNet = Boolean(userAddr && walChain && walChain !== CHAIN_ID);

  $("walDot").className = "status-dot" + (userAddr ? (badNet ? " warn" : " live") : "");
  $("walAddrTxt").innerText = userAddr ? sAddr(userAddr) : "Connect";

  const effRole = resolveClientRoleFallback();
  if (effRole !== st.roleCode) st.roleCode = effRole;
  const monBtn = $("monitorNavBtn");
  if (monBtn) {
    monBtn.style.display = effRole > 0 ? "inline-block" : "none";
    monBtn.innerText = effRole === 1 ? "Task Desk" : (effRole === 2 ? "Auditor" : "Monitor");
  }

  if (hasSyncedOnce) {
    $("hdrVolTxt").innerText = `$${st.vol.toLocaleString("en-US", { minimumFractionDigits: st.vol >= 1000 ? 0 : 2, maximumFractionDigits: st.vol >= 1000 ? 0 : 2 })}`;
    $("hdrVaultTxt").innerText = `$${st.vault ? fmtU(st.vault.burnerReady) : "0.00"}`;
    if ($("hdrMembersTxt")) $("hdrMembersTxt").innerText = st.totalMembers.toLocaleString("en-US");
    if (st.lastAct > 0) $("hdrActTxt").innerText = `${Math.max(0, Math.floor((now - st.lastAct) / 60))}m • BNB`;
  }

  const m = st.mem;
  const activeRef = m ? Number(m.activeCardRef) : 0;
  const cRnd = m ? Number(m.circleRound) : 0;
  const cPh = (m && numU(m.circlePh) >= 20) ? Math.round(numU(m.circlePh)) : 20;
  const grads = m ? Number(m.completedCircles) : 0;
  const inCd = Boolean(m && Number(m.cooldownUntil) > now);
  const oweLoh = Boolean(m && m.pendingLoh);
  const dormant72 = isZombieDormant(m, now);
  const isRecommitStage = (activeRef === 0 && (cRnd === 1 || cRnd === 2));

  if (!isRecommitStage && !isTypingCustomPh) {
    if (selUsd < 20 || selUsd > st.maxPh || selUsd % 10 !== 0) {
      selUsd = 20;
    }
    customPhRaw = String(selUsd);
  }
  const typedNum = Number(customPhRaw);
  const dispPh = isRecommitStage ? cPh : (Number.isFinite(typedNum) && typedNum > 0 ? Math.round(typedNum) : selUsd);

  [20, 50, 100].forEach(a => {
    const b = $("amt_" + a);
    if (!b) return;
    const lockedByVault = a > st.maxPh;
    const lockedByCircle = isRecommitStage && a !== cPh;
    b.disabled = Boolean(mainBtnBusyTxt) || activeRef > 0 || lockedByVault || lockedByCircle;
    b.classList.toggle("selected", dispPh === a && (!customPhRaw || Number(customPhRaw) === a));
  });

  const cIn = $("customPhIn");
  const isRound1InputOpen = (!isRecommitStage && activeRef === 0 && !oweLoh && !inCd && !dormant72 && !badNet);
  const phValidation = isRound1InputOpen
    ? validateCustomPh(customPhRaw === "" ? NaN : Number(customPhRaw))
    : { ok: true, reason: "", rightTxt: "" };

  if (cIn) {
    cIn.style.display = isRound1InputOpen ? "inline-block" : "none";
    cIn.disabled = Boolean(mainBtnBusyTxt) || !isRound1InputOpen;
    cIn.max = String(st.maxPh);
    if (!isRound1InputOpen) {
      cIn.value = "";
      cIn.classList.remove("in-warn");
    } else {
      if (document.activeElement !== cIn) {
        cIn.value = customPhRaw;
      }
      cIn.classList.toggle("in-warn", !phValidation.ok);
    }
  }

  const mainBtn = $("mainActionBtn");
  mainBtn.className = "dock-main-btn";

  if (mainBtnBusyTxt) {
    mainBtn.innerText = mainBtnBusyTxt;
    mainBtn.classList.add("busy-state");
    mainBtn.disabled = true;
    if (mainSubBusyHtml) $("phDynamicLine").innerHTML = mainSubBusyHtml;
    return;
  }

  if (badNet) {
    mainBtn.innerText = "Switch BNB";
    mainBtn.classList.add("net-state");
    mainBtn.disabled = false;
    $("phDynamicLine").innerHTML = `Switch wallet to <b>BNB Chain (56)</b>`;
    $("phOpenTxt").innerText = `Chain ${walChain}`;
  } else if (activeRef > 0) {
    mainBtn.innerText = `Card #${activeRef} Live`;
    mainBtn.disabled = true;
    const ahead = Math.max(0, activeRef - st.liveCardId);
    $("phDynamicLine").innerHTML = ahead === 0
      ? `Card <b class="green">#${activeRef}</b> is #1 Seeking Live!`
      : `Card <b class="green">#${activeRef}</b> in Single Line (${ahead} ahead)`;
    $("phOpenTxt").innerText = `R${cRnd}/3 Live`;
  } else if (oweLoh) {
    const earned = getLatestTurnEarnedUsd();
    mainBtn.innerText = "LOH / Skip";
    mainBtn.classList.add("loh-state", "blink");
    mainBtn.disabled = false;
    $("phDynamicLine").innerHTML = `Paid <b class="green">+$${earned.toFixed(2)}</b> &bull; Post LOH ($0)`;
    $("phOpenTxt").innerText = `Skip All $1.50`;
  } else if (inCd) {
    const s = Number(m.cooldownUntil) - now;
    const mm = Math.floor(s / 60), ss = s % 60;
    const tStr = `${mm}m ${ss < 10 ? "0" : ""}${ss}s`;
    mainBtn.innerText = `Skip ($1)`;
    mainBtn.classList.add("cd-skip-state");
    mainBtn.disabled = false;
    $("phDynamicLine").innerHTML = `Cooldown <b class="cyan">${tStr}</b>`;
    $("phOpenTxt").innerText = `Skip $1.00`;
  } else if (dormant72) {
    mainBtn.innerText = `Unlock ($1)`;
    mainBtn.classList.add("cd-skip-state");
    mainBtn.disabled = false;
    $("phDynamicLine").innerHTML = `Idle &gt;72h &bull; Reactivate R${cRnd + 1}/3`;
    $("phOpenTxt").innerText = `$1 to Vault`;
  } else if (isRecommitStage) {
    const nextR = cRnd + 1;
    const recNum = cRnd;
    const base50 = cPh / 2;
    const payTotal = base50 * 1.08;
    const listTarget = (cPh * st.recommitBps) / 10000;
    const gov = getGovernorInfo();

    mainBtn.innerText = `Recommit ${recNum} ($${payTotal % 1 === 0 ? payTotal.toFixed(0) : payTotal.toFixed(2)})`;
    mainBtn.classList.add("recommit-state");
    mainBtn.disabled = false;

    $("phDynamicLine").innerHTML = `R${nextR}/3 &bull; Pay <b>$${payTotal.toFixed(2)}</b> (${gov.label})`;
    $("phOpenTxt").innerText = `GH: $${listTarget.toFixed(2)}`;
  } else {
    if (!phValidation.ok) {
      mainBtn.innerText = `Max $${st.maxPh.toLocaleString()}`;
      mainBtn.disabled = true;
      $("phDynamicLine").innerHTML = phValidation.reason;
      $("phOpenTxt").innerText = phValidation.rightTxt;
    } else {
      const useAmt = Number(customPhRaw || selUsd);
      const closerHit = isCloserBonusActiveNow() && useAmt >= 50;
      const rebPct = closerHit ? 0.17 : 0.15;
      const rebUsd = useAmt * rebPct;
      const list65 = useAmt * 0.65;
      const netProfit = useAmt * (closerHit ? 0.14 : 0.12);
      mainBtn.innerText = closerHit ? "Provide Help (🔥17%)" : "Provide Help";
      mainBtn.disabled = false;
      $("phDynamicLine").innerHTML = closerHit
        ? `🔥 Closer &bull; <b class="gold">+$${rebUsd % 1 === 0 ? rebUsd.toFixed(0) : rebUsd.toFixed(2)} (17%)</b> + 0m CD &bull; GH <b class="green">$${list65 % 1 === 0 ? list65.toFixed(0) : list65.toFixed(2)}</b>`
        : `R1/3 &bull; <b class="cyan">+$${rebUsd % 1 === 0 ? rebUsd.toFixed(0) : rebUsd.toFixed(2)}</b> Rebate &bull; GH <b class="green">$${list65 % 1 === 0 ? list65.toFixed(0) : list65.toFixed(2)}</b>`;
      $("phOpenTxt").innerText = grads > 0 ? `Net +$${netProfit.toFixed(2)} • ${grads}🎓` : `Net +$${netProfit.toFixed(2)}`;
    }
  }
}

function buildSingleCardRowHtml(c, isCompleted) {
  const isVault = c.wallet.toLowerCase() === ADDR_VAULT.toLowerCase();
  const me = userAddr && c.wallet.toLowerCase() === userAddr.toLowerCase();
  const disp = isVault ? "Vault Seed" : sAddr(c.wallet);
  const effCardRank = (me ? Math.max(Number(c.memberRank || 0), getEffectiveUserRank()) : Math.max(Number(c.memberRank || 0), Number(v2RankCache[c.wallet.toLowerCase()] || 0)));
  const statusTagHtml = isVault
    ? `<span class="rnd-tag">GENESIS</span>`
    : getRankSvgBadgeHtml(effCardRank);
  const copyHtml = isVault ? "" : miniCopyBtnHtml(c.wallet);
  const totPh = c.totPhUsd > 0 ? c.totPhUsd : c.paidUsd;
  const totGh = c.totGhUsd;
  const metaTxt = isVault
    ? (isCompleted ? `+$${c.recUsd.toFixed(2)} to Vault` : `72% seeds Elastic Vault`)
    : `PH:$${totPh.toFixed(totPh % 1 === 0 ? 0 : 1)} &bull; GH:$${totGh.toFixed(totGh % 1 === 0 ? 0 : 1)}`;

  return `
    <div class="c-single-line">
      <span class="c-badge">#${c.cardId}</span>
      ${statusTagHtml}
      <span class="addr-copy-grp"><span class="addr-inline${me ? " me" : ""}${isVault ? " ice" : ""}" onclick="copyTxt('${c.wallet}')" title="${c.wallet}">${disp}</span>${copyHtml}</span>
      <span class="card-meta-txt">${metaTxt}</span>
    </div>
  `;
}

function renderMarketplace() {
  const lc = st.liveCard;
  const vRes = st.vault ? numU(st.vault.burnerReady) : 0;
  const gov = getGovernorInfo();

  const badge = $("closerHeaderBadge");
  if (badge) {
    badge.className = `closer-pill${gov.hot ? " hot" : ""}`;
    badge.innerText = gov.pill;
  }

  $("phCardNum").innerText = st.liveCardId;

  if (!lc || lc.cardId === 0) {
    $("phPctLbl").innerText = "";
    $("phInnerRow").innerHTML = `<div class="c-single-line"><span class="c-badge">#${st.liveCardId}</span><span class="muted-xs">Syncing BNB Chain...</span></div><span class="c-right-tag">&mdash;</span>`;
  } else if (lc.cardId === 1 && lc.wallet.toLowerCase() === ADDR_VAULT.toLowerCase() && lc.targetUsd === 0) {
    $("phPctLbl").innerText = "• Genesis";
    $("phInnerRow").innerHTML = `
      ${buildSingleCardRowHtml(lc, false)}
      <span class="c-right-tag">1st PH Opens</span>
    `;
  } else {
    const remSeek = Math.max(0, lc.targetUsd - lc.recUsd);
    const hasStreamed = lc.recUsd > 0.005 && remSeek > 0.005;
    $("phPctLbl").innerText = hasStreamed
      ? `• ${Math.min(99, Math.round((lc.recUsd / lc.targetUsd) * 100))}% Streamed`
      : "• 1:1";
    const seekTag = hasStreamed
      ? `Seeking: $${remSeek.toFixed(2)} <small class="muted-xs">($${lc.recUsd.toFixed(0)}/$${lc.targetUsd.toFixed(0)})</small>`
      : `Seeking: $${lc.targetUsd.toFixed(2)}`;
    $("phInnerRow").innerHTML = `
      ${buildSingleCardRowHtml(lc, false)}
      <span class="c-right-tag">${seekTag}</span>
    `;
  }

  if ($("recTargetTxt")) {
    $("recTargetTxt").innerText = hasSyncedOnce
      ? `$${vRes.toFixed(2)} Ready • 100% 1-Hit Clear`
      : "Syncing Elastic Reserve...";
  }

  const q = ($("cardSearchIn")?.value || "").trim().toLowerCase().replace(/^#/, "");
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
    $("completedCardsStream").innerHTML = `<div class="u-card stepped-faded"><div class="empty-row">${q ? "No matching card found." : "Cleared 1:1 cards appear here."}</div></div>`;
  } else {
    $("completedCardsStream").innerHTML = filtered.slice(0, 60).map(c => {
      const mine = userAddr && c.wallet.toLowerCase() === userAddr.toLowerCase();
      const paidDisp = c.recUsd > 0 ? c.recUsd : c.targetUsd;
      const hashUrl = `${EXPLORER_BASE}/address/${ADDR_PROTOCOL}`;
      return `
        <div class="u-card stepped-faded${mine ? " mine" : ""}">
          ${buildSingleCardRowHtml(c, true)}
          <a href="${hashUrl}" target="_blank" rel="noopener" class="card-status-lnk" title="Verify on BscScan">+$${paidDisp.toFixed(2)} &#8599;</a>
        </div>
      `;
    }).join("");
  }
}

function formatCompEndTime(endsAtSec, nowSec) {
  const rem = Math.max(0, endsAtSec - nowSec);
  const dt = new Date(endsAtSec * 1000);
  const dayStr = dt.toLocaleDateString("en-GB", { weekday: "short", day: "2-digit", month: "short" });
  const hmStr = dt.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  if (rem <= 0) return `Ended (${dayStr} ${hmStr})`;
  const d = Math.floor(rem / 86400);
  const h = Math.floor((rem % 86400) / 3600);
  const m = Math.floor((rem % 3600) / 60);
  const left = d > 0 ? `${d}d ${h}h left` : (h > 0 ? `${h}h ${m}m left` : `${Math.max(1, m)}m left`);
  return `Ends ${dayStr}, ${hmStr} • ${left}`;
}

function renderModals() {
  const now = Math.floor(Date.now() / 1000);
  const m = st.mem, acc = st.acc, v = st.vault;

  $("dshUsdtBal").innerText = `$${st.usdtBal.toFixed(2)}`;
  const totPhVal = acc ? numU(acc.totalPhPaid) : 0;
  const totGhVal = acc ? numU(acc.totalGhReceived) : 0;
  const totRefVal = acc ? numU(acc.totalReferralEarned) : 0;
  $("dshTotPh").innerText = `$${totPhVal.toFixed(2)}`;
  $("dshTotGh").innerText = `$${totGhVal.toFixed(2)}`;

  const cRnd = m ? Number(m.circleRound) : 0;
  const grads = m ? Number(m.completedCircles) : 0;
  const actRef = m ? Number(m.activeCardRef) : 0;
  const nextStageLbl = actRef > 0 ? `R${cRnd}/3 Live` : (cRnd === 0 ? "R1/3" : `R${cRnd + 1}/3`);
  $("dshActiveOwed").innerText = `${nextStageLbl} • ${grads}🎓`;

  if (m?.pendingLoh) $("dshNodeState").innerText = "Pending LOH";
  else if (actRef > 0) $("dshNodeState").innerText = `Card #${actRef} Live`;
  else if (cRnd === 1 || cRnd === 2) $("dshNodeState").innerText = `Ready for Recommit ${cRnd}`;
  else $("dshNodeState").innerText = "Ready for R1/3";

  if ($("dshCardRefBadge")) {
    const cap25 = totPhVal * 2.5;
    const used25 = totGhVal + totRefVal;
    $("dshCardRefBadge").innerText = cap25 > 0 ? `2.5x Cap: $${used25.toFixed(0)}/$${cap25.toFixed(0)}` : `2.5x Cap: $0/$0`;
  }

  const tgProf = getUserTgProfile();
  if ($("tgStatusBadge")) {
    $("tgStatusBadge").className = tgProf ? "tag-green" : "tag-gold";
    $("tgStatusBadge").innerText = tgProf ? (tgProf.chatId ? `${tgProf.handle} • DM Live ✓` : `${tgProf.handle} • Saved ✓`) : "Not Linked";
  }

  const fastStreak = m ? Math.min(3, Number(m.fastStreak || 0)) : 0;
  const freeCdReady = Boolean(m && m.freeCdReady);
  if ($("dshStreakTxt")) {
    $("dshStreakTxt").className = freeCdReady ? "green" : "cyan";
    $("dshStreakTxt").innerText = freeCdReady
      ? "3/3 • Free 0m Cooldown Ready ✓"
      : `${fastStreak}/3 Fast Circles`;
  }
  if ($("dshStreakBadge")) {
    $("dshStreakBadge").className = freeCdReady ? "tag-gold" : "tag-green";
    $("dshStreakBadge").innerText = freeCdReady ? "Shield Armed ⚡" : "<24h Re-Entry";
  }

  const bridgePoolUsd = v ? numU(v.bridgePool) : 0;
  const bridgeGotUsd = acc ? numU(acc.bridgeClaimed) : 0;
  const showBridgeRow = Boolean(userAddr && st.bridgeRem > 0.0001);
  if ($("dshBridgeBox")) {
    $("dshBridgeBox").style.display = showBridgeRow ? "flex" : "none";
  }
  if (showBridgeRow) {
    if ($("dshBridgeRem")) $("dshBridgeRem").innerText = `$${st.bridgeRem.toFixed(2)}`;
    $("dshBridgePool").innerText = `$${bridgePoolUsd.toFixed(2)}`;
    $("dshBridgeGot").innerText = `$${bridgeGotUsd.toFixed(2)}`;
    const waitBridgeSec = Math.max(0, st.bridgeNextAt - now);
    if ($("dshBridgeBtn") && !$("dshBridgeBtn").dataset.orig) {
      if (waitBridgeSec > 0) {
        const wh = Math.ceil(waitBridgeSec / 3600);
        $("dshBridgeBtn").disabled = true;
        $("dshBridgeBtn").innerText = `Next in ${wh}h`;
      } else if (bridgePoolUsd < 1) {
        $("dshBridgeBtn").disabled = true;
        $("dshBridgeBtn").innerText = "Min $1 Pool";
      } else {
        $("dshBridgeBtn").disabled = false;
        $("dshBridgeBtn").innerText = "Claim Bridge";
      }
    }
  }
  renderPersonalHistoryDOM();

  const rNames = ["Member", "Guider", "Leader", "Manager"];
  const rk = getEffectiveUserRank();
  const isV2BridgedPreview = Boolean(rk > 0 && (!m || Number(m.rank || 0) === 0));
  $("tmRankTxt").innerHTML = `<span class="rank-inline-wrap">${getRankSvgBadgeHtml(rk)}<span>${rNames[rk] || "Member"}${isV2BridgedPreview ? " (V2)" : ""}</span></span>`;
  if ($("dshRankPill")) {
    $("dshRankPill").innerHTML = `<span class="rank-inline-wrap">${getRankSvgBadgeHtml(rk)}<span>${rNames[rk] || "Member"}</span></span>`;
  }
  $("tmDirTxt").innerText = m ? Number(m.directs) : 0;
  $("tmVolTxt").innerText = `$${acc ? numU(acc.teamVolume).toFixed(0) : "0"}`;
  $("tmRefEarned").innerText = `$${totRefVal.toFixed(2)}`;
  const gl = m ? Math.max(0, Number(m.greenLightUntil) - now) : 0;
  $("tmGreenTxt").innerText = gl > 0 ? (gl > 3000000 ? "Permanent ✓" : `${Math.floor(gl / 3600)}h ${Math.floor((gl % 3600) / 60)}m`) : "Expired";

  if ($("tmSponsorAddr")) {
    const effRef = getEffectiveSponsor();
    let spDisp = "—";
    activeSponsorResolvedAddr = "";
    if (m && m.registered && m.sponsor && m.sponsor !== ethers.ZeroAddress) {
      activeSponsorResolvedAddr = m.sponsor;
      const isOpsSp = st.ops && m.sponsor.toLowerCase() === st.ops.toLowerCase();
      spDisp = isOpsSp ? `${sAddr(m.sponsor)} (Default)` : sAddr(m.sponsor);
    } else if (effRef !== ethers.ZeroAddress) {
      activeSponsorResolvedAddr = effRef;
      spDisp = `${sAddr(effRef)} (Ready ✓)`;
    } else if (st.ops) {
      activeSponsorResolvedAddr = st.ops;
      spDisp = `${sAddr(st.ops)} (Default)`;
    }
    $("tmSponsorAddr").innerText = spDisp;
    if ($("tmSponsorCopyBtn")) {
      $("tmSponsorCopyBtn").style.display = activeSponsorResolvedAddr ? "inline-flex" : "none";
    }
  }
  if ($("tmParityNote")) {
    const parPh = m && numU(m.parityPh) >= 20 ? `$${numU(m.parityPh).toFixed(0)}` : "$20";
    const cap25 = totPhVal * 2.5;
    const hit25 = cap25 > 0 && (totGhVal + totRefVal) >= cap25;
    $("tmParityNote").innerText = hit25
      ? `Passive 2.5x Cap Reached — Open new PH to expand`
      : `Parity: PH ${parPh} (24h Active Grace) • 10-Hop`;
  }

  syncDynamicPricingDOM();
  syncTaskRotationSelectDOM();

  const maxLv = rk === 0 ? 1 : (rk === 1 ? 2 : (rk === 2 ? 3 : 5));
  for (let i = 1; i <= 5; i++) $("lv" + i).classList.toggle("on", i <= maxLv);
  const orig = window.location.origin && window.location.origin !== "null" ? window.location.origin + window.location.pathname : "https://ghm21.io/";
  $("refLinkField").value = userAddr ? `${orig}?ref=${userAddr}` : `${orig}?ref=`;
  $("tmMgrPool").innerText = `$${v ? fmtU(v.mgrPool) : "0.00"}`;
  const v3MgrUnlocked = Boolean(m && rk === 3 && m.v3MgrOk);
  if ($("tmMgrBtn") && !$("tmMgrBtn").dataset.orig) {
    $("tmMgrBtn").disabled = !(v3MgrUnlocked && gl > 0);
    $("tmMgrBtn").innerText = (rk === 3 && !v3MgrUnlocked) ? "V3 Qualify (21/20k)" : "Claim Daily";
  }

  const taskPoolUsd = v ? numU(v.taskPool) : 0;
  if ($("tskPoolBalTxt")) $("tskPoolBalTxt").innerText = `$${taskPoolUsd.toFixed(2)}`;
  if ($("tskPtsCntTxt")) $("tskPtsCntTxt").innerText = `${st.taskPoints} / 10`;
  if ($("tskTotClaimedTxt")) $("tskTotClaimedTxt").innerText = `$${Number(st.totalTaskClaimed || 0).toFixed(2)}`;
  const claimTBtn = $("claimTaskPtsBtn");
  if (claimTBtn && !claimTBtn.dataset.orig) {
    const maturityRem = st.taskTenthAt > 0 ? Math.max(0, (st.taskTenthAt + 86400) - now) : 0;
    if (st.taskPoints < 10) {
      claimTBtn.disabled = true;
      claimTBtn.innerText = `${st.taskPoints}/10 Pts`;
    } else if (maturityRem > 0) {
      claimTBtn.disabled = true;
      claimTBtn.innerText = `Audit ${Math.ceil(maturityRem / 3600)}h`;
    } else if (taskPoolUsd < 1) {
      claimTBtn.disabled = true;
      claimTBtn.innerText = "Pool < $1";
    } else {
      const estPay = Math.min(st.taskReward10, Math.max(1, taskPoolUsd / 10), taskPoolUsd);
      claimTBtn.disabled = false;
      claimTBtn.innerText = `Claim $${estPay.toFixed(2)}`;
    }
  }

  $("tskVerCnt").innerText = `${m ? Number(m.verifiedPromos) : 0} Verified`;
  $("communityFeedBox").innerHTML = st.promos.length ? st.promos.map(p => {
    const s = Number(p.status);
    const b = (s === 1 || s === 3) ? "✅" : (s === 4 ? "💚" : (s === 2 ? "❌" : "⏳"));
    const parsed = parseTaskPayload(p.url);
    const slotNum = Number(p.taskSlot || parsed.slot || 1);
    const slotPill = `<span class="tx-c-tag">T${slotNum}</span>`;
    const mediaHtml = parsed.mediaUrl && parsed.mediaUrl.startsWith("http")
      ? `<a href="${escapeHtml(parsed.mediaUrl)}" target="_blank" rel="noopener" class="media-pill">&#128247; ${escapeHtml(liveLinksCfg.tasksChannel)} Proof &#8599;</a>`
      : (parsed.mediaUrl ? `<span class="media-pill">&#128247; ${escapeHtml(parsed.mediaUrl)}</span>` : "");
    return `
      <div class="feed-card">
        <div style="min-width:0">
          <b class="addr-copy-grp">${b} ${slotPill}${resolveAuthorRankIcon(p.author)}<span>${sAddr(p.author)}</span>${miniCopyBtnHtml(p.author)}</b>
          <a href="${escapeHtml(parsed.postUrl)}" target="_blank" rel="noopener" style="display:block;color:var(--cyan);max-width:240px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escapeHtml(parsed.postUrl)}</a>
          ${mediaHtml}
        </div>
        <button class="sm-btn cyan" ${s === 2 ? "disabled" : ""} onclick="tipTx(${Number(p.id)}, this)">$1 Tip (${Number(p.tipsCount)})</button>
      </div>
    `;
  }).join("") : `<div class="empty-row">No tasks submitted yet.</div>`;

  const dormant90Unlocked = st.lastAct > 0 && (now >= st.lastAct + 90 * 86400);

  if (v) {
    const cBoth = numU(v.compPool) + numU(v.compEscrow);
    const mOnly = numU(v.mgrPool);
    const bOnly = numU(v.bridgePool);
    const tOnly = numU(v.taskPool);
    $("vltRes").innerText = `$${fmtU(v.burnerReady)}`;
    $("vltCleared").innerText = `$${fmtU(v.totalElasticPaid)}`;
    $("vltWait").innerText = "+40%";
    $("vltSafe").innerText = `$${(cBoth + mOnly + bOnly + tOnly).toFixed(2)}`;
    if ($("vltTaskPool")) $("vltTaskPool").innerText = `$${tOnly.toFixed(2)}`;
    if ($("vltCompBoth")) $("vltCompBoth").innerText = `$${cBoth.toFixed(2)}`;
    if ($("vltMgrOnly")) $("vltMgrOnly").innerText = `$${mOnly.toFixed(2)}`;
    if ($("vltBridgeOnly")) $("vltBridgeOnly").innerText = `$${bOnly.toFixed(2)}`;
    $("vltS1").innerText = `$${fmtU(v.stream1RelayAndFees)}`;
    $("vltS2").innerText = `$${fmtU(v.stream2Matrix)}`;
    $("vltS3").innerText = `$${fmtU(v.stream3Loh)}`;
    $("vltS4").innerText = `$${fmtU(v.stream4PassesTips)}`;
  }
  if ($("vltProtoZeroProof")) {
    const pUsd = Number(st.protoUsdtBal || 0);
    $("vltProtoZeroProof").innerText = pUsd < 0.005
      ? "$0.00 USDT ✓ (Verified Zero-Balance)"
      : `$${pUsd.toFixed(2)} USDT`;
  }

  const cr = st.compRound, cp = st.compProg;
  const cMode = cr ? Number(cr.mode || 0) : 0;
  const cMaxW = cr ? Number(cr.maxWinners || 3) : 3;
  const cWinCnt = cr ? Number(cr.winnersCount || 0) : 0;
  const spotsOpen = cMode === 2 || cWinCnt < cMaxW;
  const compRunning = Boolean(cr && cr.active && Number(cr.endsAt) > now && spotsOpen);

  if (st.roleCode > 0) {
    const isOps = st.roleCode === 3;
    const isAud = st.roleCode === 2;
    const isVerOnly = st.roleCode === 1;

    if ($("monModalTitle")) {
      $("monModalTitle").innerText = isVerOnly
        ? "Task Verification Desk"
        : (isAud ? "System Auditor Panel" : "Operations Monitor & Control Panel");
    }
    if ($("monStatsGrid")) $("monStatsGrid").style.display = isVerOnly ? "none" : "grid";
    if ($("monPoolActionsBox")) $("monPoolActionsBox").style.display = isOps ? "flex" : "none";
    if ($("monCompControlBox")) $("monCompControlBox").style.display = (isOps || isAud) ? "block" : "none";
    if ($("monAdsControlBox")) $("monAdsControlBox").style.display = (isOps || isAud) ? "block" : "none";
    if ($("monOpsOnlyBox")) $("monOpsOnlyBox").style.display = isOps ? "block" : "none";

    if (!isVerOnly) {
      const streamsIn = v ? (numU(v.stream1RelayAndFees) + numU(v.stream2Matrix) + numU(v.stream3Loh) + numU(v.stream4PassesTips)) : 0;
      const paidOut = v ? numU(v.totalElasticPaid) : 0;
      const pendCount = st.promos.filter(p => Number(p.status) === 0 || Number(p.status) === 1).length;
      const totPromosCount = v ? Number(v.totalPromos || st.promos.length) : st.promos.length;

      if ($("monMembersTxt")) $("monMembersTxt").innerText = `${st.totalCircles}🎓 / ${st.totalManagers} Mgr`;
      if ($("monVolStatTxt")) $("monVolStatTxt").innerText = `$${st.vol.toFixed(0)}`;
      $("monCardTxt").innerText = `#${st.liveCardId} / ${st.cleared} (${st.totalCircles}🎓)`;
      $("monResTxt").innerText = `$${v ? fmtU(v.burnerReady) : "0.00"}`;
      if ($("monFlowTxt")) $("monFlowTxt").innerText = `+$${streamsIn.toFixed(0)} / -$${paidOut.toFixed(0)}`;
      $("monWaitTxt").innerText = `$20–$${st.maxPh.toLocaleString()}`;
      $("monCompTxt").innerText = v ? `$${numU(v.compPool).toFixed(0)} / $${numU(v.compEscrow).toFixed(0)} / $${numU(v.mgrPool).toFixed(0)}` : "$0 / $0 / $0";
      if ($("monTaskBrgTxt")) $("monTaskBrgTxt").innerText = v ? `$${numU(v.taskPool).toFixed(2)} / $${numU(v.bridgePool).toFixed(2)}` : "$0.00 / $0.00";
      if ($("monOpsWorkTxt")) $("monOpsWorkTxt").innerText = `${pendCount} Rev (${totPromosCount}) / ${st.ads.length} Ads`;

      if (compRunning) {
        const remS = Math.max(0, Number(cr.endsAt) - now);
        const remH = Math.floor(remS / 3600);
        const entCnt = Number(cr.entrants || 0);
        const mTag = cMode === 2 ? "Unlim" : (cMode === 1 ? `${cWinCnt}/${cMaxW}` : `${cWinCnt}/3`);
        $("monActiveCompBadge").innerText = `R#${Number(cr.roundId)} LIVE (${mTag}) • ${entCnt} In • ${remH}h`;
      } else {
        $("monActiveCompBadge").innerText = "Idle";
      }
      if ($("monStartCompBtn") && !$("monStartCompBtn").dataset.orig) {
        $("monStartCompBtn").disabled = compRunning;
        $("monStartCompBtn").innerText = compRunning ? "● LIVE" : "Start";
      }

      if ($("monSysSweepBtn")) $("monSysSweepBtn").style.display = (isOps && dormant90Unlocked) ? "inline-block" : "none";
      const hasRotAud = Boolean(st.auditor && st.auditor !== ethers.ZeroAddress);
      if ($("curAuditorBadge")) {
        $("curAuditorBadge").innerText = hasRotAud ? sAddr(st.auditor) : "None";
      }
      if ($("curAuditorCopyBtn")) {
        $("curAuditorCopyBtn").style.display = hasRotAud ? "inline-flex" : "none";
      }

      if ($("monAdMetaTxt")) $("monAdMetaTxt").innerText = `${st.ads.length} Live • ${totalAdClicks} Clicks`;
      $("monActiveAdsBox").innerHTML = st.ads.length ? st.ads.map(a => {
        const info = parseSpotlightAd(a);
        return `
          <div class="feed-card">
            <div style="min-width:0">
              <b>#${info.id} [$${info.costTxt} &bull; ${info.remTxt} left &bull; ${Number(adClicksMap[String(info.id)] || 0)} clk] ${escapeHtml(info.text)}</b>
              <small class="muted-sm" style="display:block">By <span class="addr-copy-grp">${sAddr(info.author)}${miniCopyBtnHtml(info.author)}</span> &bull; <a href="${escapeHtml(info.cleanUrl)}" target="_blank" rel="noopener" style="color:var(--cyan)">${escapeHtml(info.cleanUrl)}</a></small>
            </div>
            <button class="sm-btn cyan" onclick="removeAdTx(${info.id}, this)" title="Remove Ad">&#10005;</button>
          </div>
        `;
      }).join("") : `<div class="empty-row">No active Spotlight ads</div>`;
    }

    const reviewList = st.promos.filter(p => Number(p.status) === 0 || Number(p.status) === 1);
    const auditedList = st.promos.filter(p => Number(p.status) === 2 || Number(p.status) === 3);
    if ($("tabTaskRev")) $("tabTaskRev").innerText = `Needs Review (${reviewList.length})`;
    if ($("tabTaskAud")) $("tabTaskAud").innerText = `Audited (${auditedList.length})`;

    const activeTaskList = monTaskTab === "audited" ? auditedList : reviewList;
    $("monPendingPromos").innerHTML = activeTaskList.length ? activeTaskList.map(p => {
      const sCode = Number(p.status);
      const parsed = parseTaskPayload(p.url);
      const mediaLnk = parsed.mediaUrl && parsed.mediaUrl.startsWith("http")
        ? `<a href="${escapeHtml(parsed.mediaUrl)}" target="_blank" rel="noopener" class="media-pill">&#128247; Proof &#8599;</a>`
        : "";

      if (monTaskTab === "audited") {
        const verAddr = p.verifier && p.verifier !== ethers.ZeroAddress ? p.verifier : "";
        const isOpsVer = verAddr && st.ops && verAddr.toLowerCase() === st.ops.toLowerCase();
        const verLabel = verAddr ? (isOpsVer ? `Ops (${sAddr(verAddr)})` : sAddr(verAddr)) : "Verifier";
        const auditBadge = sCode === 3
          ? `<span class="addr-copy-grp"><span class="tag-green" title="${verAddr}">&#10003; By ${verLabel}</span>${verAddr ? miniCopyBtnHtml(verAddr) : ""}</span>`
          : `<span class="addr-copy-grp"><span class="tag-gold" style="color:var(--red)" title="${verAddr}">&#10005; By ${verLabel}</span>${verAddr ? miniCopyBtnHtml(verAddr) : ""}</span>`;
        return `
          <div class="feed-card">
            <div style="min-width:0">
              <b class="addr-copy-grp">#${Number(p.id)} ${sAddr(p.author)}${miniCopyBtnHtml(p.author)}</b>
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
            <b class="addr-copy-grp">#${Number(p.id)} ${sAddr(p.author)}${miniCopyBtnHtml(p.author)} (${stTag})</b>
            <a href="${escapeHtml(parsed.postUrl)}" target="_blank" rel="noopener" style="display:block;color:var(--cyan);max-width:215px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escapeHtml(parsed.postUrl)}</a>
            ${mediaLnk}
          </div>
          <div class="copy-bar">
            <button class="sm-btn" onclick="verifyPromoTx(${Number(p.id)},true,'${p.author}',this)" title="Confirm">&#10003;</button>
            <button class="sm-btn cyan" onclick="verifyPromoTx(${Number(p.id)},false,'${p.author}',this)" title="Revoke +24h">&#10005;</button>
          </div>
        </div>
      `;
    }).join("") : `<div class="empty-row">${monTaskTab === "audited" ? "No audited tasks yet" : "All tasks reviewed"}</div>`;
  }

  if (cr && Number(cr.roundId) > 0) {
    if ($("cmpBoxesRow")) $("cmpBoxesRow").style.display = "grid";
    if ($("cmpEndBanner")) {
      $("cmpEndBanner").style.display = "block";
      $("cmpEndBanner").innerText = formatCompEndTime(Number(cr.endsAt), now);
    }
    const entryTag = cr.freeEntry ? "$0 Free Entry" : "$2 Ticket (+$1 Pot)";
    const modeTitle = cMode === 2 ? "Unlimited Rally" : (cMode === 1 ? `Top ${cMaxW} Bounty` : "Podium Sprint");
    $("cmpTitle").innerText = `R#${Number(cr.roundId)} ${modeTitle} ${compRunning ? "● LIVE" : "(Closed)"}`;
    $("cmpEscrow").innerText = `Escrow: $${v ? fmtU(v.compEscrow) : "0.00"}`;
    const volReq = numU(cr.targetTeamVol);
    const goalParts = [];
    if (Number(cr.targetDirects) > 0) goalParts.push(`${Number(cr.targetDirects)}+ Directs`);
    if (volReq > 0) goalParts.push(`$${volReq.toFixed(0)}+ Vol`);
    if (Number(cr.targetPromos) > 0) goalParts.push(`${Number(cr.targetPromos)}+ Tasks`);
    $("cmpDesc").innerText = `${entryTag} • Goal: ${goalParts.join(" • ") || "Active Participation"} • ${Number(cr.entrants)} Joined`;

    const totPotUsd = numU(cr.totalPot);
    if (cMode === 0) {
      $("cmpL1").innerText = "1st Prize";
      $("cmpL2").innerText = "2nd Prize";
      $("cmpL3").innerText = "3rd Prize";
      $("cmpP1").innerText = `$${numU(cr.prize1).toFixed(2)}`;
      $("cmpP2").innerText = `$${numU(cr.prize2).toFixed(2)}`;
      $("cmpP3").innerText = `$${numU(cr.prize3).toFixed(2)}`;
      $("cmpS1").innerText = cr.winner1 !== ethers.ZeroAddress ? sAddr(cr.winner1) : "OPEN";
      $("cmpS2").innerText = cr.winner2 !== ethers.ZeroAddress ? sAddr(cr.winner2) : "OPEN";
      $("cmpS3").innerText = cr.winner3 !== ethers.ZeroAddress ? sAddr(cr.winner3) : "OPEN";
    } else if (cMode === 1) {
      const remSpots = Math.max(0, cMaxW - cWinCnt);
      const remClaimSpots = Math.max(1, cMaxW - Number(cr.claimedCount || 0));
      const remPot = Math.max(0, totPotUsd - numU(cr.paidPot));
      const perWin = remPot / remClaimSpots;
      $("cmpL1").innerText = "Total Prize Pot";
      $("cmpL2").innerText = "Winning Spots";
      $("cmpL3").innerText = "Bounty Each";
      $("cmpP1").innerText = `$${totPotUsd.toFixed(2)}`;
      $("cmpP2").innerText = `${remSpots} / ${cMaxW} Left`;
      $("cmpP3").innerText = `$${perWin.toFixed(2)}`;
      $("cmpS1").innerText = cr.freeEntry ? "Free Entry" : "+$1 / Ticket";
      $("cmpS2").innerText = `${cWinCnt} Qualified`;
      $("cmpS3").innerText = "Instant Claim";
    } else {
      const shareEach = cWinCnt > 0 ? (totPotUsd / cWinCnt) : totPotUsd;
      $("cmpL1").innerText = "Shared Prize Pot";
      $("cmpL2").innerText = "Qualifiers";
      $("cmpL3").innerText = cWinCnt > 0 ? "Share Each" : "Est. Pot";
      $("cmpP1").innerText = `$${totPotUsd.toFixed(2)}`;
      $("cmpP2").innerText = `${cWinCnt} Unlimited`;
      $("cmpP3").innerText = `$${shareEach.toFixed(2)}`;
      $("cmpS1").innerText = cr.freeEntry ? "Free Entry" : "+$1 / Ticket";
      $("cmpS2").innerText = "Everyone Wins";
      $("cmpS3").innerText = "Claim @ Timer End";
    }

    const ent = cp && Number(cp.roundId) === Number(cr.roundId) && cp.entered;
    if (ent && m && acc) {
      const dG = Math.max(0, Number(m.directs) - Number(cp.baselineDirects));
      const vG = Math.max(0, numU(acc.teamVolume) - numU(cp.baselineTeamVol));
      const pG = Math.max(0, Number(m.verifiedPromos) - Number(cp.baselinePromos));
      $("cmpProg").innerText = `My Progress: ${dG}/${Number(cr.targetDirects)} Dir${volReq > 0 ? " • $" + vG.toFixed(0) + "/$" + volReq.toFixed(0) : ""} • ${pG}/${Number(cr.targetPromos)} Tasks`;
    } else {
      $("cmpProg").innerText = cr.freeEntry
        ? "Free entry — join to lock your starting baseline and track automatically!"
        : "$2 Ticket adds +$1.00 to prizes & +$0.70 to Elastic Vault.";
    }

    const spot = ent ? Number(cp.winRank || 0) : 0;
    const alreadyClaimed = Boolean(ent && cp.claimed);
    const waitTimerEnd = Boolean(cMode === 2 && spot >= 1 && now < Number(cr.endsAt));
    const btn = $("cmpBtn");
    if (!btn.dataset.orig) {
      if (alreadyClaimed) { btn.innerText = "Claimed ✓"; btn.disabled = true; }
      else if (waitTimerEnd) { btn.innerText = `Qualified #${spot} (Wait End)`; btn.disabled = true; }
      else if (spot >= 1) { btn.innerText = `Claim #${spot} Prize!`; btn.disabled = false; }
      else if (ent) { btn.innerText = "Auto-Tracking ✓"; btn.disabled = true; }
      else { btn.innerText = cr.freeEntry ? "Join Free ($0)" : "Join Comp ($2)"; btn.disabled = !compRunning; }
    }
  } else {
    if ($("cmpBoxesRow")) $("cmpBoxesRow").style.display = "none";
    if ($("cmpEndBanner")) $("cmpEndBanner").style.display = "none";
    $("cmpTitle").innerText = "No Active Competition";
    $("cmpEscrow").innerText = `Pool: $${v ? fmtU(v.compPool) : "0.00"}`;
    $("cmpDesc").innerText = "Flexible Podium, Limited-Spot & Unlimited Community Rallies launch here.";
    $("cmpProg").innerText = "Stand by for the next round.";
    if ($("cmpBtn") && !$("cmpBtn").dataset.orig) {
      $("cmpBtn").innerText = "Idle";
      $("cmpBtn").disabled = true;
    }
  }
}

function renderAll() {
  renderHeaderAndDock();
  renderSpotlightStrip();
  renderMarketplace();
  renderModals();
  if ($("lohModal")?.style.display === "flex" && $("lohEarnedBadge")) {
    $("lohEarnedBadge").innerText = `+$${getLatestTurnEarnedUsd().toFixed(2)} USDT`;
  }
}

function drawGhm21CrestOnCanvas(ctx, centerX, topY, scale = 0.62) {
  ctx.save();
  ctx.translate(centerX - 60 * scale, topY);
  ctx.scale(scale, scale);

  const p1 = new Path2D("M56 7 L12 22 V56 L56 75 V42 H32 V52 H44 V60 L24 51 V30 L56 19 Z");
  ctx.fillStyle = "#00FFA3";
  ctx.fill(p1);

  const p2 = new Path2D("M64 7 L76 11 V36 H96 V18 L108 22 V56 L96 61 V48 H76 V67 L64 75 Z");
  ctx.fillStyle = "#00D1FF";
  ctx.fill(p2);

  const p3 = new Path2D("M12 64 L38 76 L60 92 L82 76 L108 64 V82 C108 98 98 110 86 118 L82 108 C90 102 95 93 95 82 V77 L80 86 L60 101 L40 86 L25 77 V82 C25 93 30 102 38 108 L34 118 C22 110 12 98 12 82 Z");
  ctx.fillStyle = "#88F7E2";
  ctx.fill(p3);

  ctx.restore();
}

function drawCert() {
  const cv = $("certCv");
  if (!cv) return;
  const ctx = cv.getContext("2d");
  const W = cv.width;
  const H = cv.height;
  const cx = W / 2;

  const rNames = ["MEMBER", "GUIDER", "LEADER", "MANAGER"];
  const rk = getEffectiveUserRank();
  const grads = st.mem ? Number(st.mem.completedCircles || 0) : 0;
  const directs = st.mem ? Number(st.mem.directs || 0) : 0;
  const walletStr = userAddr ? sAddr(userAddr) : "UNCONNECTED";
  const rawName = (($("certNameIn")?.value || "GHM21 LEADER").trim() || "GHM21 LEADER").toUpperCase().slice(0, 30);
  const dateStr = new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }).toUpperCase();

  const bg = ctx.createRadialGradient(cx, H * 0.45, 40, cx, H * 0.5, W * 0.65);
  bg.addColorStop(0, "#091722");
  bg.addColorStop(0.55, "#050B11");
  bg.addColorStop(1, "#030609");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  ctx.save();
  ctx.strokeStyle = "rgba(0, 255, 163, 0.045)";
  ctx.lineWidth = 1;
  for (let y = 50; y < H - 40; y += 34) {
    ctx.beginPath();
    ctx.moveTo(40, y);
    ctx.lineTo(W - 40, y);
    ctx.stroke();
  }
  for (let i = 0; i < 360; i += 15) {
    const rad = (i * Math.PI) / 180;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(rad) * 105, H / 2 + Math.sin(rad) * 105);
    ctx.lineTo(cx + Math.cos(rad) * 280, H / 2 + Math.sin(rad) * 280);
    ctx.stroke();
  }

  ctx.textAlign = "center";
  ctx.fillStyle = "rgba(0, 209, 255, 0.032)";
  ctx.font = "900 84px monospace";
  ctx.fillText("GHM21", cx, H * 0.55);
  ctx.font = "700 11px monospace";
  ctx.fillStyle = "rgba(136, 247, 226, 0.065)";
  ctx.fillText("GHM21 • CODE IS LAW • SINGLE-LINE MUTUAL AID • BNB SMART CHAIN • TRANSPARENCY IS TRUST", cx, 64);
  ctx.fillText("100% PEER-TO-PEER RELAY • LOCKED ELASTIC VAULT • DECENTRALIZED COMMUNITY PROTOCOL", cx, H - 52);
  ctx.restore();

  ctx.strokeStyle = "rgba(0, 255, 163, 0.17)";
  ctx.lineWidth = 1;
  [44, 52, 60, 68].forEach(r => {
    ctx.beginPath(); ctx.arc(20, 20, r, 0, Math.PI / 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(W - 20, 20, r, Math.PI / 2, Math.PI); ctx.stroke();
    ctx.beginPath(); ctx.arc(20, H - 20, r, Math.PI * 1.5, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(W - 20, H - 20, r, Math.PI, Math.PI * 1.5); ctx.stroke();
  });

  ctx.strokeStyle = "#00FFA3";
  ctx.lineWidth = 2.2;
  ctx.strokeRect(20, 20, W - 40, H - 40);

  ctx.strokeStyle = "rgba(0, 209, 255, 0.45)";
  ctx.lineWidth = 1;
  ctx.strokeRect(28, 28, W - 56, H - 56);

  ctx.strokeStyle = "rgba(212, 175, 55, 0.55)";
  ctx.lineWidth = 1;
  ctx.strokeRect(33, 33, W - 66, H - 66);

  ctx.strokeStyle = "#00FFA3";
  ctx.lineWidth = 3.5;
  const bLen = 34;
  [
    [20, 20, 1, 1],
    [W - 20, 20, -1, 1],
    [20, H - 20, 1, -1],
    [W - 20, H - 20, -1, -1]
  ].forEach(([bx, by, sx, sy]) => {
    ctx.beginPath();
    ctx.moveTo(bx, by + sy * bLen);
    ctx.lineTo(bx, by);
    ctx.lineTo(bx + sx * bLen, by);
    ctx.stroke();
    ctx.fillStyle = "#00D1FF";
    ctx.fillRect(bx + sx * 10 - 2, by + sy * 10 - 2, 5, 5);
  });

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, 96, 44, 0, Math.PI * 2);
  ctx.fillStyle = "#07131D";
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = "#00FFA3";
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, 96, 39, 0, Math.PI * 2);
  ctx.lineWidth = 1;
  ctx.strokeStyle = "rgba(0, 209, 255, 0.55)";
  ctx.stroke();
  ctx.restore();

  drawGhm21CrestOnCanvas(ctx, cx, 60, 0.56);

  ctx.textAlign = "center";
  ctx.fillStyle = "#00FFA3";
  ctx.font = "800 13px monospace";
  ctx.fillText("GHM21 // DECENTRALIZED MUTUAL AID MARKETPLACE", cx, 164);

  ctx.fillStyle = "#88F7E2";
  ctx.font = "700 10px monospace";
  ctx.fillText("OFFICIAL ON-CHAIN LEADERSHIP & COMMUNITY CREDENTIAL", cx, 182);

  ctx.save();
  ctx.shadowColor = "rgba(0, 209, 255, 0.35)";
  ctx.shadowBlur = 10;
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "900 31px Georgia, 'Times New Roman', serif";
  ctx.fillText("CERTIFICATE OF LEADERSHIP", cx, 222);
  ctx.restore();

  ctx.strokeStyle = "rgba(0, 255, 163, 0.55)";
  ctx.lineWidth = 1.2;
  ctx.beginPath(); ctx.moveTo(cx - 230, 238); ctx.lineTo(cx - 14, 238); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx + 14, 238); ctx.lineTo(cx + 230, 238); ctx.stroke();
  ctx.fillStyle = "#FFD700";
  ctx.beginPath(); ctx.arc(cx, 238, 4.5, 0, Math.PI * 2); ctx.fill();

  ctx.fillStyle = "#8FA4B8";
  ctx.font = "700 10.5px monospace";
  ctx.fillText("THIS WEB3 CREDENTIAL IS PROUDLY CONFERRED UPON", cx, 262);

  const pw = 520, ph = 58, py = 306;
  ctx.fillStyle = "rgba(8, 22, 32, 0.92)";
  ctx.strokeStyle = "#FFD700";
  ctx.lineWidth = 1.8;
  ctx.fillRect(cx - pw / 2, py - ph / 2, pw, ph);
  ctx.strokeRect(cx - pw / 2, py - ph / 2, pw, ph);
  ctx.strokeStyle = "rgba(0, 255, 163, 0.45)";
  ctx.lineWidth = 1;
  ctx.strokeRect(cx - pw / 2 + 5, py - ph / 2 + 5, pw - 10, ph - 10);

  ctx.fillStyle = "#FFD700";
  ctx.font = "900 26px system-ui, -apple-system, sans-serif";
  ctx.fillText(rawName, cx, py + 9);

  ctx.fillStyle = "#00D1FF";
  ctx.font = "700 12px monospace";
  ctx.fillText(`WALLET: ${walletStr}   •   RANK: ${rNames[rk]}   •   CIRCLES: ${grads}   •   DIRECTS: ${directs}`, cx, 360);

  ctx.fillStyle = "#C3D3E2";
  ctx.font = "12.5px system-ui, -apple-system, sans-serif";
  ctx.fillText("In recognition of verified peer-to-peer participation, community leadership, and commitment", cx, 392);
  ctx.fillText("to advancing the GHM21 Single-Line Mutual Aid Protocol on BNB Smart Chain.", cx, 411);

  ctx.fillStyle = "#00FFA3";
  ctx.font = "800 11.5px monospace";
  ctx.fillText("★  CODE IS LAW   •   TRANSPARENCY IS TRUST   •   100% PEER-TO-PEER  ★", cx, 444);

  const sy = 518;
  const lx = 150;
  ctx.fillStyle = "#071520";
  ctx.strokeStyle = "#00FFA3";
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(lx, sy, 38, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = "#FFD700";
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.arc(lx, sy, 32, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = "#00FFA3";
  ctx.font = "800 9.5px monospace";
  ctx.fillText("VERIFIED", lx, sy - 8);
  ctx.fillStyle = "#FFFFFF";
  ctx.fillText("BNB CHAIN", lx, sy + 4);
  ctx.fillStyle = "#FFD700";
  ctx.font = "700 8.5px monospace";
  ctx.fillText("GHM21 SEAL", lx, sy + 16);

  const rx = W - 150;
  ctx.fillStyle = "#071520";
  ctx.strokeStyle = "#00D1FF";
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(rx, sy, 38, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = "#00FFA3";
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.arc(rx, sy, 32, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = "#FFD700";
  ctx.font = "900 18px Georgia, serif";
  ctx.fillText("21", rx, sy + 2);
  ctx.fillStyle = "#88F7E2";
  ctx.font = "800 8.5px monospace";
  ctx.fillText(rNames[rk], rx, sy + 16);

  ctx.strokeStyle = "rgba(136, 247, 226, 0.45)";
  ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(275, sy + 8); ctx.lineTo(445, sy + 8); ctx.stroke();
  ctx.fillStyle = "#00FFA3";
  ctx.font = "700 12px monospace";
  ctx.fillText(sAddr(ADDR_PROTOCOL), 360, sy - 2);
  ctx.fillStyle = "#7B8C9E";
  ctx.font = "700 9px monospace";
  ctx.fillText("SMART CONTRACT", 360, sy + 22);

  ctx.beginPath(); ctx.moveTo(515, sy + 8); ctx.lineTo(685, sy + 8); ctx.stroke();
  ctx.fillStyle = "#00D1FF";
  ctx.font = "700 12px monospace";
  ctx.fillText(dateStr, 600, sy - 2);
  ctx.fillStyle = "#7B8C9E";
  ctx.font = "700 9px monospace";
  ctx.fillText("ISSUED ON-CHAIN", 600, sy + 22);
}

function getShareWinMetrics() {
  const rNames = ["MEMBER", "GUIDER", "LEADER", "MANAGER"];
  const rk = st.mem ? Number(st.mem.rank || 0) : 0;
  let winUsd = getLatestTurnEarnedUsd();
  let cardNo = st.mem && Number(st.mem.activeCardRef) > 0 ? Number(st.mem.activeCardRef) : st.liveCardId;

  if (userAddr && st.myOnChainCards && st.myOnChainCards.length) {
    const clearedMine = st.myOnChainCards.find(c => c.recUsd > 0);
    if (clearedMine) {
      winUsd = clearedMine.recUsd;
      cardNo = clearedMine.cardId;
    } else {
      cardNo = st.myOnChainCards[0].cardId;
    }
  } else if (userAddr && st.completedCards && st.completedCards.length) {
    const pubMine = st.completedCards.find(c => c.wallet.toLowerCase() === userAddr.toLowerCase());
    if (pubMine) {
      winUsd = pubMine.recUsd > 0 ? pubMine.recUsd : pubMine.targetUsd;
      cardNo = pubMine.cardId;
    }
  }
  const orig = window.location.origin && window.location.origin !== "null"
    ? window.location.origin + window.location.pathname
    : "https://ghm21.io/";
  const refUrl = userAddr ? `${orig}?ref=${userAddr}` : orig;
  return {
    payoutStr: winUsd.toFixed(2),
    cardId: cardNo,
    rankName: rNames[rk] || "MEMBER",
    refUrl
  };
}

function drawWinReceiptCard() {
  const cv = $("certCv");
  if (!cv) return;
  const ctx = cv.getContext("2d");
  const W = cv.width;
  const H = cv.height;
  const cx = W / 2;

  const info = getShareWinMetrics();
  const rawName = (($("certNameIn")?.value || "GHM21 MEMBER").trim() || "GHM21 MEMBER").toUpperCase().slice(0, 30);
  const walletFull = userAddr || "CONNECT WALLET FOR VERIFIED RECEIPT";
  const dateStr = new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }).toUpperCase();

  const bg = ctx.createRadialGradient(cx, H * 0.42, 30, cx, H * 0.5, W * 0.68);
  bg.addColorStop(0, "#071E1B");
  bg.addColorStop(0.55, "#050D14");
  bg.addColorStop(1, "#030609");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  ctx.save();
  ctx.strokeStyle = "rgba(0, 255, 163, 0.05)";
  ctx.lineWidth = 1;
  for (let x = 48; x < W - 40; x += 44) {
    ctx.beginPath(); ctx.moveTo(x, 36); ctx.lineTo(x, H - 36); ctx.stroke();
  }
  for (let y = 48; y < H - 40; y += 44) {
    ctx.beginPath(); ctx.moveTo(36, y); ctx.lineTo(W - 36, y); ctx.stroke();
  }
  ctx.restore();

  ctx.strokeStyle = "#00FFA3";
  ctx.lineWidth = 2.4;
  ctx.strokeRect(20, 20, W - 40, H - 40);
  ctx.strokeStyle = "rgba(0, 209, 255, 0.45)";
  ctx.lineWidth = 1;
  ctx.strokeRect(29, 29, W - 58, H - 58);

  drawGhm21CrestOnCanvas(ctx, cx, 46, 0.52);

  ctx.textAlign = "center";
  ctx.fillStyle = "#00FFA3";
  ctx.font = "800 13px monospace";
  ctx.fillText("GHM21 // ZERO-BALANCE PEER-TO-PEER MUTUAL AID", cx, 138);

  ctx.fillStyle = "#FFD700";
  ctx.font = "800 11.5px monospace";
  ctx.fillText("★  VERIFIED 1:1 INSTANT PAYOUT RECEIPT  •  CODE IS LAW  ★", cx, 159);

  const boxW = 650, boxH = 132, boxY = 182;
  ctx.fillStyle = "rgba(0, 255, 163, 0.07)";
  ctx.strokeStyle = "rgba(0, 255, 163, 0.65)";
  ctx.lineWidth = 2;
  ctx.fillRect(cx - boxW / 2, boxY, boxW, boxH);
  ctx.strokeRect(cx - boxW / 2, boxY, boxW, boxH);

  ctx.fillStyle = "#88F7E2";
  ctx.font = "700 12px monospace";
  ctx.fillText("DIRECT WALLET PAYOUT RECEIVED (BEP-20 USDT)", cx, boxY + 28);

  ctx.save();
  ctx.shadowColor = "rgba(0, 255, 163, 0.45)";
  ctx.shadowBlur = 14;
  ctx.fillStyle = "#00FFA3";
  ctx.font = "900 54px monospace";
  ctx.fillText(`+$${info.payoutStr} USDT`, cx, boxY + 86);
  ctx.restore();

  ctx.fillStyle = "#FFFFFF";
  ctx.font = "800 13px monospace";
  ctx.fillText(`CARD #${info.cardId}   •   RANK: ${info.rankName}   •   MEMBER: ${rawName}`, cx, boxY + 116);

  ctx.fillStyle = "#00D1FF";
  ctx.font = "700 12px monospace";
  ctx.fillText(`WALLET: ${walletFull}`, cx, 352);

  ctx.fillStyle = "#C9D8E6";
  ctx.font = "700 13px system-ui, -apple-system, sans-serif";
  ctx.fillText("100% Non-Custodial Single-Line Settlement • Protocol Balance: $0.00 USDT Verified", cx, 384);

  const refW = 790, refH = 84, refY = 412;
  ctx.fillStyle = "rgba(6, 16, 24, 0.94)";
  ctx.strokeStyle = "rgba(0, 209, 255, 0.58)";
  ctx.lineWidth = 1.6;
  ctx.fillRect(cx - refW / 2, refY, refW, refH);
  ctx.strokeRect(cx - refW / 2, refY, refW, refH);

  ctx.fillStyle = "#FFD700";
  ctx.font = "800 11.5px monospace";
  ctx.fillText("JOIN MY GHM21 SINGLE-LINE TEAM (15% INSTANT R1 WELCOME REBATE):", cx, refY + 27);

  ctx.fillStyle = "#00FFA3";
  const refDisp = info.refUrl.length > 74 ? info.refUrl.slice(0, 71) + "..." : info.refUrl;
  ctx.font = "700 13px monospace";
  ctx.fillText(refDisp, cx, refY + 56);

  ctx.fillStyle = "#7B8C9E";
  ctx.font = "700 11px monospace";
  ctx.fillText(`PROTOCOL: ${sAddr(ADDR_PROTOCOL)}   •   VAULT: ${sAddr(ADDR_VAULT)}   •   DATE: ${dateStr}`, cx, 548);

  ctx.fillStyle = "#00FFA3";
  ctx.font = "800 11px monospace";
  ctx.fillText("GHM21  •  TRANSPARENCY IS TRUST  •  BNB SMART CHAIN", cx, 574);
}

function drawActiveCardCanvas() {
  if (certCanvasMode === "win") drawWinReceiptCard();
  else drawCert();
}

function dlCert(btn) {
  drawActiveCardCanvas();
  const cv = $("certCv");
  if (!cv) return;
  setModalStatus("certModalStatus", "");
  const fileName = certCanvasMode === "win" ? "GHM21_Payout_Receipt.png" : "GHM21_Leadership_Certificate.png";
  if (cv.toBlob) {
    cv.toBlob(async blob => {
      if (!blob) return;
      try {
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 4000);
        toast("Certificate downloaded! (On mobile wallets, tap 'Send to Telegram' if blocked)");
      } catch {
        setModalStatus("certModalStatus", "In-app browser blocked file saving — tap 'Send to Telegram ↗' to receive your PNG directly!", "warn");
      }
    }, "image/png");
  } else {
    const a = document.createElement("a");
    a.download = fileName;
    a.href = cv.toDataURL("image/png");
    a.click();
  }
  if (btn) resetBtnStep(btn);
}

async function sendCertToTelegram(btn) {
  if (!userAddr) return openMod("walletModal");
  drawActiveCardCanvas();
  const cv = $("certCv");
  if (!cv) return;

  let tgProf = getUserTgProfile();
  if (!tgProf || (!tgProf.chatId && !tgProf.handle)) {
    closeMod("certModal");
    openMod("dashModal");
    if ($("tgHandleIn")) $("tgHandleIn").focus();
    setModalStatus("dashTgStatus", "Save your Telegram @username or ID and tap Start ↗ once to receive your Certificate via Telegram DM.", "warn");
    toast("Link your Telegram in Dashboard first to receive your Certificate.", true);
    return;
  }

  setBtnStep(btn, "Sending...");
  setModalStatus("certModalStatus", "Sending high-resolution Certificate PNG to your Telegram DM...", "");

  try {
    let chatId = tgProf.chatId || "";
    if (!chatId && tgProf.handle) {
      const look = await fetchJsonWithTimeout("/api/telegram", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "lookup_chat", handle: tgProf.handle, wallet: userAddr, sendWelcome: false })
      }, 5000);
      if (look?.chatId) {
        chatId = String(look.chatId);
        const reg = loadTgRegistry();
        const wLow = userAddr.toLowerCase();
        if (reg.byWallet[wLow]) reg.byWallet[wLow].chatId = chatId;
        reg.byChatId[chatId] = wLow;
        saveTgRegistry(reg);
      }
    }

    if (!chatId) {
      resetBtnStep(btn);
      setModalStatus("certModalStatus", "Tap 'Start ↗' in Dashboard to open GHM21 Alerts on Telegram once, then tap 'Send to Telegram' again!", "warn");
      return;
    }

    const rNames = ["MEMBER", "GUIDER", "LEADER", "MANAGER"];
    const rk = st.mem ? Number(st.mem.rank) : 0;
    const certName = (($("certNameIn")?.value || "GHM21 LEADER").trim() || "GHM21 LEADER").toUpperCase();
    const winMeta = getShareWinMetrics();
    const pngData = cv.toDataURL("image/png");

    const res = await fetchJsonWithTimeout("/api/telegram", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "send_certificate",
        wallet: userAddr,
        chatId,
        certName,
        rankName: rNames[rk] || "MEMBER",
        cardMode: certCanvasMode,
        payoutUsd: winMeta.payoutStr,
        cardId: winMeta.cardId,
        refUrl: winMeta.refUrl,
        imageBase64: pngData
      })
    }, 9500);

    if (res?.ok) {
      setModalStatus("certModalStatus", `Certificate delivered to your Telegram (${tgProf.handle || chatId}) ✓`, "ok");
      toast("Certificate sent to your Telegram!");
      resetBtnStep(btn, "✓ Sent!");
    } else {
      setModalStatus("certModalStatus", res?.error || "Could not DM certificate — tap Start ↗ on GHM21 Alerts in Dashboard first.", "warn");
      resetBtnStep(btn);
    }
  } catch (e) {
    setModalStatus("certModalStatus", String(e?.message || "Failed to send certificate"), "warn");
    resetBtnStep(btn);
  }
}

let periodicApiTick = 0;
function scheduleJitteredPoll() {
  const jitterMs = 8400 + Math.floor(Math.random() * 1400);
  setTimeout(async () => {
    if (!document.hidden) {
      await checkWalletSessionAlive();
      await refreshAll();
      periodicApiTick += 1;
      if (periodicApiTick % 3 === 0) {
        initAlertsBotInfo().catch(() => null);
      }
    }
    scheduleJitteredPoll();
  }, jitterMs);
}

try {
  window.addEventListener("beforeinstallprompt", ev => {
    ev.preventDefault();
    deferredPwaPrompt = ev;
    syncPwaInstallButtonsVisibility();
  });
  window.addEventListener("appinstalled", () => {
    deferredPwaPrompt = null;
    syncPwaInstallButtonsVisibility();
  });
} catch {}

window.onload = async () => {
  syncPwaInstallButtonsVisibility();
  if ("serviceWorker" in navigator && (location.protocol === "https:" || location.hostname === "localhost")) {
    navigator.serviceWorker.register("./sw.js").catch(() => null);
  }
  hydrateSnapshot0ms();
  captureAndResolveSponsor();
  syncStaticAddressLinks();
  syncDynamicPricingDOM();
  renderAll();
  initAlertsBotInfo();

  ["pointerdown", "keydown", "touchstart", "scroll"].forEach(evName => {
    window.addEventListener(evName, markUserActiveNow, { passive: true });
  });
  for (let i = 0; i < 5; i++) {
    const inp = $("cfgAdP" + i);
    if (inp) inp.addEventListener("input", () => { inp.dataset.dirty = "1"; });
  }
  if ($("cfgTaskR10")) $("cfgTaskR10").addEventListener("input", () => { $("cfgTaskR10").dataset.dirty = "1"; });

  const rpcPromise = getReader();
  const restored = await trySilentWalletRestore();
  if (!restored) {
    setTimeout(async () => { if (!rawWal && await trySilentWalletRestore()) refreshAll(); }, 280);
    setTimeout(async () => { if (!rawWal && await trySilentWalletRestore()) refreshAll(); }, 850);
  }

  await rpcPromise;
  await refreshAll();

  scheduleJitteredPoll();
  scheduleNextSpotlightRotation();

  document.addEventListener("visibilitychange", async () => {
    if (!document.hidden) {
      await checkWalletSessionAlive();
      tryAutoSyncBotChatIdOnReturn();
      refreshAll();
    }
  });
  window.addEventListener("focus", async () => {
    await checkWalletSessionAlive();
    tryAutoSyncBotChatIdOnReturn();
    refreshAll();
  });

  setInterval(() => renderHeaderAndDock(), 1000);
};
