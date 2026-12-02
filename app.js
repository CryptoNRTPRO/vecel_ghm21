const $ = id => document.getElementById(id);

const CARD_FIXED_SIZE = 100.00; // Strictly locked at $100.00 forever
const UNIT_BASE = 20.00;        // $20 minimum unit
const UNIT_FEE = 3.00;          // $3 fee per $20 unit ($23 checkout -> $26 payout = +$3 net profit)
const UNIT_PAYOUT = 26.00;      // +30% on $20 base = +$3.00 pure net profit from Card 1

const OPS_ADDR = "0xF926...5dAD";
const PEERS = ["0x4A91...3E12", "0x8C20...9B44", "0x19F4...7D01", "0xB73E...22C8", "0x65D1...88F0"];

let state = {};

function initState() {
  return {
    myAddr: "0x71C8...89A2",
    walletUsdt: 500.00,
    totalVolume: 100.00,
    cardsCleared: 0,
    selectedAmt: 20,

    // Strictly Fixed $100.00 Active Card
    cardId: 1,
    cardFilled: 0.00,
    activeRecipients: [
      { addr: OPS_ADDR, owed: 100.00, received: 0.00, isMe: false }
    ],

    // Clean FIFO Turn-Taking Queue (for next $100 card + excess to be burned by Vault)
    turnQueue: [],

    // 4 Non-Debt Vault Burner Streams
    burner: {
      ready: 10.00,
      s1_checkout: 8.50,
      s2_matrix: 1.50,
      s3_loh: 0.00,
      s4_passesTips: 0.00,
      totalBurned: 0.00
    },

    // LOH & 15m Cooldown
    pendingLoh: false,
    cooldownUntil: 0,

    // Builder Green Light, 5-Level Matrix & Pools
    greenLightUntil: Math.floor(Date.now() / 1000) + 86340,
    directs: 2,
    teamVol: 340,
    promos: 1,
    refEarned: 0.00,
    mgrPool: 24.00,
    mgrClaimed: false,

    // On-Chain V2 Bridge
    v2Deficit: 42.50,
    v2Claimable: 8.50,

    // Self-Claimable Vault Competition
    comp: {
      escrow: 100.00,
      entered: false,
      qualified: false,
      claimed: false,
      dir: 1,
      vol: 120,
      prm: 1
    },

    // Feed
    feed: [
      { id: 3, author: "0x4A91...3E12", url: "https://x.com/ghm21_global/status/101", tips: 3, ok: true },
      { id: 2, author: "0x8C20...9B44", url: "https://tiktok.com/@ghm21/video/202", tips: 1, ok: true },
      { id: 1, author: "0x19F4...7D01", url: "https://facebook.com/ghm21/posts/303", tips: 0, ok: false }
    ]
  };
}

function r2(n) {
  return Math.round((Number(n) + Number.EPSILON) * 100) / 100;
}

function toast(msg) {
  const box = $('toastBox');
  if (!box) return;
  const el = document.createElement('div');
  el.className = 'toast';
  el.innerText = msg;
  box.appendChild(el);
  setTimeout(() => { if (el.parentNode) el.parentNode.removeChild(el); }, 2400);
}

function showView(v) {
  ['dash', 'team', 'feed', 'comp'].forEach(k => {
    $('view_' + k).classList.toggle('active', k === v);
    $('nav_' + k).classList.toggle('active', k === v);
  });
  render();
}

function openMod(id) {
  $(id).style.display = 'flex';
  if (id === 'certModal') renderCertificate();
}

function closeMod(id) {
  $(id).style.display = 'none';
}

function getRank() {
  if (state.directs >= 21 && state.teamVol >= 20000 && state.promos >= 21) return 3;
  if (state.directs >= 10 && state.teamVol >= 5000 && state.promos >= 10) return 2;
  if (state.directs >= 5 && state.teamVol >= 1000 && state.promos >= 3) return 1;
  return 0;
}

