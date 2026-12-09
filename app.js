const $ = id => document.getElementById(id);

// LIVE DEPLOYED GHM21 V3 v10 SINGLE-LINE 3-ROUND ELASTIC VAULT CONTRACTS (CHAIN 56)
const ADDR_USDT     = "0xd4747C71E24538Ae69Ac83cc04Ca0e7a4aD25219";
const ADDR_VAULT    = "0xf75762227248A7Fcbe78f0dFd8193C299A17Ca8b";
const ADDR_PROTOCOL = "0x326e51c60a30c2f15159b3491328F93c18BbcA2D";

const CHAIN_ID = 56;
const CHAIN_HEX = "0x38";
const RPCS = [
  "https://bsc-rpc.publicnode.com",
  "https://bsc.drpc.org",
  "https://binance.llamarpc.com",
  "https://bsc-dataseed1.bnbchain.org",
  "https://bsc-dataseed2.bnbchain.org"
];

const LOG_RPCS = [
  "https://bsc-rpc.publicnode.com",
  "https://bsc.drpc.org",
  "https://binance.llamarpc.com",
  "https://1rpc.io/bnb"
];

// Bounded Cycle Approval (210 USDT covers full $100 3-round circle [$100+$50+$50] + skips; scales cleanly if $500 selected)
const CYCLE_APPROVE_WEI = ethers.parseUnits("210", 18);

const CACHE_KEY      = "ghm21_v3_v19_" + ADDR_PROTOCOL.slice(2, 10).toLowerCase();
const WAL_KIND_KEY   = "ghm21_v3_wal_kind";
const WAL_ADDR_KEY   = "ghm21_v3_wal_addr";
const WAL_MANUAL_OFF = "ghm21_v3_wal_off";

const COMP_PRESETS = [
  { id: 1, title: "Fast Starter Sprint (48h)", directs: 3, vol: 200, promos: 1, p1: 25, p2: 15, p3: 10, hrs: 48 },
  { id: 2, title: "Guider Builder Race (72h)", directs: 5, vol: 500, promos: 2, p1: 50, p2: 30, p3: 20, hrs: 72 },
  { id: 3, title: "Community Viral Blitz (72h)", directs: 4, vol: 300, promos: 5, p1: 40, p2: 25, p3: 15, hrs: 72 },
  { id: 4, title: "Leader Championship (120h)", directs: 10, vol: 1500, promos: 5, p1: 120, p2: 80, p3: 50, hrs: 120 }
];

const ABI_USDT = [
  "function claimTestUsdt() external",
  "function approve(address spender, uint256 amount) external returns (bool)",
  "function allowance(address owner, address spender) external view returns (uint256)",
  "function balanceOf(address account) external view returns (uint256)"
];

const ABI_VAULT = [
  "function getVaultOverview() external view returns (tuple(uint256 burnerReady, uint256 stream1RelayAndFees, uint256 stream2Matrix, uint256 stream3Loh, uint256 stream4PassesTips, uint256 totalElasticPaid, uint256 v2BridgePool, uint256 compPool, uint256 compEscrow, uint256 mgrPool, uint256 safetyReserve))",
  "function fundVaultPool(uint8 _poolId, uint256 _amount) external",
  "function isLocked() external view returns (bool)"
];

const ABI_PROTO = [
  "function operationsWallet() external view returns (address)",
  "function provideHelp(uint256 _tierAmount, address _sponsor) external",
  "function recommitRound() external",
  "function sweepIdlePools() external",
  "function submitLetterOfHappiness(string _handle, string _message) external",
  "function skipLetterOfHappiness() external",
  "function skipCooldown() external",
  "function buy24hGreenLightPass() external",
  "function submitPromoLink(string _promoUrl) external",
  "function tipPromoCreator(uint32 _promoId) external",
  "function enterCompetition() external",
  "function claimCompetitionPrize() external",
  "function claimManagerDailyShare() external",
  "function claimV2LoyaltyRebate() external",
  "function claim90DaySafetyNet() external",
  "function setTaskAuditor(address _auditorWallet, bool _active) external",
  "function verifyPromoLink(uint32 _promoId, bool _approved, string _feedback) external",
  "function startCompetitionRound(tuple(uint32 targetDirects, uint128 targetTeamVol, uint32 targetPromos, uint128 firstPrize, uint128 secondPrize, uint128 thirdPrize, uint32 durationHours) _cfg) external",
  "function finalizeExpiredCompetition() external",
  "function getSingleLineMarketplace(uint256 _limit, address _searchWallet, uint32 _searchCardId) external view returns (tuple(uint32 cardId, uint8 round, address wallet, uint96 tierAmount, uint96 paidIn, uint96 targetGh, uint96 receivedGh)[])",
  "function getRecentPromos(uint256 _limit) external view returns (tuple(uint32 id, address author, string url, uint32 tipsCount, uint8 status, uint40 submittedAt)[])",
  "function getDashboardSnapshot(address _user) external view returns (tuple(uint256 totalVolume, uint32 liveCardId, uint32 tailCardId, uint32 cardsCleared, uint256 unlockedMaxTier, uint256 currentRecommitPct, uint256 lastActivityTime, bool safetyNetActivated, tuple(address sponsor, bool registered, bool pendingLoh, uint8 rank, uint8 circleRound, uint32 activeCardRef, uint32 completedCircles, uint32 directs, uint32 verifiedPromos, uint40 cooldownUntil, uint40 greenLightUntil, uint96 circleTier) member, tuple(uint128 teamVolume, uint128 totalCheckoutPaid, uint128 totalPayoutReceived, uint128 totalReferralEarned, uint128 v2RebateClaimed, uint40 lastManagerClaimDay, uint40 lastV2ClaimDay, bool safetyClaimed) accounting, bool isCoordinator))",
  "function getCompetitionSnapshot(address _user) external view returns (tuple(uint32 roundId, bool active, uint32 targetDirects, uint128 targetTeamVol, uint32 targetPromos, uint128 prize1, uint128 prize2, uint128 prize3, address winner1, address winner2, address winner3, uint8 claimedMask, uint8 winnersCount, uint40 endsAt) _round, tuple(uint32 roundId, bool entered, uint32 baselineDirects, uint128 baselineTeamVol, uint32 baselinePromos, uint8 podiumSpot) _userProg)",
  "event ProvideHelpRound1(address indexed member, uint256 tierAmount, uint256 welcomeRebate, uint256 targetGh, uint32 indexed cardId)",
  "event RecommitCompleted(address indexed member, uint8 indexed round, uint256 paidAmount, uint256 targetGh, uint32 indexed cardId)",
  "event SingleLinePayout(address indexed recipient, uint256 relayPaid, uint256 vaultTopUp, uint32 indexed cardId, bool cleared)",
  "event CircleGraduated(address indexed member, uint256 tierAmount, uint32 totalCircles)",
  "event LetterOfHappinessSubmitted(address indexed member, string handle, string message)",
  "event LetterOfHappinessSkipped(address indexed member, uint256 feeToBurner)",
  "event CooldownSkipped(address indexed member, uint256 feeToBurner)",
  "event GreenLightPassPurchased(address indexed member, uint40 activeUntil)",
  "event CompetitionTicketPurchased(uint32 indexed roundId, address indexed member)",
  "event CompetitionPrizeClaimed(uint32 indexed roundId, address indexed winner, uint8 place, uint256 amount)"
];

