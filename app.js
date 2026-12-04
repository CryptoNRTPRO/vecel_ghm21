const $ = id => document.getElementById(id);

// REAL BNB SMART CHAIN (CHAIN ID 56) + MOCK USDT DEPLOYMENT
const ADDR_USDT     = "0xd4747C71E24538Ae69Ac83cc04Ca0e7a4aD25219";
const ADDR_VAULT    = "0x0f5759592962Bdb39ac9f936BA50e5DAbb55208f";
const ADDR_PROTOCOL = "0xa998BF2D3F391FE4d35Fda751451df1De0Ea6832";

const CHAIN_ID = 56;
const CHAIN_HEX = "0x38";
const RPCS = [
  "https://bsc-rpc.publicnode.com",
  "https://bsc-dataseed1.bnbchain.org",
  "https://bsc-dataseed2.bnbchain.org"
];

const CACHE_KEY = "ghm21_v3_chain56_a998_v11";

// V2-STYLE PRE-LISTED SPRINT COMPETITIONS FOR 1-CLICK ACTIVATION IN MONITOR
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
let rawWal = null;
let userAddr = null;
let walChain = null;
let selUsd = 20;
let armedUsd = 20;
let sponsorAddr = "0x0000000000000000000000000000000000000000";
const isTouch = () => window.matchMedia && window.matchMedia("(hover: none), (pointer: coarse)").matches;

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
  ghRecipients: [],
  phContributors: [],
  completedCards: [],
  personalHistory: [],
  promos: [],
  compRound: null,
  compProg: null
};

const numU = v => { try { return Number(ethers.formatUnits(v || 0n, 18)); } catch { return 0; } };
const fmtU = (v, d = 2) => numU(v).toFixed(d);
const sAddr = a => (!a || a.length < 10) ? "—" : (a.slice(0, 6) + ".." + a.slice(-4));

// Dynamic address compaction so 1 to 5 addresses ALWAYS fit on a single horizontal row without wrapping!
function fitAddr(a, count) {
  if (!a || a.length < 10) return "—";
  if (count >= 4) return a.slice(0, 4) + ".." + a.slice(-2);
  if (count === 3) return a.slice(0, 5) + ".." + a.slice(-3);
  return a.slice(0, 6) + ".." + a.slice(-4);
}

function toast(m) {
  const w = $('toastWrap');
  if (!w) return;
  const d = document.createElement('div');
  d.className = 'toast-msg';
  d.innerText = m;
  w.appendChild(d);
  setTimeout(() => { if (d.parentNode) d.parentNode.removeChild(d); }, 2800);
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
}
function closeMod(id) { $(id).style.display = 'none'; }

function toggleCustomComp() {
  const el = $('customCompDrawer');
  el.style.display = el.style.display === 'none' ? 'block' : 'none';
}

function copyTxt(t, b) {
  if (navigator.clipboard) navigator.clipboard.writeText(t);
  if (b && b.tagName === 'BUTTON') { const o = b.innerText; b.innerText = "✓"; setTimeout(() => b.innerText = o, 900); }
  toast("Copied: " + sAddr(t));
}

function loadCardCache() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    return raw ? JSON.parse(raw) : { cards: {}, myTx: {} };
  } catch {
    return { cards: {}, myTx: {} };
  }
}

function saveCardCache(obj) {
  try { localStorage.setItem(CACHE_KEY, JSON.stringify(obj)); } catch {}
}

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

function getInjected(kind) {
  if (kind === 'tokenpocket' && window.tokenpocket?.ethereum) return window.tokenpocket.ethereum;
  if (kind === 'trust' && window.trustwallet) return window.trustwallet;
  if (kind === 'safepal' && window.safepalProvider) return window.safepalProvider;
  if (window.ethereum?.providers?.length) {
    if (kind === 'tokenpocket') return window.ethereum.providers.find(p => p.isTokenPocket) || window.ethereum;
    if (kind === 'trust') return window.ethereum.providers.find(p => p.isTrust || p.isTrustWallet) || window.ethereum;
    if (kind === 'metamask') return window.ethereum.providers.find(p => p.isMetaMask && !p.isTokenPocket) || window.ethereum;
  }
  return window.ethereum || window.tokenpocket?.ethereum || window.trustwallet || null;
}

async function getWalChain(p) {
  if (!p) return null;
  try { const h = await p.request({ method: "eth_chainId" }); return typeof h === "string" ? parseInt(h, 16) : Number(h); } catch { return null; }
}