function selectPhAmount(amt) {
  const remOnCard = r2(CARD_FIXED_SIZE - state.cardFilled);
  if (amt > remOnCard) return;
  state.selectedAmt = amt;
  render();
}

// Add non-debt cash into one of the 4 Vault Burner streams & burn waiting excess immediately if available
function addBurnerStream(streamNum, amount) {
  const amt = r2(amount);
  if (amt <= 0) return;
  state.burner.ready = r2(state.burner.ready + amt);
  if (streamNum === 1) state.burner.s1_checkout = r2(state.burner.s1_checkout + amt);
  if (streamNum === 2) state.burner.s2_matrix = r2(state.burner.s2_matrix + amt);
  if (streamNum === 3) state.burner.s3_loh = r2(state.burner.s3_loh + amt);
  if (streamNum === 4) state.burner.s4_passesTips = r2(state.burner.s4_passesTips + amt);
  burnQueueExcessFromVault();
}

// Pays down any turnQueue excess above $100.00 directly to waiting members' wallets
function burnQueueExcessFromVault() {
  const totalQueued = r2(state.turnQueue.reduce((s, item) => s + item.remOwed, 0));
  const excess = r2(Math.max(0, totalQueued - CARD_FIXED_SIZE));
  if (excess <= 0 || state.burner.ready < 1.00) return;

  let toBurn = r2(Math.min(excess, state.burner.ready));
  state.burner.ready = r2(state.burner.ready - toBurn);
  state.burner.totalBurned = r2(state.burner.totalBurned + toBurn);

  let myBurnPaid = 0;
  for (let i = 0; i < state.turnQueue.length && toBurn > 0.001; i++) {
    const q = state.turnQueue[i];
    const pay = r2(Math.min(q.remOwed, toBurn));
    q.remOwed = r2(q.remOwed - pay);
    toBurn = r2(toBurn - pay);
    if (q.isMe && pay > 0) {
      state.walletUsdt = r2(state.walletUsdt + pay);
      myBurnPaid = r2(myBurnPaid + pay);
    }
  }
  // Clean out fully cleared entries (trigger LOH if user finished via Vault burn)
  state.turnQueue = state.turnQueue.filter(q => {
    if (q.remOwed <= 0.009) {
      if (q.isMe) state.pendingLoh = true;
      return false;
    }
    return true;
  });

  if (myBurnPaid > 0) {
    toast(`+$${myBurnPaid.toFixed(2)} USDT Paid Instant by Vault Excess Burner!`);
  }
}

// Core Fixed $100 Card Contribution & Turn-Taking Engine
function processContribution(addr, baseAmt, isMe) {
  const units = Math.round(baseAmt / UNIT_BASE);
  const feeTotal = r2(units * UNIT_FEE);
  const entitlement = r2(units * UNIT_PAYOUT);

  // 1. Live Pro-Rata Wallet Payout to Active $100 Card Recipients
  const remCard = r2(state.activeRecipients.reduce((s, r) => s + Math.max(0, r.owed - r.received), 0));
  let myLivePayout = 0;
  if (remCard > 0) {
    state.activeRecipients.forEach(r => {
      const rRem = Math.max(0, r.owed - r.received);
      const share = r2(baseAmt * (rRem / remCard));
      r.received = r2(Math.min(r.owed, r.received + share));
      if (r.isMe && share > 0) {
        state.walletUsdt = r2(state.walletUsdt + share);
        myLivePayout = r2(myLivePayout + share);
      }
    });
  }
  if (myLivePayout > 0) {
    toast(`+$${myLivePayout.toFixed(2)} USDT Paid Live to Your Wallet!`);
  }

  // 2. Add Contributor's $26/unit Entitlement to Clean Turn-Taking Queue
  const existingQ = state.turnQueue.find(q => q.addr === addr);
  if (existingQ) {
    existingQ.remOwed = r2(existingQ.remOwed + entitlement);
  } else {
    state.turnQueue.push({ addr, remOwed: entitlement, isMe });
  }

  // 3. Distribute the $3.00/unit Fee:
  //    $1.70 -> Stream 1 Vault Burner | $1.00 -> 5-Level Matrix (unearned -> Stream 2) | $0.20 Ops | $0.10 Pools
  addBurnerStream(1, r2(units * 1.70));
  addBurnerStream(2, r2(units * 0.30)); // Unearned L2-L5 overflow
  state.mgrPool = r2(state.mgrPool + units * 0.04);

  // Simulate L1 Direct Commission ($0.60/unit) on peer PH when Green Light is active
  const now = Math.floor(Date.now() / 1000);
  if (!isMe && state.greenLightUntil > now && Math.random() < 0.45) {
    const l1 = r2(units * 0.60);
    state.walletUsdt = r2(state.walletUsdt + l1);
    state.refEarned = r2(state.refEarned + l1);
    state.teamVol = r2(state.teamVol + baseAmt);
    toast(`+$${l1.toFixed(2)} L1 Referral Paid Instant!`);
  }

  state.cardFilled = r2(state.cardFilled + baseAmt);
  state.totalVolume = r2(state.totalVolume + baseAmt + feeTotal);

  // 4. If Active $100.00 Card Reaches $100.00 -> Burn Excess & Lock Next $100.00 Card!
  if (state.cardFilled >= CARD_FIXED_SIZE - 0.009) {
    flipFixed100Card();
  }
}

