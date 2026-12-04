const $ = id => document.getElementById(id);

// LIVE DEPLOYED GHM21 V3 CONTRACTS (BNB SMART CHAIN MAINNET - CHAIN ID 56)
const ADDR_USDT     = "0xd4747C71E24538Ae69Ac83cc04Ca0e7a4aD25219";
const ADDR_VAULT    = "0x0f5759592962Bdb39ac9f936BA50e5DAbb55208f";
const ADDR_PROTOCOL = "0xa998BF2D3F391FE4d35Fda751451df1De0Ea6832";

const CHAIN_ID = 56;
const CHAIN_HEX = "0x38";
const RPCS = [
  "https://bsc-rpc.publicnode.com",
  "https://bsc.drpc.org",
  "https://binance.llamarpc.com",
  "https://bsc-dataseed1.bnbchain.org",
  "https://bsc-dataseed2.bnbchain.org"
];

// Dedicated log-friendly BNB Chain RPCs (supports eth_getLogs cleanly across 2,000-block chunks)
const LOG_RPCS = [
  "https://bsc-rpc.publicnode.com",
  "https://bsc.drpc.org",
  "https://binance.llamarpc.com",
  "https://1rpc.io/bnb"
];

// Genesis block window just before GHM21V3Protocol (0xa998...6832) deployment on Dec 4, 2026
const LOG_CHUNK_SIZE = 2000;
const INITIAL_LOOKBACK_BLOCKS = 24000; // ~18+ hours on BSC, scanned cleanly in 2,000-block chunks once, then incremental!

// SAFE CYCLE APPROVAL CAP (118 USDT = $100 max PH + $15 fee + $3 buffer; zero scary Unlimited MaxUint256!)
const CYCLE_APPROVE_WEI = ethers.parseUnits("118", 18);

// PERSISTENT STORAGE KEYS (WALLET AUTO-RECONNECT + MARKETPLACE CACHE)
const CACHE_KEY      = "ghm21_v3_chain56_a998_v15";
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
  "function getVaultOverview() external view returns (tuple(uint256 burnerReady, uint256 stream1Checkout, uint256 stream2Matrix, uint256 stream3Loh, uint256 stream4PassesTips, uint256 totalExcessBurned, uint256 v2BridgePool, uint256 compPool, uint256 compEscrow, uint256 mgrPool, uint256 safetyReserve))",
  "function fundVaultPool(uint8 _poolId, uint256 _amount) external",
  "function isLocked() external view returns (bool)"
];

const ABI_PROTO = [
  "function operationsWallet() external view returns (address)",
  "function provideHelp(uint256 _baseAmount, address _sponsor) external",
  "function burnWaitingExcess() external",
  "function submitLetterOfHappiness(string _handle, string _message) external",
  "function skipLetterOfHappiness() external",
  "function buy24hGreenLightPass() external",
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
  "function getActiveCardRecipients() external view returns (tuple(address wallet, uint128 owed, uint128 received)[])",
  "function getDashboardSnapshot(address _user) external view returns (tuple(uint256 totalVolume, uint256 cardId, uint256 cardFilled, uint256 cardsCleared, uint256 waitingExcess, uint256 lastActivityTime, bool safetyNetActivated, tuple(address sponsor, bool registered, bool pendingLoh, uint40 cooldownUntil, uint40 greenLightUntil, uint32 directs, uint32 verifiedPromos, uint8 rank, uint128 activeOwed) member, tuple(uint128 teamVolume, uint128 totalCheckoutPaid, uint128 totalPayoutReceived, uint128 totalReferralEarned, uint128 v2RebateClaimed, uint40 lastManagerClaimDay, uint40 lastV2ClaimDay, bool safetyClaimed) accounting, bool isCoordinator))",
  "function getPromoCount() external view returns (uint256)",
  "function getPromoById(uint256 _promoId) external view returns (tuple(uint32 id, address author, string url, uint32 tipsCount, uint8 status, string feedback, uint40 submittedAt))",
  "function getCompetitionSnapshot(address _user) external view returns (tuple(uint32 roundId, bool active, uint32 targetDirects, uint128 targetTeamVol, uint32 targetPromos, uint128[3] prizes, address[3] winners, bool[3] claimed, uint8 winnersCount, uint40 endsAt) _round, tuple(uint32 roundId, bool entered, uint32 baselineDirects, uint128 baselineTeamVol, uint32 baselinePromos, uint8 podiumSpot) _userProg)",
  "event ProvideHelpCompleted(address indexed member, uint256 baseAmount, uint256 feeAmount, uint256 indexed cardId)",
  "event InstantCardPayout(address indexed recipient, uint256 amount, uint256 indexed cardId)",
  "event QueueExcessBurned(address indexed recipient, uint256 amount)",
  "event LetterOfHappinessSubmitted(address indexed member, string handle, string message)",
  "event LetterOfHappinessSkipped(address indexed member, uint256 feeToBurner)",
  "event GreenLightPassPurchased(address indexed member, uint40 activeUntil)",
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

// Live In-Button Transaction Feedback State (visible on Mobile & Desktop!)
let mainBtnBusyTxt = "";
let mainSubBusyHtml = "";

let st = {
  ops: "",
  vol: 0,
  cardId: 1,
  filled: 0,
  cleared: 0,
  waitEx: 0,
  lastAct: 0,
  usdtBal: 0,
  mem: null,
  acc: null,
  isCoord: false,
  vault: null,
  vaultLocked: true,
  ghRecipients: [],
  phIndividualRows: [],
  paidIndividualRows: [],
  personalHistory: [],
  promos: [],
  compRound: null,
  compProg: null,
  lastCycleEarnedUsd: 26
};

const numU = v => { try { return Number(ethers.formatUnits(v || 0n, 18)); } catch { return 0; } };
const fmtU = (v, d = 2) => numU(v).toFixed(d);
const sAddr = a => (!a || a.length < 10) ? "—" : (a.slice(0, 6) + "..." + a.slice(-4));
// Always preserves the last 3 to 4 characters so every member recognizes their wallet even on small phones!
function fitAddr(a, count) {
  if (!a || a.length < 10) return "—";
  if (count >= 5) return ".." + a.slice(-3);             // e.g. ..273
  if (count === 4) return ".." + a.slice(-4);            // e.g. ..3273
  if (count === 3) return a.slice(2, 4) + ".." + a.slice(-4); // e.g. a4..3273
  if (count === 2) return a.slice(0, 4) + ".." + a.slice(-4); // e.g. 0xa4..3273
  return a.slice(0, 6) + ".." + a.slice(-4);             // e.g. 0xa4f9..3273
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

// IN-BUTTON STATUS HELPERS (SO MOBILE USERS ALWAYS SEE LIVE PROGRESS IN THE BUTTON ITSELF)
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

// LOH AUTO-FILL (EARNED AMOUNT + TIMEZONE COUNTRY & FLAG + DATE)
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
  return tot >= 1 ? tot : 26;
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
    $('lohMsgIn').value = `${whoPart} — Received +$${earned.toFixed(2)} USDT Get Help payout directly to my wallet on GHM21! (${dateStr}) Code is Law!`;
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
    return raw ? JSON.parse(raw) : { phEntries: {}, payouts: {}, myTx: {} };
  } catch {
    return { phEntries: {}, payouts: {}, myTx: {} };
  }
}