async function switchChain() {
  const p = rawWal || getInjected();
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
    userAddr = ethers.getAddress(accs[0]);
    walChain = await getWalChain(p);
    closeMod('walletModal');
    if (walChain !== CHAIN_ID) await switchChain();
    toast("Connected: " + sAddr(userAddr));
    if (p.on) {
      p.on("accountsChanged", a => { userAddr = a?.[0] ? ethers.getAddress(a[0]) : null; refreshAll(); });
      p.on("chainChanged", h => { walChain = typeof h === "string" ? parseInt(h, 16) : Number(h); refreshAll(); });
    }
    await refreshAll();
  } catch (e) {
    alert(e.message || "Connection cancelled.");
  }
}

async function getSignerVerified() {
  const p = rawWal || getInjected();
  if (!p || !userAddr) { openMod('walletModal'); return null; }
  walChain = await getWalChain(p);
  if (walChain !== CHAIN_ID) {
    await switchChain();
    walChain = await getWalChain(p);
    if (walChain !== CHAIN_ID) { alert("Switch wallet network to BNB Smart Chain (56)."); return null; }
  }
  const bp = new ethers.BrowserProvider(p, CHAIN_ID);
  return await bp.getSigner();
}

async function ensureApprove(signer, spender, reqWei) {
  const rp = await getReader();
  const uRead = new ethers.Contract(ADDR_USDT, ABI_USDT, rp);
  const cur = await uRead.allowance(userAddr, spender);
  if (cur < reqWei) {
    toast("Approving USDT...");
    const uWrite = new ethers.Contract(ADDR_USDT, ABI_USDT, signer);
    const tx = await uWrite.approve(spender, ethers.MaxUint256);
    await tx.wait();
  }
}

// V2-STYLE AMOUNT SELECTORS + SINGLE MULTI-STATE RIGHT ACTION BUTTON
function selectAmt(usd) {
  const open = Math.max(0, Math.round(100 - st.filled));
  if (usd > open) return;
  selUsd = usd;
  renderHeaderAndDock();
}

async function onMainActionClick() {
  if (!userAddr) return openMod('walletModal');
  if (walChain && walChain !== CHAIN_ID) return await switchChain();
  if (st.mem?.pendingLoh) return openMod('lohModal');
  const now = Math.floor(Date.now() / 1000);
  if (st.mem && Number(st.mem.cooldownUntil) > now) {
    return toast(`Cooldown active (${Math.ceil((Number(st.mem.cooldownUntil) - now)/60)}m left)`);
  }
  const open = Math.max(0, Math.round(100 - st.filled));
  const useUsd = Math.min(selUsd, open);
  if (useUsd < 20) return;
  await doProvideHelp(useUsd);
}

// REAL-TIME POLLING ENGINE
async function refreshAll() {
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

    await syncMarketplaceCards(proto, blk);
    if (userAddr) await loadPersonalHistory(false);

    const totP = Number(pCnt), nP = Math.min(15, totP), pArr = [];
    for (let i = 0; i < nP; i++) pArr.push(proto.getPromoById(totP - 1 - i));
    st.promos = await Promise.all(pArr);

    renderAll();
  } catch (e) {
    console.error("Sync err:", e);
  }
}

async function queryLogsSafe(proto, filter, latestBlk, span = 25000) {
  try {
    return await proto.queryFilter(filter, Math.max(0, latestBlk - span), latestBlk);
  } catch {
    try {
      return await proto.queryFilter(filter, Math.max(0, latestBlk - 4500), latestBlk);
    } catch {
      return [];
    }
  }
}