let readProv = null;
let logProv = null;
let isRefreshing = false;
let rawWal = null;
let userAddr = null;
let walChain = null;
let selUsd = 20;
let sponsorAddr = "0x0000000000000000000000000000000000000000";

let mainBtnBusyTxt = "";
let mainSubBusyHtml = "";
let deepSearchResults = null;
let deepSearchQuery = "";

let st = {
  ops: "",
  vol: 0,
  liveCardId: 1,
  tailCardId: 1,
  cleared: 0,
  maxTier: 50,
  recommitPct: 70,
  lastAct: 0,
  usdtBal: 0,
  mem: null,
  acc: null,
  isCoord: false,
  vault: null,
  vaultLocked: true,
  liveCard: null,
  completedCards: [],
  personalHistory: [],
  promos: [],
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

function toast(m) {
  const w = $('toastWrap');
  if (!w) return;
  const d = document.createElement('div');
  d.className = 'toast-msg';
  d.innerText = m;
  w.appendChild(d);
  setTimeout(() => { if (d.parentNode) d.parentNode.removeChild(d); }, 2400);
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

function mapCardRecord(cr) {
  return {
    cardId: Number(cr.cardId),
    round: Number(cr.round),
    wallet: cr.wallet || ethers.ZeroAddress,
    tierUsd: numU(cr.tierAmount),
    paidUsd: numU(cr.paidIn),
    targetUsd: numU(cr.targetGh),
    recUsd: numU(cr.receivedGh)
  };
}

// SEARCH BAR WITH INSIDE-RIGHT CLEAR (X) + DEEP ON-CHAIN CARD / WALLET SEARCH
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

// LOH AUTO-FILL (EARNED AMOUNT + COUNTRY & FLAG + DATE)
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

function getLatestTurnEarnedUsd() {
  if (st.lastCycleEarnedUsd && st.lastCycleEarnedUsd >= 1) return st.lastCycleEarnedUsd;
  const tier = st.mem ? numU(st.mem.circleTier) : 0;
  const rnd = st.mem ? Number(st.mem.circleRound) : 0;
  if (tier >= 20) return rnd === 1 ? (tier * 0.65) : ((tier * st.recommitPct) / 100);
  const tot = st.acc ? numU(st.acc.totalPayoutReceived) : 0;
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
    $('lohMsgIn').value = `${whoPart} — Received +$${earned.toFixed(2)} USDT Single-Line 1:1 payout directly to my wallet on GHM21! (${dateStr}) Code is Law!`;
  }
}

function prepareLohModal() {
  const sel = $('lohCountrySel');
  if (sel && !sel.dataset.inited) {
    sel.value = detectDefaultCountry();
    sel.dataset.inited = "1";
  }
  refreshLohAutoText();
}

function openMod(id) {
  $(id).style.display = 'flex';
  if (id === 'certModal') drawCert();
  if (id === 'dashModal') loadPersonalHistory();
  if (id === 'lohModal') prepareLohModal();
  if (id === 'walletModal') {
    $('walSessionBox').style.display = userAddr ? 'flex' : 'none';
    if ($('walModalAddr')) $('walModalAddr').innerText = userAddr ? sAddr(userAddr) : "—";
  }
}
function closeMod(id) { $(id).style.display = 'none'; }

function toggleCustomComp() {
  const el = $('customCompDrawer');
  el.style.display = el.style.display === 'none' ? 'block' : 'none';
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

// ================= PERSISTENT MULTI-WALLET AUTO-RECONNECT =================

async function getReader() {
  if (readProv) return readProv;
  for (const u of RPCS) {
    try {
      const p = new ethers.JsonRpcProvider(u, CHAIN_ID, { staticNetwork: true });
      const c = await p.getCode(ADDR_PROTOCOL);
      if (c && c !== "0x") { readProv = p; return p; }
    } catch {}
  }
  readProv = new ethers.JsonRpcProvider(RPCS[0], CHAIN_ID, { staticNetwork: true });
  return readProv;
}

async function getLogReader() {
  if (logProv) return logProv;
  for (const u of LOG_RPCS) {
    try {
      const p = new ethers.JsonRpcProvider(u, CHAIN_ID, { staticNetwork: true });
      const blk = await p.getBlockNumber();
      await p.getLogs({ address: ADDR_PROTOCOL, fromBlock: Math.max(0, blk - 400), toBlock: blk });
      logProv = p;
      return p;
    } catch {}
  }
  return await getReader();
}

function getInjected(kind) {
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
  return window.tokenpocket?.ethereum || window.trustwallet || window.safepalProvider || window.ethereum || null;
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
      renderHeaderAndDock();
      return true;
    } else if (savedAddr && p.selectedAddress && ethers.isAddress(p.selectedAddress)) {
      rawWal = p;
      userAddr = ethers.getAddress(p.selectedAddress);
      walChain = await getWalChain(p);
      bindProviderEvents(p);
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
    closeMod('walletModal');
    if (walChain !== CHAIN_ID) await switchChain();
    renderHeaderAndDock();
    await refreshAll();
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
    if (onStatusCb) onStatusCb("Approving USDT...", "Confirm bounded cycle USDT approval in your wallet...");
    const uWrite = new ethers.Contract(ADDR_USDT, ABI_USDT, signer);
    const tx = await uWrite.approve(spender, approveAmt);
    if (onStatusCb) onStatusCb("Approving • Syncing...", "Waiting for USDT cycle approval block...");
    await tx.wait();
  }
}

// ================= V2-STYLE 3-ROUND CIRCLE DOCK SELECTION & ACTION =================

function selectAmt(usd) {
  if (usd > st.maxTier) return;
  const cRnd = st.mem ? Number(st.mem.circleRound) : 0;
  // During Round 2 or Round 3 recommit, tier is locked to the active circle's tier
  if (cRnd === 1 || cRnd === 2) return;
  selUsd = usd;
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

  const cRnd = m ? Number(m.circleRound) : 0;
  if (cRnd === 1 || cRnd === 2) {
    return await doRecommitRound();
  }

  const useTier = Math.min(selUsd, st.maxTier);
  await doProvideHelpRound1(useTier);
}

// ================= 100% ON-CHAIN SINGLE-LINE SYNC ENGINE =================

async function refreshAll() {
  if (isRefreshing) return;
  isRefreshing = true;
  try {
    const rp = await getReader();
    const proto = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTO, rp);
    const vault = new ethers.Contract(ADDR_VAULT, ABI_VAULT, rp);
    const usdt  = new ethers.Contract(ADDR_USDT, ABI_USDT, rp);
    const who = userAddr || "0x0000000000000000000000000000000000000001";

    const [snap, cardsArr, vOv, vLocked, opsA, cSnap, promosArr] = await Promise.all([
      proto.getDashboardSnapshot(who),
      proto.getSingleLineMarketplace(50, ethers.ZeroAddress, 0),
      vault.getVaultOverview(),
      vault.isLocked(),
      proto.operationsWallet(),
      proto.getCompetitionSnapshot(who),
      proto.getRecentPromos(15)
    ]);

    st.ops = opsA;
    st.vol = numU(snap.totalVolume);
    st.liveCardId = Number(snap.liveCardId);
    st.tailCardId = Number(snap.tailCardId);
    st.cleared = Number(snap.cardsCleared);
    st.maxTier = Math.max(50, Math.round(numU(snap.unlockedMaxTier)));
    st.recommitPct = Number(snap.currentRecommitPct) || 70;
    st.lastAct = Number(snap.lastActivityTime);
    st.mem = snap.member;
    st.acc = snap.accounting;
    st.isCoord = Boolean(snap.isCoordinator);
    st.vault = vOv;
    st.vaultLocked = Boolean(vLocked);
    st.compRound = cSnap._round;
    st.compProg = cSnap._userProg;
    st.promos = promosArr || [];

    if (cardsArr && cardsArr.length >= 1) {
      st.liveCard = mapCardRecord(cardsArr[0]);
      st.completedCards = cardsArr.slice(1).map(cr => mapCardRecord(cr));
    }

    if (userAddr) {
      st.usdtBal = numU(await usdt.balanceOf(userAddr));
      if (rawWal) walChain = await getWalChain(rawWal);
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

        if (p.name === "ProvideHelpRound1" && p.args.member.toLowerCase() === uLow) {
          const tAmt = numU(p.args.tierAmount);
          const reb = numU(p.args.welcomeRebate);
          uStore.items[k] = { kind: "PH1", blk: lg.blockNumber, idx, hash: lg.transactionHash, amt: reb, lbl: `R1/3 PH ($${tAmt.toFixed(0)} • +$${reb.toFixed(2)} Rebate)`, val: `-$${tAmt.toFixed(2)}`, cls: "cyan" };
        } else if (p.name === "RecommitCompleted" && p.args.member.toLowerCase() === uLow) {
          const rNo = Number(p.args.round);
          const pAmt = numU(p.args.paidAmount);
          uStore.items[k] = { kind: "REC", blk: lg.blockNumber, idx, hash: lg.transactionHash, amt: 0, lbl: `Recommit R${rNo}/3 (Card #${p.args.cardId})`, val: `-$${pAmt.toFixed(2)}`, cls: "cyan" };
        } else if (p.name === "SingleLinePayout" && p.args.recipient.toLowerCase() === uLow) {
          const tot = numU(p.args.relayPaid) + numU(p.args.vaultTopUp);
          uStore.items[k] = { kind: "GH", blk: lg.blockNumber, idx, hash: lg.transactionHash, amt: tot, lbl: `1:1 Card #${p.args.cardId} Payout`, val: `+$${tot.toFixed(2)}`, cls: "green" };
        } else if (p.name === "CircleGraduated" && p.args.member.toLowerCase() === uLow) {
          uStore.items[k] = { kind: "GRAD", blk: lg.blockNumber, idx, hash: lg.transactionHash, amt: 0, lbl: `🎓 Circle #${p.args.totalCircles} Graduated ($${numU(p.args.tierAmount).toFixed(0)})`, val: `Complete`, cls: "gold" };
        } else if (p.name === "LetterOfHappinessSubmitted" && p.args.member.toLowerCase() === uLow) {
          uStore.items[k] = { kind: "LOH", blk: lg.blockNumber, idx, hash: lg.transactionHash, amt: 0, lbl: `Letter of Happiness`, val: `Verified`, cls: "green" };
        } else if (p.name === "LetterOfHappinessSkipped" && p.args.member.toLowerCase() === uLow) {
          uStore.items[k] = { kind: "SKIP", blk: lg.blockNumber, idx, hash: lg.transactionHash, amt: 0, lbl: `LOH Instant Skip`, val: `-$1.00`, cls: "cyan" };
        } else if (p.name === "CooldownSkipped" && p.args.member.toLowerCase() === uLow) {
          uStore.items[k] = { kind: "CDSKIP", blk: lg.blockNumber, idx, hash: lg.transactionHash, amt: 0, lbl: `15m Cooldown Skip`, val: `-$1.00`, cls: "cyan" };
        } else if (p.name === "GreenLightPassPurchased" && p.args.member.toLowerCase() === uLow) {
          uStore.items[k] = { kind: "PASS", blk: lg.blockNumber, idx, hash: lg.transactionHash, amt: 0, lbl: `+24h Green Light Pass`, val: `-$2.00`, cls: "cyan" };
        } else if (p.name === "CompetitionTicketPurchased" && p.args.member.toLowerCase() === uLow) {
          uStore.items[k] = { kind: "TICKET", blk: lg.blockNumber, idx, hash: lg.transactionHash, amt: 0, lbl: `Competition Ticket (#${p.args.roundId})`, val: `-$2.00`, cls: "gold" };
        } else if (p.name === "CompetitionPrizeClaimed" && p.args.winner.toLowerCase() === uLow) {
          uStore.items[k] = { kind: "PRIZE", blk: lg.blockNumber, idx, hash: lg.transactionHash, amt: 0, lbl: `Competition Prize (#${p.args.place})`, val: `+$${fmtU(p.args.amount)}`, cls: "gold" };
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

function renderPersonalHistoryDOM() {
  const box = $('myTxHistoryList');
  if (!box) return;
  if (!userAddr) {
    box.innerHTML = `<div class="empty-row">Connect your wallet to view your personal transaction history.</div>`;
    return;
  }
  if (!st.personalHistory.length) {
    box.innerHTML = `<div class="empty-row">No personal transactions recorded in recent blocks for ${sAddr(userAddr)}.</div>`;
    return;
  }
  box.innerHTML = st.personalHistory.slice(0, 40).map(it => `
    <div class="tx-item">
      <span>${it.lbl}</span>
      <span><b class="${it.cls}">${it.val}</b> <a href="https://bscscan.com/tx/${it.hash}" target="_blank" rel="noopener" style="color:var(--cyan);margin-left:5px">&#8599;</a></span>
    </div>
  `).join("");
}

// ================= WRITE CALLS WITH IN-BUTTON STATUS & CYCLE APPROVAL =================

async function doProvideHelpRound1(tierUsd) {
  const s = await getSignerVerified();
  if (!s) return;
  const tierWei = ethers.parseUnits(String(tierUsd), 18);
  const reb = (tierUsd * 0.15).toFixed(2);

  try {
    await ensureCycleApprove(s, ADDR_PROTOCOL, tierWei, (btnTxt, subHtml) => setMainBusy(btnTxt, subHtml));

    setMainBusy(`Confirming R1 ($${tierUsd})...`, `Confirm <b>$${tierUsd.toFixed(2)} USDT</b> Round 1 PH (+$${reb} instant rebate) in wallet...`);
    const proto = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTO, s);
    const tx = await proto.provideHelp(tierWei, sponsorAddr);

    setMainBusy("Broadcasted • Syncing...", "Transaction sent &mdash; waiting for BNB Chain confirmation...");
    await tx.wait();

    setMainBusy("✓ R1/3 Confirmed!", `<b class="green">+$${reb} Welcome Rebate sent &amp; listed at 65% ($${(tierUsd*0.65).toFixed(2)})!</b>`);
    await refreshAll();
    setTimeout(() => clearMainBusy(), 1800);
  } catch (e) {
    clearMainBusy();
    alert(cleanErr(e));
  }
}

async function doRecommitRound() {
  const s = await getSignerVerified();
  if (!s) return;
  const tierUsd = st.mem ? numU(st.mem.circleTier) : 20;
  const nextRnd = (st.mem ? Number(st.mem.circleRound) : 1) + 1;
  const payUsd = tierUsd / 2;
  const payWei = ethers.parseUnits(String(payUsd), 18);

  try {
    await ensureCycleApprove(s, ADDR_PROTOCOL, payWei, (btnTxt, subHtml) => setMainBusy(btnTxt, subHtml));

    setMainBusy(`Recommit R${nextRnd}/3 ($${payUsd})...`, `Confirm <b>$${payUsd.toFixed(2)} USDT</b> Round ${nextRnd}/3 Recommit in wallet...`);
    const proto = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTO, s);
    const tx = await proto.recommitRound();

    setMainBusy("Broadcasted • Syncing...", "Recommit sent &mdash; waiting for BNB Chain confirmation...");
    await tx.wait();

    setMainBusy(`✓ R${nextRnd}/3 Listed!`, `<b class="green">Round ${nextRnd}/3 Recommit confirmed on Single Line!</b>`);
    await refreshAll();
    setTimeout(() => clearMainBusy(), 1800);
  } catch (e) {
    clearMainBusy();
    alert(cleanErr(e));
  }
}

async function skipCooldownTx() {
  const s = await getSignerVerified();
  if (!s) return;
  try {
    const w = ethers.parseUnits("1", 18);
    await ensureCycleApprove(s, ADDR_PROTOCOL, w, (btnTxt, subHtml) => setMainBusy(btnTxt, subHtml));
    setMainBusy("Skipping ($1)...", "Confirm <b>$1.00 Cooldown Skip</b> in your wallet...");
    const p = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTO, s);
    const tx = await p.skipCooldown();
    setMainBusy("Unlocking • Syncing...", "Waiting for BNB Chain confirmation...");
    await tx.wait();
    setMainBusy("✓ Cooldown Unlocked!", `<b class="green">15m cooldown cleared! Ready for next round.</b>`);
    await refreshAll();
    setTimeout(() => clearMainBusy(), 1400);
  } catch (e) {
    clearMainBusy();
    alert(cleanErr(e));
  }
}

async function mintMockUsdt(btn) {
  const s = await getSignerVerified(); if (!s) return;
  try {
    setBtnStep(btn, "Minting USDT...");
    const u = new ethers.Contract(ADDR_USDT, ABI_USDT, s);
    const tx = await u.claimTestUsdt();
    setBtnStep(btn, "Syncing...");
    await tx.wait();
    resetBtnStep(btn, "✓ +1,000 Added");
    await refreshAll();
  } catch (e) { resetBtnStep(btn); alert(cleanErr(e)); }
}

async function freeLohTx(btn) {
  const s = await getSignerVerified(); if (!s) return;
  try {
    setBtnStep(btn, "Confirming LOH...");
    const country = $('lohCountrySel') ? $('lohCountrySel').value : "🌍 Global";
    const rawH = ($('lohHandleIn').value || sAddr(userAddr)).trim();
    const h = `${rawH} • ${country}`;
    if (!$('lohMsgIn').value.trim()) refreshLohAutoText();
    const m = ($('lohMsgIn').value || "Received Single-Line payout on GHM21!").trim();
    const p = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTO, s);
    const tx = await p.submitLetterOfHappiness(h, m);
    setBtnStep(btn, "Syncing...");
    await tx.wait();
    resetBtnStep(btn);
    closeMod('lohModal');
    await refreshAll();
  } catch (e) { resetBtnStep(btn); alert(cleanErr(e)); }
}

