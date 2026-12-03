const $ = id => document.getElementById(id);

// LIVE DEPLOYED GHM21 V3 CONTRACTS (BNB SMART CHAIN TESTNET - CHAIN ID 97)
const ADDR_USDT     = "0xd4747C71E24538Ae69Ac83cc04Ca0e7a4aD25219";
const ADDR_VAULT    = "0x6A393A3f77D1c38334C9F43aBaCC71203903302f";
const ADDR_PROTOCOL = "0x5626F6e57160dFd7ABA8D2783b2B3a727A23fDFd";

const TARGET_CHAIN_ID = 97;
const TARGET_CHAIN_HEX = "0x61";
const BSC_TESTNET_RPCS = [
  "https://bsc-testnet-rpc.publicnode.com",
  "https://data-seed-prebsc-1-s1.bnbchain.org:8545",
  "https://data-seed-prebsc-2-s1.bnbchain.org:8545"
];

const ABI_USDT = [
  "function claimTestUsdt() external",
  "function approve(address spender, uint256 amount) external returns (bool)",
  "function allowance(address owner, address spender) external view returns (uint256)",
  "function balanceOf(address account) external view returns (uint256)"
];

const ABI_VAULT = [
  "function getVaultOverview() external view returns (tuple(uint256 burnerReady, uint256 stream1Checkout, uint256 stream2Matrix, uint256 stream3Loh, uint256 stream4PassesTips, uint256 totalExcessBurned, uint256 v2BridgePool, uint256 compPool, uint256 compEscrow, uint256 mgrPool, uint256 safetyReserve))",
  "function fundVaultPool(uint8 _poolId, uint256 _amount) external"
];

const ABI_PROTOCOL = [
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
  "function getActiveCardRecipients() external view returns (tuple(address wallet, uint128 owed, uint128 received)[])",
  "function getDashboardSnapshot(address _user) external view returns (tuple(uint256 totalVolume, uint256 cardId, uint256 cardFilled, uint256 cardsCleared, uint256 waitingExcess, uint256 lastActivityTime, bool safetyNetActivated, tuple(address sponsor, bool registered, bool pendingLoh, uint40 cooldownUntil, uint40 greenLightUntil, uint32 directs, uint32 verifiedPromos, uint8 rank, uint128 activeOwed) member, tuple(uint128 teamVolume, uint128 totalCheckoutPaid, uint128 totalPayoutReceived, uint128 totalReferralEarned, uint128 v2RebateClaimed, uint40 lastManagerClaimDay, uint40 lastV2ClaimDay, bool safetyClaimed) accounting, bool isCoordinator))",
  "function getPromoCount() external view returns (uint256)",
  "function getPromoById(uint256 _promoId) external view returns (tuple(uint32 id, address author, string url, uint32 tipsCount, uint8 status, string feedback, uint40 submittedAt))",
  "function getCompetitionSnapshot(address _user) external view returns (tuple(uint32 roundId, bool active, uint32 targetDirects, uint128 targetTeamVol, uint32 targetPromos, uint128[3] prizes, address[3] winners, bool[3] claimed, uint8 winnersCount, uint40 endsAt) _round, tuple(uint32 roundId, bool entered, uint32 baselineDirects, uint128 baselineTeamVol, uint32 baselinePromos, uint8 podiumSpot) _userProg)",
  "event ProvideHelpCompleted(address indexed member, uint256 baseAmount, uint256 feeAmount, uint256 indexed cardId)",
  "event InstantCardPayout(address indexed recipient, uint256 amount, uint256 indexed cardId)",
  "event QueueExcessBurned(address indexed recipient, uint256 amount)",
  "event LetterOfHappinessSubmitted(address indexed member, string handle, string message)"
];

let readProvider = null;
let rawWalletProvider = null;
let userAddress = null;
let walletChainId = null;
let selectedBaseUsd = 20;
let armedTapUsd = 20;
let urlSponsor = "0x0000000000000000000000000000000000000000";
const isTouchDevice = () => window.matchMedia && window.matchMedia("(hover: none), (pointer: coarse)").matches;

let chainState = {
  opsWallet: "",
  totalVol: 0,
  cardId: 1,
  cardFilled: 0,
  cardsCleared: 0,
  waitingExcess: 0,
  lastAct: 0,
  usdtBal: 0,
  member: null,
  accounting: null,
  isCoordinator: false,
  vault: null,
  activeRecipients: [],
  currentCardPayers: [],
  completedPayouts: [],
  promos: [],
  compRound: null,
  compProg: null
};

function fmtUsd(weiVal, dec = 2) {
  try { return Number(ethers.formatUnits(weiVal || 0n, 18)).toFixed(dec); } catch { return (0).toFixed(dec); }
}
function numUsd(weiVal) {
  try { return Number(ethers.formatUnits(weiVal || 0n, 18)); } catch { return 0; }
}
function shortAddr(a) {
  if (!a || a.length < 10) return "—";
  return a.slice(0, 6) + ".." + a.slice(-4);
}

function toast(msg) {
  const w = $('toastWrap');
  if (!w) return;
  const d = document.createElement('div');
  d.className = 'toast-msg';
  d.innerText = msg;
  w.appendChild(d);
  setTimeout(() => { if (d.parentNode) d.parentNode.removeChild(d); }, 3200);
}

function openModal(id) {
  $(id).style.display = 'flex';
  if (id === 'certModal') drawCert();
  if (id === 'dashModal') loadHistoryLogs();
}
function closeModal(id) { $(id).style.display = 'none'; }

function copyStr(txt, btn) {
  if (!txt) return;
  if (navigator.clipboard) navigator.clipboard.writeText(txt);
  if (btn) {
    const old = btn.innerText;
    btn.innerText = "✓";
    setTimeout(() => btn.innerText = old, 900);
  }
  toast("Copied");
}

// ================= BULLETPROOF MULTI-WALLET & RPC SEPARATION =================