async function syncMarketplaceCards(proto, latestBlk) {
  const cache = loadCardCache();
  const [phEv, payEv, burnEv] = await Promise.all([
    queryLogsSafe(proto, proto.filters.ProvideHelpCompleted(), latestBlk),
    queryLogsSafe(proto, proto.filters.InstantCardPayout(), latestBlk),
    queryLogsSafe(proto, proto.filters.QueueExcessBurned(), latestBlk)
  ]);

  // Map txHash -> activeCardId when that tx ran
  const txToCard = {};
  phEv.forEach(e => { txToCard[e.transactionHash] = Number(e.args.cardId); });
  payEv.forEach(e => { txToCard[e.transactionHash] = Number(e.args.cardId); });

  // Build unified Card Registry:
  // Contributors during `cardId = K` form Card #(K + 1)!
  // That EXACT group of members stays together on Card #(K + 1) across:
  //   1) PROVIDE HELP CARD #(K + 1)
  //   2) GET HELP CARD #(K + 1)
  //   3) COMPLETED GH CARD #(K + 1) — with strict `#N` badge only (NEVER `V#`)!
  const cardsMap = cache.cards || {};

  // Ensure Genesis Card #1 (Vault Reserve $100) exists cleanly as `#1`
  if (!cardsMap["1"]) {
    cardsMap["1"] = { cardId: 1, members: {}, txHash: "", blk: 0 };
  }
  cardsMap["1"].members[ADDR_VAULT] = 100;

  // Record every contributor onto Card #(ev.cardId + 1) with their exact Get Help entitlement ($26 per $20 unit)
  phEv.forEach(e => {
    const formedId = String(Number(e.args.cardId) + 1);
    const w = e.args.member;
    const baseUsd = numU(e.args.baseAmount);
    const ghEntitlement = Math.round(baseUsd / 20) * 26;

    if (!cardsMap[formedId]) {
      cardsMap[formedId] = { cardId: Number(formedId), members: {}, baseMembers: {}, txHash: e.transactionHash, blk: e.blockNumber };
    }
    if (!cardsMap[formedId].baseMembers) cardsMap[formedId].baseMembers = {};

    // Track exact event key so re-syncing never double-adds the same tx!
    if (!cardsMap[formedId].seenTx) cardsMap[formedId].seenTx = {};
    const evKey = `${e.transactionHash}_${e.index || 0}`;
    if (!cardsMap[formedId].seenTx[evKey]) {
      cardsMap[formedId].seenTx[evKey] = 1;
      cardsMap[formedId].baseMembers[w] = (cardsMap[formedId].baseMembers[w] || 0) + baseUsd;
      cardsMap[formedId].members[w] = (cardsMap[formedId].members[w] || 0) + ghEntitlement;
    }
    if (e.blockNumber >= (cardsMap[formedId].blk || 0)) {
      cardsMap[formedId].blk = e.blockNumber;
      cardsMap[formedId].txHash = e.transactionHash;
    }
  });

  // Update completion txHash & block on each card when its payouts fire on-chain
  payEv.forEach(e => {
    const cId = String(Number(e.args.cardId));
    if (!cardsMap[cId]) {
      cardsMap[cId] = { cardId: Number(cId), members: {}, baseMembers: {}, txHash: e.transactionHash, blk: e.blockNumber, seenPay: {} };
    }
    // Fallback if PH logs were older than the query window: populate from InstantCardPayout
    if (Object.keys(cardsMap[cId].members || {}).length === 0) {
      if (!cardsMap[cId].seenPay) cardsMap[cId].seenPay = {};
      const pKey = `${e.transactionHash}_${e.index || 0}`;
      if (!cardsMap[cId].seenPay[pKey]) {
        cardsMap[cId].seenPay[pKey] = 1;
        const w = e.args.recipient;
        cardsMap[cId].members[w] = (cardsMap[cId].members[w] || 0) + numU(e.args.amount);
      }
    }
    if (e.blockNumber >= (cardsMap[cId].blk || 0)) {
      cardsMap[cId].blk = e.blockNumber;
      cardsMap[cId].txHash = e.transactionHash;
    }
  });

  // Also capture latest verification txHash if Vault cleared part of that card's members
  burnEv.forEach(e => {
    const linked = txToCard[e.transactionHash];
    if (linked) {
      const targetId = String(linked + 1);
      if (cardsMap[targetId] && e.blockNumber >= (cardsMap[targetId].blk || 0)) {
        cardsMap[targetId].txHash = e.transactionHash;
      }
    }
  });

  cache.cards = cardsMap;
  saveCardCache(cache);

  // 1. Stage 1: Current Provide Help Card (#cardId + 1) — shows all contributors joining right now
  const curPhObj = cardsMap[String(st.cardId + 1)];
  st.phContributors = curPhObj && curPhObj.baseMembers
    ? Object.entries(curPhObj.baseMembers).map(([wallet, amt]) => ({ wallet, amt: Number(amt) }))
    : [];

  // 2. Stage 2: Current Get Help Card (#cardId) — keeps ALL members who formed Card #cardId together on one card!
  const curGhObj = cardsMap[String(st.cardId)];
  if (curGhObj && Object.keys(curGhObj.members || {}).length > 0) {
    st.ghCardMembers = Object.entries(curGhObj.members).map(([wallet, amt]) => ({ wallet, amt: Number(amt) }));
  } else {
    st.ghCardMembers = st.ghRecipients.map(r => ({ wallet: r.wallet, amt: r.owed }));
  }

  // 3. Stage 3: Completed GH Cards (strictly < st.cardId, sorted newest # first: #3, #2, #1 — ZERO V# rows!)
  st.completedCards = Object.values(cardsMap)
    .filter(c => Number(c.cardId) >= 1 && Number(c.cardId) < st.cardId)
    .sort((a, b) => Number(b.cardId) - Number(a.cardId))
    .map(c => ({
      cardId: Number(c.cardId),
      txHash: c.txHash,
      members: Object.entries(c.members || {}).map(([wallet, amt]) => ({ wallet, amt: Number(amt) }))
    }));
}

