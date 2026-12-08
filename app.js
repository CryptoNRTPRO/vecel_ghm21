const $ = id => document.getElementById(id);

// LIVE DEPLOYED GHM21 V3 v8 SINGLE-CARD CONTRACTS (BNB SMART CHAIN - CHAIN 56)
const ADDR_USDT     = "0xd4747C71E24538Ae69Ac83cc04Ca0e7a4aD25219";
const ADDR_VAULT    = "0x195b67C55D858cA458dA7Fc0E5788eCdC9369D0b";
const ADDR_PROTOCOL = "0x434ba388f2C525Cf2F8C38b132B2A93278ACff65";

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

const CYCLE_APPROVE_WEI = ethers.parseUnits("235", 18);

const CACHE_KEY      = "ghm21_v3_v17_" + ADDR_PROTOCOL.slice(2, 10).toLowerCase();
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
  "function getVaultOverview() external view returns (tuple(uint256 burnerReady, uint256 stream1Checkout, uint256 stream2Matrix, uint256 stream3Loh, uint256 stream4PassesTips, uint256 totalProfitPaid, uint256 v2BridgePool, uint256 compPool, uint256 compEscrow, uint256 mgrPool, uint256 safetyReserve))",
  "function fundVaultPool(uint8 _poolId, uint256 _amount) external",
  "function isLocked() external view returns (bool)"
];

const ABI_PROTO = [
  "function operationsWallet() external view returns (address)",
  "function provideHelp(uint256 _baseAmount, address _sponsor) external",
  "function sweepIdlePools() external",
  "function submitLetterOfHappiness(string _handle, string _message) external",
  "function skipLetterOfHappiness() external",
  "function skipCooldown() external",
  "function buy24hGreenLightPass() external",
  "function buyDualTurnPass() external",
  "function submitPromoLink(string _promoUrl) external",
  "function tipPromoCreator(uint32 _promoId) external",
  "function enterCompetition() external",
  "function claimCompetitionPrize() external",
  "function claimManagerDailyShare() external",
  "function claimV2LoyaltyRebate() external",
  "function setTaskAuditor(address _auditorWallet, bool _active) external",
  "function verifyPromoLink(uint32 _promoId, bool _approved, string _feedback) external",
  "function startCompetitionRound(tuple(uint32 targetDirects, uint128 targetTeamVol, uint32 targetPromos, uint128 firstPrize, uint128 secondPrize, uint128 thirdPrize, uint32 durationHours) _cfg) external",
  "function finalizeExpiredCompetition() external",
  "function getSingleCardMarketplace(uint256 _completedLimit) external view returns (tuple(uint32 cardId, uint128 filledOrPaid, address closer, uint96 closerBonus, tuple(address wallet, uint96 phBase, uint96 ghTotal)[] members)[])",
  "function getCardsByIds(uint32[] _cardIds) external view returns (tuple(uint32 cardId, uint128 filledOrPaid, address closer, uint96 closerBonus, tuple(address wallet, uint96 phBase, uint96 ghTotal)[] members)[])",
  "function getWalletCards(address _wallet, uint256 _limit) external view returns (tuple(uint32 cardId, uint128 filledOrPaid, address closer, uint96 closerBonus, tuple(address wallet, uint96 phBase, uint96 ghTotal)[] members)[])",
  "function getDashboardSnapshot(address _user) external view returns (tuple(uint256 totalVolume, uint256 liveCardId, uint256 cardFilled, uint256 cardsCleared, uint256 currentUnitPayout, uint256 closerBonusReward, uint256 lastActivityTime, bool safetyNetActivated, tuple(address sponsor, bool registered, bool pendingLoh, uint40 cooldownUntil, uint40 greenLightUntil, uint40 dualCapUntil, uint32 directs, uint32 verifiedPromos, uint8 rank, uint128 activePrincipal) member, tuple(uint128 teamVolume, uint128 totalCheckoutPaid, uint128 totalPayoutReceived, uint128 totalReferralEarned, uint128 closerBonusEarned, uint128 v2RebateClaimed, uint40 lastManagerClaimDay, uint40 lastV2ClaimDay, bool safetyClaimed) accounting, bool isCoordinator))",
  "function getPromoCount() external view returns (uint256)",
  "function getPromoById(uint256 _promoId) external view returns (tuple(uint32 id, address author, string url, uint32 tipsCount, uint8 status, uint40 submittedAt))",
  "function getCompetitionSnapshot(address _user) external view returns (tuple(uint32 roundId, bool active, uint32 targetDirects, uint128 targetTeamVol, uint32 targetPromos, uint128[3] prizes, address[3] winners, bool[3] claimed, uint8 winnersCount, uint40 endsAt) _round, tuple(uint32 roundId, bool entered, uint32 baselineDirects, uint128 baselineTeamVol, uint32 baselinePromos, uint8 podiumSpot) _userProg)",
  "event ProvideHelpCompleted(address indexed member, uint256 baseAmount, uint256 feeAmount, uint256 indexed liveCardId)",
  "event InstantCardPayout(address indexed recipient, uint256 principalPaid, uint256 vaultProfitPaid, uint256 indexed cardId)",
  "event CardCloserBonusAwarded(address indexed closer, uint256 bonusAmount, uint256 indexed closedCardId)",
  "event LetterOfHappinessSubmitted(address indexed member, string handle, string message)",
  "event LetterOfHappinessSkipped(address indexed member, uint256 feeToBurner)",
  "event CooldownSkipped(address indexed member, uint256 feeToBurner)",
  "event GreenLightPassPurchased(address indexed member, uint40 activeUntil)",
  "event DualTurnPassPurchased(address indexed member, uint40 activeUntil)",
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
  liveCardId: 2,
  filled: 0,
  cleared: 0,
  unitPayout: 25,
  closerReward: 1,
  lastAct: 0,
  usdtBal: 0,
  mem: null,
  acc: null,
  isCoord: false,
  vault: null,
  vaultLocked: true,
  liveMembers: [],
  receivingCard: null,
  completedCards: [],
  personalHistory: [],
  promos: [],
  compRound: null,
  compProg: null,
  lastCycleEarnedUsd: 25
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
  searchTimer = setTimeout(() => runOnChainSearch(val), 260);
}