async function getReadProvider() {
  if (readProvider) return readProvider;
  for (const url of BSC_TESTNET_RPCS) {
    try {
      const p = new ethers.JsonRpcProvider(url, TARGET_CHAIN_ID, { staticNetwork: true });
      await p.getBlockNumber();
      readProvider = p;
      return p;
    } catch (e) {}
  }
  readProvider = new ethers.JsonRpcProvider(BSC_TESTNET_RPCS[0], TARGET_CHAIN_ID, { staticNetwork: true });
  return readProvider;
}

function pickInjectedProvider(kind) {
  if (kind === 'tokenpocket' && window.tokenpocket?.ethereum) return window.tokenpocket.ethereum;
  if (kind === 'trust' && window.trustwallet) return window.trustwallet;
  if (kind === 'safepal' && window.safepalProvider) return window.safepalProvider;
  if (window.ethereum?.providers?.length) {
    if (kind === 'tokenpocket') {
      const tp = window.ethereum.providers.find(p => p.isTokenPocket);
      if (tp) return tp;
    }
    if (kind === 'trust') {
      const tw = window.ethereum.providers.find(p => p.isTrust || p.isTrustWallet);
      if (tw) return tw;
    }
    if (kind === 'metamask') {
      const mm = window.ethereum.providers.find(p => p.isMetaMask && !p.isTokenPocket);
      if (mm) return mm;
    }
    return window.ethereum.providers[0];
  }
  return window.ethereum || window.tokenpocket?.ethereum || window.trustwallet || null;
}

async function readWalletChainId(prov) {
  if (!prov) return null;
  try {
    const hex = await prov.request({ method: "eth_chainId" });
    return typeof hex === "string" ? parseInt(hex, 16) : Number(hex);
  } catch {
    return null;
  }
}

async function switchNetworkManual() {
  const prov = rawWalletProvider || pickInjectedProvider();
  if (!prov) return openModal('walletModal');
  try {
    await prov.request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: TARGET_CHAIN_HEX }]
    });
  } catch (err) {
    if (err.code === 4902 || String(err.message || "").includes("Unrecognized")) {
      try {
        await prov.request({
          method: "wallet_addEthereumChain",
          params: [{
            chainId: TARGET_CHAIN_HEX,
            chainName: "BNB Smart Chain Testnet",
            nativeCurrency: { name: "tBNB", symbol: "tBNB", decimals: 18 },
            rpcUrls: ["https://bsc-testnet-rpc.publicnode.com"],
            blockExplorerUrls: ["https://testnet.bscscan.com"]
          }]
        });
      } catch (e2) {}
    }
  }
  walletChainId = await readWalletChainId(prov);
  renderTopAndDock();
  if (walletChainId !== TARGET_CHAIN_ID) {
    alert("Your wallet is still on Chain ID " + walletChainId + ". Please open your wallet extension (e.g. TokenPocket top network menu) and select 'BNB Smart Chain Testnet (Chain 97)' manually.");
  } else {
    toast("Switched to BNB Testnet (97)!");
    await refreshChainData();
  }
}

async function connectWalletKind(kind) {
  const prov = pickInjectedProvider(kind);
  if (!prov) {
    alert("No Web3 wallet detected. Please open inside TokenPocket, Trust Wallet, SafePal, or MetaMask.");
    return;
  }
  try {
    rawWalletProvider = prov;
    const accs = await prov.request({ method: "eth_requestAccounts" });
    if (!accs || !accs.length) throw new Error("No account returned.");
    userAddress = ethers.getAddress(accs[0]);
    walletChainId = await readWalletChainId(prov);
    closeModal('walletModal');

    if (walletChainId !== TARGET_CHAIN_ID) {
      await switchNetworkManual();
    } else {
      toast("Connected: " + shortAddr(userAddress));
    }
    bindWalletListeners(prov);
    await refreshChainData();
  } catch (err) {
    alert(err.message || "Connection cancelled.");
  }
}

function bindWalletListeners(prov) {
  if (!prov || !prov.on) return;
  prov.on("accountsChanged", accs => {
    userAddress = (accs && accs[0]) ? ethers.getAddress(accs[0]) : null;
    refreshChainData();
  });
  prov.on("chainChanged", hex => {
    walletChainId = typeof hex === "string" ? parseInt(hex, 16) : Number(hex);
    renderTopAndDock();
    refreshChainData();
  });
}

// Pre-flight guard before ANY write transaction — prevents `could not decode result data` 100%!
async function getVerifiedWriteSigner() {
  const prov = rawWalletProvider || pickInjectedProvider();
  if (!prov || !userAddress) {
    openModal('walletModal');
    return null;
  }
  walletChainId = await readWalletChainId(prov);
  if (walletChainId !== TARGET_CHAIN_ID) {
    await switchNetworkManual();
    walletChainId = await readWalletChainId(prov);
    if (walletChainId !== TARGET_CHAIN_ID) return null;
  }
  const bProv = new ethers.BrowserProvider(prov, TARGET_CHAIN_ID);
  return await bProv.getSigner();
}

// Uses dedicated Testnet readProvider to check allowance so wallet RPC quirks never throw BAD_DATA!
async function ensureUsdtApproval(signer, spender, requiredWei) {
  const rProv = await getReadProvider();
  const usdtRead = new ethers.Contract(ADDR_USDT, ABI_USDT, rProv);
  const current = await usdtRead.allowance(userAddress, spender);
  if (current < requiredWei) {
    toast("Approving USDT in wallet...");
    const usdtWrite = new ethers.Contract(ADDR_USDT, ABI_USDT, signer);
    const tx = await usdtWrite.approve(spender, ethers.MaxUint256);
    await tx.wait();
  }
}

// ================= 5 STANDALONE EXPANDABLE BUTTONS LOGIC =================

function hoverAmount(usd) {
  if (isTouchDevice()) return;
  const openUsd = Math.max(0, Math.round(100 - chainState.cardFilled));
  if (usd > openUsd) return;
  selectedBaseUsd = usd;
  armedTapUsd = usd;
  renderTopAndDock();
}