async function skipLohTx(btn) {
  const s = await getSignerVerified(); if (!s) return;
  try {
    const w = ethers.parseUnits("1", 18);
    await ensureCycleApprove(s, ADDR_PROTOCOL, w, t => setBtnStep(btn, t));
    setBtnStep(btn, "Confirming $1...");
    const p = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTO, s);
    const tx = await p.skipLetterOfHappiness();
    setBtnStep(btn, "Syncing...");
    await tx.wait();
    resetBtnStep(btn);
    closeMod('lohModal');
    await refreshAll();
  } catch (e) { resetBtnStep(btn); alert(cleanErr(e)); }
}

async function buyPassTx(btn) {
  const s = await getSignerVerified(); if (!s) return;
  try {
    const w = ethers.parseUnits("2", 18);
    await ensureCycleApprove(s, ADDR_PROTOCOL, w, t => setBtnStep(btn, t));
    setBtnStep(btn, "Confirming $2...");
    const p = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTO, s);
    const tx = await p.buy24hGreenLightPass();
    setBtnStep(btn, "Syncing...");
    await tx.wait();
    resetBtnStep(btn, "✓ +24h Active");
    await refreshAll();
  } catch (e) { resetBtnStep(btn); alert(cleanErr(e)); }
}

async function submitPromoTx(btn) {
  const s = await getSignerVerified(); if (!s) return;
  const u = ($('promoUrlField').value || "").trim();
  if (u.length < 10) return alert("Enter valid URL.");
  try {
    setBtnStep(btn, "Submitting...");
    const p = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTO, s);
    const tx = await p.submitPromoLink(u);
    await tx.wait();
    $('promoUrlField').value = "";
    resetBtnStep(btn, "✓ Sent");
    await refreshAll();
  } catch (e) { resetBtnStep(btn); alert(cleanErr(e)); }
}