function flipFixed100Card() {
  // Check if user was on the finished $100 card and has no remaining split in turnQueue
  const wasOnCard = state.activeRecipients.some(r => r.isMe);
  const stillInQueue = state.turnQueue.some(q => q.isMe && q.remOwed > 0.01);
  if (wasOnCard && !stillInQueue) {
    state.pendingLoh = true;
  }

  // Step A: Vault Burner immediately wipes out as much excess above $100 as available!
  burnQueueExcessFromVault();

  // Step B: Pull exact $100.00 from front of turnQueue in clean FIFO order
  const nextRecipients = [];
  let needed = CARD_FIXED_SIZE;

  while (needed > 0.009 && state.turnQueue.length > 0) {
    const front = state.turnQueue[0];
    const take = r2(Math.min(front.remOwed, needed));
    nextRecipients.push({
      addr: front.addr,
      owed: take,
      received: 0.00,
      isMe: front.isMe
    });
    front.remOwed = r2(front.remOwed - take);
    needed = r2(needed - take);
    if (front.remOwed <= 0.009) {
      state.turnQueue.shift();
    }
  }

  // Fallback if Vault burned queue below $100
  if (needed > 0.009) {
    nextRecipients.push({ addr: OPS_ADDR, owed: needed, received: 0.00, isMe: false });
  }

  state.cardsCleared += 1;
  state.cardId += 1;
  state.cardFilled = 0.00;
  state.activeRecipients = nextRecipients;

  toast(`Card #${state.cardId - 1} Cleared! Locked Card #${state.cardId} at $100.00`);
}

function executeProvideHelp() {
  const now = Math.floor(Date.now() / 1000);
  if (state.pendingLoh) {
    openMod('lohModal');
    return;
  }
  if (state.cooldownUntil > now) {
    alert("15-minute newcomer cooldown active. Click 'Skip (Demo)' to test immediately.");
    return;
  }

  const rem = r2(CARD_FIXED_SIZE - state.cardFilled);
  const baseAmt = Math.min(state.selectedAmt, rem);
  if (baseAmt < 20) return;

  const units = Math.round(baseAmt / UNIT_BASE);
  const totalCheckout = r2(baseAmt + units * UNIT_FEE);

  if (state.walletUsdt < totalCheckout) {
    alert("Insufficient Demo USDT. Click Reset at the bottom to refill.");
    return;
  }

  state.walletUsdt = r2(state.walletUsdt - totalCheckout);
  processContribution(state.myAddr, baseAmt, true);
  render();
}

function simPeerPh() {
  const peer = PEERS[Math.floor(Math.random() * PEERS.length)];
  processContribution(peer, 20.00, false);
  render();
}