async function tapAmountBtn(usd) {
  const openUsd = Math.max(0, Math.round(100 - chainState.cardFilled));
  if (usd > openUsd) return;

  // On touch screens, if tapping a newly chosen amount first time, preview its breakdown & arm it
  if (isTouchDevice() && armedTapUsd !== usd) {
    selectedBaseUsd = usd;
    armedTapUsd = usd;
    renderTopAndDock(true);
    return;
  }

  selectedBaseUsd = usd;
  armedTapUsd = usd;
  renderTopAndDock();

  if (!userAddress) {
    openModal('walletModal');
    return;
  }
  if (chainState.member && chainState.member.pendingLoh) {
    openModal('lohModal');
    return;
  }
  const now = Math.floor(Date.now() / 1000);
  if (chainState.member && Number(chainState.member.cooldownUntil) > now) {
    const rem = Number(chainState.member.cooldownUntil) - now;
    alert(`15-minute newcomer cooldown active (${Math.ceil(rem / 60)}m left).`);
    return;
  }

  await executeProvideHelpTx(usd);
}

// ================= CHAIN READ ENGINE (100% READ-PROVIDER) =================

async function refreshChainData() {
  try {
    const rProv = await getReadProvider();
    const proto = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTOCOL, rProv);
    const vault = new ethers.Contract(ADDR_VAULT, ABI_VAULT, rProv);
    const usdt  = new ethers.Contract(ADDR_USDT, ABI_USDT, rProv);

    const lookupUser = userAddress || "0x0000000000000000000000000000000000000001";

    const [snap, vOverview, activeRecs, opsAddr, compSnap, promoCnt] = await Promise.all([
      proto.getDashboardSnapshot(lookupUser),
      vault.getVaultOverview(),
      proto.getActiveCardRecipients(),
      proto.operationsWallet(),
      proto.getCompetitionSnapshot(lookupUser),
      proto.getPromoCount()
    ]);

    chainState.opsWallet = opsAddr;
    chainState.totalVol = numUsd(snap.totalVolume);
    chainState.cardId = Number(snap.cardId);
    chainState.cardFilled = numUsd(snap.cardFilled);
    chainState.cardsCleared = Number(snap.cardsCleared);
    chainState.waitingExcess = numUsd(snap.waitingExcess);
    chainState.lastAct = Number(snap.lastActivityTime);
    chainState.member = snap.member;
    chainState.accounting = snap.accounting;
    chainState.isCoordinator = Boolean(snap.isCoordinator);
    chainState.vault = vOverview;
    chainState.compRound = compSnap._round;
    chainState.compProg = compSnap._userProg;

    if (userAddress) {
      const bal = await usdt.balanceOf(userAddress);
      chainState.usdtBal = numUsd(bal);
      if (rawWalletProvider) walletChainId = await readWalletChainId(rawWalletProvider);
    }

    chainState.activeRecipients = activeRecs.map(r => ({
      wallet: r.wallet,
      owed: numUsd(r.owed),
      received: numUsd(r.received),
      rem: Math.max(0, numUsd(r.owed) - numUsd(r.received))
    }));

    await hydrateLiveCardAndCompletedStream(rProv, proto);

    const totalP = Number(promoCnt);
    const fetchCnt = Math.min(15, totalP);
    const pPromises = [];
    for (let i = 0; i < fetchCnt; i++) {
      pPromises.push(proto.getPromoById(totalP - 1 - i));
    }
    chainState.promos = await Promise.all(pPromises);

    renderAllUI();
  } catch (e) {
    console.error("Read sync error:", e);
  }
}

async function hydrateLiveCardAndCompletedStream(rProv, proto) {
  try {
    const latest = await rProv.getBlockNumber();
    const fromBlk = Math.max(0, latest - 20000);

    const [phLogs, payLogs] = await Promise.all([
      proto.queryFilter(proto.filters.ProvideHelpCompleted(), fromBlk, latest),
      proto.queryFilter(proto.filters.InstantCardPayout(), fromBlk, latest)
    ]);

    // 1. Contributors who paid on the CURRENT Active Card
    const curId = chainState.cardId;
    const payersOnCurrent = [];
    phLogs.forEach(ev => {
      if (Number(ev.args.cardId) === curId) {
        payersOnCurrent.push({
          wallet: ev.args.member,
          amt: numUsd(ev.args.baseAmount)
        });
      }
    });
    chainState.currentCardPayers = payersOnCurrent;

    // 2. Completed & Paid Out Stream (aggregated per wallet + completed cardId < activeCardId, flowing newest downward)
    const completedMap = new Map();
    payLogs.forEach(ev => {
      const cId = Number(ev.args.cardId);
      if (cId < curId) {
        const key = `${cId}_${ev.args.recipient.toLowerCase()}`;
        const prev = completedMap.get(key) || { cardId: cId, wallet: ev.args.recipient, amt: 0, blk: ev.blockNumber };
        prev.amt += numUsd(ev.args.amount);
        prev.blk = Math.max(prev.blk, ev.blockNumber);
        completedMap.set(key, prev);
      }
    });

    const completedArr = Array.from(completedMap.values());
    completedArr.sort((a, b) => (b.cardId - a.cardId) || (b.blk - a.blk));
    chainState.completedPayouts = completedArr.slice(0, 12);
  } catch (e) {
    console.warn("Event stream warning:", e);
  }
}

// ================= WRITE TRANSACTIONS =================

async function executeProvideHelpTx(baseUsd) {
  const signer = await getVerifiedWriteSigner();
  if (!signer) return;
  try {
    const units = Math.round(baseUsd / 20);
    const totalCheckoutWei = ethers.parseUnits(String(baseUsd + units * 3), 18);
    const baseWei = ethers.parseUnits(String(baseUsd), 18);

    await ensureUsdtApproval(signer, ADDR_PROTOCOL, totalCheckoutWei);
    const proto = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTOCOL, signer);
    toast(`Confirming $${baseUsd} Provide Help...`);
    const tx = await proto.provideHelp(baseWei, urlSponsor);
    await tx.wait();
    toast(`+$${baseUsd} Provide Help Confirmed!`);
    await refreshChainData();
  } catch (err) {
    alert(parseRevertReason(err));
  }
}