async function tipTx(id, btn) {
  const s = await getSignerVerified(); if (!s) return;
  try {
    await ensureCycleApprove(s, ADDR_PROTOCOL, ethers.parseUnits("1", 18), t => setBtnStep(btn, t));
    setBtnStep(btn, "Tipping $1...");
    const p = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTO, s);
    const tx = await p.tipPromoCreator(id);
    await tx.wait();
    resetBtnStep(btn, "✓ Tipped");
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
      const tx = await p.claimCompetitionPrize();
      await tx.wait();
    } else {
      const w = ethers.parseUnits("2", 18);
      await ensureCycleApprove(s, ADDR_PROTOCOL, w, t => setBtnStep(btn, t));
      setBtnStep(btn, "Buying Ticket ($2)...");
      const tx = await p.enterCompetition();
      await tx.wait();
    }
    resetBtnStep(btn, "✓ Confirmed");
    await refreshAll();
  } catch (e) { resetBtnStep(btn); alert(cleanErr(e)); }
}

async function claimMgrTx(btn) {
  const s = await getSignerVerified(); if (!s) return;
  try { setBtnStep(btn, "Claiming..."); const p = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTO, s); const tx = await p.claimManagerDailyShare(); await tx.wait(); resetBtnStep(btn, "✓ Claimed"); await refreshAll(); } catch (e) { resetBtnStep(btn); alert(cleanErr(e)); }
}