function simVaultBurnNow() {
  addBurnerStream(4, 10.00);
  toast("+$10.00 Added to Vault Burner & Applied to Excess!");
  render();
}

function submitLoh(isPaidSkip) {
  if (isPaidSkip) {
    if (state.walletUsdt < 1.00) return alert("Need $1.00 USDT.");
    state.walletUsdt = r2(state.walletUsdt - 1.00);
    addBurnerStream(3, 1.00); // Stream 3: $1 LOH Skip
    toast("$1 LOH Skip -> Added to Vault Burner Stream #3!");
  } else {
    toast("Free LOH Verified! 15m Cooldown Started.");
  }
  state.pendingLoh = false;
  state.cooldownUntil = Math.floor(Date.now() / 1000) + 900;
  closeMod('lohModal');
  render();
}

function skipCooldownDemo() {
  state.cooldownUntil = 0;
  render();
}

function buyFastPass24h() {
  if (state.walletUsdt < 2.00) return alert("Need $2.00 USDT.");
  state.walletUsdt = r2(state.walletUsdt - 2.00);
  const now = Math.floor(Date.now() / 1000);
  state.greenLightUntil = Math.max(now, state.greenLightUntil) + 86400;
  addBurnerStream(4, 2.00); // Stream 4: $2 Fast Pass
  toast("+24h Green Light Active ($2 -> Vault Stream #4)");
  render();
}

function submitPromo() {
  const u = ($('promoLinkInput').value || "").trim();
  if (!u.startsWith("http")) return alert("Enter a valid https:// link.");
  state.feed.unshift({ id: state.feed.length + 1, author: state.myAddr, url: u, tips: 0, ok: false });
  $('promoLinkInput').value = "";
  toast("Promo Submitted! Click Approve (Demo) below.");
  render();
}

function approvePost(id) {
  const f = state.feed.find(x => x.id === id);
  if (!f || f.ok) return;
  f.ok = true;
  state.promos += 1;
  if (state.comp.entered) state.comp.prm += 1;
  const now = Math.floor(Date.now() / 1000);
  state.greenLightUntil = Math.max(now, state.greenLightUntil) + 86400;
  toast("Promo Verified! +24h Green Light Added.");
  render();
}

function tipPost(id) {
  const f = state.feed.find(x => x.id === id);
  if (!f) return;
  if (state.walletUsdt < 1.00) return alert("Need $1.00 USDT.");
  state.walletUsdt = r2(state.walletUsdt - 1.00);
  f.tips += 1;
  addBurnerStream(4, 0.30); // $0.70 Creator, $0.30 Stream 4 Vault Burner
  toast("$1 Tip Sent ($0.70 Creator / $0.30 Vault Burner)");
  render();
}

function claimV2Rebate() {
  if (state.v2Claimable <= 0) return;
  const amt = state.v2Claimable;
  state.walletUsdt = r2(state.walletUsdt + amt);
  state.v2Deficit = r2(Math.max(0, state.v2Deficit - amt));
  state.v2Claimable = 0.00;
  toast(`+$${amt.toFixed(2)} V2 Deficit Rebate Claimed!`);
  render();
}

function claimMgrPool() {
  if (getRank() < 3 || state.mgrClaimed) return;
  const share = r2(state.mgrPool * 0.5);
  state.mgrPool = r2(state.mgrPool - share);
  state.walletUsdt = r2(state.walletUsdt + share);
  state.mgrClaimed = true;
  toast(`+$${share.toFixed(2)} Manager Pool Claimed!`);
  render();
}

function simWinComp() {
  state.comp.entered = true;
  state.comp.dir = 3;
  state.comp.vol = 360;
  state.comp.prm = 2;
  state.comp.qualified = true;
  showView('comp');
  toast("Qualified 2nd Place! Claim $30 Directly From Vault.");
  render();
}