async function claimTestUsdtNow() {
  const signer = await getVerifiedWriteSigner();
  if (!signer) return;
  try {
    const usdt = new ethers.Contract(ADDR_USDT, ABI_USDT, signer);
    toast("Minting 1,000 Testnet tUSDT...");
    const tx = await usdt.claimTestUsdt();
    await tx.wait();
    toast("+1,000 tUSDT added to wallet!");
    await refreshChainData();
  } catch (err) {
    alert(parseRevertReason(err));
  }
}

async function submitFreeLohTx() {
  const signer = await getVerifiedWriteSigner();
  if (!signer) return;
  try {
    const handle = ($('lohHandleField').value || shortAddr(userAddress)).trim();
    const msg = ($('lohMsgField').value || "Received payout on GHM21 V3!").trim();
    const proto = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTOCOL, signer);
    toast("Submitting Letter of Happiness...");
    const tx = await proto.submitLetterOfHappiness(handle, msg);
    await tx.wait();
    closeModal('lohModal');
    toast("LOH Confirmed! 15m cooldown started.");
    await refreshChainData();
  } catch (err) {
    alert(parseRevertReason(err));
  }
}

async function skipLohPaidTx() {
  const signer = await getVerifiedWriteSigner();
  if (!signer) return;
  try {
    const fee = ethers.parseUnits("1", 18);
    await ensureUsdtApproval(signer, ADDR_PROTOCOL, fee);
    const proto = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTOCOL, signer);
    toast("Processing $1 LOH Skip...");
    const tx = await proto.skipLetterOfHappiness();
    await tx.wait();
    closeModal('lohModal');
    toast("$1 Skip Confirmed!");
    await refreshChainData();
  } catch (err) {
    alert(parseRevertReason(err));
  }
}

async function buyGreenPassTx() {
  const signer = await getVerifiedWriteSigner();
  if (!signer) return;
  try {
    const fee = ethers.parseUnits("2", 18);
    await ensureUsdtApproval(signer, ADDR_PROTOCOL, fee);
    const proto = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTOCOL, signer);
    toast("Activating +24h Pass ($2)...");
    const tx = await proto.buy24hGreenLightPass();
    await tx.wait();
    toast("+24h Green Light Active!");
    await refreshChainData();
  } catch (err) {
    alert(parseRevertReason(err));
  }
}

async function submitPromoTx() {
  const signer = await getVerifiedWriteSigner();
  if (!signer) return;
  const url = ($('promoUrlField').value || "").trim();
  if (url.length < 10) return alert("Enter a valid public post URL.");
  try {
    const proto = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTOCOL, signer);
    toast("Submitting promo link...");
    const tx = await proto.submitPromoLink(url);
    await tx.wait();
    $('promoUrlField').value = "";
    toast("Promo submitted!");
    await refreshChainData();
  } catch (err) {
    alert(parseRevertReason(err));
  }
}

async function tipCreatorTx(promoId) {
  const signer = await getVerifiedWriteSigner();
  if (!signer) return;
  try {
    const fee = ethers.parseUnits("1", 18);
    await ensureUsdtApproval(signer, ADDR_PROTOCOL, fee);
    const proto = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTOCOL, signer);
    toast("Sending $1 Tip...");
    const tx = await proto.tipPromoCreator(promoId);
    await tx.wait();
    toast("$1 Tip Confirmed!");
    await refreshChainData();
  } catch (err) {
    alert(parseRevertReason(err));
  }
}

async function onCompAction() {
  const signer = await getVerifiedWriteSigner();
  if (!signer) return;
  const r = chainState.compRound;
  const p = chainState.compProg;
  if (!r || !r.active) return alert("No active competition round right now.");
  try {
    const proto = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTOCOL, signer);
    if (p && Number(p.roundId) === Number(r.roundId) && p.entered && Number(p.podiumSpot) >= 1) {
      toast("Claiming Prize from Vault...");
      const tx = await proto.claimCompetitionPrize();
      await tx.wait();
      toast("Prize Claimed to Wallet!");
    } else {
      toast("Entering Competition...");
      const tx = await proto.enterCompetition();
      await tx.wait();
      toast("Entered Competition!");
    }
    await refreshChainData();
  } catch (err) {
    alert(parseRevertReason(err));
  }
}

async function claimManagerShareTx() {
  const signer = await getVerifiedWriteSigner();
  if (!signer) return;
  try {
    const proto = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTOCOL, signer);
    const tx = await proto.claimManagerDailyShare();
    await tx.wait();
    toast("Manager Share Claimed!");
    await refreshChainData();
  } catch (err) {
    alert(parseRevertReason(err));
  }
}

async function claimV2RebateTx() {
  const signer = await getVerifiedWriteSigner();
  if (!signer) return;
  try {
    const proto = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTOCOL, signer);
    const tx = await proto.claimV2LoyaltyRebate();
    await tx.wait();
    toast("V2 Rebate Claimed!");
    await refreshChainData();
  } catch (err) {
    alert(parseRevertReason(err));
  }
}

async function burnExcessTx() {
  const signer = await getVerifiedWriteSigner();
  if (!signer) return;
  try {
    const proto = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTOCOL, signer);
    const tx = await proto.burnWaitingExcess();
    await tx.wait();
    toast("Vault Reserve Applied!");
    await refreshChainData();
  } catch (err) {
    alert(parseRevertReason(err));
  }
}

async function verifyPromoTx(promoId, approve) {
  const signer = await getVerifiedWriteSigner();
  if (!signer) return;
  const reason = approve ? "Verified" : (prompt("Short rejection note:", "Lacks project relevance") || "Redo");
  try {
    const proto = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTOCOL, signer);
    const tx = await proto.verifyPromoLink(promoId, approve, reason);
    await tx.wait();
    toast("Verification saved!");
    await refreshChainData();
  } catch (err) {
    alert(parseRevertReason(err));
  }
}

