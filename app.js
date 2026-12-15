(() => {
  const MAX_METADATA_BYTES = 1024;
  const STANDARD_FEE_RATE = 0.0033;
  const FEE_ROUTER_ADDRESS = "raMQedfvpoGgi1bGjpYc94ka5NH4UA3H7c";

  const PRESETS = {
    treasury: {
      assetType: "RLUSD",
      notional: 2500000,
      counterpartyTier: "INSTITUTIONAL",
      jurisdiction: "US",
      metadata: JSON.stringify(
        {
          rail: "IAW-ITL",
          workflow: "treasury-sweep",
          asset: "RLUSD",
          custody: "non-custodial"
        },
        null,
        2
      )
    },
    tbill: {
      assetType: "RWA",
      notional: 5000000,
      counterpartyTier: "ACCREDITED",
      jurisdiction: "US",
      metadata: JSON.stringify(
        {
          rail: "IAW-ITL",
          workflow: "tokenized-tbill-collateral",
          schema: "XLS-89",
          custody: "non-custodial"
        },
        null,
        2
      )
    },
    wealth: {
      assetType: "RWA",
      notional: 750000,
      counterpartyTier: "ACCREDITED",
      jurisdiction: "EU",
      metadata: JSON.stringify(
        {
          rail: "IAW-ITL",
          workflow: "private-wealth-distribution",
          tier: "accredited",
          custody: "non-custodial"
        },
        null,
        2
      )
    },
    failclosed: {
      assetType: "RWA",
      notional: 1200000,
      counterpartyTier: "UNVERIFIED",
      jurisdiction: "RESTRICTED",
      metadata: JSON.stringify(
        {
          rail: "IAW-ITL",
          workflow: "stress-test-overflow",
          note: "X".repeat(1100)
        }
      )
    }
  };

  const els = {
    assetType: document.getElementById("assetType"),
    notionalInput: document.getElementById("notionalInput"),
    notionalSlider: document.getElementById("notionalSlider"),
    counterpartyTier: document.getElementById("counterpartyTier"),
    jurisdiction: document.getElementById("jurisdiction"),
    metadataInput: document.getElementById("metadataInput"),
    byteCountLabel: document.getElementById("byteCountLabel"),
    byteStatusText: document.getElementById("byteStatusText"),
    runCheckBtn: document.getElementById("runCheckBtn"),
    gateList: document.getElementById("gateList"),
    verdictBox: document.getElementById("verdictBox"),
    verdictTitle: document.getElementById("verdictTitle"),
    verdictReason: document.getElementById("verdictReason"),
    outNotional: document.getElementById("outNotional"),
    outFeeRate: document.getElementById("outFeeRate"),
    outFeeAmount: document.getElementById("outFeeAmount"),
    outNetAmount: document.getElementById("outNetAmount"),
    outFeeTarget: document.getElementById("outFeeTarget"),
    proofJson: document.getElementById("proofJson"),
    downloadCertBtn: document.getElementById("downloadCertBtn"),
    drawerToggle: document.getElementById("drawerToggle"),
    drawerBody: document.getElementById("drawerBody"),
    drawerArrow: document.getElementById("drawerArrow"),
    copyEmailBtn: document.getElementById("copyEmailBtn"),
    copyToast: document.getElementById("copyToast"),
    presetButtons: Array.from(document.querySelectorAll(".preset-btn"))
  };

  let latestCertificate = null;

  function getUtf8ByteLength(str) {
    return new TextEncoder().encode(str).length;
  }

  function formatUsd(amount) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(amount);
  }

  function computeDeterministicHash(inputString) {
    let h1 = 0xdeadbeef;
    let h2 = 0x41c6ce57;
    for (let i = 0; i < inputString.length; i++) {
      const ch = inputString.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    const combined = (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(16).padStart(16, "0");
    return `sim_itl_${combined}`;
  }

  function updateByteMeter() {
    const bytes = getUtf8ByteLength(els.metadataInput.value);
    const over = bytes > MAX_METADATA_BYTES;
    els.byteCountLabel.textContent = `${bytes.toLocaleString()} / ${MAX_METADATA_BYTES.toLocaleString()} B`;
    els.byteCountLabel.className = `mono ${over ? "byte-over" : "byte-ok"}`;
    els.byteStatusText.textContent = over ? "OVERFLOW (> 1,024 B)" : "Within Limit";
    els.byteStatusText.className = over ? "byte-over" : "byte-ok";
    return !over;
  }

  function evaluateSimulation() {
    const rawNotional = Number(els.notionalInput.value);
    const notional = Number.isFinite(rawNotional) && rawNotional > 0 ? rawNotional : 0;
    const assetType = els.assetType.value;
    const counterpartyTier = els.counterpartyTier.value;
    const jurisdiction = els.jurisdiction.value;
    const metadataText = els.metadataInput.value;
    const metadataBytes = getUtf8ByteLength(metadataText);

    const gate1Pass = counterpartyTier !== "UNVERIFIED" && jurisdiction !== "RESTRICTED";
    const gate2Pass = metadataBytes <= MAX_METADATA_BYTES;
    const isRlusd = assetType === "RLUSD";
    const feeRate = isRlusd ? 0 : STANDARD_FEE_RATE;
    const feeAmount = isRlusd ? 0 : Math.round(notional * STANDARD_FEE_RATE * 100) / 100;
    const netAmount = Math.max(0, Math.round((notional - feeAmount) * 100) / 100);

    const gate3Pass = Number.isFinite(feeAmount) && feeAmount >= 0 && netAmount >= 0;
    const gate4Pass = true; // 0% custody / originator retains keys
    const allCleared = gate1Pass && gate2Pass && gate3Pass && gate4Pass;

    const gates = [
      {
        name: "Gate 1: Counterparty & Jurisdiction Eligibility",
        pass: gate1Pass,
        detail: gate1Pass
          ? `Verified ${counterpartyTier.toLowerCase()} counterparty in ${jurisdiction}.`
          : `Blocked: counterparty (${counterpartyTier}) or jurisdiction (${jurisdiction}) failed policy.`
      },
      {
        name: "Gate 2: XLS-89 Metadata Byte Guardrail (<= 1,024 B)",
        pass: gate2Pass,
        detail: gate2Pass
          ? `Payload size is ${metadataBytes} bytes (within 1,024-byte ceiling).`
          : `Blocked: payload size is ${metadataBytes} bytes, exceeding the 1,024-byte limit.`
      },
      {
        name: "Gate 3: Deterministic Fee & Routing Logic",
        pass: gate3Pass,
        detail: isRlusd
          ? `RLUSD rail selected: 0.00% fee (${formatUsd(feeAmount)}).`
          : `Standard rail selected: 0.33% fee (${formatUsd(feeAmount)}) routed to ${FEE_ROUTER_ADDRESS}.`
      },
      {
        name: "Gate 4: Non-Custodial Sequencing Lock",
        pass: gate4Pass,
        detail: "0% custody: originator retains full control of keys and underlying assets."
      }
    ];

    els.gateList.innerHTML = gates
      .map(
        (g) => `
        <div class="gate-card">
          <div class="gate-header">
            <span class="gate-name">${g.name}</span>
            <span class="status-tag ${g.pass ? "tag-pass" : "tag-fail"}">${g.pass ? "PASS" : "BLOCKED"}</span>
          </div>
          <p class="gate-detail">${g.detail}</p>
        </div>
      `
      )
      .join("");

    els.verdictBox.className = `verdict-box ${allCleared ? "verdict-cleared" : "verdict-rejected"}`;
    els.verdictTitle.textContent = allCleared
      ? "CLEARED FOR SETTLEMENT (SIMULATION)"
      : "REJECTED PRE-EXECUTION (FAIL-CLOSED)";
    els.verdictReason.textContent = allCleared
      ? "All pre-execution conditioning checks passed under non-custodial rules."
      : "Transaction halted prior to settlement due to one or more policy gate failures.";

    els.outNotional.textContent = formatUsd(notional);
    els.outFeeRate.textContent = isRlusd ? "0.00% (0 bps)" : "0.33% (33 bps)";
    els.outFeeAmount.textContent = formatUsd(feeAmount);
    els.outNetAmount.textContent = formatUsd(netAmount);
    els.outFeeTarget.textContent = isRlusd ? "N/A (0.00% RLUSD Path)" : FEE_ROUTER_ADDRESS;

    const timestamp = new Date().toISOString();
    const certPayload = {
      mode: "SIMULATION_ONLY_NON_CUSTODIAL",
      entity: "Innovative App World LLC",
      rail: "IAW Rail / ITL",
      timestamp,
      verdict: allCleared ? "CLEARED" : "REJECTED_PRE_EXECUTION",
      custody: "ZERO_CUSTODY",
      inputs: {
        assetType,
        notionalUsd: notional,
        counterpartyTier,
        jurisdiction,
        metadataBytes
      },
      economics: {
        feeRatePercent: isRlusd ? 0 : 0.33,
        feeUsd: feeAmount,
        netSettlementUsd: netAmount,
        feeRoutingAddress: isRlusd ? null : FEE_ROUTER_ADDRESS
      },
      gates: gates.map((g) => ({ name: g.name, passed: g.pass }))
    };

    certPayload.simulationProofId = computeDeterministicHash(JSON.stringify(certPayload));
    latestCertificate = certPayload;
    els.proofJson.textContent = JSON.stringify(certPayload, null, 2);
  }

  function applyPreset(key) {
    const preset = PRESETS[key];
    if (!preset) return;

    els.presetButtons.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.preset === key);
    });

    els.assetType.value = preset.assetType;
    els.notionalInput.value = preset.notional;
    els.notionalSlider.value = Math.min(10000000, Math.max(100000, preset.notional));
    els.counterpartyTier.value = preset.counterpartyTier;
    els.jurisdiction.value = preset.jurisdiction;
    els.metadataInput.value = preset.metadata;

    updateByteMeter();
    evaluateSimulation();
  }

  els.presetButtons.forEach((btn) => {
    btn.addEventListener("click", () => applyPreset(btn.dataset.preset));
  });

  els.notionalInput.addEventListener("input", () => {
    const val = Number(els.notionalInput.value);
    if (Number.isFinite(val)) {
      els.notionalSlider.value = Math.min(10000000, Math.max(100000, val));
    }
    evaluateSimulation();
  });

  els.notionalSlider.addEventListener("input", () => {
    els.notionalInput.value = els.notionalSlider.value;
    evaluateSimulation();
  });

  els.assetType.addEventListener("change", evaluateSimulation);
  els.counterpartyTier.addEventListener("change", evaluateSimulation);
  els.jurisdiction.addEventListener("change", evaluateSimulation);

  els.metadataInput.addEventListener("input", () => {
    updateByteMeter();
    evaluateSimulation();
  });

  els.runCheckBtn.addEventListener("click", () => {
    updateByteMeter();
    evaluateSimulation();
  });

  els.downloadCertBtn.addEventListener("click", () => {
    if (!latestCertificate) return;
    const blob = new Blob([JSON.stringify(latestCertificate, null, 2)], {
      type: "application/json"
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `itl-simulation-certificate-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  });

  els.drawerToggle.addEventListener("click", () => {
    const isOpen = els.drawerBody.classList.toggle("open");
    els.drawerToggle.setAttribute("aria-expanded", String(isOpen));
    els.drawerArrow.textContent = isOpen ? "−" : "+";
  });

  els.copyEmailBtn.addEventListener("click", async () => {
    const email = "admin@innovativeapp.world";
    try {
      await navigator.clipboard.writeText(email);
      els.copyToast.textContent = `Copied ${email}`;
    } catch {
      els.copyToast.textContent = email;
    }
  });

  updateByteMeter();
  evaluateSimulation();
})();