// STRICTLY PERSONAL USER TRANSACTION HISTORY (INDEXED BY CONNECTED WALLET ONLY!)
async function loadPersonalHistory(showLoading = true) {
  const box = $('myTxHistoryList');
  if (!box) return;
  if (!userAddr) {
    box.innerHTML = `<div class="empty-row">Connect your wallet to view your personal transaction history.</div>`;
    return;
  }
  if (showLoading && !st.personalHistory.length) {
    box.innerHTML = `<div class="empty-row">Syncing your personal records...</div>`;
  }
  try {
    const rp = await getReader();
    const proto = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTO, rp);
    const latestBlk = await rp.getBlockNumber();
    const cache = loadCardCache();
    const uKey = userAddr.toLowerCase();
    if (!cache.myTx[uKey]) cache.myTx[uKey] = {};

    const [phEv, ghEv, bnEv, lhEv, skEv, psEv, cpEv] = await Promise.all([
      queryLogsSafe(proto, proto.filters.ProvideHelpCompleted(userAddr), latestBlk, 45000),
      queryLogsSafe(proto, proto.filters.InstantCardPayout(userAddr), latestBlk, 45000),
      queryLogsSafe(proto, proto.filters.QueueExcessBurned(userAddr), latestBlk, 45000),
      queryLogsSafe(proto, proto.filters.LetterOfHappinessSubmitted(userAddr), latestBlk, 45000),
      queryLogsSafe(proto, proto.filters.LetterOfHappinessSkipped(userAddr), latestBlk, 45000),
      queryLogsSafe(proto, proto.filters.GreenLightPassPurchased(userAddr), latestBlk, 45000),
      queryLogsSafe(proto, proto.filters.CompetitionPrizeClaimed(null, userAddr), latestBlk, 45000)
    ]);

    const store = cache.myTx[uKey];
    phEv.forEach(e => store[`ph_${e.transactionHash}_${e.index||0}`] = { blk: e.blockNumber, idx: e.index||0, hash: e.transactionHash, lbl: `Provide Help ($${numU(e.args.baseAmount).toFixed(0)} Card)`, val: `-$${fmtU(e.args.baseAmount + e.args.feeAmount)}`, cls: "cyan" });
    ghEv.forEach(e => store[`gh_${e.transactionHash}_${e.index||0}`] = { blk: e.blockNumber, idx: e.index||0, hash: e.transactionHash, lbl: `Get Help Payout (Card #${e.args.cardId})`, val: `+$${fmtU(e.args.amount)}`, cls: "green" });
    bnEv.forEach(e => store[`bn_${e.transactionHash}_${e.index||0}`] = { blk: e.blockNumber, idx: e.index||0, hash: e.transactionHash, lbl: `Vault Excess Payout`, val: `+$${fmtU(e.args.amount)}`, cls: "ice" });
    lhEv.forEach(e => store[`lh_${e.transactionHash}_${e.index||0}`] = { blk: e.blockNumber, idx: e.index||0, hash: e.transactionHash, lbl: `Letter of Happiness`, val: `Verified`, cls: "green" });
    skEv.forEach(e => store[`sk_${e.transactionHash}_${e.index||0}`] = { blk: e.blockNumber, idx: e.index||0, hash: e.transactionHash, lbl: `LOH Instant Skip`, val: `-$1.00`, cls: "cyan" });
    psEv.forEach(e => store[`ps_${e.transactionHash}_${e.index||0}`] = { blk: e.blockNumber, idx: e.index||0, hash: e.transactionHash, lbl: `+24h Green Light Pass`, val: `-$2.00`, cls: "cyan" });
    cpEv.forEach(e => store[`cp_${e.transactionHash}_${e.index||0}`] = { blk: e.blockNumber, idx: e.index||0, hash: e.transactionHash, lbl: `Competition Prize (#${e.args.place})`, val: `+$${fmtU(e.args.amount)}`, cls: "gold" });

    saveCardCache(cache);
    st.personalHistory = Object.values(store).sort((a, b) => (b.blk - a.blk) || (b.idx - a.idx));

    // Calculate exact Get Help earned since the user's previous LOH / Skip!
    let lastLohBlk = 0;
    lhEv.forEach(e => { if (e.blockNumber > lastLohBlk) lastLohBlk = e.blockNumber; });
    skEv.forEach(e => { if (e.blockNumber > lastLohBlk) lastLohBlk = e.blockNumber; });
    let cycleEarned = 0;
    ghEv.forEach(e => { if (e.blockNumber >= lastLohBlk) cycleEarned += numU(e.args.amount); });
    bnEv.forEach(e => { if (e.blockNumber >= lastLohBlk) cycleEarned += numU(e.args.amount); });
    if (cycleEarned >= 1) st.lastCycleEarnedUsd = cycleEarned;

    renderPersonalHistoryDOM();
  } catch (e) {
    renderPersonalHistoryDOM();
  }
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
  box.innerHTML = st.personalHistory.slice(0, 30).map(it => `
    <div class="tx-item">
      <span>${it.lbl}</span>
      <span><b class="${it.cls}">${it.val}</b> <a href="https://bscscan.com/tx/${it.hash}" target="_blank" rel="noopener" style="color:var(--cyan);margin-left:5px">&#8599;</a></span>
    </div>
  `).join("");
}