async function claimV2Tx(btn) {
  const s = await getSignerVerified(); if (!s) return;
  try { setBtnStep(btn, "Claiming..."); const p = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTO, s); const tx = await p.claimV2LoyaltyRebate(); await tx.wait(); resetBtnStep(btn, "✓ Claimed"); await refreshAll(); } catch (e) { resetBtnStep(btn); alert(cleanErr(e)); }
}

async function clearExcessTx(btn) {
  const s = await getSignerVerified(); if (!s) return;
  try { setBtnStep(btn, "Sweeping..."); const p = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTO, s); const tx = await p.sweepIdlePools(); await tx.wait(); resetBtnStep(btn, "✓ Synced"); await refreshAll(); } catch (e) { resetBtnStep(btn); alert(cleanErr(e)); }
}

// MONITOR / COORDINATOR ACTIONS
async function activatePresetComp(presetIdx, btn) {
  const pr = COMP_PRESETS[presetIdx];
  if (!pr) return;
  const s = await getSignerVerified(); if (!s) return;
  try {
    const totalPrizeUsd = pr.p1 + pr.p2 + pr.p3;
    const availPool = st.vault ? numU(st.vault.compPool) : 0;

    if (availPool < totalPrizeUsd) {
      const shortfall = Math.ceil(totalPrizeUsd - availPool);
      if (!confirm(`Competition Pool has $${availPool.toFixed(2)} and needs $${totalPrizeUsd} initial seed. Fund $${shortfall} and activate "${pr.title}"?`)) return;
      const fundWei = ethers.parseUnits(String(shortfall), 18);
      await ensureCycleApprove(s, ADDR_VAULT, fundWei, t => setBtnStep(btn, t));
      setBtnStep(btn, `Funding $${shortfall}...`);
      const vaultWrite = new ethers.Contract(ADDR_VAULT, ABI_VAULT, s);
      const fTx = await vaultWrite.fundVaultPool(3, fundWei);
      await fTx.wait();
    }

    setBtnStep(btn, "Activating...");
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
    const tx = await proto.startCompetitionRound(cfg);
    await tx.wait();
    resetBtnStep(btn, "● ONGOING");
    await refreshAll();
  } catch (e) { resetBtnStep(btn); alert(cleanErr(e)); }
}

async function startCustomCompTx(btn) {
  const s = await getSignerVerified(); if (!s) return;
  try {
    const p1 = Number($('cfgP1').value || 50), p2 = Number($('cfgP2').value || 30), p3 = Number($('cfgP3').value || 20);
    const need = p1 + p2 + p3;
    const avail = st.vault ? numU(st.vault.compPool) : 0;
    if (avail < need) {
      const diff = Math.ceil(need - avail);
      const fundWei = ethers.parseUnits(String(diff), 18);
      await ensureCycleApprove(s, ADDR_VAULT, fundWei, t => setBtnStep(btn, t));
      setBtnStep(btn, `Funding $${diff}...`);
      const v = new ethers.Contract(ADDR_VAULT, ABI_VAULT, s);
      const ft = await v.fundVaultPool(3, fundWei);
      await ft.wait();
    }
    setBtnStep(btn, "Activating...");
    const cfg = {
      targetDirects: Number($('cfgDir').value || 3),
      targetTeamVol: ethers.parseUnits(String($('cfgVol').value || 300), 18),
      targetPromos: Number($('cfgPrm').value || 2),
      firstPrize: ethers.parseUnits(String(p1), 18),
      secondPrize: ethers.parseUnits(String(p2), 18),
      thirdPrize: ethers.parseUnits(String(p3), 18),
      durationHours: Number($('cfgHrs').value || 72)
    };
    const p = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTO, s);
    const tx = await p.startCompetitionRound(cfg); await tx.wait();
    resetBtnStep(btn, "✓ Activated");
    await refreshAll();
  } catch (e) { resetBtnStep(btn); alert(cleanErr(e)); }
}

async function verifyPromoTx(id, ok, btn) {
  const s = await getSignerVerified(); if (!s) return;
  const note = ok ? "Verified" : (prompt("Short rejection note:", "Lacks project relevance") || "Redo");
  try { setBtnStep(btn, "..."); const p = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTO, s); const tx = await p.verifyPromoLink(id, ok, note); await tx.wait(); resetBtnStep(btn); await refreshAll(); } catch (e) { resetBtnStep(btn); alert(cleanErr(e)); }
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
    const tx = await v.fundVaultPool(poolId, w); await tx.wait();
    resetBtnStep(btn, "✓ Funded");
    await refreshAll();
  } catch (e) { resetBtnStep(btn); alert(cleanErr(e)); }
}

async function finalizeCompTx(btn) {
  const s = await getSignerVerified(); if (!s) return;
  try { setBtnStep(btn, "Ending..."); const p = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTO, s); const tx = await p.finalizeExpiredCompetition(); await tx.wait(); resetBtnStep(btn, "✓ Ended"); await refreshAll(); } catch (e) { resetBtnStep(btn); alert(cleanErr(e)); }
}

async function setAuditorTx(active, btn) {
  const s = await getSignerVerified(); if (!s) return;
  const a = ($('audAddrIn').value || "").trim();
  if (!ethers.isAddress(a)) return alert("Invalid 0x address.");
  try { setBtnStep(btn, "Saving..."); const p = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTO, s); const tx = await p.setTaskAuditor(a, active); await tx.wait(); resetBtnStep(btn, "✓ Saved"); $('audAddrIn').value = ""; } catch (e) { resetBtnStep(btn); alert(cleanErr(e)); }
}

function cleanErr(err) {
  const r = String(err?.shortMessage || err?.message || err);
  if (r.includes("user rejected") || r.includes("User denied")) return "Transaction cancelled in wallet.";
  if (r.includes("PendingLetterOfHappiness")) return "Submit your Letter of Happiness first ($0 Free or $1 Skip).";
  if (r.includes("CooldownActive")) return "15-minute cooldown is active (or tap Skip Cooldown $1).";
  if (r.includes("InvalidTierOrLockedByVault")) return `Selected tier is gated by Vault Safeguard #2! ($100 unlocks at $150 Vault; $500 unlocks at $1,000 Vault).`;
  if (r.includes("Insufficient balance")) return "Insufficient Mock USDT! Open Dashboard -> tap '+1,000 Mock USDT'.";
  if (r.includes("Only locked protocol")) return `Vault is not locked yet! In Remix, call lockProtocolPermanently(${ADDR_PROTOCOL}) on GHM21V3Vault (${ADDR_VAULT}).`;
  if (r.includes("InvalidState")) return "Action unavailable right now (check if you already have an active card or pending LOH/Recommit).";
  return r.slice(0, 180);
}

// ================= UI RENDERING =================

