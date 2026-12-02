const $ = id => document.getElementById(id);

// LIVE DEPLOYED GHM21 V3 CONTRACTS (BNB SMART CHAIN TESTNET - CHAIN ID 97)
const ADDR_USDT     = "0xd4747C71E24538Ae69Ac83cc04Ca0e7a4aD25219";
const ADDR_VAULT    = "0x6A393A3f77D1c38334C9F43aBaCC71203903302f";
const ADDR_PROTOCOL = "0x5626F6e57160dFd7ABA8D2783b2B3a727A23fDFd";

const BSC_TESTNET_ID_HEX = "0x61"; // 97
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
  "event LetterOfHappinessSubmitted(address indexed member, string handle, string message)",
  "event LetterOfHappinessSkipped(address indexed member, uint256 feeToBurner)"
];

let readProvider = null;
let browserProvider = null;
let signer = null;
let userAddress = null;
let selectedBaseUsd = 20;
let urlSponsor = "0x0000000000000000000000000000000000000000";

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
  nextTurnContributors: [],
  recipientProfiles: {},
  promos: [],
  compRound: null,
  compProg: null
};

function fmtUsd(weiVal, dec = 2) {
  try {
    return Number(ethers.formatUnits(weiVal || 0n, 18)).toFixed(dec);
  } catch {
    return (0).toFixed(dec);
  }
}

function numUsd(weiVal) {
  try { return Number(ethers.formatUnits(weiVal || 0n, 18)); } catch { return 0; }
}

function shortAddr(a) {
  if (!a || a.length < 10) return "—";
  return a.slice(0, 6) + "..." + a.slice(-4);
}

function toast(msg) {
  const w = $('toastWrap');
  if (!w) return;
  const d = document.createElement('div');
  d.className = 'toast-msg';
  d.innerText = msg;
  w.appendChild(d);
  setTimeout(() => { if (d.parentNode) d.parentNode.removeChild(d); }, 3000);
}

function openModal(id) {
  $(id).style.display = 'flex';
  if (id === 'certModal') drawCert();
  if (id === 'dashModal') loadHistoryLogs();
}

function closeModal(id) {
  $(id).style.display = 'none';
}

function copyStr(txt, btn) {
  if (!txt) return;
  if (navigator.clipboard) navigator.clipboard.writeText(txt);
  if (btn) {
    const old = btn.innerText;
    btn.innerText = "✓";
    setTimeout(() => btn.innerText = old, 1000);
  }
  toast("Copied to clipboard");
}

async function initReadProvider() {
  for (const url of BSC_TESTNET_RPCS) {
    try {
      const p = new ethers.JsonRpcProvider(url, 97);
      await p.getBlockNumber();
      readProvider = p;
      return p;
    } catch (e) {}
  }
  readProvider = new ethers.JsonRpcProvider(BSC_TESTNET_RPCS[0], 97);
  return readProvider;
}

async function ensureTestnetNetwork() {
  if (!window.ethereum) throw new Error("No Web3 wallet detected. Open inside SafePal, Trust Wallet, or MetaMask.");
  const chainId = await window.ethereum.request({ method: "eth_chainId" });
  if (chainId !== BSC_TESTNET_ID_HEX) {
    try {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: BSC_TESTNET_ID_HEX }]
      });
    } catch (switchErr) {
      if (switchErr.code === 4902) {
        await window.ethereum.request({
          method: "wallet_addEthereumChain",
          params: [{
            chainId: BSC_TESTNET_ID_HEX,
            chainName: "BNB Smart Chain Testnet",
            nativeCurrency: { name: "tBNB", symbol: "tBNB", decimals: 18 },
            rpcUrls: ["https://bsc-testnet-rpc.publicnode.com"],
            blockExplorerUrls: ["https://testnet.bscscan.com"]
          }]
        });
      } else {
        throw switchErr;
      }
    }
  }
}