function saveCardCache(obj) {
  try { localStorage.setItem(CACHE_KEY, JSON.stringify(obj)); } catch {}
}

// ================= PERSISTENT MULTI-WALLET AUTO-RECONNECT ENGINE =================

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
      // Test an actual 500-block getLogs call so we NEVER pick a node that blocks eth_getLogs!
      await p.getLogs({ address: ADDR_PROTOCOL, fromBlock: Math.max(0, blk - 500), toBlock: blk });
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
      // Optimistically display saved address while mobile/extension provider finishes injecting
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

// CYCLE-BASED USDT APPROVAL (118 USDT PER CYCLE INSTEAD OF UNLIMITED MaxUint256!)
async function ensureCycleApprove(signer, spender, reqWei, onStatusCb) {
  const rp = await getReader();
  const uRead = new ethers.Contract(ADDR_USDT, ABI_USDT, rp);
  const cur = await uRead.allowance(userAddr, spender);
  if (cur < reqWei) {
    // Approve safe single-cycle cap (118 USDT) — or exact reqWei if larger (e.g. Coordinator funding Comp Pool)
    const approveAmt = reqWei > CYCLE_APPROVE_WEI ? reqWei : CYCLE_APPROVE_WEI;
    if (onStatusCb) onStatusCb("Approving USDT...", "Confirm cycle USDT approval (118 USDT) in wallet...");
    const uWrite = new ethers.Contract(ADDR_USDT, ABI_USDT, signer);
    const tx = await uWrite.approve(spender, approveAmt);
    if (onStatusCb) onStatusCb("Approving • Syncing...", "Waiting for USDT cycle approval block...");
    await tx.wait();
  }
}

// ================= V2-STYLE DOCK SELECTION & ACTION =================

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
  if (st.mem && Number(st.mem.cooldownUntil) > now) return;

  const open = Math.max(0, Math.round(100 - st.filled));
  const useUsd = Math.min(selUsd, open);
  if (useUsd < 20) return;
  await doProvideHelp(useUsd);
}

// ================= REAL-TIME POLLING & TWO-PART INDIVIDUAL MARKETPLACE ENGINE =================

