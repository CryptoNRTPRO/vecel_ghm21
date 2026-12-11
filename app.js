(() => {
  const CHAIN_ID = 97;
  const CHAIN_HEX = "0x61";
  const RPCS = [
    "https://bsc-testnet-rpc.publicnode.com",
    "https://data-seed-prebsc-1-s1.bnbchain.org:8545",
    "https://data-seed-prebsc-2-s1.bnbchain.org:8545"
  ];
  const ADDR_USDT  = "0xd4747C71E24538Ae69Ac83cc04Ca0e7a4aD25219";
  const ADDR_VAULT = "0xe54DbF4fb2Ec339eA93964Cee0c196f4B8ceeA86";
  const ADDR_PROTO = "0xCBe5E95cE860756e5630252Ad92a86A732e0d11B";
  const BSCSCAN_TX = "https://testnet.bscscan.com/tx/";
  const ZERO_ADDR  = "0x0000000000000000000000000000000000000000";
  const ABI_ERC20 = [
    "function balanceOf(address) view returns (uint256)",
    "function allowance(address,address) view returns (uint256)",
    "function approve(address,uint256) returns (bool)"
  ];
  const ABI_PROTO = [
    "function provideHelp(uint256 _ph, address _sp)",
    "function recommit1()",
    "function recommit2()",
    "function loh(string _h, string _msg)",
    "function skipLoh()",
    "function skipCooldown()",
    "function skipAll()",
    "function reactivate()",
    "function buyPass()",
    "function buyWeekPass()",
    "function supportProtocol(uint256 _amount)",
    "function submitTask(string _payload)",
    "function tipTask(uint32 _taskId)",
    "function buyAd(uint8 _p, string _text, string _url)",
    "function joinComp()",
    "function claimPrize()",
    "function claimManager()",
    "function claimBridge()",
    "function sweepVault()",
    "function setAuditor(address _a)",
    "function setVerifier(address _v, bool _on)",
    "function removeAd(uint32 _adId)",
    "function verifyTask(uint32 _id, bool _ok, string _fb)",
    "function startComp((uint8 mode,bool freeEntry,uint32 maxWinners,uint32 targetDirects,uint128 targetTeamVol,uint32 targetPromos,uint128 firstPrize,uint128 secondPrize,uint128 thirdPrize,uint40 endsAt) _cfg)",
    "function endComp()",
    "function getSingleLineMarketplace(uint256 _lim, address _w, uint32 _cid) view returns ((uint32 cardId,uint8 round,uint8 memberRank,uint32 memberCircles,address wallet,uint96 phAmount,uint96 paidIn,uint96 targetGh,uint96 receivedGh,uint128 memberTotalPh,uint128 memberTotalGh)[])",
    "function getDashboardSnapshot(address _u) view returns ((uint256 totalVolume,uint32 liveCardId,uint32 tailCardId,uint32 cardsCleared,uint32 totalMembers,uint32 totalCircles,uint32 totalManagers,uint256 minAllowedPh,uint256 unlockedMaxPh,uint256 bridgeRemaining,uint40 bridgeNextAt,uint256 currentRecommitBps,uint256 lastActivityTime,bool safetyNetActivated,address opsWallet,address auditorWallet,uint8 roleCode,uint8 recStreak,(address sponsor,bool registered,bool pendingLoh,bool freeCdReady,uint8 rank,uint8 circleRound,uint8 taskStrikes,uint8 fastStreak,uint32 activeCardRef,uint32 completedCircles,uint32 directs,uint32 verifiedPromos,uint40 cooldownUntil,uint40 greenLightUntil,uint40 readySince,uint40 lastTaskAt,uint96 circlePh,uint96 parityPh) member,(uint128 teamVolume,uint128 totalPhPaid,uint128 totalGhReceived,uint128 totalReferralEarned,uint128 bridgeClaimed,uint40 lastManagerClaimAt,uint40 lastGradAt) accounting,bool isCoordinator))"
  ];
  const ABI_VAULT = [
    "function getVaultBundle(address _u, uint256 _pLim, uint256 _aLim) view returns ((uint256 burnerReady,uint256 stream1RelayAndFees,uint256 stream2Matrix,uint256 stream3Loh,uint256 stream4PassesTips,uint256 totalElasticPaid,uint256 bridgePool,uint256 compPool,uint256 compEscrow,uint256 mgrPool,uint256 safetyReserve,uint32 totalPromos,uint32 totalAds) ov, bool locked, (uint32 roundId,bool active,uint8 mode,bool freeEntry,uint32 maxWinners,uint32 targetDirects,uint128 targetTeamVol,uint32 targetPromos,uint128 totalPot,uint128 paidPot,uint128 prize1,uint128 prize2,uint128 prize3,address winner1,address winner2,address winner3,uint32 winnersCount,uint32 claimedCount,uint32 entrants,uint40 endsAt) compRound, (uint32 roundId,bool entered,bool claimed,uint32 baselineDirects,uint128 baselineTeamVol,uint32 baselinePromos,uint32 winRank) compProg, (uint32 id,address author,address verifier,string url,uint32 tipsCount,uint8 status,uint40 submittedAt)[] promos, (uint32 id,address author,string text,string url,uint40 expiresAt,bool active)[] ads)"
  ];
  let readProv = null, browserProv = null, signer = null, userAddr = "";
  let selectedPh = 20, snap = null, vBundle = null, market = [], myCards = [];
  let prevLiveId = 0, adIdx = 0, canvasMode = "CERT", eipProviders = {};
  const $ = (id) => document.getElementById(id);
  const shortA = (a) => (!a || a === ZERO_ADDR) ? "None" : `${a.slice(0, 6)}...${a.slice(-4)}`;
  const fmt = (v, d = 2) => Number(ethers.formatUnits(v || 0n, 18)).toFixed(d);
  const fmtInt = (v) => Math.floor(Number(ethers.formatUnits(v || 0n, 18))).toString();
  window.addEventListener("eip6963:announceProvider", (e) => {
    const info = e.detail?.info || {};
    const nm = (info.name || info.rdns || "").toLowerCase();
    if (nm.includes("metamask")) eipProviders.metamask = e.detail.provider;
    if (nm.includes("trust")) eipProviders.trust = e.detail.provider;
    if (nm.includes("tokenpocket")) eipProviders.tokenpocket = e.detail.provider;
    if (nm.includes("safepal")) eipProviders.safepal = e.detail.provider;
    if (nm.includes("okx")) eipProviders.okx = e.detail.provider;
    if (nm.includes("binance")) eipProviders.binance = e.detail.provider;
  });
  window.dispatchEvent(new Event("eip6963:requestProvider"));
  function showOkAlert(msg, title = "Notice") {
    $("okAlertTitle").textContent = title;
    $("okAlertMsg").textContent = msg;
    $("okAlertModal").classList.remove("hidden");
  }
  function rankSvg(r) {
    const n = Number(r || 0);
    if (n === 3) return `<span class="rank-ico" title="Manager"><svg viewBox="0 0 24 24" width="16" height="16" fill="#ffd166"><path d="M3 18h18v2H3v-2zm0-2l2-9 5 4 2-6 2 6 5-4 2 9H3z"/></svg></span>`;
    if (n === 2) return `<span class="rank-ico" title="Leader"><svg viewBox="0 0 24 24" width="16" height="16" fill="#00ffa3"><path d="M12 2l2.9 6.1L22 9.2l-5 4.8 1.2 6.9L12 17.7 5.8 20.9 7 14 2 9.2l7.1-1.1L12 2z"/></svg></span>`;
    if (n === 1) return `<span class="rank-ico" title="Guider"><svg viewBox="0 0 24 24" width="16" height="16" fill="#00d4ff"><path d="M12 2L4 5v6.1c0 5.1 3.4 9.8 8 10.9 4.6-1.1 8-5.8 8-10.9V5l-8-3zm-1 14l-3.5-3.5 1.4-1.4 2.1 2.1 4.6-4.6 1.4 1.4L11 16z"/></svg></span>`;
    return `<span class="rank-ico" title="Member"><svg viewBox="0 0 24 24" width="15" height="15" fill="#7f9ba6"><path d="M12 12c2.7 0 4.8-2.1 4.8-4.8S14.7 2.4 12 2.4 7.2 4.5 7.2 7.2 9.3 12 12 12zm0 2.4c-3.2 0-9.6 1.6-9.6 4.8v2.4h19.2v-2.4c0-3.2-6.4-4.8-9.6-4.8z"/></svg></span>`;
  }
  function rankName(r) { return ["Member", "Guider", "Leader", "Manager"][Number(r || 0)] || "Member"; }
  function copyBtnHtml(addr) {
    if (!addr || addr === ZERO_ADDR) return "";
    return `<button class="copy-ico" data-copy="${addr}" title="Copy ${addr}">⧉</button>`;
  }
  async function doCopy(txt, btn) {
    try {
      await navigator.clipboard.writeText(txt);
      if (btn) {
        const old = btn.textContent;
        btn.textContent = "✓";
        btn.classList.add("copied");
        setTimeout(() => { btn.textContent = old; btn.classList.remove("copied"); }, 1100);
      }
    } catch (_) {}
  }
  function tgNotify(payload) {
    const savedTg = userAddr ? (localStorage.getItem("ghm_tg_" + userAddr.toLowerCase()) || "") : "";
    fetch("/api/telegram", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chatId: savedTg, ...payload })
    }).catch(() => {});
  }
  function openPledge(readOnly) {
    const cb = $("pledgeCheckbox"), wrap = $("pledgeCheckWrap"), x = $("pledgeCloseX"), btn = $("pledgeActionBtn");
    if (readOnly) {
      wrap.classList.add("hidden");
      x.classList.remove("hidden");
      btn.disabled = false;
      btn.textContent = "Close Pledge";
      btn.dataset.mode = "close";
    } else {
      wrap.classList.remove("hidden");
      x.classList.add("hidden");
      cb.checked = false;
      btn.disabled = true;
      btn.textContent = "Agree & Continue";
      btn.dataset.mode = "agree";
    }
    $("pledgeModal").classList.remove("hidden");
  }
  function checkPledgeForWallet(addr) {
    if (!addr) return;
    const k = "ghm21_v3_pledge_" + addr.toLowerCase();
    if (!localStorage.getItem(k)) openPledge(false);
  }
  function checkPrivateRemovalNotice(addr) {
    if (!addr) return;
    const k = "ghm_ad_rej_" + addr.toLowerCase();
    const msg = localStorage.getItem(k);
    if (msg) {
      localStorage.removeItem(k);
      showOkAlert(msg, "Spotlight Ad Removed");
    }
  }
  async function getFastProvider() {
    if (readProv) return readProv;
    const tries = RPCS.map((u) => new Promise(async (resolve, reject) => {
      try {
        const p = new ethers.JsonRpcProvider(u, CHAIN_ID, { staticNetwork: true });
        await p.getBlockNumber();
        resolve(p);
      } catch (e) { reject(e); }
    }));
    readProv = await Promise.any(tries).catch(() => new ethers.JsonRpcProvider(RPCS[0], CHAIN_ID, { staticNetwork: true }));
    return readProv;
  }
  function detectProvider(kind) {
    const w = window;
    if (eipProviders[kind]) return eipProviders[kind];
    if (kind === "tokenpocket" && (w.tokenpocket?.ethereum || w.ethereum?.isTokenPocket)) return w.tokenpocket?.ethereum || w.ethereum;
    if (kind === "trust" && (w.trustwallet || w.ethereum?.isTrust)) return w.trustwallet || w.ethereum;
    if (kind === "safepal" && (w.safepalProvider || w.ethereum?.isSafePal)) return w.safepalProvider || w.ethereum;
    if (kind === "okx" && (w.okxwallet || w.ethereum?.isOKExWallet)) return w.okxwallet || w.ethereum;
    if (kind === "binance" && (w.BinanceChain || w.ethereum?.isBinance)) return w.BinanceChain || w.ethereum;
    if (kind === "imtoken" && (w.imToken || w.ethereum?.isImToken)) return w.imToken || w.ethereum;
    return w.ethereum || null;
  }
  function openMobileDeepLink(kind) {
    const url = window.location.href;
    const clean = url.replace(/^https?:\/\//, "");
    const enc = encodeURIComponent(url);
    const map = {
      metamask: `https://metamask.app.link/dapp/${clean}`,
      trust: `https://link.trustwallet.com/open_url?coin_id=20000714&url=${enc}`,
      tokenpocket: `tpoutside://open?param=${encodeURIComponent(JSON.stringify({ url, chain: "BSC", source: "GHM21" }))}`,
      okx: `okx://wallet/dapp/url?dappUrl=${enc}`,
      imtoken: `imtokenv2://navigate/DappView?url=${enc}`,
      safepal: `https://link.safepal.io/dapp?url=${enc}`
    };
    if (map[kind] && /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)) {
      window.location.href = map[kind];
      return true;
    }
    return false;
  }
  async function connectWallet(kind) {
    const raw = detectProvider(kind);
    if (!raw) {
      if (openMobileDeepLink(kind)) return;
      return showOkAlert("Wallet extension not detected in this browser. Open inside your Web3 wallet browser or install the extension.");
    }
    try {
      await raw.request({ method: "eth_requestAccounts" });
      try {
        await raw.request({ method: "wallet_switchEthereumChain", params: [{ chainId: CHAIN_HEX }] });
      } catch (swErr) {
        if (swErr.code === 4902) {
          await raw.request({
            method: "wallet_addEthereumChain",
            params: [{
              chainId: CHAIN_HEX,
              chainName: "BNB Smart Chain Testnet",
              nativeCurrency: { name: "tBNB", symbol: "tBNB", decimals: 18 },
              rpcUrls: RPCS,
              blockExplorerUrls: ["https://testnet.bscscan.com"]
            }]
          });
        }
      }
      browserProv = new ethers.BrowserProvider(raw);
      signer = await browserProv.getSigner();
      userAddr = await signer.getAddress();
      localStorage.setItem("ghm_last_wallet", kind);
      $("walLabel").textContent = shortA(userAddr);
      $("walDot").classList.add("live");
      $("disconnectRow").classList.remove("hidden");
      $("walletModal").classList.add("hidden");
      $("tgInput").value = localStorage.getItem("ghm_tg_" + userAddr.toLowerCase()) || "";
      checkPledgeForWallet(userAddr);
      checkPrivateRemovalNotice(userAddr);
      await refreshAll();
    } catch (e) {
      showOkAlert(parseErr(e));
    }
  }
  function parseErr(e) {
    const s = String(e?.shortMessage || e?.reason || e?.message || "Transaction cancelled");
    if (s.includes("user rejected") || s.includes("ACTION_REJECTED")) return "Transaction cancelled in wallet.";
    if (s.includes("insufficient funds")) return "Insufficient tBNB for network gas fee.";
    if (s.includes("Allowance") || s.includes("Bal")) return "Insufficient USDT balance or allowance.";
    return "Action unavailable right now. Check your USDT balance, cooldown, or pending LOH.";
  }
  async function ensureApprove(needWei) {
    const token = new ethers.Contract(ADDR_USDT, ABI_ERC20, signer);
    const bal = await token.balanceOf(userAddr);
    if (bal < needWei) throw new Error("Bal");
    const cur = await token.allowance(userAddr, ADDR_PROTO);
    if (cur < needWei) {
      const txA = await token.approve(ADDR_PROTO, ethers.MaxUint256);
      await txA.wait();
    }
  }
  async function runTx(btn, needUsdtWei, fn, afterOk) {
    if (!signer || !userAddr) { $("walletModal").classList.remove("hidden"); return; }
    const oldTxt = btn ? btn.textContent : "";
    try {
      if (btn) { btn.disabled = true; btn.textContent = "Confirming..."; }
      if (needUsdtWei > 0n) await ensureApprove(needUsdtWei);
      const proto = new ethers.Contract(ADDR_PROTO, ABI_PROTO, signer);
      const tx = await fn(proto);
      if (btn) btn.textContent = "Syncing...";
      const rc = await tx.wait();
      await refreshAll();
      if (afterOk) afterOk(rc);
    } catch (e) {
      showOkAlert(parseErr(e));
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = oldTxt; }
    }
  }
  function getSponsorParam() {
    const q = new URLSearchParams(window.location.search).get("ref");
    if (q && ethers.isAddress(q)) localStorage.setItem("ghm_ref", q);
    const saved = localStorage.getItem("ghm_ref");
    return (saved && ethers.isAddress(saved)) ? saved : ZERO_ADDR;
  }
  function hydrateCache() {
    try {
      const c = JSON.parse(localStorage.getItem("ghm_v29_cache") || "null");
      if (!c) return;
      $("stVol").textContent = "$" + c.vol;
      $("stVault").textContent = "$" + c.vault;
      $("stMembers").textContent = c.mem;
      $("bufText").textContent = `$${c.vault} Ready • 100% 1-Hit Clear`;
    } catch (_) {}
  }
  async function refreshAll() {
    try {
      const p = await getFastProvider();
      const proto = new ethers.Contract(ADDR_PROTO, ABI_PROTO, p);
      const vault = new ethers.Contract(ADDR_VAULT, ABI_VAULT, p);
      const usdt  = new ethers.Contract(ADDR_USDT, ABI_ERC20, p);
      const who = userAddr || ZERO_ADDR;
      const [s, mkt, vb, pBal, mine] = await Promise.all([
        proto.getDashboardSnapshot(who),
        proto.getSingleLineMarketplace(35, ZERO_ADDR, 0),
        vault.getVaultBundle(who, 30, 12),
        usdt.balanceOf(ADDR_PROTO),
        userAddr ? proto.getSingleLineMarketplace(15, userAddr, 0) : Promise.resolve([])
      ]);
      snap = s; market = mkt; vBundle = vb; myCards = mine;
      renderUI(pBal);
      const bnbEl = $("stBnbSync");
      bnbEl.classList.add("bnb-flash");
      setTimeout(() => bnbEl.classList.remove("bnb-flash"), 380);
      localStorage.setItem("ghm_v29_cache", JSON.stringify({
        vol: fmt(s.totalVolume),
        vault: fmt(vb.ov.burnerReady),
        mem: String(s.totalMembers)
      }));
      tgNotify({
        action: "SYNC_PULSE",
        members: Number(s.totalMembers),
        volume: Math.floor(Number(ethers.formatUnits(s.totalVolume, 18))),
        circles: Number(s.totalCircles),
        wallet: userAddr,
        rank: userAddr ? Number(s.member.rank) : 0
      });
    } catch (_) {}
  }
  function renderUI(protoUsdtBal) {
    if (!snap || !vBundle) return;
    const ov = vBundle.ov;
    const vReady = fmt(ov.burnerReady);
    $("stVol").textContent = "$" + fmt(snap.totalVolume);
    $("stVault").textContent = "$" + vReady;
    $("stMembers").textContent = String(snap.totalMembers);
    $("bufText").textContent = `$${vReady} Ready • 100% 1-Hit Clear`;
    const ageMin = Math.max(0, Math.floor((Date.now() / 1000 - Number(snap.lastActivityTime)) / 60));
    $("stAge").textContent = ageMin < 120 ? `${ageMin}m` : `${Math.floor(ageMin / 60)}h`;
    const maxPh = Number(fmtInt(snap.unlockedMaxPh));
    $("capPill").textContent = `+40% • $20–$${maxPh}`;
    const liveNum = Number(snap.liveCardId);
    $("liveCardNum").textContent = String(liveNum);
    if (prevLiveId > 0 && liveNum !== prevLiveId) {
      $("phCardBox").classList.remove("card-flash");
      void $("phCardBox").offsetWidth;
      $("phCardBox").classList.add("card-flash");
    }
    prevLiveId = liveNum;
    const head = market[0];
    if (head && Number(head.cardId) === liveNum && head.targetGh > head.receivedGh) {
      const seek = head.targetGh - head.receivedGh;
      $("liveCardLeft").innerHTML =
        `<span class="cid-pill">#${head.cardId}</span>` +
        `${rankSvg(head.memberRank)}` +
        `<span class="addr-txt em">${shortA(head.wallet)}</span>` +
        `${copyBtnHtml(head.wallet)}` +
        `<span class="meta-txt">PH:$${fmtInt(head.phAmount)} • GH:$${fmtInt(head.memberTotalGh)}</span>`;
      $("liveCardRight").textContent = `Seeking: $${fmt(seek)}`;
    } else if (liveNum === 1) {
      $("liveCardLeft").innerHTML = `<span class="cid-pill">#1</span><span class="addr-txt em">Genesis Vault Seed</span>`;
      $("liveCardRight").textContent = `Open 1:1`;
    } else {
      $("liveCardLeft").innerHTML = `<span class="cid-pill">#${liveNum}</span><span class="addr-txt cy">Next Turn Open</span>`;
      $("liveCardRight").textContent = `Ready 1:1`;
    }
    renderCompleted();
    renderDock();
    renderAds();
    renderVaultAndModals(protoUsdtBal);
  }
  function renderCompleted() {
    const q = ($("searchCardInput").value || "").trim().toLowerCase();
    const rows = market.slice(1).filter((c) => {
      if (!q) return true;
      return String(c.cardId) === q.replace("#", "") || c.wallet.toLowerCase().includes(q);
    });
    $("completedList").innerHTML = rows.map((c) => {
      const isSeed = c.wallet.toLowerCase() === ADDR_VAULT.toLowerCase();
      const mine = userAddr && c.wallet.toLowerCase() === userAddr.toLowerCase();
      if (isSeed) {
        return `<div class="comp-row"><div class="card-left"><span class="cid-muted">#1</span><span class="addr-txt cy">Vault Seed</span><span class="meta-txt">+$${fmt(c.receivedGh)} to Vault</span></div><strong class="txt">+$${fmt(c.receivedGh)} ↗</strong></div>`;
      }
      return `<div class="comp-row ${mine ? "mine-row" : ""}">` +
        `<div class="card-left"><span class="cid-muted">#${c.cardId}</span>${rankSvg(c.memberRank)}<span class="addr-txt ${mine ? "em" : ""}">${shortA(c.wallet)}</span>${copyBtnHtml(c.wallet)}<span class="meta-txt">PH:$${fmtInt(c.phAmount)} • GH:$${fmtInt(c.memberTotalGh)}</span></div>` +
        `<strong>+$${fmt(c.receivedGh)} ↗</strong></div>`;
    }).join("") || `<div class="muted-note">No completed cards yet.</div>`;
  }
  function renderDock() {
    const btn = $("mainActionBtn"), subL = $("dockSubLeft"), subR = $("dockSubRight");
    subR.textContent = ""; subR.onclick = null;
    if (!userAddr || !snap) {
      btn.disabled = false; btn.textContent = "Provide Help"; btn.dataset.act = "PH";
      subL.textContent = `15% Instant Rebate (+$${(selectedPh * 0.15).toFixed(2)}) • 1:1 Single Line`;
      return;
    }
    const m = snap.member;
    const nowSec = Math.floor(Date.now() / 1000);
    const activeRef = Number(m.activeCardRef);
    if (activeRef > 0) {
      btn.disabled = true; btn.textContent = `Card #${activeRef} Live`; btn.dataset.act = "WAIT";
      const ahead = Math.max(0, activeRef - Number(snap.liveCardId));
      subL.textContent = ahead === 0 ? `Card #${activeRef} at #1 • Clears 100% in 1 hit` : `Card #${activeRef} in Line (${ahead} ahead)`;
      return;
    }
    if (m.pendingLoh) {
      btn.disabled = false; btn.textContent = "LOH / Skip"; btn.dataset.act = "OPEN_LOH";
      const lastCard = myCards[0];
      const paidAmt = lastCard ? fmt(lastCard.receivedGh) : "0.00";
      subL.innerHTML = `Paid <strong class="em">+$${paidAmt}</strong> • Post LOH ($0)`;
      subR.textContent = "Skip All $1.50";
      subR.onclick = () => runTx(null, ethers.parseUnits("1.5", 18), (p) => p.skipAll());
      if (!$("lohText").value) $("lohText").value = `Received my $${paidAmt} USDT GHM21 payout! Code is Law!`;
      return;
    }
    if (Number(m.cooldownUntil) > nowSec) {
      const remM = Math.ceil((Number(m.cooldownUntil) - nowSec) / 60);
      btn.disabled = false; btn.textContent = `Skip Wait ($1)`; btn.dataset.act = "SKIP_CD";
      subL.textContent = `Cooldown: ${remM}m remaining`;
      return;
    }
    const rnd = Number(m.circleRound);
    if (rnd === 1 || rnd === 2) {
      const anc = Math.max(Number(m.cooldownUntil), Number(m.readySince));
      if (Number(m.readySince) > 0 && nowSec > anc + 72 * 3600) {
        btn.disabled = false; btn.textContent = "Reactivate ($1)"; btn.dataset.act = "REACTIVATE";
        subL.textContent = "72h Circle Idle — Reactivate for $1.00";
        return;
      }
      const pay = (Number(ethers.formatUnits(m.circlePh, 18)) * 0.54).toFixed(2);
      btn.disabled = false; btn.textContent = `Recommit R${rnd + 1} ($${pay})`;
      btn.dataset.act = rnd === 1 ? "REC1" : "REC2";
      btn.dataset.wei = ( (BigInt(m.circlePh) / 2n) * 108n / 100n ).toString();
      subL.textContent = `Round ${rnd + 1}/3 • Seeks $${(Number(ethers.formatUnits(m.circlePh, 18)) * 0.70).toFixed(2)}`;
      return;
    }
    btn.disabled = false; btn.textContent = `Provide Help ($${selectedPh})`; btn.dataset.act = "PH";
    subL.textContent = `15% Instant Rebate (+$${(selectedPh * 0.15).toFixed(2)} back now)${m.freeCdReady ? " • ⚡ Streak Shield Ready" : ""}`;
  }
  function renderAds() {
    const ads = vBundle?.ads || [];
    if (!ads.length) return;
    const pick = ads[adIdx % ads.length];
    adIdx++;
    $("adLink").textContent = pick.text + " ↗";
    $("adLink").href = pick.url;
  }
  function renderVaultAndModals(protoUsdtBal) {
    const ov = vBundle.ov, m = snap.member, ac = snap.accounting;
    const nowSec = Math.floor(Date.now() / 1000);
    $("vProtoZero").textContent = `$${fmt(protoUsdtBal)} USDT ✓ (Verified Zero-Balance)`;
    $("vBurner").textContent = "$" + fmt(ov.burnerReady);
    $("vMgr").textContent = "$" + fmt(ov.mgrPool);
    $("vCompBrg").textContent = `$${fmt(ov.compPool)} / $${fmt(ov.bridgePool)}`;
    const glRem = Number(m.greenLightUntil) - nowSec;
    $("dGreenStatus").textContent = glRem > 0 ? `ACTIVE ✓ (${Math.ceil(glRem / 3600)}h)` : "EXPIRED";
    const capMax = (Number(ethers.formatUnits(ac.totalPhPaid, 18)) * 2.5).toFixed(2);
    const capUsed = (Number(ethers.formatUnits(ac.totalGhReceived + ac.totalReferralEarned, 18))).toFixed(2);
    $("dCapStatus").textContent = `$${capUsed} / $${capMax}`;
    $("dCircle").textContent = Number(m.circleRound) > 0 ? `R${m.circleRound}/3 ($${fmtInt(m.circlePh)})` : `Idle (${m.completedCircles} done)`;
    $("dPhGh").textContent = `$${fmt(ac.totalPhPaid)} / $${fmt(ac.totalGhReceived)}`;
    $("dRank").textContent = `${rankName(m.rank)} • Streak ${m.fastStreak}/3`;
    $("btnSkipCd").classList.toggle("hidden", !(Number(m.cooldownUntil) > nowSec && !m.pendingLoh));
    $("btnClaimMgr").classList.toggle("hidden", Number(m.rank) !== 3);
    if (snap.bridgeRemaining > 0n) {
      $("bridgeBox").classList.remove("hidden");
      $("dBridgeInfo").textContent = `Remaining: $${fmt(snap.bridgeRemaining)} • Pool: $${fmt(ov.bridgePool)}`;
    } else {
      $("bridgeBox").classList.add("hidden");
    }
    $("myCardsList").innerHTML = myCards.map((c) =>
      `<div class="mini-item"><span>#${c.cardId} • R${c.round}/3 • PH $${fmtInt(c.phAmount)}</span><strong class="em">$${fmt(c.receivedGh)} / $${fmt(c.targetGh)}</strong></div>`
    ).join("") || `<div class="muted-note">No cards yet.</div>`;
    $("tSponsor").textContent = shortA(m.sponsor);
    $("copySponsorBtn").dataset.copy = m.sponsor;
    $("tDirects").textContent = String(m.directs);
    $("tVol").textContent = "$" + fmt(ac.teamVolume);
    $("tEarned").textContent = "$" + fmt(ac.totalReferralEarned);
    $("refLinkInput").value = userAddr ? `${window.location.origin}${window.location.pathname}?ref=${userAddr}` : "Connect wallet for referral link";
    $("promoFeedList").innerHTML = (vBundle.promos || []).map((p) => {
      const [u, note] = String(p.url).split("|");
      return `<div class="mini-item"><div><strong>#${p.id}</strong> <span class="mono">${shortA(p.author)}</span> ${copyBtnHtml(p.author)} <a href="${u}" target="_blank" rel="noopener" class="cy small-lnk">View ↗</a>${note ? `<div class="muted-note">${note}</div>` : ""}</div>` +
        `<button class="btn-chip" data-tip="${p.id}">Tip $1 (${p.tipsCount})</button></div>`;
    }).join("") || `<div class="muted-note">No community tasks yet.</div>`;
    const cr = vBundle.compRound, cp = vBundle.compProg;
    if (cr.active) {
      $("compBody").innerHTML = `<strong>Round #${cr.roundId} (${["3-Spot Podium","Top N","Unlimited Split"][Number(cr.mode)]})</strong>` +
        `<p class="muted-note mt-6">Pot: $${fmt(cr.totalPot)} • Goals: ${cr.targetDirects} Directs, $${fmtInt(cr.targetTeamVol)} Vol, ${cr.targetPromos} Tasks • Qualifiers: ${cr.winnersCount}</p>`;
      $("btnJoinComp").classList.toggle("hidden", cp.roundId === cr.roundId && cp.entered);
      $("btnJoinComp").textContent = cr.freeEntry ? "Join Competition ($0 Free)" : "Join Competition ($2 Ticket)";
      $("btnClaimComp").classList.toggle("hidden", !(cp.roundId === cr.roundId && Number(cp.winRank) > 0 && !cp.claimed));
    } else {
      $("compBody").innerHTML = `<span class="muted-note">No active competition round right now. Pool ready: $${fmt(ov.compPool)}</span>`;
      $("btnJoinComp").classList.add("hidden"); $("btnClaimComp").classList.add("hidden");
    }
    const rc = Number(snap.roleCode);
    const roleBtn = $("roleNavBtn");
    roleBtn.classList.toggle("hidden", rc === 0);
    if (rc > 0) {
      roleBtn.textContent = rc === 3 ? "Ops Monitor" : (rc === 2 ? "Auditor" : "Task Desk");
      $("monitorTitle").textContent = roleBtn.textContent.toUpperCase();
      $("opsOnlySection").classList.toggle("hidden", rc < 3);
      $("auditorCompSection").classList.toggle("hidden", rc < 2);
      $("auditorAdsSection").classList.toggle("hidden", rc < 2);
      $("adminAdsList").innerHTML = (vBundle.ads || []).map((a) =>
        `<div class="mini-item"><span>#${a.id} ${shortA(a.author)} ${copyBtnHtml(a.author)} — ${a.text}</span><button class="btn-chip" data-remad="${a.id}" data-adauthor="${a.author}">✕ Remove</button></div>`
      ).join("") || `<div class="muted-note">No active ads.</div>`;
      $("adminTasksList").innerHTML = (vBundle.promos || []).filter((p) => Number(p.status) <= 1).map((p) => {
        const [u] = String(p.url).split("|");
        return `<div class="mini-item"><span>#${p.id} ${shortA(p.author)} ${copyBtnHtml(p.author)} <a href="${u}" target="_blank" class="cy small-lnk">Link ↗</a></span>` +
          `<div><button class="btn-chip em-border" data-vtask="${p.id}" data-vok="1">✓</button> <button class="btn-chip" data-vtask="${p.id}" data-vok="0">✕</button></div></div>`;
      }).join("") || `<div class="muted-note">All tasks reviewed.</div>`;
    }
  }
  function compressImg(file) {
    return new Promise((resolve, reject) => {
      const rd = new FileReader();
      rd.onload = () => {
        const im = new Image();
        im.onload = () => {
          const c = document.createElement("canvas");
          const sc = Math.min(1, 960 / Math.max(im.width, im.height));
          c.width = Math.round(im.width * sc); c.height = Math.round(im.height * sc);
          c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
          resolve(c.toDataURL("image/jpeg", 0.78));
        };
        im.onerror = reject;
        im.src = rd.result;
      };
      rd.onerror = reject;
      rd.readAsDataURL(file);
    });
  }
  function drawCanvasCard() {
    const cv = $("ghmCanvas"), ctx = cv.getContext("2d");
    ctx.fillStyle = "#061116"; ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.strokeStyle = "#00ffa3"; ctx.lineWidth = 5; ctx.strokeRect(24, 24, cv.width - 48, cv.height - 48);
    ctx.strokeStyle = "rgba(0,212,255,0.35)"; ctx.lineWidth = 2; ctx.strokeRect(40, 40, cv.width - 80, cv.height - 80);
    const nm = ($("certHolderName").value || shortA(userAddr || ZERO_ADDR)).toUpperCase();
    const m = snap?.member, ac = snap?.accounting;
    ctx.fillStyle = "#00ffa3"; ctx.font = "bold 30px monospace";
    ctx.fillText("GHM21 DECENTRALIZED P2P PROTOCOL", 76, 110);
    if (canvasMode === "CERT") {
      ctx.fillStyle = "#ffffff"; ctx.font = "bold 46px sans-serif";
      ctx.fillText("WEB3 LEADERSHIP CERTIFICATE", 76, 185);
      ctx.fillStyle = "#00d4ff"; ctx.font = "bold 36px sans-serif";
      ctx.fillText(`${nm}  •  ${rankName(m?.rank).toUpperCase()}`, 76, 265);
      ctx.fillStyle = "#cfe3e8"; ctx.font = "26px monospace";
      ctx.fillText(`Wallet: ${userAddr || "Not Connected"}`, 76, 340);
      ctx.fillText(`Completed Circles: ${m?.completedCircles || 0}   |   Directs: ${m?.directs || 0}`, 76, 395);
      ctx.fillText(`Total Received: $${ac ? fmt(ac.totalGhReceived + ac.totalReferralEarned) : "0.00"} USDT`, 76, 450);
    } else {
      const last = myCards[0];
      const paid = last ? fmt(last.receivedGh) : (ac ? fmt(ac.totalGhReceived) : "0.00");
      ctx.fillStyle = "#ffd166"; ctx.font = "bold 44px sans-serif";
      ctx.fillText("VERIFIED 1:1 PAYOUT RECEIPT", 76, 185);
      ctx.fillStyle = "#00ffa3"; ctx.font = "bold 68px monospace";
      ctx.fillText(`+$${paid} USDT PAID`, 76, 285);
      ctx.fillStyle = "#ffffff"; ctx.font = "bold 30px sans-serif";
      ctx.fillText(`Recipient: ${nm} (${rankName(m?.rank)})`, 76, 360);
      ctx.fillStyle = "#cfe3e8"; ctx.font = "24px monospace";
      ctx.fillText(`Wallet: ${userAddr || ZERO_ADDR}`, 76, 415);
      ctx.fillText(`Zero-Balance Contract: ${ADDR_PROTO}`, 76, 460);
    }
    ctx.fillStyle = "#00ffa3"; ctx.font = "22px monospace";
    const refUrl = userAddr ? `${window.location.origin}/?ref=${userAddr}` : window.location.origin;
    ctx.fillText(`Join 1:1 Single Line: ${refUrl}`, 76, 675);
  }
  document.addEventListener("DOMContentLoaded", () => {
    getSponsorParam();
    hydrateCache();
    refreshAll();
    setInterval(refreshAll, 9000);
    ["metamask","trust","tokenpocket","safepal","okx","binance","imtoken"].forEach((k) => {
      const el = $("det_" + k);
      if (el && detectProvider(k)) el.textContent = "Detected";
    });
    const lastW = localStorage.getItem("ghm_last_wallet");
    if (lastW && detectProvider(lastW)) connectWallet(lastW);
    document.body.addEventListener("click", (e) => {
      const cp = e.target.closest("[data-copy]");
      if (cp) { doCopy(cp.dataset.copy, cp); return; }
      const md = e.target.closest("[data-modal]");
      if (md) { $(md.dataset.modal).classList.remove("hidden"); return; }
      const cl = e.target.closest("[data-close]");
      if (cl) { $(cl.dataset.close).classList.add("hidden"); return; }
      const wo = e.target.closest("[data-wallet]");
      if (wo) { connectWallet(wo.dataset.wallet); return; }
      const tip = e.target.closest("[data-tip]");
      if (tip) { runTx(tip, ethers.parseUnits("1", 18), (p) => p.tipTask(Number(tip.dataset.tip))); return; }
      const remAd = e.target.closest("[data-remad]");
      if (remAd) {
        const adId = Number(remAd.dataset.remad);
        const author = remAd.dataset.adauthor;
        const reason = prompt("Reason for removing Spotlight Ad (sent privately to advertiser):", "Broken or non-compliant link") || "Moderation policy";
        runTx(remAd, 0n, (p) => p.removeAd(adId), () => {
          localStorage.setItem("ghm_ad_rej_" + String(author).toLowerCase(), `Your Spotlight Ad #${adId} was removed. Reason: ${reason}`);
          tgNotify({ action: "AD_REJECTED", adId, author, reason });
        });
        return;
      }
      const vt = e.target.closest("[data-vtask]");
      if (vt) {
        const id = Number(vt.dataset.vtask), ok = vt.dataset.vok === "1";
        runTx(vt, 0n, (p) => p.verifyTask(id, ok, ok ? "ok" : "revoked"));
      }
    });
    $("walletBtn").onclick = () => $("walletModal").classList.remove("hidden");
    $("disconnectBtn").onclick = () => {
      signer = null; userAddr = ""; localStorage.removeItem("ghm_last_wallet");
      $("walLabel").textContent = "Connect Wallet"; $("walDot").classList.remove("live");
      $("disconnectRow").classList.add("hidden"); $("walletModal").classList.add("hidden");
      refreshAll();
    };
    $("okAlertBtn").onclick = () => $("okAlertModal").classList.add("hidden");
    $("pledgeCheckbox").onchange = (e) => { $("pledgeActionBtn").disabled = !e.target.checked; };
    $("pledgeCloseX").onclick = () => $("pledgeModal").classList.add("hidden");
    $("pledgeActionBtn").onclick = () => {
      if ($("pledgeActionBtn").dataset.mode === "agree" && userAddr) {
        localStorage.setItem("ghm21_v3_pledge_" + userAddr.toLowerCase(), "1");
      }
      $("pledgeModal").classList.add("hidden");
    };
    $("viewPledgeFromRules").onclick = () => openPledge(true);
    document.querySelectorAll(".preset-btn").forEach((b) => {
      b.onclick = () => {
        document.querySelectorAll(".preset-btn").forEach((x) => x.classList.remove("active"));
        b.classList.add("active");
        $("customPhInput").value = "";
        selectedPh = Number(b.dataset.amt);
        renderDock();
      };
    });
    $("customPhInput").oninput = (e) => {
      const v = Number(e.target.value);
      if (v >= 20) {
        document.querySelectorAll(".preset-btn").forEach((x) => x.classList.remove("active"));
        selectedPh = Math.floor(v / 10) * 10;
        renderDock();
      }
    };
    $("searchCardInput").oninput = () => renderCompleted();
    $("openAdBtn").onclick = () => $("adModal").classList.remove("hidden");
    $("mainActionBtn").onclick = () => {
      const act = $("mainActionBtn").dataset.act || "PH";
      if (act === "OPEN_LOH") { $("lohModal").classList.remove("hidden"); return; }
      if (act === "SKIP_CD") { runTx($("mainActionBtn"), ethers.parseUnits("1", 18), (p) => p.skipCooldown()); return; }
      if (act === "REACTIVATE") { runTx($("mainActionBtn"), ethers.parseUnits("1", 18), (p) => p.reactivate()); return; }
      if (act === "REC1") { runTx($("mainActionBtn"), BigInt($("mainActionBtn").dataset.wei), (p) => p.recommit1()); return; }
      if (act === "REC2") { runTx($("mainActionBtn"), BigInt($("mainActionBtn").dataset.wei), (p) => p.recommit2()); return; }
      const wei = ethers.parseUnits(String(selectedPh), 18);
      runTx($("mainActionBtn"), wei, (p) => p.provideHelp(wei, getSponsorParam()), (rc) => {
        tgNotify({ action: "PRIVATE_ALERT", wallet: userAddr, html: `✅ <b>Provide Help Confirmed ($${selectedPh} USDT)</b>\n15% Instant Rebate sent to your wallet!\n<a href="${BSCSCAN_TX}${rc.hash}">View Tx ↗</a>` });
      });
    };
    $("btnSkipLohModal").onclick = () => runTx($("btnSkipLohModal"), ethers.parseUnits("1", 18), (p) => p.skipLoh(), () => $("lohModal").classList.add("hidden"));
    $("submitLohBtn").onclick = async () => {
      const nm = $("lohName").value.trim(), cn = $("lohCountry").value.trim(), msg = $("lohText").value.trim();
      const f = $("lohFile").files[0];
      if (!nm || !cn) return showOkAlert("Enter your name and country first.");
      if (msg.length < 6) return showOkAlert("Write a short Letter of Happiness message.");
      if (!f) return showOkAlert("Attach your fresh wallet payout POP screenshot first, or use Pay $1.00 Skip.");
      const b64 = await compressImg(f);
      const lastCard = myCards[0];
      const paidAmt = lastCard ? fmt(lastCard.receivedGh) : "0.00";
      runTx($("submitLohBtn"), 0n, (p) => p.loh(`${nm}|${cn}`, msg), () => {
        tgNotify({ action: "LOH_POST", name: nm, country: cn, amount: paidAmt, wallet: userAddr, message: msg, imageBase64: b64 });
        $("lohModal").classList.add("hidden");
      });
    };
    $("btnShareWin").onclick = () => {
      canvasMode = "RECEIPT";
      $("canvasModalTitle").textContent = "VERIFIED PAYOUT RECEIPT CARD";
      drawCanvasCard();
      $("canvasModal").classList.remove("hidden");
    };
    $("btnOpenReceipt").onclick = () => $("btnShareWin").click();
    $("btnOpenCert").onclick = () => {
      canvasMode = "CERT";
      $("canvasModalTitle").textContent = "WEB3 LEADERSHIP CERTIFICATE";
      drawCanvasCard();
      $("canvasModal").classList.remove("hidden");
    };
    $("refreshCanvasBtn").onclick = drawCanvasCard;
    $("downloadCanvasBtn").onclick = () => {
      const a = document.createElement("a");
      a.download = `GHM21-${canvasMode}.png`;
      a.href = $("ghmCanvas").toDataURL("image/png");
      a.click();
    };
    $("sendCanvasTgBtn").onclick = () => {
      const saved = userAddr ? localStorage.getItem("ghm_tg_" + userAddr.toLowerCase()) : "";
      if (!saved) return showOkAlert("Save your Telegram @username or numeric Chat ID inside My Dashboard first.");
      tgNotify({ action: "SEND_CANVAS_DM", wallet: userAddr, imageBase64: $("ghmCanvas").toDataURL("image/png"), caption: "GHM21 Official Verified Card" });
      showOkAlert("Sent directly to your linked Telegram!", "Delivered");
    };
    $("btnBuyPass24").onclick = () => runTx($("btnBuyPass24"), ethers.parseUnits("2", 18), (p) => p.buyPass());
    $("btnBuyPass7d").onclick = () => runTx($("btnBuyPass7d"), ethers.parseUnits("5", 18), (p) => p.buyWeekPass());
    $("btnSkipCd").onclick = () => runTx($("btnSkipCd"), ethers.parseUnits("1", 18), (p) => p.skipCooldown());
    $("btnReactivate").onclick = () => runTx($("btnReactivate"), ethers.parseUnits("1", 18), (p) => p.reactivate());
    $("btnClaimMgr").onclick = () => runTx($("btnClaimMgr"), 0n, (p) => p.claimManager());
    $("btnClaimBridge").onclick = () => runTx($("btnClaimBridge"), 0n, (p) => p.claimBridge());
    $("saveTgBtn").onclick = () => {
      if (!userAddr) return showOkAlert("Connect your wallet first.");
      const val = $("tgInput").value.trim();
      if (!val) return showOkAlert("Enter your Telegram @username or numeric Chat ID.");
      localStorage.setItem("ghm_tg_" + userAddr.toLowerCase(), val);
      tgNotify({ action: "BIND_TG", wallet: userAddr, chatId: val });
      showOkAlert("Telegram linked for private GHM21 Alerts!", "Saved");
    };
    $("copyRefBtn").onclick = () => doCopy($("refLinkInput").value, $("copyRefBtn"));
    $("submitTaskBtn").onclick = () => {
      const u = $("taskUrlInput").value.trim(), n = $("taskNoteInput").value.trim();
      if (!/^https?:\/\/.{8,}/i.test(u)) return showOkAlert("Paste a valid https:// social post link.");
      const payload = n ? `${u}|${n}` : u;
      runTx($("submitTaskBtn"), 0n, (p) => p.submitTask(payload), () => {
        tgNotify({ action: "TASK_POST", taskId: (vBundle?.ov?.totalPromos || 0) + 1, wallet: userAddr, url: u });
        $("taskUrlInput").value = ""; $("taskNoteInput").value = "";
      });
    };
    $("buyAdBtn").onclick = () => {
      const pl = Number($("adPlanSelect").value);
      const tx = $("adTextInput").value.trim(), ur = $("adUrlInput").value.trim();
      if (tx.length < 4) return showOkAlert("Ad headline must be at least 4 characters.");
      if (!/^https?:\/\/.{6,}/i.test(ur)) return showOkAlert("Enter a valid https:// link for your Spotlight Ad.");
      const costs = ["0.5","1","2","4","8"];
      runTx($("buyAdBtn"), ethers.parseUnits(costs[pl], 18), (p) => p.buyAd(pl, tx, ur), () => {
        tgNotify({ action: "AD_NEW", adId: vBundle?.ov?.totalAds || 0, plan: pl, text: tx, url: ur });
        $("adModal").classList.add("hidden");
      });
    };
    $("btnDonateVault").onclick = () => {
      const a = Number($("donateAmtInput").value || 0);
      if (a < 1) return showOkAlert("Minimum Vault donation is $1 USDT.");
      runTx($("btnDonateVault"), ethers.parseUnits(String(a), 18), (p) => p.supportProtocol(ethers.parseUnits(String(a), 18)), () => {
        tgNotify({ action: "PRIVATE_ALERT", kind: "WHALE_DONATION", amount: a, wallet: userAddr, html: `💎 Thank you for donating <b>$${a} USDT</b> to the GHM21 Elastic Vault!` });
      });
    };
    $("btnJoinComp").onclick = () => {
      const free = vBundle?.compRound?.freeEntry;
      runTx($("btnJoinComp"), free ? 0n : ethers.parseUnits("2", 18), (p) => p.joinComp());
    };
    $("btnClaimComp").onclick = () => runTx($("btnClaimComp"), 0n, (p) => p.claimPrize());
    $("btnAddVerifier").onclick = () => {
      const a = $("verifierAddrIn").value.trim();
      if (!ethers.isAddress(a)) return showOkAlert("Enter a valid 0x verifier address.");
      runTx($("btnAddVerifier"), 0n, (p) => p.setVerifier(a, true));
    };
    $("btnRemVerifier").onclick = () => {
      const a = $("verifierAddrIn").value.trim();
      if (!ethers.isAddress(a)) return showOkAlert("Enter a valid 0x verifier address.");
      runTx($("btnRemVerifier"), 0n, (p) => p.setVerifier(a, false));
    };
    $("btnSetAuditor").onclick = () => {
      const a = $("auditorAddrIn").value.trim() || ZERO_ADDR;
      if (!ethers.isAddress(a)) return showOkAlert("Enter a valid 0x auditor address (or 0x000... to clear).");
      runTx($("btnSetAuditor"), 0n, (p) => p.setAuditor(a));
    };
    $("btnSweepIdleMgr").onclick = () => runTx($("btnSweepIdleMgr"), 0n, (p) => p.sweepVault());
    $("btnStartComp").onclick = () => {
      const mode = Number($("cModeIn").value);
      const free = $("cFreeIn").value === "1";
      const pot = Number($("cPotIn").value || 0);
      if (pot < 1) return showOkAlert("Enter a prize pot of at least $1 USDT.");
      const dtVal = $("cEndDtIn").value;
      const endsAt = dtVal ? Math.floor(new Date(dtVal).getTime() / 1000) : (Math.floor(Date.now() / 1000) + 72 * 3600);
      const pWei = ethers.parseUnits(String(pot), 18);
      const cfg = {
        mode, freeEntry: free, maxWinners: Number($("cMaxWIn").value || 5),
        targetDirects: Number($("cDirIn").value || 0),
        targetTeamVol: ethers.parseUnits(String($("cVolIn").value || 0), 18),
        targetPromos: Number($("cPrmIn").value || 0),
        firstPrize: mode === 0 ? (pWei * 50n / 100n) : pWei,
        secondPrize: mode === 0 ? (pWei * 30n / 100n) : 0n,
        thirdPrize: mode === 0 ? (pWei * 20n / 100n) : 0n,
        endsAt
      };
      runTx($("btnStartComp"), 0n, (p) => p.startComp(cfg));
    };
    $("btnEndComp").onclick = () => runTx($("btnEndComp"), 0n, (p) => p.endComp());
  });
})();