async function connectBrowserWallet() {
  try {
    await ensureTestnetNetwork();
    browserProvider = new ethers.BrowserProvider(window.ethereum);
    const accounts = await browserProvider.send("eth_requestAccounts", []);
    signer = await browserProvider.getSigner();
    userAddress = ethers.getAddress(accounts[0]);
    closeModal('walletModal');
    toast("Connected: " + shortAddr(userAddress));
    await refreshChainData();
  } catch (err) {
    alert(err.message || "Wallet connection failed.");
  }
}

async function ensureUsdtApproval(spender, requiredWei) {
  const usdtWrite = new ethers.Contract(ADDR_USDT, ABI_USDT, signer);
  const current = await usdtWrite.allowance(userAddress, spender);
  if (current < requiredWei) {
    toast("Approving USDT allowance...");
    const tx = await usdtWrite.approve(spender, ethers.MaxUint256);
    await tx.wait();
  }
}

function pickAmount(usd) {
  const openUsd = Math.max(0, 100 - chainState.cardFilled);
  if (usd > openUsd) return;
  selectedBaseUsd = usd;
  renderTopAndDock();
}

async function refreshChainData() {
  try {
    const prov = browserProvider || readProvider || await initReadProvider();
    const proto = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTOCOL, prov);
    const vault = new ethers.Contract(ADDR_VAULT, ABI_VAULT, prov);
    const usdt = new ethers.Contract(ADDR_USDT, ABI_USDT, prov);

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
    }

    // Active Card Recipients
    chainState.activeRecipients = activeRecs.map(r => ({
      wallet: r.wallet,
      owed: numUsd(r.owed),
      received: numUsd(r.received),
      rem: Math.max(0, numUsd(r.owed) - numUsd(r.received))
    }));

    // Fetch PH / GH / Team stats for displayed wallets + Dropped-Down Next Turn Contributors from events
    await hydrateMarketplaceProfilesAndQueue(prov, proto);

    // Fetch up to 15 latest promos for Tasks & Feed
    const totalP = Number(promoCnt);
    const fetchCnt = Math.min(15, totalP);
    const pPromises = [];
    for (let i = 0; i < fetchCnt; i++) {
      pPromises.push(proto.getPromoById(totalP - 1 - i));
    }
    chainState.promos = await Promise.all(pPromises);

    renderAllUI();
  } catch (e) {
    console.error("Sync error:", e);
  }
}

async function hydrateMarketplaceProfilesAndQueue(prov, proto) {
  try {
    const latest = await prov.getBlockNumber();
    const fromBlk = Math.max(0, latest - 15000);
    const phLogs = await proto.queryFilter(proto.filters.ProvideHelpCompleted(), fromBlk, latest);

    // Build Dropped-Down Next Turn Queue from recent contributors whose activeOwed > activeCard share
    const recentWallets = [];
    for (let i = phLogs.length - 1; i >= 0; i--) {
      const w = phLogs[i].args.member;
      if (!recentWallets.includes(w)) recentWallets.push(w);
      if (recentWallets.length >= 12) break;
    }

    const uniqueAddrs = new Set(chainState.activeRecipients.map(r => r.wallet));
    recentWallets.forEach(w => uniqueAddrs.add(w));

    const addrArr = Array.from(uniqueAddrs);
    const snaps = await Promise.all(addrArr.map(a => proto.getDashboardSnapshot(a)));
    const profMap = {};
    addrArr.forEach((a, idx) => {
      const s = snaps[idx];
      profMap[a.toLowerCase()] = {
        ph: numUsd(s.accounting.totalCheckoutPaid),
        gh: numUsd(s.accounting.totalPayoutReceived),
        team: Number(s.member.directs),
        activeOwed: numUsd(s.member.activeOwed)
      };
    });
    chainState.recipientProfiles = profMap;

    // Contributors who paid and dropped down waiting for next $100 card(s)
    const activeOnStageMap = {};
    chainState.activeRecipients.forEach(r => {
      const k = r.wallet.toLowerCase();
      activeOnStageMap[k] = (activeOnStageMap[k] || 0) + r.rem;
    });

    const nextList = [];
    // Chronological order (oldest waiting first = #1, #2, #3...)
    const chronoWallets = [...recentWallets].reverse();
    chronoWallets.forEach(w => {
      const k = w.toLowerCase();
      const pf = profMap[k];
      if (!pf) return;
      const stageRem = activeOnStageMap[k] || 0;
      const waitingAmt = Math.max(0, pf.activeOwed - stageRem);
      if (waitingAmt >= 0.5) {
        nextList.push({
          wallet: w,
          waiting: waitingAmt,
          ph: pf.ph,
          gh: pf.gh,
          team: pf.team
        });
      }
    });
    chainState.nextTurnContributors = nextList;
  } catch (e) {
    console.warn("Queue log hydration warning:", e);
  }
}