function clearCardSearch() {
  if ($('cardSearchIn')) $('cardSearchIn').value = "";
  if ($('clearSearchBtn')) $('clearSearchBtn').style.display = 'none';
  deepSearchResults = null;
  deepSearchQuery = "";
  renderMarketplace();
}

function mapCardView(cv, useGhTotal = false) {
  const cId = Number(cv.cardId);
  const closer = cv.closer || ethers.ZeroAddress;
  const closerBonus = numU(cv.closerBonus);
  const totalPaid = numU(cv.filledOrPaid);
  const members = (cv.members || []).map(m => {
    const ph = numU(m.phBase);
    const gh = numU(m.ghTotal);
    return {
      wallet: m.wallet,
      phUsd: ph,
      ghUsd: gh,
      amt: useGhTotal && gh > 0 ? gh : ph,
      isCloser: closer !== ethers.ZeroAddress && m.wallet.toLowerCase() === closer.toLowerCase() && closerBonus > 0
    };
  });
  return { cardId: cId, totalPaid, closer, closerBonus, members };
}

async function runOnChainSearch(rawVal) {
  const q = rawVal.trim().replace(/^#/, "");
  const maxDoneId = st.liveCardId - 2;
  try {
    const rp = await getReader();
    const proto = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTO, rp);

    if (/^\d+$/.test(q)) {
      const id = Number(q);
      if (id >= 1 && id <= maxDoneId) {
        const res = await proto.getCardsByIds([id]);
        if (res && res.length && res[0].members.length > 0) {
          deepSearchQuery = q.toLowerCase();
          deepSearchResults = [mapCardView(res[0], true)];
          renderMarketplace();
        }
      }
    } else if (ethers.isAddress(rawVal.trim())) {
      const list = await proto.getWalletCards(ethers.getAddress(rawVal.trim()), 40);
      deepSearchQuery = rawVal.trim().toLowerCase();
      deepSearchResults = list
        .filter(cv => Number(cv.cardId) >= 1 && Number(cv.cardId) <= maxDoneId)
        .map(cv => mapCardView(cv, true));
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
  const tot = st.acc ? numU(st.acc.totalPayoutReceived) : 0;
  return tot >= 1 ? tot : st.unitPayout;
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
    $('lohMsgIn').value = `${whoPart} — Received +$${earned.toFixed(2)} USDT 1:1 Single-Card payout directly to my wallet on GHM21! (${dateStr}) Code is Law!`;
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
    if (onStatusCb) onStatusCb("Approving USDT...", "Confirm cycle USDT approval in your wallet...");
    const uWrite = new ethers.Contract(ADDR_USDT, ABI_USDT, signer);
    const tx = await uWrite.approve(spender, approveAmt);
    if (onStatusCb) onStatusCb("Approving • Syncing...", "Waiting for USDT cycle approval block...");
    await tx.wait();
  }
}

// ================= V2-STYLE DOCK SELECTION & MULTI-STATE ACTION =================

function selectAmt(usd) {
  const open = Math.max(0, Math.round(100 - st.filled));
  if (usd > open) return;
  selUsd = usd;
  renderHeaderAndDock();
}

async function onMainActionClick() {
  if (mainBtnBusyTxt) return;
  if (!userAddr) return openMod('walletModal');
  if (walChain && walChain !== CHAIN_ID) return await switchChain();
  if (st.mem?.pendingLoh) return openMod('lohModal');

  const now = Math.floor(Date.now() / 1000);
  if (st.mem && Number(st.mem.cooldownUntil) > now) {
    return await skipCooldownTx();
  }

  const open = Math.max(0, Math.round(100 - st.filled));
  const useUsd = Math.min(selUsd, open);
  if (useUsd < 20) return;
  await doProvideHelp(useUsd);
}

// ================= 100% ON-CHAIN SINGLE-CARD SYNC ENGINE =================

async function refreshAll() {
  if (isRefreshing) return;
  isRefreshing = true;
  try {
    const rp = await getReader();
    const proto = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTO, rp);
    const vault = new ethers.Contract(ADDR_VAULT, ABI_VAULT, rp);
    const usdt  = new ethers.Contract(ADDR_USDT, ABI_USDT, rp);
    const who = userAddr || "0x0000000000000000000000000000000000000001";

    const [snap, cardsArr, vOv, vLocked, opsA, cSnap, pCnt] = await Promise.all([
      proto.getDashboardSnapshot(who),
      proto.getSingleCardMarketplace(50),
      vault.getVaultOverview(),
      vault.isLocked(),
      proto.operationsWallet(),
      proto.getCompetitionSnapshot(who),
      proto.getPromoCount()
    ]);

    st.ops = opsA;
    st.vol = numU(snap.totalVolume);
    st.liveCardId = Number(snap.liveCardId);
    st.filled = numU(snap.cardFilled);
    st.cleared = Number(snap.cardsCleared);
    st.unitPayout = numU(snap.currentUnitPayout);
    st.closerReward = numU(snap.closerBonusReward);
    st.lastAct = Number(snap.lastActivityTime);
    st.mem = snap.member;
    st.acc = snap.accounting;
    st.isCoord = Boolean(snap.isCoordinator);
    st.vault = vOv;
    st.vaultLocked = Boolean(vLocked);
    st.compRound = cSnap._round;
    st.compProg = cSnap._userProg;

    if (cardsArr && cardsArr.length >= 2) {
      const liveCv = mapCardView(cardsArr[0], false);
      st.liveMembers = liveCv.members;
      st.receivingCard = mapCardView(cardsArr[1], false);
      st.completedCards = cardsArr.slice(2).map(cv => mapCardView(cv, true));
    }

    if (userAddr) {
      st.usdtBal = numU(await usdt.balanceOf(userAddr));
      if (rawWal) walChain = await getWalChain(rawWal);
      if ($('dashModal')?.style.display === 'flex' || st.mem?.pendingLoh) {
        await syncPersonalHistoryLogs();
      }
    }

    const totP = Number(pCnt), nP = Math.min(15, totP), pArr = [];
    for (let i = 0; i < nP; i++) pArr.push(proto.getPromoById(totP - 1 - i));
    st.promos = await Promise.all(pArr);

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

        if (p.name === "ProvideHelpCompleted" && p.args.member.toLowerCase() === uLow) {
          uStore.items[k] = { kind: "PH", blk: lg.blockNumber, idx, hash: lg.transactionHash, amt: 0, lbl: `Provide Help (Card #${p.args.liveCardId})`, val: `-$${fmtU(p.args.baseAmount + p.args.feeAmount)}`, cls: "cyan" };
        } else if (p.name === "InstantCardPayout" && p.args.recipient.toLowerCase() === uLow) {
          const tot = numU(p.args.principalPaid) + numU(p.args.vaultProfitPaid);
          uStore.items[k] = { kind: "GH", blk: lg.blockNumber, idx, hash: lg.transactionHash, amt: tot, lbl: `1:1 Card Payout (#${p.args.cardId})`, val: `+$${tot.toFixed(2)}`, cls: "green" };
        } else if (p.name === "CardCloserBonusAwarded" && p.args.closer.toLowerCase() === uLow) {
          const bAmt = numU(p.args.bonusAmount);
          uStore.items[k] = { kind: "CLOSER", blk: lg.blockNumber, idx, hash: lg.transactionHash, amt: bAmt, lbl: `🏆 Card #${p.args.closedCardId} Closer Bonus`, val: `+$${bAmt.toFixed(2)}`, cls: "gold" };
        } else if (p.name === "LetterOfHappinessSubmitted" && p.args.member.toLowerCase() === uLow) {
          uStore.items[k] = { kind: "LOH", blk: lg.blockNumber, idx, hash: lg.transactionHash, amt: 0, lbl: `Letter of Happiness`, val: `Verified`, cls: "green" };
        } else if (p.name === "LetterOfHappinessSkipped" && p.args.member.toLowerCase() === uLow) {
          uStore.items[k] = { kind: "SKIP", blk: lg.blockNumber, idx, hash: lg.transactionHash, amt: 0, lbl: `LOH Instant Skip`, val: `-$1.00`, cls: "cyan" };
        } else if (p.name === "CooldownSkipped" && p.args.member.toLowerCase() === uLow) {
          uStore.items[k] = { kind: "CDSKIP", blk: lg.blockNumber, idx, hash: lg.transactionHash, amt: 0, lbl: `15m Cooldown Skip`, val: `-$1.00`, cls: "cyan" };
        } else if (p.name === "GreenLightPassPurchased" && p.args.member.toLowerCase() === uLow) {
          uStore.items[k] = { kind: "PASS", blk: lg.blockNumber, idx, hash: lg.transactionHash, amt: 0, lbl: `+24h Green Light Pass`, val: `-$2.00`, cls: "cyan" };
        } else if (p.name === "DualTurnPassPurchased" && p.args.member.toLowerCase() === uLow) {
          uStore.items[k] = { kind: "DUAL", blk: lg.blockNumber, idx, hash: lg.transactionHash, amt: 0, lbl: `+24h Dual-Card Pass`, val: `-$2.00`, cls: "cyan" };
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
    arr.forEach(x => { if ((x.kind === "GH" || x.kind === "CLOSER") && x.blk >= lastLohBlk) earned += Number(x.amt || 0); });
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

async function doProvideHelp(baseUsd) {
  const s = await getSignerVerified();
  if (!s) return;
  const u = Math.round(baseUsd / 20);
  const payUsd = baseUsd + u * 3;
  const willClose = Math.round(st.filled + baseUsd) === 100;
  const totWei = ethers.parseUnits(String(payUsd), 18);
  const baseWei = ethers.parseUnits(String(baseUsd), 18);

  try {
    await ensureCycleApprove(s, ADDR_PROTOCOL, totWei, (btnTxt, subHtml) => setMainBusy(btnTxt, subHtml));

    setMainBusy(`Confirming PH ($${payUsd})...`, `Confirm <b>$${payUsd.toFixed(2)} USDT</b> Provide Help${willClose ? ' (+$1.00 Closer Bonus!)' : ''} in wallet...`);
    const proto = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTO, s);
    const tx = await proto.provideHelp(baseWei, sponsorAddr);

    setMainBusy("Broadcasted • Syncing...", "Transaction sent &mdash; waiting for BNB Chain confirmation...");
    await tx.wait();

    setMainBusy(
      willClose ? "🏆 Card Closed (+$1)!" : "✓ PH Confirmed!",
      willClose
        ? `<b class="gold">🏆 Card #${st.liveCardId} closed! +$1.00 Closer Bonus paid!</b>`
        : `<b class="green">+$${baseUsd} Provide Help recorded on Card #${st.liveCardId}!</b>`
    );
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
    setMainBusy("✓ Cooldown Unlocked!", `<b class="green">15m cooldown cleared! Ready to Provide Help.</b>`);
    await refreshAll();
    setTimeout(() => clearMainBusy(), 1400);
  } catch (e) {
    clearMainBusy();
    alert(cleanErr(e));
  }
}

async function buyDualPassTx(btn) {
  const s = await getSignerVerified(); if (!s) return;
  try {
    const w = ethers.parseUnits("2", 18);
    await ensureCycleApprove(s, ADDR_PROTOCOL, w, t => setBtnStep(btn, t));
    setBtnStep(btn, "Confirming $2...");
    const p = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTO, s);
    const tx = await p.buyDualTurnPass();
    setBtnStep(btn, "Syncing...");
    await tx.wait();
    resetBtnStep(btn, "✓ $200 Cap Active");
    await refreshAll();
  } catch (e) { resetBtnStep(btn); alert(cleanErr(e)); }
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
    const m = ($('lohMsgIn').value || "Received Get Help payout on GHM21!").trim();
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
  try { setBtnStep(btn, "Sweeping..."); const p = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTO, s); const tx = await p.sweepIdlePools(); await tx.wait(); resetBtnStep(btn, "✓ Checked"); await refreshAll(); } catch (e) { resetBtnStep(btn); alert(cleanErr(e)); }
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
  const amt = prompt(poolId === 1 ? "Amount to add to Vault Profit Reserve:" : "Amount to add to Competition Pool:", "100");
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
  if (r.includes("PendingLetterOfHappiness")) return "Submit your Letter of Happiness first.";
  if (r.includes("CooldownActive")) return "15-minute cooldown is active (or tap Skip Cooldown $1).";
  if (r.includes("CapExceeded")) return "Active card cap reached! Open Dashboard -> buy '+Dual-Card Pass ($2)' to unlock up to $200 active.";
  if (r.includes("Insufficient balance")) return "Insufficient Mock USDT! Open Dashboard -> tap '+1,000 Mock USDT'.";
  if (r.includes("Only locked protocol")) return `Vault is not locked yet! In Remix, call lockProtocolPermanently(${ADDR_PROTOCOL}) on GHM21V3Vault (${ADDR_VAULT}).`;
  if (r.includes("InvalidState")) return "Action unavailable right now (check if LOH is pending or round is active).";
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
  const open = Math.max(0, Math.round(100 - st.filled));
  $('phOpenTxt').innerText = `Open: $${open.toFixed(2)}`;
  if (selUsd > open && open >= 20) selUsd = open;

  const inCd = Boolean(m && Number(m.cooldownUntil) > now);
  const oweLoh = Boolean(m && m.pendingLoh);

  [20, 40, 60, 80, 100].forEach(a => {
    const b = $('amt_' + a);
    b.disabled = Boolean(mainBtnBusyTxt) || (a > open);
    b.classList.toggle('selected', selUsd === a && a <= open);
  });

  const u = Math.round(selUsd / 20);
  const fee = u * 3;
  const pay = selUsd + fee;
  const unitPay = st.unitPayout >= 20 ? st.unitPayout : 25;
  const getEst = u * unitPay;
  const netEst = getEst - pay;
  const willClose = selUsd === open && open >= 20;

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
  } else if (oweLoh) {
    const earned = getLatestTurnEarnedUsd();
    mainBtn.innerText = "📢 Submit LOH";
    mainBtn.classList.add('loh-state', 'blink');
    mainBtn.disabled = false;
    $('phDynamicLine').innerHTML = `1:1 Payout <b class="green">+$${earned.toFixed(2)}</b> completed &mdash; submit LOH ($0 or $1 Skip)`;
  } else if (inCd) {
    const s = Number(m.cooldownUntil) - now;
    const mm = Math.floor(s / 60), ss = s % 60;
    mainBtn.innerText = `⚡ Skip Cooldown ($1)`;
    mainBtn.classList.add('cd-skip-state');
    mainBtn.disabled = false;
    $('phDynamicLine').innerHTML = `Cooldown: <b class="cyan">${mm}m ${ss < 10 ? '0' : ''}${ss}s</b> &mdash; wait free or tap <b>Skip ($1 to Vault)</b>`;
  } else {
    mainBtn.innerText = willClose ? `Close Card ($${pay}) 🏆` : `Provide Help ($${pay})`;
    mainBtn.disabled = open < 20;
    const closerTag = willClose && st.closerReward >= 1
      ? ` &bull; <b class="gold">+Win $1.00 Closer!</b>`
      : ` &bull; <span class="gold">Close = +$1</span>`;
    $('phDynamicLine').innerHTML = `Pay <b>$${pay.toFixed(2)}</b> &rarr; Get <b class="green">$${getEst.toFixed(2)}</b> (${netEst >= 0 ? '+' : ''}$${netEst.toFixed(2)} Net)${closerTag}`;
  }
}