// WRITE CALLS
async function doProvideHelp(baseUsd) {
  const s = await getSignerVerified();
  if (!s) return;
  try {
    const u = Math.round(baseUsd / 20);
    const totWei = ethers.parseUnits(String(baseUsd + u * 3), 18);
    const baseWei = ethers.parseUnits(String(baseUsd), 18);
    await ensureApprove(s, ADDR_PROTOCOL, totWei);
    const proto = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTO, s);
    toast(`Submitting $${baseUsd} Provide Help...`);
    const tx = await proto.provideHelp(baseWei, sponsorAddr);
    await tx.wait();
    toast(`+$${baseUsd} Provide Help Confirmed!`);
    await refreshAll();
  } catch (e) { alert(cleanErr(e)); }
}

async function mintMockUsdt() {
  const s = await getSignerVerified(); if (!s) return;
  try {
    const u = new ethers.Contract(ADDR_USDT, ABI_USDT, s);
    toast("Minting +1,000 Mock USDT...");
    const tx = await u.claimTestUsdt(); await tx.wait();
    toast("+1,000 Mock USDT Minted!"); await refreshAll();
  } catch (e) { alert(cleanErr(e)); }
}

async function freeLohTx() {
  const s = await getSignerVerified(); if (!s) return;
  try {
    const country = $('lohCountrySel') ? $('lohCountrySel').value : "🌍 Global";
    const rawH = ($('lohHandleIn').value || sAddr(userAddr)).trim();
    const h = `${rawH} • ${country}`;
    if (!$('lohMsgIn').value.trim()) refreshLohAutoText();
    const m = ($('lohMsgIn').value || "Received Get Help payout on GHM21!").trim();
    const p = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTO, s);
    const tx = await p.submitLetterOfHappiness(h, m); await tx.wait();
    closeMod('lohModal'); toast("LOH Submitted!"); await refreshAll();
  } catch (e) { alert(cleanErr(e)); }
}

async function skipLohTx() {
  const s = await getSignerVerified(); if (!s) return;
  try {
    const w = ethers.parseUnits("1", 18);
    await ensureApprove(s, ADDR_PROTOCOL, w);
    const p = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTO, s);
    const tx = await p.skipLetterOfHappiness(); await tx.wait();
    closeMod('lohModal'); toast("$1 Skip Confirmed!"); await refreshAll();
  } catch (e) { alert(cleanErr(e)); }
}

async function buyPassTx() {
  const s = await getSignerVerified(); if (!s) return;
  try {
    const w = ethers.parseUnits("2", 18);
    await ensureApprove(s, ADDR_PROTOCOL, w);
    const p = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTO, s);
    const tx = await p.buy24hGreenLightPass(); await tx.wait();
    toast("+24h Green Light Activated!"); await refreshAll();
  } catch (e) { alert(cleanErr(e)); }
}

async function submitPromoTx() {
  const s = await getSignerVerified(); if (!s) return;
  const u = ($('promoUrlField').value || "").trim();
  if (u.length < 10) return alert("Enter valid URL.");
  try {
    const p = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTO, s);
    const tx = await p.submitPromoLink(u); await tx.wait();
    $('promoUrlField').value = ""; toast("Promo Submitted!"); await refreshAll();
  } catch (e) { alert(cleanErr(e)); }
}

async function tipTx(id) {
  const s = await getSignerVerified(); if (!s) return;
  try {
    await ensureApprove(s, ADDR_PROTOCOL, ethers.parseUnits("1", 18));
    const p = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTO, s);
    const tx = await p.tipPromoCreator(id); await tx.wait();
    toast("$1 Tip Sent!"); await refreshAll();
  } catch (e) { alert(cleanErr(e)); }
}

async function compActionTx() {
  const s = await getSignerVerified(); if (!s) return;
  const r = st.compRound, cp = st.compProg;
  if (!r || !r.active) return alert("No active competition right now.");
  try {
    const p = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTO, s);
    if (cp && Number(cp.roundId) === Number(r.roundId) && cp.entered && Number(cp.podiumSpot) >= 1) {
      const tx = await p.claimCompetitionPrize(); await tx.wait(); toast("Prize Claimed!");
    } else {
      const tx = await p.enterCompetition(); await tx.wait(); toast("Entered Competition!");
    }
    await refreshAll();
  } catch (e) { alert(cleanErr(e)); }
}