// ================= USER & STAFF TRANSACTIONS =================

async function onPrimaryActionClick() {
  if (!userAddress || !signer) {
    openModal('walletModal');
    return;
  }
  if (chainState.member && chainState.member.pendingLoh) {
    openModal('lohModal');
    return;
  }
  await provideHelpTx();
}

async function provideHelpTx() {
  try {
    const openUsd = Math.max(0, Math.round(100 - chainState.cardFilled));
    const baseUsd = Math.min(selectedBaseUsd, openUsd);
    if (baseUsd < 20) return alert("Minimum unit is $20.");

    const units = Math.round(baseUsd / 20);
    const totalCheckoutWei = ethers.parseUnits(String(baseUsd + units * 3), 18);
    const baseWei = ethers.parseUnits(String(baseUsd), 18);

    await ensureUsdtApproval(ADDR_PROTOCOL, totalCheckoutWei);
    const proto = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTOCOL, signer);
    toast(`Submitting $${baseUsd} Provide Help...`);
    const tx = await proto.provideHelp(baseWei, urlSponsor);
    await tx.wait();
    toast("Provide Help confirmed on-chain!");
    await refreshChainData();
  } catch (err) {
    alert(parseRevertReason(err));
  }
}

async function claimTestUsdtNow() {
  if (!userAddress || !signer) return openModal('walletModal');
  try {
    const usdt = new ethers.Contract(ADDR_USDT, ABI_USDT, signer);
    toast("Claiming 1,000 Testnet tUSDT...");
    const tx = await usdt.claimTestUsdt();
    await tx.wait();
    toast("+1,000 tUSDT minted to your wallet!");
    await refreshChainData();
  } catch (err) {
    alert(parseRevertReason(err));
  }
}

async function submitFreeLohTx() {
  if (!signer) return openModal('walletModal');
  try {
    const handle = ($('lohHandleField').value || shortAddr(userAddress)).trim();
    const msg = ($('lohMsgField').value || "Received payout on GHM21 V3!").trim();
    const proto = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTOCOL, signer);
    toast("Submitting Letter of Happiness...");
    const tx = await proto.submitLetterOfHappiness(handle, msg);
    await tx.wait();
    closeModal('lohModal');
    toast("LOH Confirmed! 15m newcomer cooldown started.");
    await refreshChainData();
  } catch (err) {
    alert(parseRevertReason(err));
  }
}

async function skipLohPaidTx() {
  if (!signer) return openModal('walletModal');
  try {
    const fee = ethers.parseUnits("1", 18);
    await ensureUsdtApproval(ADDR_PROTOCOL, fee);
    const proto = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTOCOL, signer);
    toast("Processing $1 LOH Instant Skip...");
    const tx = await proto.skipLetterOfHappiness();
    await tx.wait();
    closeModal('lohModal');
    toast("$1 LOH Skip confirmed (sent to Burner)!");
    await refreshChainData();
  } catch (err) {
    alert(parseRevertReason(err));
  }
}

async function buyGreenPassTx() {
  if (!signer) return openModal('walletModal');
  try {
    const fee = ethers.parseUnits("2", 18);
    await ensureUsdtApproval(ADDR_PROTOCOL, fee);
    const proto = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTOCOL, signer);
    toast("Purchasing +24h Green Light Pass ($2)...");
    const tx = await proto.buy24hGreenLightPass();
    await tx.wait();
    toast("+24h Green Light Pass activated!");
    await refreshChainData();
  } catch (err) {
    alert(parseRevertReason(err));
  }
}

