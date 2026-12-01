const $ = id => document.getElementById(id);

const OPS_SHORT = "0xF926...5dAD";
const V2_MAINNET_PROTOCOL = "0xa0528ffC65E899FF8e62a1A331d3A252E81a236c";

const PEER_POOL = [
  "0x4A91...3E12", "0x8C20...9B44", "0x19F4...7D01", "0xB73E...22C8",
  "0x65D1...88F0", "0xE02A...41B9", "0x33C9...6A77", "0x91B8...0F53"
];

let state = {};

function createInitialState() {
  return {
    myAddr: "0x71C8...89A2",
    isDemo: true,
    walletUsdt: 500.00,
    myTotalSprayed: 0.00,
    myMatrixEarned: 0.00,
    totalVolume: 50.00,
    podsCompleted: 0,
    zeroSeatBurnedTotal: 0.00,
    selectedSlices: 1,

    // Active Pod (#1 Genesis Prime = $50.00)
    podId: 1,
    podTarget: 50.00,
    podFilled: 0.00,
    coOwners: [
      { addr: OPS_SHORT, label: "Genesis Prime", owed: 50.00, received: 0.00, isMe: false }
    ],
    // Contributors building the NEXT Pod
    nextContributors: [],
    mySlicesThisPod: 0,

    // LOH & 15m Fairness Cooldown
    pendingLoh: false,
    lastCompletedPodPayout: 0.00,
    cooldownUntil: 0,

    // Team, Green Light & 5-Level Matrix
    greenLightUntil: Math.floor(Date.now() / 1000) + 86300,
    directs: 2,
    teamVol: 340.00,
    promosApproved: 1,
    mgrClaimedToday: false,

    // 5 Isolated Vault Buckets
    vault: {
      compressor: 18.50,
      v2Bridge: 34.00,
      compEscrow: 100.00,
      mgrPool: 24.60,
      safetyNet: 19.00
    },

    // Automatic V2 Deficit Bridge
    v2DeficitRem: 42.50,
    v2Claimable: 8.50,

    // Self-Claimable Vault Competition
    comp: {
      entered: false,
      qualifiedRank: 0,
      claimed: false,
      dirGain: 1,
      volGain: 120,
      promoGain: 1,
      spot2Open: true
    },

    // Community Promo Feed
    feed: [
      { id: 3, author: "0x4A91...3E12", url: "https://x.com/ghm21_global/status/189201", tips: 4, approved: true },
      { id: 2, author: "0x8C20...9B44", url: "https://tiktok.com/@web3builder/video/9921", tips: 2, approved: true },
      { id: 1, author: "0x19F4...7D01", url: "https://facebook.com/groups/ghm21/posts/771", tips: 1, approved: false }
    ],

    logs: [
      { msg: "🟢 Genesis Pod #1 initialized ($50.00 • 10 Slices)", tag: "LIVE" }
    ]
  };
}

function round2(n) {
  return Math.round((Number(n) + Number.EPSILON) * 100) / 100;
}

function getZoneForRatio(ratio) {
  if (ratio < 0.50) return { name: "🟢 EARLY ZONE (+15% NET)", mult: 1.38, netPct: 15, idx: 1 };
  if (ratio < 0.85) return { name: "⚡ MOMENTUM ZONE (+20% NET)", mult: 1.44, netPct: 20, idx: 2 };
  return { name: "🔥 CLOSER BONUS (+30% NET)", mult: 1.56, netPct: 30, idx: 3 };
}

function computeRank(s) {
  if (s.directs >= 21 && s.teamVol >= 20000 && s.promosApproved >= 21) return 3; // Manager
  if (s.directs >= 10 && s.teamVol >= 5000 && s.promosApproved >= 10) return 2;  // Leader
  if (s.directs >= 5 && s.teamVol >= 1000 && s.promosApproved >= 3) return 1;    // Guider
  return 0; // Member
}

function addLog(msg, tag = "SPRAY") {
  state.logs.unshift({ msg, tag });
  if (state.logs.length > 30) state.logs.pop();
}

function showFloatToast(text) {
  const box = $('sprayFloatContainer');
  if (!box) return;
  const el = document.createElement('div');
  el.className = 'float-pill';
  el.innerText = text;
  box.appendChild(el);
  setTimeout(() => { if (el.parentNode) el.parentNode.removeChild(el); }, 2600);
}

function switchTab(tab) {
  ['stage', 'team', 'comp'].forEach(k => {
    $('pane_' + k).classList.toggle('active', k === tab);
    $('tabBtn_' + k).classList.toggle('active', k === tab);
  });
  renderAll();
}