async function refreshAll() {
  if (isRefreshing) return;
  isRefreshing = true;
  try {
    const rp = await getReader();
    const proto = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTO, rp);
    const vault = new ethers.Contract(ADDR_VAULT, ABI_VAULT, rp);
    const usdt  = new ethers.Contract(ADDR_USDT, ABI_USDT, rp);
    const who = userAddr || "0x0000000000000000000000000000000000000001";

    const [snap, vOv, vLocked, recs, opsA, cSnap, pCnt, blk] = await Promise.all([
      proto.getDashboardSnapshot(who),
      vault.getVaultOverview(),
      vault.isLocked(),
      proto.getActiveCardRecipients(),
      proto.operationsWallet(),
      proto.getCompetitionSnapshot(who),
      proto.getPromoCount(),
      rp.getBlockNumber()
    ]);

    st.ops = opsA;
    st.vol = numU(snap.totalVolume);
    st.cardId = Number(snap.cardId);
    st.filled = numU(snap.cardFilled);
    st.cleared = Number(snap.cardsCleared);
    st.waitEx = numU(snap.waitingExcess);
    st.lastAct = Number(snap.lastActivityTime);
    st.mem = snap.member;
    st.acc = snap.accounting;
    st.isCoord = Boolean(snap.isCoordinator);
    st.vault = vOv;
    st.vaultLocked = Boolean(vLocked);
    st.compRound = cSnap._round;
    st.compProg = cSnap._userProg;

    if (userAddr) {
      st.usdtBal = numU(await usdt.balanceOf(userAddr));
      if (rawWal) walChain = await getWalChain(rawWal);
    }

    st.ghRecipients = recs.map(r => ({
      wallet: r.wallet,
      owed: numU(r.owed),
      received: numU(r.received),
      rem: Math.max(0, numU(r.owed) - numU(r.received))
    }));

    await syncIndividualMarketplace(proto, blk);
    if (userAddr) await loadPersonalHistory(false);

    const totP = Number(pCnt), nP = Math.min(15, totP), pArr = [];
    for (let i = 0; i < nP; i++) pArr.push(proto.getPromoById(totP - 1 - i));
    st.promos = await Promise.all(pArr);

    st.lastSyncTs = Date.now();
    renderAll();
  } catch (e) {
    readProv = null;
    logProv = null;
    console.error("Sync err:", e);
  } finally {
    isRefreshing = false;
  }
}

// DETERMINISTIC CHUNKED CONTRACT LOG SCANNER (100% IDENTICAL DATA ON EVERY BROWSER & WALLET!)
async function fetchProtocolLogsChunk(fromBlk, toBlk) {
  for (const url of LOG_RPCS) {
    try {
      const p = (logProv && logProv._getConnection && logProv._getConnection().url === url)
        ? logProv
        : new ethers.JsonRpcProvider(url, CHAIN_ID, { staticNetwork: true });
      const logs = await p.getLogs({ address: ADDR_PROTOCOL, fromBlock: fromBlk, toBlock: toBlk });
      logProv = p;
      return logs;
    } catch {}
  }
  return null;
}

async function syncAllProtocolEvents(proto, latestBlk) {
  const cache = loadCardCache();
  if (!cache.phEvs) cache.phEvs = {};
  if (!cache.payEvs) cache.payEvs = {};
  if (!cache.burnEvs) cache.burnEvs = {};
  if (!cache.otherEvs) cache.otherEvs = {};

  // Determine start block: either incremental from last fully synced block (with 25-block reorg overlap) or clean chunked backfill
  const defaultStart = Math.max(0, latestBlk - INITIAL_LOOKBACK_BLOCKS);
  let cursor = cache.syncedToBlock ? Math.max(defaultStart, cache.syncedToBlock - 25) : defaultStart;

  // Scan forward in safe 2,000-block chunks (100% accepted by all BSC Mainnet public RPCs!)
  while (cursor <= latestBlk) {
    const endBlk = Math.min(latestBlk, cursor + LOG_CHUNK_SIZE - 1);
    const rawLogs = await fetchProtocolLogsChunk(cursor, endBlk);
    if (rawLogs === null) break; // Keep syncedToBlock at last verified chunk so next 8s tick retries cleanly!

    rawLogs.forEach(lg => {
      let parsed = null;
      try { parsed = proto.interface.parseLog(lg); } catch {}
      if (!parsed) return;
      const idx = lg.index !== undefined ? lg.index : (lg.logIndex || 0);
      const k = `${lg.transactionHash}_${idx}`;

      if (parsed.name === "ProvideHelpCompleted") {
        const baseUsd = numU(parsed.args.baseAmount);
        cache.phEvs[k] = {
          duringCardId: Number(parsed.args.cardId),
          formedCardId: Number(parsed.args.cardId) + 1,
          wallet: parsed.args.member,
          phUsd: baseUsd,
          feeUsd: numU(parsed.args.feeAmount),
          ghUsd: Math.round(baseUsd / 20) * 26,
          blk: lg.blockNumber,
          idx: idx,
          txHash: lg.transactionHash
        };
      } else if (parsed.name === "InstantCardPayout") {
        cache.payEvs[k] = {
          cardId: Number(parsed.args.cardId),
          wallet: parsed.args.recipient,
          amt: numU(parsed.args.amount),
          blk: lg.blockNumber,
          idx: idx,
          txHash: lg.transactionHash
        };
      } else if (parsed.name === "QueueExcessBurned") {
        cache.burnEvs[k] = {
          wallet: parsed.args.recipient,
          amt: numU(parsed.args.amount),
          blk: lg.blockNumber,
          idx: idx,
          txHash: lg.transactionHash
        };
      } else if (parsed.name === "LetterOfHappinessSubmitted") {
        cache.otherEvs[k] = { kind: "LOH", wallet: parsed.args.member, blk: lg.blockNumber, idx: idx, txHash: lg.transactionHash, lbl: "Letter of Happiness", val: "Verified", cls: "green" };
      } else if (parsed.name === "LetterOfHappinessSkipped") {
        cache.otherEvs[k] = { kind: "SKIP", wallet: parsed.args.member, blk: lg.blockNumber, idx: idx, txHash: lg.transactionHash, lbl: "LOH Instant Skip", val: "-$1.00", cls: "cyan" };
      } else if (parsed.name === "GreenLightPassPurchased") {
        cache.otherEvs[k] = { kind: "PASS", wallet: parsed.args.member, blk: lg.blockNumber, idx: idx, txHash: lg.transactionHash, lbl: "+24h Green Light Pass", val: "-$2.00", cls: "cyan" };
      } else if (parsed.name === "CompetitionPrizeClaimed") {
        cache.otherEvs[k] = { kind: "COMP", wallet: parsed.args.winner, blk: lg.blockNumber, idx: idx, txHash: lg.transactionHash, lbl: `Competition Prize (#${parsed.args.place})`, val: `+$${fmtU(parsed.args.amount)}`, cls: "gold" };
      }
    });

    cache.syncedToBlock = endBlk;
    cursor = endBlk + 1;
  }

  saveCardCache(cache);
  return cache;
}