async function submitPromoTx() {
  if (!signer) return openModal('walletModal');
  const url = ($('promoUrlField').value || "").trim();
  if (url.length < 10) return alert("Enter a valid public post URL.");
  try {
    const proto = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTOCOL, signer);
    toast("Submitting promo link...");
    const tx = await proto.submitPromoLink(url);
    await tx.wait();
    $('promoUrlField').value = "";
    toast("Promo submitted for verification!");
    await refreshChainData();
  } catch (err) {
    alert(parseRevertReason(err));
  }
}

async function tipCreatorTx(promoId) {
  if (!signer) return openModal('walletModal');
  try {
    const fee = ethers.parseUnits("1", 18);
    await ensureUsdtApproval(ADDR_PROTOCOL, fee);
    const proto = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTOCOL, signer);
    toast("Sending $1 Creator Tip...");
    const tx = await proto.tipPromoCreator(promoId);
    await tx.wait();
    toast("$1 Tip sent ($0.70 Creator / $0.30 Burner)!");
    await refreshChainData();
  } catch (err) {
    alert(parseRevertReason(err));
  }
}

async function onCompAction() {
  if (!signer) return openModal('walletModal');
  const r = chainState.compRound;
  const p = chainState.compProg;
  if (!r || !r.active) return alert("No active competition round right now.");
  try {
    const proto = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTOCOL, signer);
    if (p && Number(p.roundId) === Number(r.roundId) && p.entered && Number(p.podiumSpot) >= 1) {
      toast("Claiming Competition Prize from Vault...");
      const tx = await proto.claimCompetitionPrize();
      await tx.wait();
      toast("Prize claimed directly to your wallet!");
    } else {
      toast("Entering Sprint Competition...");
      const tx = await proto.enterCompetition();
      await tx.wait();
      toast("Entered Competition! Auto-tracking live.");
    }
    await refreshChainData();
  } catch (err) {
    alert(parseRevertReason(err));
  }
}

async function claimManagerShareTx() {
  if (!signer) return openModal('walletModal');
  try {
    const proto = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTOCOL, signer);
    const tx = await proto.claimManagerDailyShare();
    await tx.wait();
    toast("Daily Manager share claimed!");
    await refreshChainData();
  } catch (err) {
    alert(parseRevertReason(err));
  }
}

async function claimV2RebateTx() {
  if (!signer) return openModal('walletModal');
  try {
    const proto = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTOCOL, signer);
    const tx = await proto.claimV2LoyaltyRebate();
    await tx.wait();
    toast("V2 Loyalty Rebate claimed!");
    await refreshChainData();
  } catch (err) {
    alert(parseRevertReason(err));
  }
}

async function burnExcessTx() {
  if (!signer) return openModal('walletModal');
  try {
    const proto = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTOCOL, signer);
    const tx = await proto.burnWaitingExcess();
    await tx.wait();
    toast("Vault Excess Burn executed!");
    await refreshChainData();
  } catch (err) {
    alert(parseRevertReason(err));
  }
}

// Coordinator (Operations & Task Auditor) Actions
async function verifyPromoTx(promoId, approve) {
  if (!signer) return;
  const reason = approve ? "Verified" : (prompt("Short rejection note:", "Lacks project relevance") || "Redo");
  try {
    const proto = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTOCOL, signer);
    toast(approve ? "Approving promo..." : "Rejecting promo...");
    const tx = await proto.verifyPromoLink(promoId, approve, reason);
    await tx.wait();
    toast("Promo review recorded!");
    await refreshChainData();
  } catch (err) {
    alert(parseRevertReason(err));
  }
}

async function fundCompPoolTx() {
  if (!signer) return;
  const amtStr = prompt("Amount of tUSDT to sponsor into Vault Competition Pool:", "100");
  if (!amtStr || Number(amtStr) <= 0) return;
  try {
    const wei = ethers.parseUnits(amtStr, 18);
    await ensureUsdtApproval(ADDR_VAULT, wei);
    const vault = new ethers.Contract(ADDR_VAULT, ABI_VAULT, signer);
    toast(`Sponsoring $${amtStr} into Vault Comp Pool...`);
    const tx = await vault.fundVaultPool(3, wei);
    await tx.wait();
    toast("Competition Pool funded!");
    await refreshChainData();
  } catch (err) {
    alert(parseRevertReason(err));
  }
}