function openMod(id) {
  $(id).style.display = 'flex';
  if (id === 'certModal') drawV3Cert();
  renderAll();
}

function closeMod(id) {
  $(id).style.display = 'none';
}

function selectSlices(n) {
  state.selectedSlices = n;
  document.querySelectorAll('.s-chip').forEach((btn, idx) => {
    btn.classList.toggle('active', idx + 1 === n);
  });
  renderAll();
}

// Core Engine: Spray pure USD into the Active Pod (either Seat-creating or Zero-Seat Burn!)
function sprayIntoActivePod(buyerAddr, baseUsd, isZeroSeat, isMeBuyer) {
  let remToApply = round2(baseUsd);
  while (remToApply > 0.001) {
    const podRem = round2(state.podTarget - state.podFilled);
    const chunk = round2(Math.min(remToApply, podRem));
    const fillRatioBefore = state.podTarget > 0 ? (state.podFilled / state.podTarget) : 0;
    const zone = getZoneForRatio(fillRatioBefore);

    // Pro-rata instant spray to every co-owner inside the Active Pod!
    const totalRemainingOwed = state.coOwners.reduce((acc, o) => acc + Math.max(0, o.owed - o.received), 0);
    let mySprayThisChunk = 0;
    if (totalRemainingOwed > 0) {
      state.coOwners.forEach(o => {
        const oRem = Math.max(0, o.owed - o.received);
        const share = round2(chunk * (oRem / totalRemainingOwed));
        o.received = round2(Math.min(o.owed, o.received + share));
        if (o.isMe && share > 0) {
          state.walletUsdt = round2(state.walletUsdt + share);
          state.myTotalSprayed = round2(state.myTotalSprayed + share);
          mySprayThisChunk = round2(mySprayThisChunk + share);
        }
      });
    }

    if (mySprayThisChunk > 0) {
      showFloatToast(`💸 +$${mySprayThisChunk.toFixed(2)} USDT Sprayed Live to Your Wallet!`);
    }

    // Record contributor seat in Next Pod (unless this is a Zero-Seat Burn!)
    if (!isZeroSeat) {
      const nextEntitlement = round2(chunk * zone.mult);
      let existing = state.nextContributors.find(c => c.addr === buyerAddr);
      if (existing) {
        existing.owed = round2(existing.owed + nextEntitlement);
      } else {
        state.nextContributors.push({
          addr: buyerAddr,
          label: isMeBuyer ? "YOU (Co-Owner)" : `Zone +${zone.netPct}%`,
          owed: nextEntitlement,
          received: 0.00,
          isMe: Boolean(isMeBuyer)
        });
      }
    } else {
      state.zeroSeatBurnedTotal = round2(state.zeroSeatBurnedTotal + chunk);
    }

    state.podFilled = round2(state.podFilled + chunk);
    remToApply = round2(remToApply - chunk);

    // Check if Active Pod reached 100%!
    if (state.podFilled >= state.podTarget - 0.009) {
      flipToNextPod();
    }
  }

  const card = $('podStageCard');
  if (card) {
    card.classList.add('spraying');
    setTimeout(() => card.classList.remove('spraying'), 380);
  }
}

function flipToNextPod() {
  const finishedId = state.podId;
  const myFinishedSeat = state.coOwners.find(o => o.isMe);
  if (myFinishedSeat) {
    state.pendingLoh = true;
    state.lastCompletedPodPayout = myFinishedSeat.owed;
    showFloatToast(`🎉 Pod #${finishedId} 100% Complete! Submit LOH to Unlock!`);
  }

  state.podsCompleted += 1;
  state.podId += 1;

  // Fallback if 100% was cleared purely by Zero-Seat Compressor
  if (state.nextContributors.length === 0) {
    state.nextContributors.push({
      addr: OPS_SHORT,
      label: "Reactor Seed",
      owed: 50.00,
      received: 0.00,
      isMe: false
    });
  }

  state.coOwners = state.nextContributors.map(c => ({ ...c, received: 0.00 }));
  state.podTarget = round2(state.coOwners.reduce((s, c) => s + c.owed, 0));
  state.podFilled = 0.00;
  state.nextContributors = [];
  state.mySlicesThisPod = 0;

  addLog(`🚀 POD #${finishedId} 100% CLEARED! Flipped to Pod #${state.podId} ($${state.podTarget.toFixed(2)})`, "FLIP");

  // Auto-Compressor check: if new Pod > $100 and Compressor Reserve >= $10, auto-burn 20%!
  if (state.podTarget > 100 && state.vault.compressor >= 10) {
    const wave = round2(Math.min(state.vault.compressor * 0.5, state.podTarget * 0.22));
    if (wave >= 5) {
      state.vault.compressor = round2(state.vault.compressor - wave);
      addLog(`⚡ Auto-Compressor fired $${wave.toFixed(2)} Zero-Seat Fuel into Pod #${state.podId}!`, "BURN");
      sprayIntoActivePod("VAULT_COMPRESSOR", wave, true, false);
    }
  }
}