async function fundCompPoolTx() {
  const signer = await getVerifiedWriteSigner();
  if (!signer) return;
  const amtStr = prompt("Amount of tUSDT to add to Competition Pool:", "100");
  if (!amtStr || Number(amtStr) <= 0) return;
  try {
    const wei = ethers.parseUnits(amtStr, 18);
    await ensureUsdtApproval(signer, ADDR_VAULT, wei);
    const vault = new ethers.Contract(ADDR_VAULT, ABI_VAULT, signer);
    const tx = await vault.fundVaultPool(3, wei);
    await tx.wait();
    toast("Competition Pool Funded!");
    await refreshChainData();
  } catch (err) {
    alert(parseRevertReason(err));
  }
}

async function launchCompTx() {
  const signer = await getVerifiedWriteSigner();
  if (!signer) return;
  try {
    const cfg = {
      targetDirects: Number($('cfgDir').value || 3),
      targetTeamVol: ethers.parseUnits(String($('cfgVol').value || 300), 18),
      targetPromos: Number($('cfgPrm').value || 2),
      firstPrize: ethers.parseUnits(String($('cfgP1').value || 50), 18),
      secondPrize: ethers.parseUnits(String($('cfgP2').value || 30), 18),
      thirdPrize: ethers.parseUnits(String($('cfgP3').value || 20), 18),
      durationHours: Number($('cfgHrs').value || 72)
    };
    const proto = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTOCOL, signer);
    const tx = await proto.startCompetitionRound(cfg);
    await tx.wait();
    toast("Competition Round Started!");
    await refreshChainData();
  } catch (err) {
    alert(parseRevertReason(err));
  }
}

async function setAuditorTx(active) {
  const signer = await getVerifiedWriteSigner();
  if (!signer) return;
  const addr = ($('auditorAddrField').value || "").trim();
  if (!ethers.isAddress(addr)) return alert("Enter a valid 0x address.");
  try {
    const proto = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTOCOL, signer);
    const tx = await proto.setTaskAuditor(addr, active);
    await tx.wait();
    toast(active ? "Task Auditor granted!" : "Task Auditor revoked!");
    $('auditorAddrField').value = "";
  } catch (err) {
    alert(parseRevertReason(err));
  }
}

async function loadHistoryLogs() {
  const box = $('txHistoryList');
  if (!userAddress) {
    box.innerHTML = `<div class="empty-row">Connect wallet to view live Testnet transactions.</div>`;
    return;
  }
  try {
    box.innerHTML = `<div class="empty-row">Loading on-chain history...</div>`;
    const rProv = await getReadProvider();
    const proto = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTOCOL, rProv);
    const latest = await rProv.getBlockNumber();
    const fromBlk = Math.max(0, latest - 20000);

    const [phEv, payEv, burnEv, lohEv] = await Promise.all([
      proto.queryFilter(proto.filters.ProvideHelpCompleted(userAddress), fromBlk, latest),
      proto.queryFilter(proto.filters.InstantCardPayout(userAddress), fromBlk, latest),
      proto.queryFilter(proto.filters.QueueExcessBurned(userAddress), fromBlk, latest),
      proto.queryFilter(proto.filters.LetterOfHappinessSubmitted(userAddress), fromBlk, latest)
    ]);

    const items = [];
    phEv.forEach(e => items.push({ blk: e.blockNumber, hash: e.transactionHash, lbl: `Provide Help (Card #${e.args.cardId})`, amt: `-$${fmtUsd(e.args.baseAmount + e.args.feeAmount)}`, cls: "cyan" }));
    payEv.forEach(e => items.push({ blk: e.blockNumber, hash: e.transactionHash, lbl: `Card #${e.args.cardId} Payout`, amt: `+$${fmtUsd(e.args.amount)}`, cls: "green" }));
    burnEv.forEach(e => items.push({ blk: e.blockNumber, hash: e.transactionHash, lbl: `Vault Reserve Payout`, amt: `+$${fmtUsd(e.args.amount)}`, cls: "gold" }));
    lohEv.forEach(e => items.push({ blk: e.blockNumber, hash: e.transactionHash, lbl: `Letter of Happiness`, amt: `Verified`, cls: "green" }));

    items.sort((a, b) => b.blk - a.blk);
    box.innerHTML = items.length ? items.slice(0, 20).map(it => `
      <div class="tx-item">
        <span>${it.lbl}</span>
        <span>
          <b class="${it.cls}">${it.amt}</b>
          <a href="https://testnet.bscscan.com/tx/${it.hash}" target="_blank" rel="noopener" style="color:var(--muted);margin-left:6px">&#8599;</a>
        </span>
      </div>
    `).join("") : `<div class="empty-row">No transactions yet on this wallet.</div>`;
  } catch (e) {
    box.innerHTML = `<div class="empty-row">Unable to fetch logs right now.</div>`;
  }
}

function parseRevertReason(err) {
  const raw = String(err?.shortMessage || err?.message || err);
  if (raw.includes("PendingLetterOfHappiness")) return "Please submit your Letter of Happiness first.";
  if (raw.includes("CooldownActive")) return "15-minute newcomer fairness cooldown is active.";
  if (raw.includes("CapExceeded")) return "Maximum active turn cap ($100 PH / $130 expected) reached.";
  if (raw.includes("InvalidAmount")) return "Amount exceeds remaining open space on this $100 card.";
  if (raw.includes("Insufficient balance")) return "Insufficient Testnet tUSDT! Open 'Dashboard' and tap '+1,000 Test USDT' first.";
  if (raw.includes("InvalidState")) return "Note: Operations root wallet cannot Provide Help to itself (switch to a member wallet), or ensure Vault is locked to Protocol.";
  return raw.slice(0, 190);
}

// ================= UI RENDERING =================