async function launchCompTx() {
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
    toast("Launching Escrowed Competition Round...");
    const tx = await proto.startCompetitionRound(cfg);
    await tx.wait();
    toast("Competition Round Live!");
    await refreshChainData();
  } catch (err) {
    alert(parseRevertReason(err));
  }
}

async function setAuditorTx(active) {
  if (!signer) return;
  const addr = ($('auditorAddrField').value || "").trim();
  if (!ethers.isAddress(addr)) return alert("Enter a valid 0x wallet address.");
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
    const prov = browserProvider || readProvider || await initReadProvider();
    const proto = new ethers.Contract(ADDR_PROTOCOL, ABI_PROTOCOL, prov);
    const latest = await prov.getBlockNumber();
    const fromBlk = Math.max(0, latest - 20000);

    const [phEv, payEv, burnEv, lohEv] = await Promise.all([
      proto.queryFilter(proto.filters.ProvideHelpCompleted(userAddress), fromBlk, latest),
      proto.queryFilter(proto.filters.InstantCardPayout(userAddress), fromBlk, latest),
      proto.queryFilter(proto.filters.QueueExcessBurned(userAddress), fromBlk, latest),
      proto.queryFilter(proto.filters.LetterOfHappinessSubmitted(userAddress), fromBlk, latest)
    ]);

    const items = [];
    phEv.forEach(e => items.push({ blk: e.blockNumber, hash: e.transactionHash, lbl: `Provide Help (Card #${e.args.cardId})`, amt: `-$${fmtUsd(e.args.baseAmount + e.args.feeAmount)}`, cls: "cyan" }));
    payEv.forEach(e => items.push({ blk: e.blockNumber, hash: e.transactionHash, lbl: `Card #${e.args.cardId} Instant Payout`, amt: `+$${fmtUsd(e.args.amount)}`, cls: "green" }));
    burnEv.forEach(e => items.push({ blk: e.blockNumber, hash: e.transactionHash, lbl: `Vault Excess Burner Payout`, amt: `+$${fmtUsd(e.args.amount)}`, cls: "gold" }));
    lohEv.forEach(e => items.push({ blk: e.blockNumber, hash: e.transactionHash, lbl: `Letter of Happiness`, amt: `Verified ✓`, cls: "green" }));

    items.sort((a, b) => b.blk - a.blk);
    if (!items.length) {
      box.innerHTML = `<div class="empty-row">No transactions yet on this wallet.</div>`;
      return;
    }
    box.innerHTML = items.slice(0, 20).map(it => `
      <div class="tx-item">
        <span>${it.lbl}</span>
        <span>
          <b class="${it.cls}">${it.amt}</b>
          <a href="https://testnet.bscscan.com/tx/${it.hash}" target="_blank" rel="noopener" style="color:var(--muted);margin-left:6px">↗</a>
        </span>
      </div>
    `).join("");
  } catch (e) {
    box.innerHTML = `<div class="empty-row">Unable to fetch logs right now.</div>`;
  }
}

function parseRevertReason(err) {
  const raw = String(err?.shortMessage || err?.message || err);
  if (raw.includes("PendingLetterOfHappiness")) return "Please submit your Letter of Happiness first.";
  if (raw.includes("CooldownActive")) return "15-minute newcomer fairness cooldown is still active.";
  if (raw.includes("CapExceeded")) return "Maximum active turn cap ($100 PH / $130 pending) reached.";
  if (raw.includes("InvalidAmount")) return "Invalid $20 unit amount for remaining space on this $100 card.";
  if (raw.includes("Use member wallet") || raw.includes("InvalidState")) return "Note: Operations root wallet cannot Provide Help to itself — switch to a secondary member wallet to test Provide Help, or check contract state.";
  return raw.slice(0, 180);
}