function renderHeaderAndDock() {
  const now = Math.floor(Date.now() / 1000);
  const badNet = Boolean(userAddr && walChain && walChain !== CHAIN_ID);

  $('walDot').className = 'status-dot' + (userAddr ? (badNet ? ' warn' : ' live') : '');
  $('walAddrTxt').innerText = userAddr ? sAddr(userAddr) : "Connect Wallet";
  $('monitorNavBtn').style.display = st.isCoord ? 'inline-block' : 'none';

  $('hdrVolTxt').innerText = `${st.vol.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USDT`;
  $('hdrClearedTxt').innerText = `#${st.cleared}`;
  $('hdrVaultTxt').innerText = `$${st.vault ? fmtU(st.vault.burnerReady) : '0.00'}`;
  if (st.lastAct > 0) $('hdrActTxt').innerText = `${Math.max(0, Math.floor((now - st.lastAct)/60))}m ago • BNB`;

  const m = st.mem;
  const activeRef = m ? Number(m.activeCardRef) : 0;
  const cRnd = m ? Number(m.circleRound) : 0;
  const cTier = (m && numU(m.circleTier) >= 20) ? Math.round(numU(m.circleTier)) : 20;
  const grads = m ? Number(m.completedCircles) : 0;
  const inCd = Boolean(m && Number(m.cooldownUntil) > now);
  const oweLoh = Boolean(m && m.pendingLoh);
  const isRecommitStage = (activeRef === 0 && (cRnd === 1 || cRnd === 2));

  if (selUsd > st.maxTier) selUsd = st.maxTier >= 50 ? 50 : 20;
  const dispTier = isRecommitStage ? cTier : selUsd;

  [20, 50, 100, 500].forEach(a => {
    const b = $('amt_' + a);
    if (!b) return;
    const lockedByVault = a > st.maxTier;
    const lockedByCircle = isRecommitStage && a !== cTier;
    b.disabled = Boolean(mainBtnBusyTxt) || activeRef > 0 || lockedByVault || lockedByCircle;
    b.classList.toggle('selected', dispTier === a);
  });

  // Right status pill in Dock
  if (activeRef > 0) {
    $('phOpenTxt').innerText = `Active: #${activeRef} (R${cRnd}/3)`;
  } else if (isRecommitStage) {
    $('phOpenTxt').innerText = `Next: R${cRnd + 1}/3 ($${cTier})`;
  } else {
    $('phOpenTxt').innerText = grads > 0 ? `R1/3 • ${grads}🎓` : `Max Tier: $${st.maxTier}`;
  }

  const mainBtn = $('mainActionBtn');
  mainBtn.className = 'v2-main-btn';

  if (mainBtnBusyTxt) {
    mainBtn.innerText = mainBtnBusyTxt;
    mainBtn.classList.add('busy-state');
    mainBtn.disabled = true;
    if (mainSubBusyHtml) $('phDynamicLine').innerHTML = mainSubBusyHtml;
    return;
  }

  if (badNet) {
    mainBtn.innerText = "Switch to BNB Chain";
    mainBtn.classList.add('net-state');
    mainBtn.disabled = false;
    $('phDynamicLine').innerHTML = `Wallet on Chain ${walChain} &mdash; switch to <b>BNB Smart Chain (56)</b>`;
  } else if (activeRef > 0) {
    mainBtn.innerText = `Card #${activeRef} Live (R${cRnd}/3)`;
    mainBtn.disabled = true;
    const onTop = activeRef === st.liveCardId;
    $('phDynamicLine').innerHTML = onTop
      ? `Your Card <b class="green">#${activeRef} (R${cRnd}/3)</b> is at <b>#1</b> on the Single Line &mdash; clears on next PH!`
      : `Your Card <b class="cyan">#${activeRef} (R${cRnd}/3)</b> is queued in 1:1 Relay behind #${st.liveCardId}.`;
  } else if (oweLoh) {
    const earned = getLatestTurnEarnedUsd();
    mainBtn.innerText = "📢 Submit LOH";
    mainBtn.classList.add('loh-state', 'blink');
    mainBtn.disabled = false;
    const nextStepTxt = cRnd === 0 ? "start new Circle" : `unlock R${cRnd + 1}/3 Recommit`;
    $('phDynamicLine').innerHTML = `Payout <b class="green">+$${earned.toFixed(2)}</b> received &mdash; submit LOH ($0 or $1 Skip) to ${nextStepTxt}!`;
  } else if (inCd) {
    const s = Number(m.cooldownUntil) - now;
    const mm = Math.floor(s / 60), ss = s % 60;
    mainBtn.innerText = `⚡ Skip Cooldown ($1)`;
    mainBtn.classList.add('cd-skip-state');
    mainBtn.disabled = false;
    $('phDynamicLine').innerHTML = `Cooldown: <b class="cyan">${mm}m ${ss < 10 ? '0' : ''}${ss}s</b> &mdash; wait free or tap <b>Skip ($1 to Vault)</b>`;
  } else if (isRecommitStage) {
    const nextR = cRnd + 1;
    const pay50 = cTier / 2;
    const listTarget = (cTier * st.recommitPct) / 100;
    const markupPct = Math.round((st.recommitPct - 50) * 2); // 70% of tier = +40% on 50% recommit; 65% of tier = +30% on 50% recommit
    mainBtn.innerText = `Recommit R${nextR}/3 ($${pay50})`;
    mainBtn.classList.add('recommit-state');
    mainBtn.disabled = false;
    $('phDynamicLine').innerHTML = `R${nextR}/3 ($${cTier} Circle): Pay <b>$${pay50.toFixed(2)}</b> (5% Internal Fee) &rarr; Listed <b class="green">$${listTarget.toFixed(2)}</b> (+${markupPct}% on $${pay50})`;
  } else {
    const reb15 = selUsd * 0.15;
    const list65 = selUsd * 0.65;
    // Standard (+40% recommit = $14 on $10): 15% + 65% + 70% + 70% - 200% = +20% of tier (+$4 on $20 | +$20 on $100)
    // V1 Floor (+30% recommit = $13 on $10): 15% + 65% + 65% + 65% - 200% = +10% of tier (+$2 on $20 | +$10 on $100)
    const netCircle = st.recommitPct >= 70 ? (selUsd * 0.20) : (selUsd * 0.10);
    const stdNet = selUsd * 0.20;
    mainBtn.innerText = `Provide Help ($${selUsd}) • R1/3`;
    mainBtn.disabled = false;
    $('phDynamicLine').innerHTML = `R1/3: Pay <b>$${selUsd.toFixed(2)}</b> &rarr; Instant <b class="cyan">$${reb15.toFixed(2)}</b> Rebate (15%) + Listed <b class="green">$${list65.toFixed(2)}</b> (65%) &bull; Circle: <b class="green">+$${(st.recommitPct >= 70 ? netCircle : stdNet).toFixed(2)}</b>`;
  }
}