function processSliceFee(slicesCount, buyerLabel) {
  // $1.00 per slice: $0.50 Matrix (L1 $0.25, L2-L5 $0.25), $0.20 Ops, $0.30 Vault (0.15 Comp, 0.05 V2, 0.04 Prize, 0.03 Mgr, 0.03 Safe)
  const compAdd = round2(0.15 * slicesCount);
  const v2Add = round2(0.05 * slicesCount);
  const prizeAdd = round2(0.04 * slicesCount);
  const mgrAdd = round2(0.03 * slicesCount);
  const safeAdd = round2(0.03 * slicesCount);

  state.vault.compressor = round2(state.vault.compressor + compAdd);
  state.vault.v2Bridge = round2(state.vault.v2Bridge + v2Add);
  state.vault.compEscrow = round2(state.vault.compEscrow + prizeAdd);
  state.vault.mgrPool = round2(state.vault.mgrPool + mgrAdd);
  state.vault.safetyNet = round2(state.vault.safetyNet + safeAdd);

  // Simulate $0.11 of unearned L2-L5 cents spraying straight into Active Pod as Zero-Seat Fuel!
  const unearnedMatrixDrip = round2(0.11 * slicesCount);
  if (unearnedMatrixDrip > 0 && state.podTarget - state.podFilled > unearnedMatrixDrip) {
    sprayIntoActivePod("MATRIX_OVERFLOW", unearnedMatrixDrip, true, false);
  }
}

function buySlicesNow() {
  const now = Math.floor(Date.now() / 1000);
  if (state.pendingLoh) {
    openMod('lohModal');
    return;
  }
  if (state.cooldownUntil > now) {
    alert(`⏳ 15m Fairness Cooldown active (${fmtDur(state.cooldownUntil - now)} left). Click 'Skip 15m (Demo)' on the banner to test immediately!`);
    return;
  }
  const n = state.selectedSlices;
  if (state.mySlicesThisPod + n > 5) {
    alert(`Whale-Proof Cap: Max 5 slices ($30) per wallet per Pod! You already bought ${state.mySlicesThisPod}/5 slices in Pod #${state.podId}.`);
    return;
  }
  const totalCost = round2(n * 6.00);
  const baseAmt = round2(n * 5.00);
  if (state.walletUsdt < totalCost) {
    alert(`Insufficient Demo USDT ($${state.walletUsdt.toFixed(2)}). Click Reset in top bar to refill!`);
    return;
  }

  state.walletUsdt = round2(state.walletUsdt - totalCost);
  state.totalVolume = round2(state.totalVolume + totalCost);
  state.mySlicesThisPod += n;

  addLog(`⚡ You sprayed ${n}x Slice ($${baseAmt.toFixed(2)} Pod + $${n}.00 Fee) into Pod #${state.podId}`, "YOU");
  $('lastSprayToast').innerText = `+$${baseAmt.toFixed(2)} Sprayed Live ✓`;

  sprayIntoActivePod(state.myAddr, baseAmt, false, true);
  processSliceFee(n, "YOU");
  renderAll();
}

function simPeerBuy() {
  const peer = PEER_POOL[Math.floor(Math.random() * PEER_POOL.length)];
  const n = Math.floor(Math.random() * 3) + 1; // 1 to 3 slices
  const baseAmt = round2(n * 5.00);
  const totalCost = round2(n * 6.00);
  state.totalVolume = round2(state.totalVolume + totalCost);

  // Give user L1 direct commission ($0.25/slice) if Green Light active on 40% of peer buys!
  const now = Math.floor(Date.now() / 1000);
  if (state.greenLightUntil > now && Math.random() < 0.45) {
    const l1Bonus = round2(0.25 * n);
    state.walletUsdt = round2(state.walletUsdt + l1Bonus);
    state.myMatrixEarned = round2(state.myMatrixEarned + l1Bonus);
    state.teamVol = round2(state.teamVol + totalCost);
    showFloatToast(`💎 +$${l1Bonus.toFixed(2)} L1 Direct Bonus Paid Instant!`);
  }

  addLog(`🤖 Peer ${peer} sprayed ${n}x Slice ($${baseAmt.toFixed(2)}) into Pod #${state.podId}`, "PEER");
  $('lastSprayToast').innerText = `Peer Sprayed $${baseAmt.toFixed(2)} ✓`;

  sprayIntoActivePod(peer, baseAmt, false, false);
  processSliceFee(n, peer);
  renderAll();
}