function onCompBtnClick() {
  if (!state.comp.entered) {
    state.comp.entered = true;
    toast("Entered Sprint Competition!");
    render();
    return;
  }
  if (state.comp.qualified && !state.comp.claimed) {
    state.comp.claimed = true;
    state.comp.escrow = r2(state.comp.escrow - 30.00);
    state.walletUsdt = r2(state.walletUsdt + 30.00);
    toast("+$30.00 Competition Prize Claimed From Vault!");
    render();
  }
}

function useDemoWallet() {
  state.myAddr = "0x71C8...89A2";
  closeMod('walletModal');
  render();
}

async function connectWeb3(providerName) {
  if (!window.ethereum) {
    alert(providerName + " will connect to GHM21 V3 on BNB Smart Chain upon deployment. Demo Wallet active for preview.");
    closeMod('walletModal');
    return;
  }
  try {
    const accs = await window.ethereum.request({ method: "eth_requestAccounts" });
    if (accs && accs[0]) {
      state.myAddr = accs[0].slice(0, 6) + "..." + accs[0].slice(-4);
    }
  } catch (e) {}
  closeMod('walletModal');
  render();
}

function copyVal(inputId, btn) {
  const val = $(inputId).value;
  if (navigator.clipboard) navigator.clipboard.writeText(val);
  const prev = btn.innerText;
  btn.innerText = "Copied";
  setTimeout(() => btn.innerText = prev, 1100);
}

function resetPrototype() {
  state = initState();
  toast("Reset to Fixed $100 Card #1");
  render();
}