function buildSingleCardRowHtml(c, isCompleted) {
  const isVault = c.wallet.toLowerCase() === ADDR_VAULT.toLowerCase();
  const me = userAddr && c.wallet.toLowerCase() === userAddr.toLowerCase();
  const disp = isVault ? "Vault Reserve" : sAddr(c.wallet);
  const rndLbl = isVault ? "GENESIS" : `R${c.round}/3`;
  const metaTxt = isVault
    ? (isCompleted ? `Seeded $${c.recUsd.toFixed(2)} to Elastic Vault` : `1st PH seeds 72% relay into Elastic Vault`)
    : `Tier:$${c.tierUsd.toFixed(0)} &bull; Paid:$${c.paidUsd.toFixed(0)}`;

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

  // Header Badge: Elastic Vault Rate & Tier Unlock Info
  const badge = $('closerHeaderBadge');
  if (badge) {
    const onFloor = st.recommitPct < 70;
    badge.className = `closer-pill${onFloor ? '' : ' hot'}`;
    badge.innerText = onFloor
      ? `V1 Safety Floor: +30% (<$50 Vault)`
      : `Recommit +40% • Max $${st.maxTier}`;
  }

  // LINE 1: THE ONE ACTIVE #1 SEEKER CARD
  $('phCardNum').innerText = st.liveCardId;

  if (!lc || lc.cardId === 0) {
    $('phPctLbl').innerText = "Syncing...";
    $('phFillBar').style.width = "0%";
    $('phInnerRow').innerHTML = `<div class="c-single-line"><span class="c-badge">#${st.liveCardId}</span><span class="muted-xs">Connecting to BNB Smart Chain...</span></div><span class="c-right-tag">&mdash;</span>`;
  } else if (lc.cardId === 1 && lc.wallet.toLowerCase() === ADDR_VAULT.toLowerCase() && lc.targetUsd === 0) {
    $('phPctLbl').innerText = "Genesis Vault Seed";
    $('phFillBar').style.width = "100%";
    $('phInnerRow').innerHTML = `
      ${buildSingleCardRowHtml(lc, false)}
      <span class="c-right-tag">1st PH Clears</span>
    `;
  } else {
    const rem = Math.max(0, lc.targetUsd - lc.recUsd);
    const pct = lc.targetUsd > 0 ? Math.min(100, Math.round((lc.recUsd / lc.targetUsd) * 100)) : 0;
    $('phPctLbl').innerText = pct > 0
      ? `${pct}% ($${lc.recUsd.toFixed(2)} / $${lc.targetUsd.toFixed(2)})`
      : `Seeking $${lc.targetUsd.toFixed(2)} (1 PH = 1 GH)`;
    $('phFillBar').style.width = `${pct}%`;

    $('phInnerRow').innerHTML = `
      ${buildSingleCardRowHtml(lc, false)}
      <span class="c-right-tag">$${rem.toFixed(2)} Left</span>
    `;
  }

  // Subtle 1-line Elastic Vault & Relay status underneath Live Card
  if ($('recTargetTxt')) {
    const behind = Math.max(0, st.tailCardId - st.liveCardId);
    const queueNote = behind > 0 ? ` • +${behind} in 1:1 Relay (#${st.liveCardId + 1}${behind > 1 ? '..#' + st.tailCardId : ''})` : ` • Instant 1-Hit Clear`;
    $('recTargetTxt').innerText = `$${vRes.toFixed(2)} Ready (In & Out)${queueNote}`;
  }

  // LINE 2: COMPLETED CARDS (1 PH = 1 GH • 100% PAID • V2 CALM #10171F / #8B8E91 PALETTE)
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
    return c.wallet.toLowerCase().includes(q) || (isV && "vault reserve".includes(q));
  });

  if (!filtered.length) {
    $('completedCardsStream').innerHTML = `<div class="u-card stepped-faded"><div class="empty-row">${q ? 'No matching card or wallet found.' : 'Cleared 1 PH = 1 GH cards step down here automatically.'}</div></div>`;
  } else {
    $('completedCardsStream').innerHTML = filtered.slice(0, 60).map(c => {
      const mine = userAddr && c.wallet.toLowerCase() === userAddr.toLowerCase();
      const paidDisp = c.recUsd > 0 ? c.recUsd : c.targetUsd;
      const hashUrl = `https://bscscan.com/address/${ADDR_PROTOCOL}`;
      return `
        <div class="u-card stepped-faded${mine ? ' mine' : ''}">
          ${buildSingleCardRowHtml(c, true)}
          <a href="${hashUrl}" target="_blank" rel="noopener" class="card-status-lnk" title="Verify on BscScan">+$${paidDisp.toFixed(2)} Cleared &#8599;</a>
        </div>
      `;
    }).join("");
  }
}