function renderTopAndDock(justArmedTouch = false) {
  const now = Math.floor(Date.now() / 1000);
  const wrongNet = Boolean(userAddress && walletChainId && walletChainId !== TARGET_CHAIN_ID);

  $('walDot').className = 'status-dot' + (userAddress ? (wrongNet ? ' warn' : ' live') : '');
  $('walAddrTxt').innerText = userAddress ? shortAddr(userAddress) : "Connect Wallet";
  $('netWarnBanner').style.display = wrongNet ? 'flex' : 'none';
  if (wrongNet) {
    $('netWarnSub').innerText = `Connected wallet is on Chain ID ${walletChainId}. Switch to BNB Testnet (97) to transact.`;
  }

  $('staffNavBtn').style.display = chainState.isCoordinator ? 'inline-block' : 'none';

  // Top Pulse Bar
  $('hdrVolTxt').innerText = `${chainState.totalVol.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USDT`;
  $('hdrClearedTxt').innerText = `#${chainState.cardsCleared}`;
  const vReserve = chainState.vault ? numUsd(chainState.vault.burnerReady) : 0;
  $('hdrVaultTxt').innerText = `$${vReserve.toFixed(2)}`;

  if (chainState.lastAct > 0) {
    const mins = Math.max(0, Math.floor((now - chainState.lastAct) / 60));
    $('hdrActTxt').innerText = `⚡ ${mins}m ago • BNB`;
  }

  const m = chainState.member;
  $('lohNoticeBanner').style.display = (m && m.pendingLoh) ? 'flex' : 'none';

  const openUsd = Math.max(0, Math.round(100 - chainState.cardFilled));
  $('phOpenTxt').innerText = `Open: $${openUsd.toFixed(2)}`;

  if (selectedBaseUsd > openUsd && openUsd >= 20) {
    selectedBaseUsd = openUsd;
    armedTapUsd = openUsd;
  }

  const inCooldown = m && Number(m.cooldownUntil) > now;
  [20, 40, 60, 80, 100].forEach(amt => {
    const btn = $('amt_' + amt);
    btn.disabled = (amt > openUsd) || Boolean(inCooldown);
    btn.classList.toggle('selected', selectedBaseUsd === amt && amt <= openUsd);
  });

  const units = Math.round(selectedBaseUsd / 20);
  const fee = units * 3;
  const checkout = selectedBaseUsd + fee;
  const ret = units * 26;
  const net = ret - checkout;

  if (inCooldown) {
    const remSec = Number(m.cooldownUntil) - now;
    const mm = Math.floor(remSec / 60), ss = remSec % 60;
    $('phDynamicLine').innerHTML = `Newcomer Head-Start Cooldown: <b class="cyan">${mm}m ${ss < 10 ? '0' : ''}${ss}s</b> remaining`;
  } else if (justArmedTouch) {
    $('phDynamicLine').innerHTML = `Pay <b>$${checkout.toFixed(2)}</b> ($${selectedBaseUsd} Card + $${fee} Fee) &rarr; Receive <b class="green">$${ret.toFixed(2)}</b> (+$${net.toFixed(2)} Net) &bull; <b class="cyan">Tap $${selectedBaseUsd} again</b>`;
  } else {
    $('phDynamicLine').innerHTML = `Pay <b>$${checkout.toFixed(2)}</b> ($${selectedBaseUsd} Card + $${fee} Fee) &rarr; Receive <b class="green">$${ret.toFixed(2)}</b> (+$${net.toFixed(2)} Net)`;
  }
}

function renderStageAndPaidStream() {
  const filled = Math.min(100, Math.max(0, chainState.cardFilled));
  const left = Math.max(0, 100 - filled);
  const pct = Math.min(100, Math.round(filled));

  $('stageCardTitle').innerText = `ACTIVE CARD #${chainState.cardId}`;
  $('stageLeftBadge').innerText = `$${left.toFixed(2)} Left`;
  $('stageFilledTxt').innerText = `$${filled.toFixed(2)}`;
  $('stagePctTxt').innerText = `${pct}%`;
  $('stageBarFill').style.width = `${pct}%`;

  // Single Unified Bar (No "ON CARD #N" prefix — shows live payers on this card + active co-owners cleanly)
  const bar = $('unifiedCardBar');
  const chips = [];

  if (chainState.currentCardPayers.length > 0) {
    chainState.currentCardPayers.forEach(p => {
      const mine = userAddress && p.wallet.toLowerCase() === userAddress.toLowerCase();
      chips.push(`<span class="u-chip ${mine ? 'mine' : ''}">[${shortAddr(p.wallet)} &bull; <b>$${p.amt.toFixed(0)}</b>]</span>`);
    });
  } else if (chainState.activeRecipients.length > 0) {
    chainState.activeRecipients.forEach(r => {
      const mine = userAddress && r.wallet.toLowerCase() === userAddress.toLowerCase();
      chips.push(`<span class="u-chip ${mine ? 'mine' : ''}">[${shortAddr(r.wallet)} &bull; <b>$${r.rem.toFixed(0)}</b>]</span>`);
    });
  }

  bar.innerHTML = chips.length ? chips.join("") : `<span class="muted-xs">Ready for first $20&ndash;$100 contribution</span>`;

  // Completed Card #(N-1) Downward Paid-Out Stream
  const prevCardNum = chainState.cardId - 1;
  $('completedHdrTxt').innerText = prevCardNum >= 1
    ? `✅ COMPLETED CARD #${prevCardNum} (PAID OUT)`
    : `✅ COMPLETED & PAID OUT`;

  $('completedCountLbl').innerText = `${chainState.cardsCleared} CLEARED`;
  const paidBox = $('completedPaidStack');

  if (!chainState.completedPayouts.length) {
    paidBox.innerHTML = `<div class="empty-row">Paid-out recipients flow downward here as each $100 card completes.</div>`;
  } else {
    paidBox.innerHTML = chainState.completedPayouts.map(item => {
      const mine = userAddress && item.wallet.toLowerCase() === userAddress.toLowerCase();
      return `
        <div class="paid-row ${mine ? 'mine' : ''}">
          <div class="pr-left">
            <span class="green">&#10003;</span>
            <b>${shortAddr(item.wallet)}</b>
            <button class="mc-copy" onclick="copyStr('${item.wallet}', this)" title="Copy">&#10697;</button>
          </div>
          <span class="pr-card-lbl">Card #${item.cardId}</span>
          <span class="pr-amt">+$${item.amt.toFixed(2)} &#10003;</span>
        </div>
      `;
    }).join("");
  }
}