async function syncIndividualMarketplace(proto, latestBlk) {
  const cache = await syncAllProtocolEvents(proto, latestBlk);

  // Build Unified Cards Map (Card #1 = Vault Reserve $100; Card #K = all contributors who joined during Card #(K-1))
  const cards = {};
  cards[1] = {
    cardId: 1,
    phMap: {},
    ghMap: { [ADDR_VAULT.toLowerCase()]: { wallet: ADDR_VAULT, amt: 100 } },
    totalOwed: 100,
    paidSoFar: st.cardId > 1 ? 100 : st.filled,
    txHash: ""
  };

  const sortedPh = Object.values(cache.phEvs).sort((a, b) => (a.blk - b.blk) || (a.idx - b.idx));

  const walletSlots = {};
  sortedPh.forEach(ev => {
    const cId = ev.formedCardId;
    if (!cards[cId]) {
      cards[cId] = { cardId: cId, phMap: {}, ghMap: {}, totalOwed: 0, paidSoFar: 0, txHash: ev.txHash, blk: ev.blk };
    }
    const wLow = ev.wallet.toLowerCase();
    if (!cards[cId].phMap[wLow]) cards[cId].phMap[wLow] = { wallet: ev.wallet, amt: 0 };
    cards[cId].phMap[wLow].amt += ev.phUsd;

    if (!cards[cId].ghMap[wLow]) cards[cId].ghMap[wLow] = { wallet: ev.wallet, amt: 0 };
    cards[cId].ghMap[wLow].amt += ev.ghUsd;

    cards[cId].totalOwed += ev.ghUsd;
    cards[cId].txHash = ev.txHash;
    cards[cId].blk = ev.blk;

    if (!walletSlots[wLow]) walletSlots[wLow] = [];
    walletSlots[wLow].push({ cardId: cId, rem: ev.ghUsd });
  });

  // Fallback backfill if a card existed prior to initial lookback window: ensure every cardId 2..(st.cardId-1) appears!
  Object.values(cache.payEvs).forEach(p => {
    const cId = Number(p.cardId);
    if (cId >= 2 && !cards[cId]) {
      cards[cId] = { cardId: cId, phMap: {}, ghMap: {}, totalOwed: 0, paidSoFar: 0, txHash: p.txHash, blk: p.blk };
    }
    if (cId >= 2 && Object.keys(cards[cId].ghMap).length === 0) {
      const wLow = p.wallet.toLowerCase();
      if (!cards[cId].ghMap[wLow]) cards[cId].ghMap[wLow] = { wallet: p.wallet, amt: 0 };
      cards[cId].ghMap[wLow].amt += p.amt;
      cards[cId].totalOwed += p.amt;
    }
  });

  // Apply all chronological payouts (InstantCardPayout + QueueExcessBurned) FIFO against each wallet's card obligations!
  const allPayouts = [
    ...Object.values(cache.payEvs),
    ...Object.values(cache.burnEvs)
  ].sort((a, b) => (a.blk - b.blk) || (a.idx - b.idx));

  allPayouts.forEach(p => {
    const wLow = p.wallet.toLowerCase();
    if (wLow === ADDR_VAULT.toLowerCase()) {
      if (p.txHash) cards[1].txHash = p.txHash;
      return;
    }
    let leftToApply = p.amt;
    const q = walletSlots[wLow] || [];
    for (let i = 0; i < q.length && leftToApply > 0.0001; i++) {
      if (q[i].rem <= 0.0001) continue;
      const take = Math.min(q[i].rem, leftToApply);
      q[i].rem -= take;
      leftToApply -= take;
      const targetCard = cards[q[i].cardId];
      if (targetCard) {
        targetCard.paidSoFar += take;
        if (p.txHash) targetCard.txHash = p.txHash;
      }
    }
  });

  // 1. Stage 1: Current Provide Help Card (#cardId + 1) — identical across all nodes!
  const phCardObj = cards[st.cardId + 1];
  st.curPhMembers = phCardObj && phCardObj.phMap ? Object.values(phCardObj.phMap) : [];

  // 2. Stage 2: Current Get Help Card (#cardId) — ALL members who formed this card stay together on ONE card!
  const ghCardObj = cards[st.cardId];
  if (ghCardObj && ghCardObj.ghMap && Object.keys(ghCardObj.ghMap).length > 0) {
    st.curGhMembers = Object.values(ghCardObj.ghMap).map(x => ({ wallet: x.wallet, amt: Number(x.amt || 0) }));
    const calcRem = Math.max(0, ghCardObj.totalOwed - ghCardObj.paidSoFar);
    st.curGhRemUsd = st.cardId === 1 ? Math.max(0, 100 - st.filled) : Math.min(calcRem, Math.max(0, 100 - st.filled) + st.waitEx);
  } else {
    st.curGhMembers = st.ghRecipients.map(r => ({ wallet: r.wallet, amt: r.owed }));
    st.curGhRemUsd = Math.max(0, 100 - st.filled);
  }

  // 3. Stage 3: Stepped-Down Cards (< st.cardId) — sorted newest # first (#3, #2, #1)
  st.steppedDownCards = Object.values(cards)
    .filter(c => Number(c.cardId) >= 1 && Number(c.cardId) < st.cardId)
    .sort((a, b) => Number(b.cardId) - Number(a.cardId))
    .map(c => {
      const mems = Object.values(c.ghMap || {}).map(x => ({ wallet: x.wallet, amt: Number(x.amt || 0) }));
      let remUsd = Math.max(0, Number(c.totalOwed || 0) - Number(c.paidSoFar || 0));
      if (Number(c.cardId) === 1 || st.waitEx < 0.05) remUsd = 0;
      return {
        cardId: Number(c.cardId),
        members: mems,
        remUsd: remUsd < 0.05 ? 0 : remUsd,
        txHash: c.txHash || ""
      };
    });

  // 4. Synchronize Personal History from the exact same unified event cache (zero extra RPC calls!)
  buildPersonalHistoryFromCache(cache);
}