function simCompressorWave() {
  if (state.vault.compressor < 5) {
    state.vault.compressor = round2(state.vault.compressor + 15.00);
  }
  const burnAmt = round2(Math.min(15.00, state.vault.compressor, state.podTarget - state.podFilled));
  state.vault.compressor = round2(state.vault.compressor - burnAmt);
  addLog(`🛡️ Vault Compressor burned $${burnAmt.toFixed(2)} off Pod #${state.podId} (0 Seats Added!)`, "BURN");
  showFloatToast(`⚡ Compressor Burned $${burnAmt.toFixed(2)} (Zero Debt Added!)`);
  sprayIntoActivePod("VAULT_COMPRESSOR", burnAmt, true, false);
  renderAll();
}

function completeLoh(usePaidSkip) {
  if (usePaidSkip) {
    if (state.walletUsdt < 1.00) return alert("Need $1.00 USDT for Instant LOH Skip.");
    state.walletUsdt = round2(state.walletUsdt - 1.00);
    addLog(`⚡ $1.00 LOH Fast-Skip paid ($0.80 Zero-Seat Fuel sprayed into Pod #${state.podId})`, "BURN");
    sprayIntoActivePod("LOH_SKIP", 0.80, true, false);
  } else {
    const nm = ($('v3LohName').value || "Builder").trim();
    addLog(`📢 ${nm} posted Verified LOH to @GHM21_letters ($0 Free)`, "LOH");
  }
  state.pendingLoh = false;
  state.cooldownUntil = Math.floor(Date.now() / 1000) + 900; // 15m Fairness Cooldown
  closeMod('lohModal');
  showFloatToast("✅ LOH Cleared! 15m Newcomer Head-Start Started.");
  renderAll();
}

function simSkipCooldown() {
  state.cooldownUntil = 0;
  showFloatToast("⏩ 15m Cooldown Skipped (Demo Mode) — Ready to Buy Slices!");
  renderAll();
}

function buyBuilderFastPass() {
  if (state.walletUsdt < 2.00) return alert("Need $2.00 USDT.");
  state.walletUsdt = round2(state.walletUsdt - 2.00);
  const now = Math.floor(Date.now() / 1000);
  state.greenLightUntil = Math.max(now, state.greenLightUntil) + 86400;
  state.vault.compressor = round2(state.vault.compressor + 0.30);
  addLog(`⚡ +24h Builder Pass ($2) -> $1.50 sprayed into Pod #${state.podId} as Zero-Seat Fuel!`, "BURN");
  sprayIntoActivePod("FAST_PASS", 1.50, true, false);
  showFloatToast("🟢 +24h Builder Green Light Added ($1.50 Pod Burned!)");
  renderAll();
}

function claimV2BridgeNow() {
  if (state.v2Claimable <= 0 || state.v2DeficitRem <= 0) return alert("No claimable V2 rebate right now.");
  const amt = round2(Math.min(state.v2Claimable, state.v2DeficitRem, state.vault.v2Bridge));
  state.walletUsdt = round2(state.walletUsdt + amt);
  state.v2DeficitRem = round2(state.v2DeficitRem - amt);
  state.vault.v2Bridge = round2(state.vault.v2Bridge - amt);
  state.v2Claimable = 0.00;
  addLog(`🌉 Claimed $${amt.toFixed(2)} USDT from V2 Loyalty Bridge Vault!`, "V2");
  showFloatToast(`🌉 +$${amt.toFixed(2)} V2 Deficit Rebate Sent to Wallet!`);
  renderAll();
}

function claimManagerPoolV3() {
  const r = computeRank(state);
  if (r < 3 || state.mgrClaimedToday) return;
  const share = round2(state.vault.mgrPool * 0.5);
  state.vault.mgrPool = round2(state.vault.mgrPool - share);
  state.walletUsdt = round2(state.walletUsdt + share);
  state.mgrClaimedToday = true;
  addLog(`👑 Manager Daily Share ($${share.toFixed(2)} USDT) claimed from Vault!`, "VAULT");
  showFloatToast(`👑 +$${share.toFixed(2)} 24h Manager Share Paid!`);
  renderAll();
}

function simQualifyComp() {
  state.comp.entered = true;
  state.comp.dirGain = 3;
  state.comp.volGain = 360;
  state.comp.promoGain = 2;
  if (!state.comp.claimed) state.comp.qualifiedRank = 2; // 2nd Place ($30 Escrowed!)
  switchTab('comp');
  showFloatToast("🥈 Qualified #2nd Place! Click 'Claim $30.00 From Vault'!");
  renderAll();
}