// ================= UI RENDERING =================

function renderTopAndDock() {
  const now = Math.floor(Date.now() / 1000);
  $('walDot').classList.toggle('live', Boolean(userAddress));
  $('walAddrTxt').innerText = userAddress ? shortAddr(userAddress) : "Connect Wallet";
  $('staffNavBtn').style.display = chainState.isCoordinator ? 'inline-block' : 'none';

  $('hdrVolTxt').innerText = `${chainState.totalVol.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USDT`;
  if (chainState.lastAct > 0) {
    const mins = Math.max(0, Math.floor((now - chainState.lastAct) / 60));
    $('hdrActTxt').innerText = `⚡ Act: ${mins}m ago • BNB`;
  }

  // Pos / Pending / Next
  const m = chainState.member;
  const pendingUsd = m ? numUsd(m.activeOwed) : 0;
  $('hdrPendingTxt').innerText = `$${pendingUsd.toFixed(2)}`;

  let posLabel = "—";
  if (userAddress) {
    const onStage = chainState.activeRecipients.some(r => r.wallet.toLowerCase() === userAddress.toLowerCase() && r.rem > 0.01);
    if (onStage) {
      posLabel = `#1 (Active Card #${chainState.cardId})`;
    } else {
      const qIdx = chainState.nextTurnContributors.findIndex(q => q.wallet.toLowerCase() === userAddress.toLowerCase());
      if (qIdx >= 0) posLabel = `#${qIdx + 1} (Next Queue)`;
    }
  }
  $('hdrPosTxt').innerText = posLabel;

  const openUsd = Math.max(0, Math.round(100 - chainState.cardFilled));
  if (selectedBaseUsd > openUsd && openUsd >= 20) selectedBaseUsd = openUsd;

  [20, 40, 60, 80, 100].forEach(amt => {
    const btn = $('amt_' + amt);
    btn.disabled = amt > openUsd;
    btn.classList.toggle('active', selectedBaseUsd === amt);
  });

  const units = Math.round(selectedBaseUsd / 20);
  const fee = units * 3;
  const checkout = selectedBaseUsd + fee;
  const ret = units * 26;
  const net = ret - checkout;

  $('phLeftLine').innerHTML = `Pay <b>$${checkout.toFixed(2)}</b> ($${selectedBaseUsd} Card + $${fee} Fee) &rarr; Get <b class="green">$${ret.toFixed(2)}</b> (+$${net} Net)`;
  const burnerReady = chainState.vault ? numUsd(chainState.vault.burnerReady) : 0;
  $('phRightLine').innerText = `Open: $${openUsd.toFixed(2)} | Burner: $${burnerReady.toFixed(2)}`;

  const mainBtn = $('mainPhBtn');
  if (!userAddress) {
    $('hdrNextTxt').innerText = "Connect Wallet";
    mainBtn.innerText = `Provide Help ($${checkout})`;
    mainBtn.classList.remove('blink');
    mainBtn.disabled = false;
  } else if (m && m.pendingLoh) {
    $('hdrNextTxt').innerText = "Submit LOH";
    mainBtn.innerText = "📢 Submit LOH";
    mainBtn.classList.add('blink');
    mainBtn.disabled = false;
  } else if (m && Number(m.cooldownUntil) > now) {
    const remSec = Number(m.cooldownUntil) - now;
    const mm = Math.floor(remSec / 60), ss = remSec % 60;
    const tStr = `${mm}m ${ss < 10 ? '0' : ''}${ss}s`;
    $('hdrNextTxt').innerText = `Cooldown (${tStr})`;
    mainBtn.innerText = `⏳ ${tStr}`;
    mainBtn.classList.remove('blink');
    mainBtn.disabled = true;
  } else {
    $('hdrNextTxt').innerText = `Provide Help ($${checkout})`;
    mainBtn.innerText = `Provide Help ($${checkout})`;
    mainBtn.classList.remove('blink');
    mainBtn.disabled = openUsd < 20;
  }
}