function fmtSec(s) {
  if (s <= 0) return "0m 00s";
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m ${sec < 10 ? '0' : ''}${sec}s`;
}

function renderCertificate() {
  const cv = $('certCanvas');
  if (!cv) return;
  const ctx = cv.getContext('2d'), W = cv.width, H = cv.height;
  const rNames = ["MEMBER", "GUIDER", "LEADER", "MANAGER"];
  ctx.fillStyle = "#06080C";
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = "#00FFA3";
  ctx.lineWidth = 3;
  ctx.strokeRect(24, 24, W - 48, H - 48);

  ctx.textAlign = "center";
  ctx.fillStyle = "#00FFA3";
  ctx.font = "700 15px monospace";
  ctx.fillText("GHM21 V3 // FIXED $100 PROTOCOL", W / 2, 100);
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "900 34px system-ui, sans-serif";
  ctx.fillText("OFFICIAL LEADERSHIP CERTIFICATE", W / 2, 155);

  const nm = (($('certNameIn')?.value || "BUILDER NODE").trim()).toUpperCase();
  ctx.fillStyle = "#FFD700";
  ctx.font = "900 36px system-ui, sans-serif";
  ctx.fillText(nm, W / 2, 240);

  ctx.fillStyle = "#8B9BB0";
  ctx.font = "700 16px monospace";
  ctx.fillText(`WALLET: ${state.myAddr}  •  RANK: ${rNames[getRank()]}`, W / 2, 305);

  ctx.fillStyle = "#00D1FF";
  ctx.font = "700 15px monospace";
  ctx.fillText(`DIRECTS: ${state.directs}  •  TEAM VOL: $${state.teamVol}  •  PROMOS: ${state.promos}`, W / 2, 390);

  ctx.fillStyle = "#00FFA3";
  ctx.font = "800 13px monospace";
  ctx.fillText("CODE IS LAW • TRANSPARENCY IS TRUST", W / 2, 525);
}

function downloadCertificate() {
  renderCertificate();
  const a = document.createElement('a');
  a.download = "GHM21_Certificate.png";
  a.href = $('certCanvas').toDataURL("image/png");
  a.click();
}

function render() {
  const now = Math.floor(Date.now() / 1000);
  $('walBtnTxt').innerText = state.myAddr;
  $('statVol').innerText = `$${state.totalVolume.toFixed(2)}`;
  $('statWallet').innerText = `$${state.walletUsdt.toFixed(2)}`;
  $('statBurner').innerText = `$${state.burner.ready.toFixed(2)}`;

  // Notices
  $('lohNotice').style.display = state.pendingLoh ? 'flex' : 'none';
  const inCd = !state.pendingLoh && state.cooldownUntil > now;
  $('cdNotice').style.display = inCd ? 'flex' : 'none';
  if (inCd) $('cdTimerTxt').innerText = fmtSec(state.cooldownUntil - now);

  // Auto-cap selected PH amount to remaining space on the fixed $100 card
  const remCard = r2(CARD_FIXED_SIZE - state.cardFilled);
  if (state.selectedAmt > remCard && remCard >= 20) {
    state.selectedAmt = remCard;
  }
  $('phRemHint').innerText = `$${remCard.toFixed(2)} open on Card #${state.cardId}`;

  [20, 40, 60, 80, 100].forEach(amt => {
    const b = $('amtBtn_' + amt);
    b.disabled = amt > remCard;
    b.classList.toggle('active', state.selectedAmt === amt);
  });

  const units = Math.round(state.selectedAmt / UNIT_BASE);
  const checkout = r2(state.selectedAmt + units * UNIT_FEE);
  const ret = r2(units * UNIT_PAYOUT);
  const net = r2(ret - checkout);
  $('phSummaryTxt').innerHTML = `Pay <b>$${checkout.toFixed(2)}</b> <small>($${state.selectedAmt} Card + $${(units * UNIT_FEE).toFixed(0)} Fee)</small> &rarr; Receive <b class="green">$${ret.toFixed(2)}</b> <small>(+$${net.toFixed(2)} Net)</small>`;

  const phBtn = $('phSubmitBtn');
  if (state.pendingLoh) {
    phBtn.innerText = "Submit LOH First";
    phBtn.disabled = false;
  } else if (inCd) {
    phBtn.innerText = "Cooldown Active";
    phBtn.disabled = true;
  } else {
    phBtn.innerText = `Provide Help ($${checkout.toFixed(0)})`;
    phBtn.disabled = false;
  }

  // Active Fixed $100 Card
  const pct = Math.min(100, Math.round((state.cardFilled / CARD_FIXED_SIZE) * 100));
  $('cardTitleTxt').innerText = `ACTIVE CARD #${state.cardId}`;
  $('cardLeftBadge').innerText = `$${remCard.toFixed(2)} Left`;
  $('cardFilledTxt').innerText = `$${state.cardFilled.toFixed(2)}`;
  $('cardPctTxt').innerText = `${pct}%`;
  $('cardBarFill').style.width = `${pct}%`;

  const myCur = state.activeRecipients.find(r => r.isMe);
  const myCurRem = myCur ? r2(myCur.owed - myCur.received) : 0;
  const myQueued = state.turnQueue.filter(q => q.isMe).reduce((s, q) => s + q.remOwed, 0);
  const totQueued = state.turnQueue.reduce((s, q) => s + q.remOwed, 0);
  const waitingExcess = r2(Math.max(0, totQueued - CARD_FIXED_SIZE));

  $('myActiveShareTxt').innerText = myCur ? `$${myCurRem.toFixed(2)} left` : "$0.00";
  $('myNextTurnTxt').innerText = `$${myQueued.toFixed(2)}`;
  $('turnExcessTxt').innerText = `$${waitingExcess.toFixed(2)}`;
  $('totExcessBurnedTxt').innerText = `$${state.burner.totalBurned.toFixed(2)}`;
  $('cardsDoneTxt').innerText = `${state.cardsCleared} Card${state.cardsCleared === 1 ? '' : 's'} Cleared`;

  $('recipientList').innerHTML = state.activeRecipients.map((r, idx) => {
    const left = r2(Math.max(0, r.owed - r.received));
    return `<div class="rec-row ${r.isMe ? 'me' : ''}">
      <span>#${idx + 1} ${r.addr} ${r.isMe ? '(You)' : ''}</span>
      <span>Paid $${r.received.toFixed(2)} &bull; <b class="green">$${left.toFixed(2)} left</b></span>
    </div>`;
  }).join("");

  // 4-Stream Vault Burner
  $('vaultReadyInline').innerText = `Ready: $${state.burner.ready.toFixed(2)} USDT`;
  $('str1Txt').innerText = `$${state.burner.s1_checkout.toFixed(2)}`;
  $('str2Txt').innerText = `$${state.burner.s2_matrix.toFixed(2)}`;
  $('str3Txt').innerText = `$${state.burner.s3_loh.toFixed(2)}`;
  $('str4Txt').innerText = `$${state.burner.s4_passesTips.toFixed(2)}`;

  // Tasks & Team View
  const glRem = Math.max(0, state.greenLightUntil - now);
  $('glStatusBadge').innerText = glRem > 0 ? `Active (${fmtSec(glRem)})` : "Expired";
  const rk = getRank();
  const rkNames = ["Member", "Guider", "Leader", "Manager"];
  $('myRankName').innerText = rkNames[rk];
  $('myDirVol').innerText = `${state.directs} / $${state.teamVol}`;
  $('myRefEarned').innerText = `$${state.refEarned.toFixed(2)}`;
  $('promosCountLbl').innerText = `${state.promos} Promo${state.promos === 1 ? '' : 's'} Verified`;

  const unl = rk === 0 ? 1 : (rk === 1 ? 2 : (rk === 2 ? 3 : 5));
  for (let i = 1; i <= 5; i++) {
    $('mBox' + i).classList.toggle('unlocked', i <= unl);
  }
  $('mgrPoolTxt').innerText = `$${state.mgrPool.toFixed(2)} USDT`;
  $('mgrClaimBtn').disabled = !(rk === 3 && !state.mgrClaimed && glRem > 0);

  $('v2DefTxt').innerText = `$${state.v2Deficit.toFixed(2)}`;
  $('v2ClaimTxt').innerText = `$${state.v2Claimable.toFixed(2)}`;
  $('v2ClaimBtn').disabled = state.v2Claimable <= 0;
  $('v2ClaimBtn').innerText = state.v2Claimable > 0 ? `Claim $${state.v2Claimable.toFixed(2)}` : "Claimed";

  // Feed View
  $('feedCntLbl').innerText = `${state.feed.length} Posts`;
  $('feedList').innerHTML = state.feed.map(f => `
    <div class="feed-row">
      <div>
        <b>${f.ok ? '✓' : '⏳'} ${f.author}</b>
        <a href="${f.url}" target="_blank" rel="noopener" style="display:block;color:var(--cyan);font-size:11.5px">${f.url.slice(0, 42)}...</a>
      </div>
      <div class="demo-btns">
        ${!f.ok ? `<button class="ghost-btn" onclick="approvePost(${f.id})">Approve (Demo)</button>` : ''}
        <button class="ghost-btn" onclick="tipPost(${f.id})">$1 Tip (${f.tips})</button>
      </div>
    </div>
  `).join("");

  // Competition View
  $('compEscrowBadge').innerText = `$${state.comp.escrow.toFixed(0)} Escrowed in Vault`;
  $('p2Status').innerText = state.comp.claimed ? "Claimed by You" : "OPEN";
  $('compProgTxt').innerText = `Progress: ${state.comp.dir}/3 Dir • $${state.comp.vol}/$300 Vol • ${state.comp.prm}/2 Promos`;
  const cb = $('compActionBtn');
  if (state.comp.claimed) {
    cb.innerText = "Paid $30 ✓";
    cb.disabled = true;
  } else if (state.comp.qualified) {
    cb.innerText = "Claim $30 From Vault";
    cb.disabled = false;
  } else if (state.comp.entered) {
    cb.innerText = "Auto-Tracking";
    cb.disabled = true;
  } else {
    cb.innerText = "Enter Free";
    cb.disabled = false;
  }
}

setInterval(() => {
  if (state.cooldownUntil > 0 || state.greenLightUntil > 0) render();
}, 1000);

window.onload = () => {
  state = initState();
  render();
};