function handleCompAction() {
  if (!state.comp.entered) {
    state.comp.entered = true;
    showFloatToast("🎯 Entered Sprint Round #1! Auto-Tracking Live.");
    renderAll();
    return;
  }
  if (state.comp.qualifiedRank === 2 && !state.comp.claimed) {
    const prize = 30.00;
    state.comp.claimed = true;
    state.comp.spot2Open = false;
    state.vault.compEscrow = round2(Math.max(0, state.vault.compEscrow - prize));
    state.walletUsdt = round2(state.walletUsdt + prize);
    addLog(`🏆 Self-Claimed 🥈 2nd Place Prize ($${prize.toFixed(2)} USDT) directly from Vault!`, "COMP");
    showFloatToast(`🏆 +$${prize.toFixed(2)} USDT Claimed Directly From Vault!`);
    renderAll();
  }
}

function submitPromoProof() {
  const u = ($('promoUrlIn').value || "").trim();
  if (!u.startsWith("http")) return alert("Paste a public post/video URL starting with https://");
  state.feed.unshift({ id: state.feed.length + 1, author: state.myAddr, url: u, tips: 0, approved: false });
  $('promoUrlIn').value = "";
  showFloatToast("🚀 Promo Proof Submitted! Click '✓ Approve (Demo)' below to verify.");
  renderAll();
}

function approveFeedItem(id) {
  const it = state.feed.find(f => f.id === id);
  if (!it || it.approved) return;
  it.approved = true;
  state.promosApproved += 1;
  if (state.comp.entered) state.comp.promoGain += 1;
  const now = Math.floor(Date.now() / 1000);
  state.greenLightUntil = Math.max(now, state.greenLightUntil) + 86400;
  showFloatToast("✅ Promo Verified! +24h Green Light & +1 Lifetime Rank Promo!");
  renderAll();
}

function tipFeedItem(id) {
  const it = state.feed.find(f => f.id === id);
  if (!it) return;
  if (state.walletUsdt < 1.00) return alert("Need $1.00 USDT to tip.");
  state.walletUsdt = round2(state.walletUsdt - 1.00);
  it.tips += 1;
  addLog(`👏 $1 Tip sent -> $0.70 to Creator, $0.20 Zero-Seat Fuel sprayed into Pod #${state.podId}!`, "TIP");
  sprayIntoActivePod("PEER_TIP", 0.20, true, false);
  showFloatToast("👏 $1 Tip Sent ($0.70 Creator + $0.20 Pod Burn)!");
  renderAll();
}

function activateDemoWallet() {
  state.isDemo = true;
  state.myAddr = "0x71C8...89A2";
  closeMod('walletModal');
  showFloatToast("🧪 Demo Wallet Active ($500 Test Balance)");
  renderAll();
}

async function connectLiveWeb3Wallet(type) {
  if (!window.ethereum) {
    alert("Prototype Preview Mode: Once GHM21V3Reactor.sol is deployed on BNB Chain, this connects directly to " + type.toUpperCase() + ". Using Interactive Demo Wallet for now!");
    closeMod('walletModal');
    return;
  }
  try {
    const accs = await window.ethereum.request({ method: "eth_requestAccounts" });
    if (accs && accs[0]) {
      state.myAddr = accs[0].slice(0, 6) + "..." + accs[0].slice(-4);
      closeMod('walletModal');
      showFloatToast("🟢 Connected " + state.myAddr + " (Sim Engine Active)");
      renderAll();
    }
  } catch (e) {
    closeMod('walletModal');
  }
}

function resetSimulation() {
  state = createInitialState();
  selectSlices(1);
  showFloatToast("↺ Reset to Genesis Pod #1 ($50.00)");
  renderAll();
}

function copyText(txt, btn) {
  if (navigator.clipboard) navigator.clipboard.writeText(txt);
  if (btn) {
    const old = btn.innerText;
    btn.innerText = "Copied ✓";
    setTimeout(() => btn.innerText = old, 1200);
  }
}