function renderModals() {
  const now = Math.floor(Date.now() / 1000);
  const m = chainState.member;
  const acc = chainState.accounting;
  const v = chainState.vault;

  $('dshUsdtBal').innerText = `$${chainState.usdtBal.toFixed(2)}`;
  $('dshTotPh').innerText = `$${acc ? fmtUsd(acc.totalCheckoutPaid) : '0.00'}`;
  $('dshTotGh').innerText = `$${acc ? fmtUsd(acc.totalPayoutReceived) : '0.00'}`;
  $('dshActiveOwed').innerText = `$${m ? fmtUsd(m.activeOwed) : '0.00'}`;
  $('dshNodeState').innerText = m?.pendingLoh ? "Pending LOH" : (m?.registered ? "Active Member" : "Ready");
  $('dshV2PoolTag').innerText = `Pool: $${v ? fmtUsd(v.v2BridgePool) : '0.00'}`;
  $('dshV2Claimed').innerText = `$${acc ? fmtUsd(acc.v2RebateClaimed) : '0.00'}`;

  const rNames = ["Member", "Guider", "Leader", "Manager"];
  const rk = m ? Number(m.rank) : 0;
  $('tmRankTxt').innerText = rNames[rk] || "Member";
  $('tmDirTxt').innerText = m ? Number(m.directs) : 0;
  $('tmVolTxt').innerText = `$${acc ? numUsd(acc.teamVolume).toFixed(0) : '0'}`;
  $('tmRefEarned').innerText = `$${acc ? fmtUsd(acc.totalReferralEarned) : '0.00'}`;

  const glRem = m ? Math.max(0, Number(m.greenLightUntil) - now) : 0;
  const glHrs = Math.floor(glRem / 3600), glMins = Math.floor((glRem % 3600) / 60);
  $('tmGreenTxt').innerText = glRem > 0 ? (glHrs > 900 ? "Permanent ✓" : `${glHrs}h ${glMins}m`) : "Expired";

  const maxLv = rk === 0 ? 1 : (rk === 1 ? 2 : (rk === 2 ? 3 : 5));
  for (let i = 1; i <= 5; i++) $('lv' + i).classList.toggle('on', i <= maxLv);

  const baseOrigin = window.location.origin && window.location.origin !== "null" ? window.location.origin + window.location.pathname : "https://ghm21.io/";
  $('refLinkField').value = userAddress ? `${baseOrigin}?ref=${userAddress}` : `${baseOrigin}?ref=`;
  $('tmMgrPool').innerText = `$${v ? fmtUsd(v.mgrPool) : '0.00'}`;
  $('tmMgrClaimBtn').disabled = !(rk === 3 && glRem > 0);

  $('tskVerifiedCnt').innerText = `${m ? Number(m.verifiedPromos) : 0} Verified`;
  $('feedTotalLbl').innerText = `${chainState.promos.length} Recent`;
  if (chainState.promos.length) {
    $('communityFeedBox').innerHTML = chainState.promos.map(p => {
      const st = Number(p.status);
      const badge = st === 1 ? '✅' : (st === 2 ? '❌' : '⏳');
      return `
        <div class="feed-card">
          <div style="min-width:0">
            <b>${badge} ${shortAddr(p.author)}</b>
            <a href="${p.url}" target="_blank" rel="noopener" style="display:block;color:var(--cyan);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:250px">${p.url}</a>
          </div>
          <button class="sm-btn cyan" onclick="tipCreatorTx(${Number(p.id)})">$1 Tip (${Number(p.tipsCount)})</button>
        </div>
      `;
    }).join("");
  }

  if (chainState.isCoordinator) {
    const pending = chainState.promos.filter(p => Number(p.status) === 0);
    $('staffPendingList').innerHTML = pending.length ? pending.map(p => `
      <div class="feed-card">
        <div style="min-width:0">
          <b>#${Number(p.id)} ${shortAddr(p.author)}</b>
          <a href="${p.url}" target="_blank" rel="noopener" style="display:block;color:var(--cyan);max-width:210px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${p.url}</a>
        </div>
        <div class="copy-bar">
          <button class="sm-btn" onclick="verifyPromoTx(${Number(p.id)}, true)">&#10003;</button>
          <button class="sm-btn cyan" onclick="verifyPromoTx(${Number(p.id)}, false)">&#10005;</button>
        </div>
      </div>
    `).join("") : `<div class="empty-row">Zero pending promo links!</div>`;

    const isOps = userAddress && chainState.opsWallet && userAddress.toLowerCase() === chainState.opsWallet.toLowerCase();
    $('opsAuditorBox').style.display = isOps ? 'flex' : 'none';
  }

  if (v) {
    $('vltBurner').innerText = `$${fmtUsd(v.burnerReady)}`;
    $('vltTotBurned').innerText = `$${fmtUsd(v.totalExcessBurned)}`;
    $('vltWaitingEx').innerText = `$${chainState.waitingExcess.toFixed(2)}`;
    $('vltCompPool').innerText = `$${fmtUsd(v.compPool)}`;
    $('vltSafety').innerText = `$${fmtUsd(v.safetyReserve)}`;
    $('vltS1').innerText = `$${fmtUsd(v.stream1Checkout)}`;
    $('vltS2').innerText = `$${fmtUsd(v.stream2Matrix)}`;
    $('vltS3').innerText = `$${fmtUsd(v.stream3Loh)}`;
    $('vltS4').innerText = `$${fmtUsd(v.stream4PassesTips)}`;
  }

  const cr = chainState.compRound;
  const cp = chainState.compProg;
  if (cr && Number(cr.roundId) > 0) {
    $('cmpRoundTitle').innerText = `Round #${Number(cr.roundId)} ${cr.active ? '(LIVE)' : '(Ended)'}`;
    $('cmpEscrowTag').innerText = `Escrow: $${v ? fmtUsd(v.compEscrow) : '0.00'}`;
    $('cmpTargetDesc').innerText = `Target: ${Number(cr.targetDirects)}+ Directs • $${numUsd(cr.targetTeamVol).toFixed(0)}+ Team Vol • ${Number(cr.targetPromos)}+ Promos`;
    $('cmpP1').innerText = `$${numUsd(cr.prizes[0]).toFixed(0)}`;
    $('cmpP2').innerText = `$${numUsd(cr.prizes[1]).toFixed(0)}`;
    $('cmpP3').innerText = `$${numUsd(cr.prizes[2]).toFixed(0)}`;
    $('cmpS1').innerText = cr.winners[0] !== ethers.ZeroAddress ? shortAddr(cr.winners[0]) : "OPEN";
    $('cmpS2').innerText = cr.winners[1] !== ethers.ZeroAddress ? shortAddr(cr.winners[1]) : "OPEN";
    $('cmpS3').innerText = cr.winners[2] !== ethers.ZeroAddress ? shortAddr(cr.winners[2]) : "OPEN";

    const enteredThis = cp && Number(cp.roundId) === Number(cr.roundId) && cp.entered;
    if (enteredThis && m && acc) {
      const dG = Math.max(0, Number(m.directs) - Number(cp.baselineDirects));
      const vG = Math.max(0, numUsd(acc.teamVolume) - numUsd(cp.baselineTeamVol));
      const pG = Math.max(0, Number(m.verifiedPromos) - Number(cp.baselinePromos));
      $('cmpMyProg').innerText = `Progress: ${dG}/${Number(cr.targetDirects)} Dir • $${vG.toFixed(0)}/$${numUsd(cr.targetTeamVol).toFixed(0)} • ${pG}/${Number(cr.targetPromos)} Promos`;
    } else {
      $('cmpMyProg').innerText = "Enter Free to start tracking on-chain.";
    }

    const btn = $('cmpMainBtn');
    const spot = enteredThis ? Number(cp.podiumSpot) : 0;
    if (spot >= 1 && cr.claimed[spot - 1]) {
      btn.innerText = "Prize Claimed ✓";
      btn.disabled = true;
    } else if (spot >= 1) {
      btn.innerText = `Claim Spot #${spot} Prize!`;
      btn.disabled = false;
    } else if (enteredThis) {
      btn.innerText = "Auto-Tracking ✓";
      btn.disabled = true;
    } else {
      btn.innerText = "Enter Free";
      btn.disabled = !cr.active;
    }
  }
}