async function claimMgrTx() {
  const s = await getSignerVerified(); if (!s) return;
  try { const p = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTO, s); const tx = await p.claimManagerDailyShare(); await tx.wait(); toast("Claimed!"); await refreshAll(); } catch (e) { alert(cleanErr(e)); }
}

async function claimV2Tx() {
  const s = await getSignerVerified(); if (!s) return;
  try { const p = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTO, s); const tx = await p.claimV2LoyaltyRebate(); await tx.wait(); toast("V2 Rebate Claimed!"); await refreshAll(); } catch (e) { alert(cleanErr(e)); }
}

async function clearExcessTx() {
  const s = await getSignerVerified(); if (!s) return;
  try { const p = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTO, s); const tx = await p.burnWaitingExcess(); await tx.wait(); toast("Excess Cleared!"); await refreshAll(); } catch (e) { alert(cleanErr(e)); }
}

// MONITOR / COORDINATOR ACTIONS (INCLUDING 1-CLICK PRESET COMPETITION ACTIVATION!)
async function activatePresetComp(presetIdx) {
  const pr = COMP_PRESETS[presetIdx];
  if (!pr) return;
  const s = await getSignerVerified(); if (!s) return;
  try {
    const totalPrizeUsd = pr.p1 + pr.p2 + pr.p3;
    const availPool = st.vault ? numU(st.vault.compPool) : 0;

    // Auto-fund Competition Pool if Vault.compPool needs the difference!
    if (availPool < totalPrizeUsd) {
      const shortfall = Math.ceil(totalPrizeUsd - availPool);
      if (!confirm(`Competition Pool has $${availPool.toFixed(2)} and needs $${totalPrizeUsd} total prizes. Fund the $${shortfall} shortfall from your wallet and activate "${pr.title}" now?`)) return;
      const fundWei = ethers.parseUnits(String(shortfall), 18);
      await ensureApprove(s, ADDR_VAULT, fundWei);
      const vaultWrite = new ethers.Contract(ADDR_VAULT, ABI_VAULT, s);
      toast(`Funding $${shortfall} to Comp Pool...`);
      const fTx = await vaultWrite.fundVaultPool(3, fundWei);
      await fTx.wait();
    }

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
    toast(`Activating ${pr.title}...`);
    const tx = await proto.startCompetitionRound(cfg);
    await tx.wait();
    toast(`${pr.title} is now LIVE!`);
    await refreshAll();
  } catch (e) { alert(cleanErr(e)); }
}

async function startCustomCompTx() {
  const s = await getSignerVerified(); if (!s) return;
  try {
    const p1 = Number($('cfgP1').value || 50), p2 = Number($('cfgP2').value || 30), p3 = Number($('cfgP3').value || 20);
    const need = p1 + p2 + p3;
    const avail = st.vault ? numU(st.vault.compPool) : 0;
    if (avail < need) {
      const diff = Math.ceil(need - avail);
      const fundWei = ethers.parseUnits(String(diff), 18);
      await ensureApprove(s, ADDR_VAULT, fundWei);
      const v = new ethers.Contract(ADDR_VAULT, ABI_VAULT, s);
      toast(`Topping up $${diff} to Comp Pool...`);
      const ft = await v.fundVaultPool(3, fundWei);
      await ft.wait();
    }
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
    toast("Custom Competition Activated!"); await refreshAll();
  } catch (e) { alert(cleanErr(e)); }
}

async function verifyPromoTx(id, ok) {
  const s = await getSignerVerified(); if (!s) return;
  const note = ok ? "Verified" : (prompt("Short rejection note:", "Lacks project relevance") || "Redo");
  try { const p = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTO, s); const tx = await p.verifyPromoLink(id, ok, note); await tx.wait(); toast("Saved!"); await refreshAll(); } catch (e) { alert(cleanErr(e)); }
}

async function sponsorPoolTx(poolId) {
  const s = await getSignerVerified(); if (!s) return;
  const amt = prompt(poolId === 1 ? "Amount to add to Vault Excess Reserve:" : "Amount to add to Competition Pool:", "100");
  if (!amt || Number(amt) <= 0) return;
  try {
    const w = ethers.parseUnits(amt, 18);
    await ensureApprove(s, ADDR_VAULT, w);
    const v = new ethers.Contract(ADDR_VAULT, ABI_VAULT, s);
    const tx = await v.fundVaultPool(poolId, w); await tx.wait();
    toast("Vault Pool Funded!"); await refreshAll();
  } catch (e) { alert(cleanErr(e)); }
}