function buildPersonalHistoryFromCache(cache) {
  if (!userAddr) {
    st.personalHistory = [];
    renderPersonalHistoryDOM();
    return;
  }
  const uLow = userAddr.toLowerCase();
  const list = [];
  let lastLohBlk = 0;

  Object.values(cache.phEvs || {}).forEach(e => {
    if (e.wallet.toLowerCase() === uLow) {
      list.push({ blk: e.blk, idx: e.idx, hash: e.txHash, lbl: `Provide Help ($${e.phUsd.toFixed(0)} Card)`, val: `-$${(e.phUsd + (e.feeUsd || Math.round(e.phUsd/20)*3)).toFixed(2)}`, cls: "cyan" });
    }
  });
  Object.values(cache.payEvs || {}).forEach(e => {
    if (e.wallet.toLowerCase() === uLow) {
      list.push({ blk: e.blk, idx: e.idx, hash: e.txHash, lbl: `Get Help Payout (Card #${e.cardId})`, val: `+$${e.amt.toFixed(2)}`, cls: "green" });
    }
  });
  Object.values(cache.burnEvs || {}).forEach(e => {
    if (e.wallet.toLowerCase() === uLow) {
      list.push({ blk: e.blk, idx: e.idx, hash: e.txHash, lbl: `Vault Excess Payout`, val: `+$${e.amt.toFixed(2)}`, cls: "ice" });
    }
  });
  Object.values(cache.otherEvs || {}).forEach(e => {
    if (e.wallet.toLowerCase() === uLow) {
      list.push({ blk: e.blk, idx: e.idx, hash: e.txHash, lbl: e.lbl, val: e.val, cls: e.cls });
      if ((e.kind === "LOH" || e.kind === "SKIP") && e.blk > lastLohBlk) lastLohBlk = e.blk;
    }
  });

  list.sort((a, b) => (b.blk - a.blk) || (b.idx - a.idx));
  st.personalHistory = list;

  // Compute exact turn earnings since last LOH/Skip
  let cycleEarned = 0;
  Object.values(cache.payEvs || {}).forEach(e => { if (e.wallet.toLowerCase() === uLow && e.blk >= lastLohBlk) cycleEarned += e.amt; });
  Object.values(cache.burnEvs || {}).forEach(e => { if (e.wallet.toLowerCase() === uLow && e.blk >= lastLohBlk) cycleEarned += e.amt; });
  if (cycleEarned >= 1) st.lastCycleEarnedUsd = cycleEarned;

  renderPersonalHistoryDOM();
}