function renderMarketplace() {
  $('mktCardId').innerText = chainState.cardId;
  const q = ($('searchInput').value || "").trim().toLowerCase();

  // 1. Active $100 Card Recipients
  const activeFiltered = chainState.activeRecipients.filter(r => !q || r.wallet.toLowerCase().includes(q));
  const activeBox = $('activeCardStack');

  if (!activeFiltered.length) {
    activeBox.innerHTML = `<div class="empty-row">Syncing Active Card #${chainState.cardId}...</div>`;
  } else {
    activeBox.innerHTML = activeFiltered.map((r, idx) => {
      const pf = chainState.recipientProfiles[r.wallet.toLowerCase()] || { ph: 0, gh: 0, team: 0 };
      const isMine = userAddress && r.wallet.toLowerCase() === userAddress.toLowerCase();
      return `
        <div class="mkt-card active-card ${isMine ? 'is-mine' : ''}">
          <div class="mc-left">
            <span class="mc-rank">#${idx + 1}</span>
            <span class="mc-addr">👤 ${shortAddr(r.wallet)}</span>
            <button class="mc-copy" onclick="copyStr('${r.wallet}', this)" title="Copy Address">⧉</button>
            <span class="mc-meta">PH:$${pf.ph.toFixed(0)} &bull; GH:$${pf.gh.toFixed(0)} &bull; 👥${pf.team}</span>
          </div>
          <div class="mc-amt">$${r.rem.toFixed(2)}</div>
        </div>
      `;
    }).join("");
  }

  // 2. Dropped-Down Contributors Waiting Next Turn
  const nextFiltered = chainState.nextTurnContributors.filter(c => !q || c.wallet.toLowerCase().includes(q));
  $('queueCountLbl').innerText = `${chainState.nextTurnContributors.length} IN LINE`;
  const nextBox = $('nextQueueStack');

  if (!nextFiltered.length) {
    nextBox.innerHTML = `<div class="empty-row">Contributors who Provide Help drop down here for the next $100 card.</div>`;
  } else {
    nextBox.innerHTML = nextFiltered.map((c, idx) => {
      const isMine = userAddress && c.wallet.toLowerCase() === userAddress.toLowerCase();
      return `
        <div class="mkt-card ${isMine ? 'is-mine' : ''}">
          <div class="mc-left">
            <span class="mc-rank">#${idx + 1}</span>
            <span class="mc-addr">👤 ${shortAddr(c.wallet)}</span>
            <button class="mc-copy" onclick="copyStr('${c.wallet}', this)" title="Copy Address">⧉</button>
            <span class="mc-meta">PH:$${c.ph.toFixed(0)} &bull; GH:$${c.gh.toFixed(0)} &bull; 👥${c.team}</span>
          </div>
          <div class="mc-amt">$${c.waiting.toFixed(2)}</div>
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

  // Dashboard Modal
  $('dshUsdtBal').innerText = `$${chainState.usdtBal.toFixed(2)}`;
  $('dshTotPh').innerText = `$${acc ? fmtUsd(acc.totalCheckoutPaid) : '0.00'}`;
  $('dshTotGh').innerText = `$${acc ? fmtUsd(acc.totalPayoutReceived) : '0.00'}`;
  $('dshActiveOwed').innerText = `$${m ? fmtUsd(m.activeOwed) : '0.00'}`;
  $('dshNodeState').innerText = m?.pendingLoh ? "Pending LOH" : (m?.registered ? "Active Member" : "Not Joined");
  $('dshV2PoolTag').innerText = `Pool: $${v ? fmtUsd(v.v2BridgePool) : '0.00'}`;
  $('dshV2Claimed').innerText = `$${acc ? fmtUsd(acc.v2RebateClaimed) : '0.00'}`;

  // Team Modal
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

  // Tasks & Feed Modal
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
          <button class="sm-btn cyan" onclick="tipCreatorTx(${Number(p.id)})">👏 $1 (${Number(p.tipsCount)})</button>
        </div>
      `;
    }).join("");
  }

  // Staff / Auditor Pending List
  if (chainState.isCoordinator) {
    const pending = chainState.promos.filter(p => Number(p.status) === 0);
    $('staffPendingList').innerHTML = pending.length ? pending.map(p => `
      <div class="feed-card">
        <div style="min-width:0">
          <b>#${Number(p.id)} ${shortAddr(p.author)}</b>
          <a href="${p.url}" target="_blank" rel="noopener" style="display:block;color:var(--cyan);max-width:210px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${p.url}</a>
        </div>
        <div class="copy-bar">
          <button class="sm-btn" onclick="verifyPromoTx(${Number(p.id)}, true)">✓</button>
          <button class="sm-btn cyan" onclick="verifyPromoTx(${Number(p.id)}, false)">✕</button>
        </div>
      </div>
    `).join("") : `<div class="empty-row">Zero pending promo links!</div>`;

    const isOps = userAddress && chainState.opsWallet && userAddress.toLowerCase() === chainState.opsWallet.toLowerCase();
    $('opsAuditorBox').style.display = isOps ? 'flex' : 'none';
  }

  // Vault Modal
  if (v) {
    $('vltBurner').innerText = `$${fmtUsd(v.burnerReady)}`;
    $('vltTotBurned').innerText = `$${fmtUsd(v.totalExcessBurned)}`;
    $('vltCompPool').innerText = `$${fmtUsd(v.compPool)}`;
    $('vltSafety').innerText = `$${fmtUsd(v.safetyReserve)}`;
    $('vltS1').innerText = `$${fmtUsd(v.stream1Checkout)}`;
    $('vltS2').innerText = `$${fmtUsd(v.stream2Matrix)}`;
    $('vltS3').innerText = `$${fmtUsd(v.stream3Loh)}`;
    $('vltS4').innerText = `$${fmtUsd(v.stream4PassesTips)}`;
  }

  // Competition Modal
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
  renderMarketplace();
  renderModals();
}