function renderAllUI() {
  renderTopAndDock();
  renderStageAndPaidStream();
  renderModals();
}

function drawCert() {
  const cv = $('certCv');
  if (!cv) return;
  const ctx = cv.getContext('2d'), W = cv.width, H = cv.height;
  const rNames = ["MEMBER", "GUIDER", "LEADER", "MANAGER"];
  const rk = chainState.member ? Number(chainState.member.rank) : 0;

  ctx.fillStyle = "#06080C";
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = "#00FFA3";
  ctx.lineWidth = 3;
  ctx.strokeRect(24, 24, W - 48, H - 48);

  ctx.textAlign = "center";
  ctx.fillStyle = "#00FFA3";
  ctx.font = "800 15px monospace";
  ctx.fillText("GHM21 V3 // FIXED $100 MARKETPLACE PROTOCOL", W / 2, 95);
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "900 34px system-ui, sans-serif";
  ctx.fillText("CERTIFICATE OF LEADERSHIP", W / 2, 150);

  const nm = (($('certNameField')?.value || "GHM21 LEADER").trim()).toUpperCase();
  ctx.fillStyle = "#FFD700";
  ctx.font = "900 36px system-ui, sans-serif";
  ctx.fillText(nm, W / 2, 235);

  ctx.fillStyle = "#8B9BB0";
  ctx.font = "700 16px monospace";
  ctx.fillText(`WALLET: ${userAddress ? shortAddr(userAddress) : '0x...'}  •  RANK: ${rNames[rk]}`, W / 2, 300);

  const dir = chainState.member ? Number(chainState.member.directs) : 0;
  const vol = chainState.accounting ? numUsd(chainState.accounting.teamVolume).toFixed(0) : "0";
  ctx.fillStyle = "#00D1FF";
  ctx.font = "700 15px monospace";
  ctx.fillText(`DIRECTS: ${dir}  •  TEAM VOLUME: $${vol} USDT`, W / 2, 380);

  ctx.fillStyle = "#00FFA3";
  ctx.font = "800 13px monospace";
  ctx.fillText("CODE IS LAW • TRANSPARENCY IS TRUST", W / 2, 510);
}

function downloadCertPng() {
  drawCert();
  const a = document.createElement('a');
  a.download = "GHM21_V3_Certificate.png";
  a.href = $('certCv').toDataURL("image/png");
  a.click();
}

window.onload = async () => {
  const params = new URLSearchParams(window.location.search);
  const ref = params.get("ref");
  if (ref && ethers.isAddress(ref)) urlSponsor = ethers.getAddress(ref);

  await getReadProvider();
  const autoProv = pickInjectedProvider();
  if (autoProv) {
    try {
      const accs = await autoProv.request({ method: "eth_accounts" });
      if (accs && accs.length > 0) {
        rawWalletProvider = autoProv;
        userAddress = ethers.getAddress(accs[0]);
        walletChainId = await readWalletChainId(autoProv);
        bindWalletListeners(autoProv);
      }
    } catch (e) {}
  }

  await refreshChainData();
  setInterval(refreshChainData, 12000);
  setInterval(() => renderTopAndDock(), 1000);
};