async function loadPersonalHistory() {
  await refreshAll();
}

function renderPersonalHistoryDOM() {
  const box = $('myTxHistoryList');
  if (!box) return;
  if (!userAddr) {
    box.innerHTML = `<div class="empty-row">Connect your wallet to view your personal transaction history.</div>`;
    return;
  }
  if (!st.personalHistory.length) {
    box.innerHTML = `<div class="empty-row">No personal transactions recorded for ${sAddr(userAddr)} yet.</div>`;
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
  const totWei = ethers.parseUnits(String(payUsd), 18);
  const baseWei = ethers.parseUnits(String(baseUsd), 18);

  try {
    await ensureCycleApprove(s, ADDR_PROTOCOL, totWei, (btnTxt, subHtml) => setMainBusy(btnTxt, subHtml));

    setMainBusy(`Confirming PH ($${payUsd})...`, `Confirm <b>$${payUsd.toFixed(2)} USDT</b> Provide Help in your wallet...`);
    const proto = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTO, s);
    const tx = await proto.provideHelp(baseWei, sponsorAddr);

    setMainBusy("Broadcasted • Syncing...", "Transaction sent &mdash; waiting for BNB Chain confirmation...");
    await tx.wait();

    setMainBusy("✓ PH Confirmed!", `<b class="green">+$${baseUsd} Provide Help confirmed on-chain!</b>`);
    await refreshAll();
    setTimeout(() => clearMainBusy(), 1600);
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
    setBtnStep(btn, "Confirming...");
    const p = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTO, s);
    if (cp && Number(cp.roundId) === Number(r.roundId) && cp.entered && Number(cp.podiumSpot) >= 1) {
      const tx = await p.claimCompetitionPrize(); await tx.wait();
    } else {
      const tx = await p.enterCompetition(); await tx.wait();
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
  try { setBtnStep(btn, "Clearing..."); const p = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTO, s); const tx = await p.burnWaitingExcess(); await tx.wait(); resetBtnStep(btn, "✓ Cleared"); await refreshAll(); } catch (e) { resetBtnStep(btn); alert(cleanErr(e)); }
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
      if (!confirm(`Competition Pool has $${availPool.toFixed(2)} and needs $${totalPrizeUsd} total prizes. Fund the $${shortfall} shortfall and activate "${pr.title}" now?`)) return;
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
  const amt = prompt(poolId === 1 ? "Amount to add to Vault Excess Reserve:" : "Amount to add to Competition Pool:", "100");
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
  if (r.includes("CooldownActive")) return "15-minute newcomer cooldown is active.";
  if (r.includes("CapExceeded")) return "Max $100 active spot limit reached.";
  if (r.includes("Insufficient balance")) return "Insufficient Mock USDT! Open Dashboard -> tap '+1,000 Mock USDT'.";
  if (r.includes("Only locked protocol")) return "Vault is not locked yet! Call lockProtocolPermanently(0xa998BF2D3F391FE4d35Fda751451df1De0Ea6832) on GHM21V3Vault.";
  if (r.includes("InvalidState")) return "Action unavailable right now (check if competition round is already running or LOH is pending).";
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

  const u = Math.round(selUsd / 20), fee = u * 3, pay = selUsd + fee, get = u * 26, net = get - pay;
  const mainBtn = $('mainActionBtn');
  mainBtn.className = 'v2-main-btn';

  // Priority 1: Live In-Button Transaction Progress (Approving USDT / Confirming PH / Syncing)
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
    $('phDynamicLine').innerHTML = `Get Help <b class="green">+$${earned.toFixed(2)}</b> completed &mdash; submit LOH ($0 or $1 Skip)`;
  } else if (inCd) {
    const s = Number(m.cooldownUntil) - now;
    const mm = Math.floor(s / 60), ss = s % 60;
    mainBtn.innerText = `Cooldown ${mm}m ${ss < 10 ? '0' : ''}${ss}s`;
    mainBtn.disabled = true;
    $('phDynamicLine').innerHTML = `Fairness cooldown active &mdash; unlocks in <b class="cyan">${mm}m ${ss < 10 ? '0' : ''}${ss}s</b>`;
  } else {
    mainBtn.innerText = `Provide Help ($${pay})`;
    mainBtn.disabled = open < 20;
    $('phDynamicLine').innerHTML = `Pay <b>$${pay.toFixed(2)}</b> ($${selUsd} Card + $${fee} Fee) &rarr; Get Help <b class="green">$${get.toFixed(2)}</b> (+$${net.toFixed(2)} Net)`;
  }
}