function drawCert() {
  const cv = $('certCv');
  if (!cv) return;
  const ctx = cv.getContext('2d'), W = cv.width, H = cv.height;
  const rNames = ["MEMBER", "GUIDER", "LEADER", "MANAGER"];
  const rk = chainState.member ? Number(chainState.member.rank) : 0;

  ctx.fillStyle = "#05080B";
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = "#00FFA3";
  ctx.lineWidth = 3;
  ctx.strokeRect(24, 24, W - 48, H - 48);

  ctx.textAlign = "center";
  ctx.fillStyle = "#00FFA3";
  ctx.font = "800 15px monospace";
  ctx.fillText("GHM21 // FIXED $100 MARKETPLACE PROTOCOL", W / 2, 95);
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "900 34px system-ui, sans-serif";
  ctx.fillText("CERTIFICATE OF LEADERSHIP", W / 2, 150);

  const nm = (($('certNameField')?.value || "GHM21 LEADER").trim()).toUpperCase();
  ctx.fillStyle = "#FFD700";
  ctx.font = "900 36px system-ui, sans-serif";
  ctx.fillText(nm, W / 2, 235);

  ctx.fillStyle = "#7F90A4";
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
  a.download = "GHM21_Certificate.png";
  a.href = $('certCv').toDataURL("image/png");
  a.click();
}

window.onload = async () => {
  const params = new URLSearchParams(window.location.search);
  const ref = params.get("ref");
  if (ref && ethers.isAddress(ref)) urlSponsor = ethers.getAddress(ref);

  await initReadProvider();
  if (window.ethereum) {
    try {
      const accs = await window.ethereum.request({ method: "eth_accounts" });
      if (accs && accs.length > 0) {
        await ensureTestnetNetwork();
        browserProvider = new ethers.BrowserProvider(window.ethereum);
        signer = await browserProvider.getSigner();
        userAddress = ethers.getAddress(accs[0]);
      }
      window.ethereum.on("accountsChanged", () => window.location.reload());
      window.ethereum.on("chainChanged", () => window.location.reload());
    } catch (e) {}
  }
  await refreshChainData();
  setInterval(refreshChainData, 12000);
  setInterval(renderTopAndDock, 1000);
};