// Strict 0x802F...CF65 on every card + 🏆 Closer Badge + zero mobile chopping!
function buildUnifiedCardLine(badgeTxt, list) {
  const itemsHtml = list.map((item, idx) => {
    const wLow = item.wallet.toLowerCase();
    const me = userAddr && wLow === userAddr.toLowerCase();
    const isVault = wLow === ADDR_VAULT.toLowerCase();
    const disp = isVault ? "Vault Reserve" : sAddr(item.wallet);
    const trophy = item.isCloser && !isVault ? " 🏆" : "";
    const sep = idx < list.length - 1 ? `<span class="sep-dot">&bull;</span>` : "";
    return `<span class="addr-inline${me ? ' me' : ''}${isVault ? ' ice' : ''}" onclick="copyTxt('${item.wallet}')" title="${item.wallet}">${disp}<small>($${item.amt.toFixed(0)})${trophy}</small></span>${sep}`;
  }).join("");
  return `<div class="c-single-line"><span class="c-badge">${badgeTxt}</span>${itemsHtml}</div>`;
}

function renderMarketplace() {
  const filled = Math.min(100, Math.max(0, st.filled));
  const leftOnCard = Math.max(0, 100 - filled);
  const pctFilled = Math.min(100, Math.round(filled));

  // 1. SINGLE LIVE ROTATING $100 CARD
  $('phCardNum').innerText = st.liveCardId;
  $('phPctLbl').innerText = `${pctFilled}% ($${filled.toFixed(0)} / $100)`;
  $('phFillBar').style.width = `${pctFilled}%`;

  const closerBadge = $('closerHeaderBadge');
  if (closerBadge) {
    const hot = pctFilled >= 60 && leftOnCard > 0;
    closerBadge.className = `closer-pill${hot ? ' hot' : ''}`;
    closerBadge.innerHTML = hot
      ? `&#128293; Close $${leftOnCard.toFixed(0)} &rarr; Win +$1.00!`
      : `&#127942; Finish Card = +$1.00 Bonus!`;
  }

  if (!st.liveMembers || !st.liveMembers.length) {
    $('phInnerRow').innerHTML = `
      <div class="c-single-line">
        <span class="c-badge">#${st.liveCardId}</span>
        <span class="muted-xs">Open $100 Card &mdash; tap $20&ndash;$100 ($100 closes instantly for +$1 Bonus!)</span>
      </div>
      <span class="c-right-tag">$${leftOnCard.toFixed(0)} Open</span>
    `;
  } else {
    $('phInnerRow').innerHTML = `
      ${buildUnifiedCardLine("#" + st.liveCardId, st.liveMembers)}
      <span class="c-right-tag">$${leftOnCard.toFixed(0)} Open</span>
    `;
  }

  // Subtle 1-line live 1:1 payout target indicator
  if ($('recTargetTxt') && st.receivingCard) {
    const rc = st.receivingCard;
    const recNames = (rc.members || []).map(m =>
      m.wallet.toLowerCase() === ADDR_VAULT.toLowerCase()
        ? `Vault Reserve ($100 Seed)`
        : `${sAddr(m.wallet)} ($${m.phUsd.toFixed(0)})`
    ).join(" • ");
    $('recTargetTxt').innerText = `Card #${rc.cardId} → ${recNames || 'Vault Reserve'}`;
  }

  // 2. COMPLETED CARDS (1 PH = 1 GH • 100% PAID • V2 CALM #10171F / #8B8E91 PALETTE)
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
    return c.members.some(m => {
      const isV = m.wallet.toLowerCase() === ADDR_VAULT.toLowerCase();
      return m.wallet.toLowerCase().includes(q) || (isV && "vault reserve".includes(q));
    });
  });

  if (!filtered.length) {
    $('completedCardsStream').innerHTML = `<div class="u-card stepped-faded"><div class="empty-row">${q ? 'No matching card or wallet found.' : 'Rotated $100 cards rest here at 100% Cleared (1 PH = 1 GH).'}</div></div>`;
  } else {
    $('completedCardsStream').innerHTML = filtered.slice(0, 60).map(c => {
      const mine = userAddr && c.members.some(m => m.wallet.toLowerCase() === userAddr.toLowerCase());
      const hashUrl = `https://bscscan.com/address/${ADDR_PROTOCOL}`;
      return `
        <div class="u-card stepped-faded${mine ? ' mine' : ''}">
          ${buildUnifiedCardLine("#" + c.cardId, c.members)}
          <a href="${hashUrl}" target="_blank" rel="noopener" class="card-status-lnk" title="Verify contract on BscScan">Cleared &#8599;</a>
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
  const actPrin = m ? numU(m.activePrincipal) : 0;
  const closerTot = acc ? numU(acc.closerBonusEarned) : 0;
  $('dshActiveOwed').innerText = `$${actPrin.toFixed(0)} / +$${closerTot.toFixed(0)}🏆`;
  $('dshNodeState').innerText = m?.pendingLoh ? "Pending LOH" : (m?.registered ? "Active" : "Ready");

  const dualLeft = (m && m.dualCapUntil !== undefined) ? Math.max(0, Number(m.dualCapUntil) - now) : 0;
  if ($('dshCapTxt')) {
    $('dshCapTxt').innerText = dualLeft > 0
      ? (dualLeft > 3000000 ? "$200 (2 Cards • Permanent)" : `$200 (2 Cards • ${Math.floor(dualLeft/3600)}h ${Math.floor((dualLeft%3600)/60)}m)`)
      : "$100 (1 Card)";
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
    $('vltCleared').innerText = `$${fmtU(v.totalProfitPaid)}`;
    $('vltWait').innerText = `$${st.unitPayout.toFixed(2)}`;
    $('vltSafe').innerText = `$${fmtU(v.safetyReserve)}`;
    $('vltS1').innerText = `$${fmtU(v.stream1Checkout)}`;
    $('vltS2').innerText = `$${fmtU(v.stream2Matrix)}`;
    $('vltS3').innerText = `$${fmtU(v.stream3Loh)}`;
    $('vltS4').innerText = `$${fmtU(v.stream4PassesTips)}`;
  }

  const cr = st.compRound, cp = st.compProg;
  const compRunning = Boolean(cr && cr.active && Number(cr.endsAt) > now && Number(cr.winnersCount) < 3);

  if (st.isCoord) {
    $('monCardTxt').innerText = `#${st.liveCardId} (${Math.round(st.filled)}%)`;
    $('monResTxt').innerText = `$${v ? fmtU(v.burnerReady) : '0.00'}`;
    $('monWaitTxt').innerText = `$${st.unitPayout.toFixed(2)}`;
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
    $('cmpP1').innerText = `$${numU(cr.prizes[0]).toFixed(2)}`;
    $('cmpP2').innerText = `$${numU(cr.prizes[1]).toFixed(2)}`;
    $('cmpP3').innerText = `$${numU(cr.prizes[2]).toFixed(2)}`;
    $('cmpS1').innerText = cr.winners[0] !== ethers.ZeroAddress ? sAddr(cr.winners[0]) : "OPEN";
    $('cmpS2').innerText = cr.winners[1] !== ethers.ZeroAddress ? sAddr(cr.winners[1]) : "OPEN";
    $('cmpS3').innerText = cr.winners[2] !== ethers.ZeroAddress ? sAddr(cr.winners[2]) : "OPEN";

    const ent = cp && Number(cp.roundId) === Number(cr.roundId) && cp.entered;
    if (ent && m && acc) {
      const dG = Math.max(0, Number(m.directs) - Number(cp.baselineDirects));
      const vG = Math.max(0, numU(acc.teamVolume) - numU(cp.baselineTeamVol));
      const pG = Math.max(0, Number(m.verifiedPromos) - Number(cp.baselinePromos));
      $('cmpProg').innerText = `Progress: ${dG}/${Number(cr.targetDirects)} Dir • $${vG.toFixed(0)}/$${numU(cr.targetTeamVol).toFixed(0)} • ${pG}/${Number(cr.targetPromos)} Promos`;
    } else {
      $('cmpProg').innerText = "$2 Ticket adds +$1.00 to prizes & +$1.00 to Vault Reserve.";
    }

    const spot = ent ? Number(cp.podiumSpot) : 0;
    const btn = $('cmpBtn');
    if (!btn.dataset.orig) {
      if (spot >= 1 && cr.claimed[spot - 1]) { btn.innerText = "Claimed ✓"; btn.disabled = true; }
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

  setInterval(() => {
    if (!document.hidden) refreshAll();
  }, 8000);

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) refreshAll();
  });
  window.addEventListener("focus", () => refreshAll());

  setInterval(() => renderHeaderAndDock(), 1000);
};