async function finalizeCompTx() {
  const s = await getSignerVerified(); if (!s) return;
  try { const p = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTO, s); const tx = await p.finalizeExpiredCompetition(); await tx.wait(); toast("Finalized!"); await refreshAll(); } catch (e) { alert(cleanErr(e)); }
}

async function setAuditorTx(active) {
  const s = await getSignerVerified(); if (!s) return;
  const a = ($('audAddrIn').value || "").trim();
  if (!ethers.isAddress(a)) return alert("Invalid 0x address.");
  try { const p = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTO, s); const tx = await p.setTaskAuditor(a, active); await tx.wait(); toast("Updated!"); $('audAddrIn').value = ""; } catch (e) { alert(cleanErr(e)); }
}

function cleanErr(err) {
  const r = String(err?.shortMessage || err?.message || err);
  if (r.includes("PendingLetterOfHappiness")) return "Submit your Letter of Happiness first.";
  if (r.includes("CooldownActive")) return "15-minute newcomer cooldown is active.";
  if (r.includes("CapExceeded")) return "Max $100 active spot limit reached.";
  if (r.includes("Insufficient balance")) return "Insufficient Mock USDT! Open Dashboard -> tap '+1,000 Mock USDT'.";
  if (r.includes("Only locked protocol")) return "Vault is not locked yet! In Remix, call lockProtocolPermanently(0xa998BF2D3F391FE4d35Fda751451df1De0Ea6832) on GHM21V3Vault.";
  if (r.includes("InvalidState")) return "Action unavailable right now (check if competition round is already running or LOH is pending).";
  return r.slice(0, 180);
}

// UI RENDERING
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
    b.disabled = (a > open);
    b.classList.toggle('selected', selUsd === a && a <= open);
  });

  const u = Math.round(selUsd / 20), fee = u * 3, pay = selUsd + fee, get = u * 26, net = get - pay;
  const mainBtn = $('mainActionBtn');
  mainBtn.className = 'v2-main-btn';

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

// STRICT SINGLE-ROW BUILDER FOR ALL 3 STAGES
function buildSingleLineAddresses(list, clsName) {
  const n = list.length;
  const compactCls = n >= 4 ? " compact" : "";
  return list.map((item, idx) => {
    const wLow = item.wallet.toLowerCase();
    const me = userAddr && wLow === userAddr.toLowerCase();
    const isVaultSeed = wLow === ADDR_VAULT.toLowerCase();
    const disp = isVaultSeed ? "Vault Reserve" : fitAddr(item.wallet, n);
    const sep = idx < n - 1 ? `<span class="sep-dot">&bull;</span>` : "";
    return `<span class="${clsName}${compactCls}${me ? ' me' : ''}${isVaultSeed ? ' ice' : ''}" onclick="copyTxt('${item.wallet}')" title="${item.wallet}">${disp}<small>($${item.amt.toFixed(0)})</small></span>${sep}`;
  }).join("");
}