function renderModals() {
  const now = Math.floor(Date.now() / 1000);
  const m = st.mem, acc = st.acc, v = st.vault;

  $('dshUsdtBal').innerText = `$${st.usdtBal.toFixed(2)}`;
  $('dshTotPh').innerText = `$${acc ? fmtU(acc.totalCheckoutPaid) : '0.00'}`;
  $('dshTotGh').innerText = `$${acc ? fmtU(acc.totalPayoutReceived) : '0.00'}`;

  const cRnd = m ? Number(m.circleRound) : 0;
  const grads = m ? Number(m.completedCircles) : 0;
  const actRef = m ? Number(m.activeCardRef) : 0;
  const nextStageLbl = actRef > 0 ? `R${cRnd}/3 Live` : (cRnd === 0 ? "R1/3" : `R${cRnd + 1}/3`);
  $('dshActiveOwed').innerText = `${nextStageLbl} • ${grads}🎓`;

  if (m?.pendingLoh) $('dshNodeState').innerText = "Pending LOH";
  else if (actRef > 0) $('dshNodeState').innerText = `Card #${actRef} Live`;
  else if (cRnd === 1 || cRnd === 2) $('dshNodeState').innerText = `Ready for R${cRnd + 1}/3`;
  else $('dshNodeState').innerText = "Ready for R1/3";

  if ($('dshCapTxt')) {
    const nextUnlock = st.maxTier < 100 ? " ($100 @ $150 Vault)" : (st.maxTier < 500 ? " ($500 @ $1,000 Vault)" : " (All Unlocked)");
    $('dshCapTxt').innerText = `Up to $${st.maxTier} Open${nextUnlock}`;
  }
  if ($('dshCardRefBadge')) {
    $('dshCardRefBadge').innerText = actRef > 0 ? `Active Card #${actRef}` : `Graduated: ${grads}`;
  }

  $('dshV2Pool').innerText = `$${v ? fmtU(v.v2BridgePool) : '0.00'}`;
  $('dshV2Got').innerText = `$${acc ? fmtU(acc.v2RebateClaimed) : '0.00'}`;
  renderPersonalHistoryDOM();

  const rNames = ["Member", "Guider", "Leader", "Manager"];
  const rk = m ? Number(m.rank) : 0;
  $('tmRankTxt').innerText = rNames[rk] || "Member";
  $('tmDirTxt').innerText = m ? Number(m.directs) : 0;
  $('tmVolTxt').innerText = `$${acc ? numU(acc.teamVolume).toFixed(0) : '0'}`;
  $('tmRefEarned').innerText = `$${acc ? fmtU(acc.totalReferralEarned) : '0.00'}`;
  const gl = m ? Math.max(0, Number(m.greenLightUntil) - now) : 0;
  $('tmGreenTxt').innerText = gl > 0 ? (gl > 3000000 ? "Permanent ✓" : `${Math.floor(gl/3600)}h ${Math.floor((gl%3600)/60)}m`) : "Expired";

  const maxLv = rk === 0 ? 1 : (rk === 1 ? 2 : (rk === 2 ? 3 : 5));
  for (let i = 1; i <= 5; i++) $('lv' + i).classList.toggle('on', i <= maxLv);
  const orig = window.location.origin && window.location.origin !== "null" ? window.location.origin + window.location.pathname : "https://ghm21.io/";
  $('refLinkField').value = userAddr ? `${orig}?ref=${userAddr}` : `${orig}?ref=`;
  $('tmMgrPool').innerText = `$${v ? fmtU(v.mgrPool) : '0.00'}`;
  $('tmMgrBtn').disabled = !(rk === 3 && gl > 0);

  $('tskVerCnt').innerText = `${m ? Number(m.verifiedPromos) : 0} Verified`;
  $('communityFeedBox').innerHTML = st.promos.length ? st.promos.map(p => {
    const s = Number(p.status);
    const b = s === 1 ? '✅' : (s === 2 ? '❌' : '⏳');
    return `<div class="feed-card"><div style="min-width:0"><b>${b} ${sAddr(p.author)}</b><a href="${p.url}" target="_blank" rel="noopener" style="display:block;color:var(--cyan);max-width:240px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${p.url}</a></div><button class="sm-btn cyan" onclick="tipTx(${Number(p.id)}, this)">$1 Tip (${Number(p.tipsCount)})</button></div>`;
  }).join("") : `<div class="empty-row">No promos submitted yet.</div>`;

  if (v) {
    $('vltRes').innerText = `$${fmtU(v.burnerReady)}`;
    $('vltCleared').innerText = `$${fmtU(v.totalElasticPaid)}`;
    $('vltWait').innerText = st.recommitPct >= 70 ? '+40% (70%)' : '+30% (65%)';
    $('vltSafe').innerText = `$${fmtU(v.safetyReserve)}`;
    $('vltS1').innerText = `$${fmtU(v.stream1RelayAndFees)}`;
    $('vltS2').innerText = `$${fmtU(v.stream2Matrix)}`;
    $('vltS3').innerText = `$${fmtU(v.stream3Loh)}`;
    $('vltS4').innerText = `$${fmtU(v.stream4PassesTips)}`;
  }

  const cr = st.compRound, cp = st.compProg;
  const compRunning = Boolean(cr && cr.active && Number(cr.endsAt) > now && Number(cr.winnersCount) < 3);

  if (st.isCoord) {
    $('monCardTxt').innerText = `#${st.liveCardId}`;
    $('monResTxt').innerText = `$${v ? fmtU(v.burnerReady) : '0.00'}`;
    $('monWaitTxt').innerText = `$${st.maxTier}`;
    $('monCompTxt').innerText = `$${v ? fmtU(v.compPool) : '0.00'}`;
    $('monActiveCompBadge').innerText = compRunning ? `Round #${Number(cr.roundId)} LIVE` : "Ready to Activate";

    $('monPresetList').innerHTML = COMP_PRESETS.map((pr, idx) => {
      const totPrize = pr.p1 + pr.p2 + pr.p3;
      const isThisLive = compRunning && Number(cr.targetDirects) === pr.directs;
      return `
        <div class="preset-row ${isThisLive ? 'live-round' : ''}">
          <div class="preset-info">
            <b>${pr.title} &mdash; <span class="gold">$${totPrize}+ Growing Pool</span> ($${pr.p1}/$${pr.p2}/$${pr.p3})</b>
            <small>Target: ${pr.directs} Directs &bull; $${pr.vol} Team Vol &bull; ${pr.promos} Promos</small>
          </div>
          <button class="sm-btn ${isThisLive ? 'gold' : ''}" ${compRunning ? 'disabled' : ''} onclick="activatePresetComp(${idx}, this)">
            ${isThisLive ? '● ONGOING' : 'Turn On'}
          </button>
        </div>
      `;
    }).join("");

    const pend = st.promos.filter(p => Number(p.status) === 0);
    $('monPendingPromos').innerHTML = pend.length ? pend.map(p => `
      <div class="feed-card">
        <div style="min-width:0"><b>#${Number(p.id)} ${sAddr(p.author)}</b><a href="${p.url}" target="_blank" rel="noopener" style="display:block;color:var(--cyan);max-width:210px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${p.url}</a></div>
        <div class="copy-bar"><button class="sm-btn" onclick="verifyPromoTx(${Number(p.id)},true,this)">&#10003;</button><button class="sm-btn cyan" onclick="verifyPromoTx(${Number(p.id)},false,this)">&#10005;</button></div>
      </div>
    `).join("") : `<div class="empty-row">Zero pending promos</div>`;
    $('monOpsOnlyBox').style.display = (userAddr && st.ops && userAddr.toLowerCase() === st.ops.toLowerCase()) ? 'flex' : 'none';
  }

  if (cr && Number(cr.roundId) > 0) {
    $('cmpTitle').innerText = `Round #${Number(cr.roundId)} ${compRunning ? '● LIVE ($2 Ticket: +$1 Pot / +$1 Vault)' : '(Ended)'}`;
    $('cmpEscrow').innerText = `Escrow: $${v ? fmtU(v.compEscrow) : '0.00'}`;
    $('cmpDesc').innerText = `Target: ${Number(cr.targetDirects)}+ Directs • $${numU(cr.targetTeamVol).toFixed(0)}+ Team Vol • ${Number(cr.targetPromos)}+ Promos`;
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
      $('cmpProg').innerText = `Progress: ${dG}/${Number(cr.targetDirects)} Dir • $${vG.toFixed(0)}/$${numU(cr.targetTeamVol).toFixed(0)} • ${pG}/${Number(cr.targetPromos)} Promos`;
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
      else { btn.innerText = "Buy Ticket ($2)"; btn.disabled = !compRunning; }
    }
  }
}

function renderAll() {
  renderHeaderAndDock();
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
  const ref = new URLSearchParams(window.location.search).get("ref");
  if (ref && ethers.isAddress(ref)) sponsorAddr = ethers.getAddress(ref);

  syncStaticAddressLinks();
  await getReader();

  const restored = await trySilentWalletRestore();
  if (!restored) {
    setTimeout(async () => { if (!rawWal && await trySilentWalletRestore()) refreshAll(); }, 250);
    setTimeout(async () => { if (!rawWal && await trySilentWalletRestore()) refreshAll(); }, 700);
  }

  await refreshAll();

  // V2-Style 8-Second Background Auto-Refresh Across All Sections & Open Modals
  setInterval(() => {
    if (!document.hidden) refreshAll();
  }, 8000);

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) refreshAll();
  });
  window.addEventListener("focus", () => refreshAll());

  setInterval(() => renderHeaderAndDock(), 1000);
};