function buildUnifiedCardLine(badgeTxt, list) {
  const n = list.length;
  const densCls = "dens-" + Math.min(5, Math.max(1, n));
  const itemsHtml = list.map((item, idx) => {
    const wLow = item.wallet.toLowerCase();
    const me = userAddr && wLow === userAddr.toLowerCase();
    const isVault = wLow === ADDR_VAULT.toLowerCase();
    const disp = isVault ? "Vault Reserve" : fitAddr(item.wallet, n);
    const sep = idx < n - 1 ? `<span class="sep-dot">&bull;</span>` : "";
    return `<span class="addr-inline${me ? ' me' : ''}${isVault ? ' ice' : ''}" onclick="copyTxt('${item.wallet}')" title="${item.wallet}">${disp}<small>($${item.amt.toFixed(0)})</small></span>${sep}`;
  }).join("");
  return `<div class="c-single-line ${densCls}"><span class="c-badge">${badgeTxt}</span>${itemsHtml}</div>`;
}

function renderMarketplace() {
  const filled = Math.min(100, Math.max(0, st.filled));
  const leftOnCard = Math.max(0, 100 - filled);
  const pctFilled = Math.min(100, Math.round(filled));

  // STAGE 1: UNIFIED PROVIDE HELP CARD (#cardId + 1) — Progress Bar Moves Inside Card!
  const phCardId = st.cardId + 1;
  $('phCardNum').innerText = phCardId;
  $('phPctLbl').innerText = `${pctFilled}% ($${filled.toFixed(0)} / $100)`;
  $('phFillBar').style.width = `${pctFilled}%`;

  if (!st.curPhMembers || !st.curPhMembers.length) {
    $('phInnerRow').innerHTML = `
      <div class="c-single-line dens-1">
        <span class="c-badge">#${phCardId}</span>
        <span class="muted-xs">Waiting for next $20&ndash;$100 Provide Help</span>
      </div>
      <span class="c-right-tag">$${leftOnCard.toFixed(0)} Open</span>
    `;
  } else {
    $('phInnerRow').innerHTML = `
      ${buildUnifiedCardLine("#" + phCardId, st.curPhMembers)}
      <span class="c-right-tag">${pctFilled}%</span>
    `;
  }

  // STAGE 2: UNIFIED GET HELP CARD (#cardId) — All Card Members Together + Live Remaining Counter!
  $('ghCardNum').innerText = st.cardId;
  const ghMems = (st.curGhMembers && st.curGhMembers.length)
    ? st.curGhMembers
    : st.ghRecipients.map(r => ({ wallet: r.wallet, amt: r.owed }));
  const ghRem = st.curGhRemUsd !== undefined ? st.curGhRemUsd : leftOnCard;
  const ghMine = userAddr && ghMems.some(m => m.wallet.toLowerCase() === userAddr.toLowerCase());

  $('ghCardBox').className = `u-card gh-unified-card${ghMine ? ' mine' : ''}`;
  $('ghCardBox').innerHTML = ghMems.length
    ? `${buildUnifiedCardLine("#" + st.cardId, ghMems)}<span class="c-right-tag">$${ghRem.toFixed(0)} Left</span>`
    : `<div class="c-single-line dens-1"><span class="c-badge">#${st.cardId}</span><span class="muted-xs">Syncing...</span></div><span class="c-right-tag">&mdash;</span>`;

  // STAGE 3: INNER-SCROLLABLE COMPLETED GH CARDS (Handles Both Partial-Clearing & Calm Faded Settled Cards!)
  const q = ($('cardSearchIn')?.value || "").trim().toLowerCase().replace(/^#/, "");
  const filtered = (st.steppedDownCards || []).filter(c => {
    if (!q) return true;
    if (String(c.cardId) === q || String(c.cardId).includes(q)) return true;
    return c.members.some(m => {
      const isV = m.wallet.toLowerCase() === ADDR_VAULT.toLowerCase();
      return m.wallet.toLowerCase().includes(q) || (isV && "vault reserve".includes(q));
    });
  });

  if (!filtered.length) {
    $('completedCardsStream').innerHTML = `<div class="u-card stepped-faded"><div class="empty-row">${q ? 'No matching card or wallet found.' : 'Completed Get Help cards step down here with all their members.'}</div></div>`;
  } else {
    $('completedCardsStream').innerHTML = filtered.slice(0, 60).map(c => {
      const mine = userAddr && c.members.some(m => m.wallet.toLowerCase() === userAddr.toLowerCase());
      const stillClearing = c.remUsd > 0;
      const stateCls = stillClearing ? "stepped-clearing" : "stepped-faded";
      const hashUrl = c.txHash ? `https://bscscan.com/tx/${c.txHash}` : `https://bscscan.com/address/${ADDR_PROTOCOL}`;
      const rightLbl = stillClearing ? `$${c.remUsd.toFixed(0)} Left &#8599;` : `Cleared &#8599;`;
      const rightCls = stillClearing ? "card-status-lnk rem-pending" : "card-status-lnk";

      return `
        <div class="u-card ${stateCls}${mine ? ' mine' : ''}">
          ${buildUnifiedCardLine("#" + c.cardId, c.members)}
          <a href="${hashUrl}" target="_blank" rel="noopener" class="${rightCls}" title="Verify on BscScan">${rightLbl}</a>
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
  $('dshActiveOwed').innerText = `$${m ? fmtU(m.activeOwed) : '0.00'}`;
  $('dshNodeState').innerText = m?.pendingLoh ? "Pending LOH" : (m?.registered ? "Active" : "Ready");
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
    if ($('vltAddrStatus')) {
      $('vltAddrStatus').innerHTML = `0x0f57...208f (${st.vaultLocked ? 'Locked &#10003;' : 'UNLOCKED'}) &#8599;`;
    }
    $('vltRes').innerText = `$${fmtU(v.burnerReady)}`;
    $('vltCleared').innerText = `$${fmtU(v.totalExcessBurned)}`;
    $('vltWait').innerText = `$${st.waitEx.toFixed(2)}`;
    $('vltSafe').innerText = `$${fmtU(v.safetyReserve)}`;
    $('vltS1').innerText = `$${fmtU(v.stream1Checkout)}`;
    $('vltS2').innerText = `$${fmtU(v.stream2Matrix)}`;
    $('vltS3').innerText = `$${fmtU(v.stream3Loh)}`;
    $('vltS4').innerText = `$${fmtU(v.stream4PassesTips)}`;
  }

  const cr = st.compRound, cp = st.compProg;
  const compRunning = Boolean(cr && cr.active && Number(cr.endsAt) > now && Number(cr.winnersCount) < 3);

  if (st.isCoord) {
    $('monCardTxt').innerText = `#${st.cardId} (${Math.round(st.filled)}%)`;
    $('monResTxt').innerText = `$${v ? fmtU(v.burnerReady) : '0.00'}`;
    $('monWaitTxt').innerText = `$${st.waitEx.toFixed(2)}`;
    $('monCompTxt').innerText = `$${v ? fmtU(v.compPool) : '0.00'}`;
    $('monActiveCompBadge').innerText = compRunning ? `Round #${Number(cr.roundId)} LIVE` : "Ready to Activate";

    $('monPresetList').innerHTML = COMP_PRESETS.map((pr, idx) => {
      const totPrize = pr.p1 + pr.p2 + pr.p3;
      const isThisLive = compRunning && Number(cr.targetDirects) === pr.directs && Math.round(numU(cr.prizes[0])) === pr.p1;
      return `
        <div class="preset-row ${isThisLive ? 'live-round' : ''}">
          <div class="preset-info">
            <b>${pr.title} &mdash; <span class="gold">$${totPrize} Pool</span> ($${pr.p1}/$${pr.p2}/$${pr.p3})</b>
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
    $('cmpTitle').innerText = `Round #${Number(cr.roundId)} ${compRunning ? '● LIVE' : '(Ended)'}`;
    $('cmpEscrow').innerText = `Escrow: $${v ? fmtU(v.compEscrow) : '0.00'}`;
    $('cmpDesc').innerText = `Target: ${Number(cr.targetDirects)}+ Directs • $${numU(cr.targetTeamVol).toFixed(0)}+ Team Vol • ${Number(cr.targetPromos)}+ Promos`;
    $('cmpP1').innerText = `$${numU(cr.prizes[0]).toFixed(0)}`;
    $('cmpP2').innerText = `$${numU(cr.prizes[1]).toFixed(0)}`;
    $('cmpP3').innerText = `$${numU(cr.prizes[2]).toFixed(0)}`;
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
      $('cmpProg').innerText = "Enter Free to start tracking on-chain.";
    }

    const spot = ent ? Number(cp.podiumSpot) : 0;
    const btn = $('cmpBtn');
    if (!btn.dataset.orig) {
      if (spot >= 1 && cr.claimed[spot - 1]) { btn.innerText = "Claimed ✓"; btn.disabled = true; }
      else if (spot >= 1) { btn.innerText = `Claim #${spot} Prize!`; btn.disabled = false; }
      else if (ent) { btn.innerText = "Auto-Tracking ✓"; btn.disabled = true; }
      else { btn.innerText = "Enter Free"; btn.disabled = !compRunning; }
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

  await getReader();

  // Multi-stage silent wallet restore (0ms / 250ms / 700ms) so TokenPocket, Trust & MetaMask stay connected on every reload!
  const restored = await trySilentWalletRestore();
  if (!restored) {
    setTimeout(async () => { if (!rawWal && await trySilentWalletRestore()) refreshAll(); }, 250);
    setTimeout(async () => { if (!rawWal && await trySilentWalletRestore()) refreshAll(); }, 700);
  }

  await getLogReader();
  await refreshAll();

  // V2-Style 8-Second Background Auto-Refresh Across All Sections & Open Modals + Instant Tab-Focus Sync
  setInterval(() => {
    if (!document.hidden) refreshAll();
  }, 8000);

  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) refreshAll();
  });
  window.addEventListener("focus", () => refreshAll());

  setInterval(() => renderHeaderAndDock(), 1000);
};