function renderMarketplace() {
  const filled = Math.min(100, Math.max(0, st.filled));
  const left = Math.max(0, 100 - filled);
  const pctFilled = Math.min(100, Math.round(filled));
  const pctLeft = Math.max(0, 100 - pctFilled);

  // STAGE 1: PROVIDE HELP CARD (#cardId + 1) — Live Translucent Progress Bar Inside!
  const phCardId = st.cardId + 1;
  $('phCardNum').innerText = phCardId;
  $('phPctLbl').innerText = `${pctFilled}% ($${filled.toFixed(0)} / $100)`;
  $('phFillBar').style.width = `${pctFilled}%`;

  if (!st.phContributors.length) {
    $('phInnerRow').innerHTML = `
      <div class="c-single-line">
        <span class="c-badge">#${phCardId}</span>
        <span class="muted-xs">Waiting for next $20&ndash;$100 Provide Help</span>
      </div>
      <span class="c-right-pct">$${left.toFixed(0)} Open</span>
    `;
  } else {
    const phLine = buildSingleLineAddresses(st.phContributors, "addr-inline");
    $('phInnerRow').innerHTML = `
      <div class="c-single-line"><span class="c-badge">#${phCardId}</span>${phLine}</div>
      <span class="c-right-pct">${pctFilled}% Filled</span>
    `;
  }

  // STAGE 2: GET HELP CARD (#cardId) — Keeps ALL members who formed this card listed together!
  $('ghCardNum').innerText = st.cardId;
  const ghItems = (st.ghCardMembers && st.ghCardMembers.length)
    ? st.ghCardMembers
    : st.ghRecipients.map(r => ({ wallet: r.wallet, amt: r.owed }));
  const ghLine = ghItems.length
    ? buildSingleLineAddresses(ghItems, "addr-inline")
    : `<span class="muted-xs">Syncing...</span>`;

  $('ghCardBox').innerHTML = `
    <div class="c-single-line">
      <span class="c-badge">#${st.cardId}</span>
      ${ghLine}
    </div>
    <span class="c-right-pct">${pctLeft}% Left</span>
  `;

  // STAGE 3: COMPLETED GH CARDS — V2 Calm Muted Slate + Single Line + "100% Cleared ↗"
  const rawQuery = ($('cardSearchIn')?.value || "").trim().toLowerCase().replace(/^#/, "");
  const filteredDone = st.completedCards.filter(c => {
    if (!rawQuery) return true;
    if (String(c.cardId) === rawQuery || String(c.cardId).includes(rawQuery)) return true;
    return c.members.some(m => m.wallet.toLowerCase().includes(rawQuery));
  });

  if (!filteredDone.length) {
    $('completedCardsList').innerHTML = `<div class="v2-done-card"><div class="empty-row">${rawQuery ? 'No matching card or wallet.' : 'Completed Get Help cards rest here at 100% Cleared.'}</div></div>`;
  } else {
    $('completedCardsList').innerHTML = filteredDone.slice(0, 25).map(c => {
      const mine = userAddr && c.members.some(m => m.wallet.toLowerCase() === userAddr.toLowerCase());
      const doneLine = buildSingleLineAddresses(c.members, "done-addr");
      const hashUrl = c.txHash ? `https://bscscan.com/tx/${c.txHash}` : `https://bscscan.com/address/${ADDR_PROTOCOL}`;
      return `
        <div class="v2-done-card ${mine ? 'mine' : ''}">
          <div class="c-single-line">
            <span class="done-badge">#${c.cardId}</span>
            ${doneLine}
          </div>
          <a href="${hashUrl}" target="_blank" rel="noopener" class="done-cleared-lnk" title="Verify transaction on BscScan">100% Cleared &#8599;</a>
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
    return `<div class="feed-card"><div style="min-width:0"><b>${b} ${sAddr(p.author)}</b><a href="${p.url}" target="_blank" rel="noopener" style="display:block;color:var(--cyan);max-width:240px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${p.url}</a></div><button class="sm-btn cyan" onclick="tipTx(${Number(p.id)})">$1 Tip (${Number(p.tipsCount)})</button></div>`;
  }).join("") : `<div class="empty-row">No promos submitted yet.</div>`;

  if (v) {
    if ($('vltAddrStatus')) {
      $('vltAddrStatus').innerHTML = `0x0f57...208f (${st.vaultLocked ? 'Locked &#10003;' : 'UNLOCKED &mdash; Lock in Remix!'}) &#8599;`;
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

  // V2-Style Operations Monitor & 1-Click Competition Selector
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
          <button class="sm-btn ${isThisLive ? 'gold' : ''}" ${compRunning ? 'disabled' : ''} onclick="activatePresetComp(${idx})">
            ${isThisLive ? '● ONGOING' : 'Turn On'}
          </button>
        </div>
      `;
    }).join("");

    const pend = st.promos.filter(p => Number(p.status) === 0);
    $('monPendingPromos').innerHTML = pend.length ? pend.map(p => `
      <div class="feed-card">
        <div style="min-width:0"><b>#${Number(p.id)} ${sAddr(p.author)}</b><a href="${p.url}" target="_blank" rel="noopener" style="display:block;color:var(--cyan);max-width:210px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${p.url}</a></div>
        <div class="copy-bar"><button class="sm-btn" onclick="verifyPromoTx(${Number(p.id)},true)">&#10003;</button><button class="sm-btn cyan" onclick="verifyPromoTx(${Number(p.id)},false)">&#10005;</button></div>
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
    if (spot >= 1 && cr.claimed[spot - 1]) { btn.innerText = "Claimed ✓"; btn.disabled = true; }
    else if (spot >= 1) { btn.innerText = `Claim #${spot} Prize!`; btn.disabled = false; }
    else if (ent) { btn.innerText = "Auto-Tracking ✓"; btn.disabled = true; }
    else { btn.innerText = "Enter Free"; btn.disabled = !compRunning; }
  }
}

function renderAll() {
  renderHeaderAndDock();
  renderMarketplace();
  renderModals();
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
  const p = getInjected();
  if (p) {
    try {
      const a = await p.request({ method: "eth_accounts" });
      if (a?.length) { rawWal = p; userAddr = ethers.getAddress(a[0]); walChain = await getWalChain(p); }
    } catch {}
  }
  await refreshAll();
  setInterval(refreshAll, 5000);
  setInterval(() => renderHeaderAndDock(), 1000);
};