function fmtDur(sec) {
  if (sec <= 0) return "0m 00s";
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m ${s < 10 ? '0' : ''}${s}s`;
}

function drawV3Cert() {
  const cv = $('v3CertCanvas');
  if (!cv) return;
  const ctx = cv.getContext('2d'), W = cv.width, H = cv.height;
  const r = computeRank(state);
  const rNames = ["MEMBER NODE", "GUIDER RANK", "LEADER RANK", "MANAGER RANK"];
  ctx.fillStyle = "#060A11";
  ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = "#00FFA3";
  ctx.lineWidth = 4;
  ctx.strokeRect(28, 28, W - 56, H - 56);
  ctx.strokeStyle = "#00D1FF";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(40, 40, W - 80, H - 80);

  ctx.textAlign = "center";
  ctx.fillStyle = "#00FFA3";
  ctx.font = "800 16px monospace";
  ctx.fillText("GHM21 V3 // 1-POD REACTOR • BNB SMART CHAIN", W / 2, 110);
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "900 38px system-ui, sans-serif";
  ctx.fillText("CERTIFICATE OF LEADERSHIP", W / 2, 168);

  const nm = (($('v3CertName')?.value || "COMMANDER NODE").trim()).toUpperCase();
  ctx.fillStyle = "#FFD700";
  ctx.font = "900 40px system-ui, sans-serif";
  ctx.fillText(nm, W / 2, 255);

  ctx.fillStyle = "#909FB2";
  ctx.font = "700 18px monospace";
  ctx.fillText(`VERIFIED WALLET: ${state.myAddr}`, W / 2, 298);

  ctx.fillStyle = "rgba(0,255,163,0.12)";
  ctx.strokeStyle = "#00FFA3";
  ctx.lineWidth = 2;
  ctx.strokeRect(W / 2 - 190, 335, 380, 64);
  ctx.fillRect(W / 2 - 190, 335, 380, 64);
  ctx.fillStyle = "#FFFFFF";
  ctx.font = "900 26px monospace";
  ctx.fillText(`★ ${rNames[r]} ★`, W / 2, 376);

  ctx.fillStyle = "#00D1FF";
  ctx.font = "700 16px monospace";
  ctx.fillText(`DIRECTS: ${state.directs}  •  TEAM VOL: $${state.teamVol.toFixed(0)} USDT  •  PROMOS: ${state.promosApproved}`, W / 2, 465);
  ctx.fillStyle = "#00FFA3";
  ctx.font = "800 14px monospace";
  ctx.fillText("ZERO QUEUES • PERMANENTLY LOCKED VAULT • CODE IS LAW", W / 2, 595);
}

function downloadV3Cert() {
  drawV3Cert();
  const link = document.createElement('a');
  link.download = "GHM21_V3_Certificate.png";
  link.href = $('v3CertCanvas').toDataURL("image/png");
  link.click();
}

function renderAll() {
  const now = Math.floor(Date.now() / 1000);
  $('walTxt').innerText = state.isDemo ? `Demo ${state.myAddr}` : state.myAddr;
  $('totVolTxt').innerText = `$${state.totalVolume.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  $('myWalletBalTxt').innerText = `$${state.walletUsdt.toFixed(2)}`;
  $('myTotSprayedTxt').innerText = `$${state.myTotalSprayed.toFixed(2)}`;

  // Banners
  $('lohAlertBanner').style.display = state.pendingLoh ? 'flex' : 'none';
  if (state.pendingLoh) {
    $('lohAlertSub').innerText = `You received $${state.lastCompletedPodPayout.toFixed(2)} USDT live in your wallet! Post LOH ($0) or $1 Skip.`;
  }
  const inCd = !state.pendingLoh && state.cooldownUntil > now;
  $('cdAlertBanner').style.display = inCd ? 'flex' : 'none';
  if (inCd) $('cdClockTxt').innerText = fmtDur(state.cooldownUntil - now);

  // Stage Pod Card
  const pct = state.podTarget > 0 ? Math.min(100, (state.podFilled / state.podTarget) * 100) : 0;
  const remUsd = Math.max(0, round2(state.podTarget - state.podFilled));
  const zone = getZoneForRatio(pct / 100);

  $('podIdTxt').innerText = `POD #${state.podId} • ACTIVE STAGE`;
  $('curZoneBadge').innerText = zone.name;
  $('podSeatsCountTxt').innerText = `${state.coOwners.length} / 10 Co-Owners`;
  $('podFilledTxt').innerText = `$${state.podFilled.toFixed(2)}`;
  $('podTargetTxt').innerText = state.podTarget.toFixed(2);
  $('podRemTxt').innerText = `$${remUsd.toFixed(2)}`;
  $('podRemSlicesTxt').innerText = (remUsd / 5).toFixed(1);
  $('nextPodNumLbl').innerText = `Pod #${state.podId + 1}`;
  $('podPctTxt').innerText = `${Math.floor(pct)}%`;
  $('podProgressFill').style.width = `${pct.toFixed(1)}%`;

  $('zLbl1').className = zone.idx === 1 ? 'active-z' : '';
  $('zLbl2').className = zone.idx === 2 ? 'active-z' : '';
  $('zLbl3').className = zone.idx === 3 ? 'active-z' : '';

  const myCur = state.coOwners.find(o => o.isMe);
  const myNxt = state.nextContributors.find(c => c.isMe);
  $('myActiveSeatStatus').innerHTML = myCur
    ? `🟢 Inside Pod #${state.podId}: <b>$${myCur.received.toFixed(2)} / $${myCur.owed.toFixed(2)} Sprayed</b>`
    : `⚪ Inside Pod #${state.podId}: <b>$0.00</b>`;
  $('myNextSeatStatus').innerHTML = myNxt
    ? `🚀 Locked for Pod #${state.podId + 1}: <b class="green">$${myNxt.owed.toFixed(2)} Target</b>`
    : `🚀 Queued for Pod #${state.podId + 1}: <b>$0.00</b>`;

  $('coOwnersList').innerHTML = state.coOwners.map((o, i) => {
    const remO = Math.max(0, round2(o.owed - o.received));
    return `<div class="owner-chip ${o.isMe ? 'is-me' : ''}">
      <div class="owner-left">
        <span class="owner-addr">#${i + 1} ${o.addr} ${o.isMe ? '★' : ''}</span>
        <span class="owner-sub">${o.label} • Paid $${o.received.toFixed(2)}</span>
      </div>
      <div class="owner-amt">$${remO.toFixed(2)}<div class="owner-sub">left</div></div>
    </div>`;
  }).join("");

  // Slice Dock
  const sCnt = state.selectedSlices;
  const checkoutCost = sCnt * 6;
  const nextVal = round2(sCnt * 5 * zone.mult);
  const netGain = round2(nextVal - checkoutCost);
  $('slicePreviewTxt').innerHTML = `${sCnt} Slice${sCnt > 1 ? 's' : ''} (<b>$${checkoutCost.toFixed(2)}</b>) → Enters Pod #${state.podId + 1} at <b class="green">$${nextVal.toFixed(2)}</b> (+$${netGain.toFixed(2)} / +${zone.netPct}% Net)`;
  $('mySliceCapTxt').innerText = `My Cap: ${state.mySlicesThisPod}/5 Slices`;

  const buyBtn = $('buySliceBtn');
  if (state.pendingLoh) {
    buyBtn.innerText = "📢 Submit LOH First";
    buyBtn.classList.add('blink');
    buyBtn.disabled = false;
  } else if (inCd) {
    buyBtn.innerText = `⏳ Cooldown (${fmtDur(state.cooldownUntil - now)})`;
    buyBtn.classList.remove('blink');
    buyBtn.disabled = true;
  } else if (state.mySlicesThisPod >= 5) {
    buyBtn.innerText = "5/5 Pod Cap Reached";
    buyBtn.classList.remove('blink');
    buyBtn.disabled = true;
  } else {
    buyBtn.innerText = `⚡ Spray $${checkoutCost.toFixed(2)}`;
    buyBtn.classList.remove('blink');
    buyBtn.disabled = false;
  }

  $('compResInlineTxt').innerText = `$${state.vault.compressor.toFixed(2)}`;
  $('zeroSeatBurnTxt').innerText = `🔥 Zero-Seat Burned: $${state.zeroSeatBurnedTotal.toFixed(2)}`;
  $('podsClearedTxt').innerText = `${state.podsCompleted} Pod${state.podsCompleted === 1 ? '' : 's'} Completed`;

  $('liveSprayLog').innerHTML = state.logs.map(l =>
    `<div class="log-row"><span>${l.msg}</span><b class="cyan">${l.tag}</b></div>`
  ).join("");

  // Tab 2: Team & V2 Bridge
  const glRem = Math.max(0, state.greenLightUntil - now);
  $('greenLightTxt').innerText = glRem > 0 ? `🟢 24H GREEN LIGHT ACTIVE (${fmtDur(glRem)})` : `🔴 EXPIRED (Post Promo or $2 Pass)`;
  $('greenLightTxt').style.color = glRem > 0 ? 'var(--green)' : 'var(--red)';

  const r = computeRank(state);
  const rLabels = ["👤 Member", "🧭 Guider", "🏅 Leader", "👑 Manager"];
  $('teamRankTxt').innerText = rLabels[r];
  $('teamStatsTxt').innerText = `${state.directs} / $${state.teamVol.toFixed(0)}`;
  $('teamPromosTxt').innerText = `${state.promosApproved} Promo${state.promosApproved === 1 ? '' : 's'}`;
  $('myMatrixEarnedTxt').innerText = `Earned: $${state.myMatrixEarned.toFixed(2)} USDT`;

  const unlockedLvls = r === 0 ? 1 : (r === 1 ? 2 : (r === 2 ? 3 : 5));
  for (let lv = 1; lv <= 5; lv++) {
    const cell = $('mLvl' + lv);
    const isUnl = lv <= unlockedLvls;
    cell.classList.toggle('unlocked', isUnl);
    const pcts = ["5.0%", "2.0%", "1.4%", "0.8%", "0.8%"];
    cell.querySelector('small').innerText = `${pcts[lv - 1]} / slice ${isUnl ? '✓' : '🔒'}`;
  }

  $('mgrPoolAmtTxt').innerText = `$${state.vault.mgrPool.toFixed(2)} USDT`;
  $('claimMgrBtn').disabled = !(r === 3 && !state.mgrClaimedToday && glRem > 0);

  $('v2RemDefTxt').innerText = `$${state.v2DeficitRem.toFixed(2)}`;
  $('v2ClaimableTxt').innerText = `$${state.v2Claimable.toFixed(2)} USDT`;
  $('v2PoolBalTxt').innerText = `$${state.vault.v2Bridge.toFixed(2)} USDT`;
  const v2Btn = $('claimV2BridgeBtn');
  v2Btn.disabled = state.v2Claimable <= 0 || state.v2DeficitRem <= 0;
  v2Btn.innerText = state.v2Claimable > 0 ? `💸 Claim $${state.v2Claimable.toFixed(2)} V2 Rebate` : "✓ V2 Batch Claimed";

  // Tab 3: Competitions & Promo Feed
  $('compEscrowTxt').innerText = `$${state.vault.compEscrow.toFixed(2)} USDT`;
  $('spot2State').innerText = state.comp.spot2Open ? "OPEN 🔥" : "Claimed by YOU ✓";
  $('myCompProgTxt').innerHTML = `Your Progress: <b>${state.comp.dirGain}/3 Dir</b> • <b>$${state.comp.volGain}/$300 Vol</b> • <b>${state.comp.promoGain}/2 Promos</b>`;

  const cBtn = $('v3CompActionBtn');
  if (state.comp.claimed) {
    cBtn.innerText = "🏆 Paid $30.00 From Vault ✓";
    cBtn.disabled = true;
    cBtn.classList.remove('blink');
  } else if (state.comp.qualifiedRank === 2) {
    cBtn.innerText = "🏆 Claim $30.00 From Vault!";
    cBtn.disabled = false;
    cBtn.classList.add('blink');
  } else if (state.comp.entered) {
    cBtn.innerText = "⏳ Auto-Tracking On-Chain";
    cBtn.disabled = true;
    cBtn.classList.remove('blink');
  } else {
    cBtn.innerText = "🎯 Enter Free";
    cBtn.disabled = false;
    cBtn.classList.remove('blink');
  }

  $('feedCountTxt').innerText = `${state.feed.length} Active`;
  $('v3FeedList').innerHTML = state.feed.map(f => `
    <div class="feed-item">
      <div>
        <b>${f.approved ? '✅' : '⏳'} ${f.author}</b>
        <a href="${f.url}" target="_blank" rel="noopener" style="color:var(--cyan);font-size:11.5px;display:block">${f.url.slice(0, 44)}... ↗</a>
      </div>
      <div class="btn-group">
        ${!f.approved ? `<button class="btn-sm" onclick="approveFeedItem(${f.id})">✓ Approve (Demo)</button>` : ''}
        <button class="btn-sm cyan" onclick="tipFeedItem(${f.id})">👏 $1 Tip (${f.tips})</button>
      </div>
    </div>
  `).join("");

  // Vault Modal Totals
  const totV = state.vault.compressor + state.vault.v2Bridge + state.vault.compEscrow + state.vault.mgrPool + state.vault.safetyNet;
  $('totVaultModalTxt').innerText = `$${totV.toFixed(2)} USDT`;
  $('vbCompTxt').innerText = `$${state.vault.compressor.toFixed(2)}`;
  $('vbV2Txt').innerText = `$${state.vault.v2Bridge.toFixed(2)}`;
  $('vbPrizeTxt').innerText = `$${state.vault.compEscrow.toFixed(2)}`;
  $('vbMgrTxt').innerText = `$${state.vault.mgrPool.toFixed(2)}`;
  $('vbSafeTxt').innerText = `$${state.vault.safetyNet.toFixed(2)}`;
}

setInterval(() => {
  if (state.cooldownUntil > 0 || state.greenLightUntil > 0) renderAll();
}, 1000);

window.onload = () => {
  state = createInitialState();
  renderAll();
};
