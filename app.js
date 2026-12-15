(() => {
  const MAX_BYTES = 1024;
  const STD_RATE = 0.0033;
  const ROUTER_ADDR = "raMQedfvpoGgi1bGjpYc94ka5NH4UA3H7c";
  const CONTACT_EMAIL = "admin@innovativeapp.world";

  const PRESETS = {
    treasury: {
      label: "Corporate Treasury Sweep",
      asset: "RLUSD",
      amountPerTx: 2500000,
      txCount: 12,
      partyTier: "INSTITUTIONAL",
      jurisdiction: "US",
      metadata: JSON.stringify(
        { rail: "IAW-ITL", flow: "treasury-sweep", asset: "RLUSD", custody: "zero" },
        null,
        2
      ),
      batch: [
        {
          id: "t-1",
          label: "US Treasury Sweep (RLUSD)",
          asset: "RLUSD",
          amountPerTx: 2500000,
          txCount: 12,
          partyTier: "INSTITUTIONAL",
          jurisdiction: "US",
          bytes: 82
        }
      ]
    },
    tbill: {
      label: "Tokenized T-Bill Pledge",
      asset: "RWA",
      amountPerTx: 5000000,
      txCount: 4,
      partyTier: "ACCREDITED",
      jurisdiction: "US",
      metadata: JSON.stringify(
        { rail: "IAW-ITL", flow: "tbill-collateral", schema: "XLS-89", custody: "zero" },
        null,
        2
      ),
      batch: [
        {
          id: "t-2",
          label: "Tokenized T-Bill Margin Pledge",
          asset: "RWA",
          amountPerTx: 5000000,
          txCount: 4,
          partyTier: "ACCREDITED",
          jurisdiction: "US",
          bytes: 86
        }
      ]
    },
    mixed: {
      label: "Blended Institutional Batch",
      asset: "RLUSD",
      amountPerTx: 1500000,
      txCount: 6,
      partyTier: "INSTITUTIONAL",
      jurisdiction: "US",
      metadata: JSON.stringify(
        { rail: "IAW-ITL", flow: "multi-tranche-batch", mode: "conditioned", custody: "zero" },
        null,
        2
      ),
      batch: [
        {
          id: "m-1",
          label: "RLUSD Liquidity Sweep",
          asset: "RLUSD",
          amountPerTx: 1500000,
          txCount: 6,
          partyTier: "INSTITUTIONAL",
          jurisdiction: "US",
          bytes: 88
        },
        {
          id: "m-2",
          label: "Tokenized Credit Tranche",
          asset: "RWA",
          amountPerTx: 2000000,
          txCount: 3,
          partyTier: "ACCREDITED",
          jurisdiction: "US",
          bytes: 84
        },
        {
          id: "m-3",
          label: "EU Qualified Distribution",
          asset: "RWA",
          amountPerTx: 850000,
          txCount: 2,
          partyTier: "ACCREDITED",
          jurisdiction: "EU",
          bytes: 80
        }
      ]
    },
    failclosed: {
      label: "Fail-Closed Rule Violation Test",
      asset: "RWA",
      amountPerTx: 1200000,
      txCount: 1,
      partyTier: "UNVERIFIED",
      jurisdiction: "RESTRICTED",
      metadata: JSON.stringify({
        rail: "IAW-ITL",
        flow: "oversized-payload-test",
        overflow: "A".repeat(1080)
      }),
      batch: [
        {
          id: "f-1",
          label: "Blocked Oversized / Unverified Tranche",
          asset: "RWA",
          amountPerTx: 1200000,
          txCount: 1,
          partyTier: "UNVERIFIED",
          jurisdiction: "RESTRICTED",
          bytes: 1138
        }
      ]
    }
  };

  const $ = (id) => document.getElementById(id);

  const ui = {
    labelInput: $("labelInput"),
    assetSelect: $("assetSelect"),
    amountPerTx: $("amountPerTx"),
    txCount: $("txCount"),
    amountSlider: $("amountSlider"),
    sliderReadout: $("sliderReadout"),
    partyTier: $("partyTier"),
    jurSelect: $("jurSelect"),
    metaBox: $("metaBox"),
    byteFill: $("byteFill"),
    byteCounter: $("byteCounter"),
    byteFlag: $("byteFlag"),
    addTrancheBtn: $("addTrancheBtn"),
    recalcBtn: $("recalcBtn"),
    calcGross: $("calcGross"),
    calcStdFee: $("calcStdFee"),
    calcRlusdFee: $("calcRlusdFee"),
    calcActiveFee: $("calcActiveFee"),
    calcActiveNet: $("calcActiveNet"),
    calcAnnualGross: $("calcAnnualGross"),
    calcAnnualSavings: $("calcAnnualSavings"),
    gatesBox: $("gatesBox"),
    verdictCard: $("verdictCard"),
    verdictHead: $("verdictHead"),
    verdictSub: $("verdictSub"),
    shaDisplay: $("shaDisplay"),
    certOutput: $("certOutput"),
    copyJsonBtn: $("copyJsonBtn"),
    exportJsonBtn: $("exportJsonBtn"),
    trancheBody: $("trancheBody"),
    loadSampleBatchBtn: $("loadSampleBatchBtn"),
    clearBatchBtn: $("clearBatchBtn"),
    kpiGross: $("kpiGross"),
    kpiBatchCount: $("kpiBatchCount"),
    kpiFees: $("kpiFees"),
    kpiSavings: $("kpiSavings"),
    kpiAnnualized: $("kpiAnnualized"),
    kpiNet: $("kpiNet"),
    kpiBlocked: $("kpiBlocked"),
    senderName: $("senderName"),
    senderEmail: $("senderEmail"),
    senderTopic: $("senderTopic"),
    senderNotes: $("senderNotes"),
    openGmailBtn: $("openGmailBtn"),
    openOutlookBtn: $("openOutlookBtn"),
    directMailLink: $("directMailLink"),
    copyMailBtn: $("copyMailBtn"),
    mailStatus: $("mailStatus"),
    presetBtns: Array.from(document.querySelectorAll(".preset-btn"))
  };

  let batchRows = PRESETS.treasury.batch.map((r) => ({ ...r }));
  let currentCert = null;

  function usd(n) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(Number.isFinite(n) ? n : 0);
  }

  function roundCents(n) {
    return Math.round((Number(n) || 0) * 100) / 100;
  }

  function byteLen(str) {
    return new TextEncoder().encode(str || "").length;
  }

  function escapeHtml(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  async function sha256Hex(text) {
    try {
      if (window.crypto && window.crypto.subtle) {
        const buf = await window.crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
        return Array.from(new Uint8Array(buf))
          .map((b) => b.toString(16).padStart(2, "0"))
          .join("");
      }
    } catch {
      // Fallback below
    }
    let h = 2166136261;
    for (let i = 0; i < text.length; i++) {
      h ^= text.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return `fallback_${(h >>> 0).toString(16).padStart(8, "0")}`;
  }

  function evalItem(item) {
    const amt = Math.max(0, Number(item.amountPerTx) || 0);
    const cnt = Math.max(1, Math.floor(Number(item.txCount) || 1));
    const gross = roundCents(amt * cnt);
    const stdFee = roundCents(gross * STD_RATE);
    const isRlusd = item.asset === "RLUSD";
    const activeFee = isRlusd ? 0 : stdFee;
    const rlusdSavings = roundCents(stdFee - activeFee);
    const bytes = Number.isFinite(item.bytes) ? item.bytes : byteLen(item.metadata || "");

    const g1 = item.partyTier !== "UNVERIFIED" && item.jurisdiction !== "RESTRICTED";
    const g2 = bytes <= MAX_BYTES;
    const g3 = Number.isFinite(activeFee) && activeFee >= 0;
    const g4 = true;
    const cleared = g1 && g2 && g3 && g4;
    const net = cleared ? roundCents(gross - activeFee) : 0;

    return { amt, cnt, gross, stdFee, activeFee, rlusdSavings, net, bytes, g1, g2, g3, g4, cleared };
  }

  function renderByteMeter(bytes) {
    const pct = Math.min(100, Math.round((bytes / MAX_BYTES) * 1000) / 10);
    const over = bytes > MAX_BYTES;
    ui.byteFill.style.width = `${pct}%`;
    ui.byteFill.style.background = over ? "var(--red)" : pct > 80 ? "var(--amber)" : "var(--green)";
    ui.byteCounter.textContent = `${bytes.toLocaleString()} / 1,024 B (${pct}%)`;
    ui.byteCounter.className = `mono ${over ? "text-red" : "text-green"}`;
    ui.byteFlag.textContent = over ? "GATE 2: FAIL (>1,024 B)" : "GATE 2: PASS";
    ui.byteFlag.className = over ? "text-red" : "text-green";
  }

  function renderBatchTable() {
    if (!batchRows.length) {
      ui.trancheBody.innerHTML = `<tr><td colspan="9" style="color: var(--muted); text-align: center; padding: 14px;">No tranches in batch. Tap "+ Add to Batch Table" or load a preset.</td></tr>`;
    } else {
      ui.trancheBody.innerHTML = batchRows
        .map((row, idx) => {
          const ev = evalItem(row);
          return `
            <tr>
              <td><strong>${escapeHtml(row.label || `Tranche ${idx + 1}`)}</strong></td>
              <td class="mono">${row.asset === "RLUSD" ? "RLUSD (0.00%)" : "RWA (0.33%)"}</td>
              <td class="mono">${ev.cnt}</td>
              <td class="mono">${usd(ev.amt)}</td>
              <td class="mono">${usd(ev.gross)}</td>
              <td class="mono text-amber">${usd(ev.cleared ? ev.activeFee : 0)}</td>
              <td class="mono text-cyan">${usd(ev.net)}</td>
              <td><span class="badge ${ev.cleared ? "b-pass" : "b-fail"}">${ev.cleared ? "CLEARED" : "BLOCKED"}</span></td>
              <td><button type="button" class="btn-sm btn-del" data-del="${row.id}">Remove</button></td>
            </tr>
          `;
        })
        .join("");
    }

    let totalGross = 0;
    let totalTx = 0;
    let totalFees = 0;
    let totalStdFee = 0;
    let totalNet = 0;
    let totalBlocked = 0;

    batchRows.forEach((row) => {
      const ev = evalItem(row);
      totalGross = roundCents(totalGross + ev.gross);
      totalTx += ev.cnt;
      totalStdFee = roundCents(totalStdFee + ev.stdFee);
      if (ev.cleared) {
        totalFees = roundCents(totalFees + ev.activeFee);
        totalNet = roundCents(totalNet + ev.net);
      } else {
        totalBlocked = roundCents(totalBlocked + ev.gross);
      }
    });

    const savings = roundCents(totalStdFee - totalFees);
    ui.kpiGross.textContent = usd(totalGross);
    ui.kpiBatchCount.textContent = `${batchRows.length} tranche(s) • ${totalTx.toLocaleString()} total tx`;
    ui.kpiFees.textContent = usd(totalFees);
    ui.kpiSavings.textContent = usd(savings);
    ui.kpiAnnualized.textContent = `12x Annual Savings: ${usd(roundCents(savings * 12))}`;
    ui.kpiNet.textContent = usd(totalNet);
    ui.kpiBlocked.textContent = `Blocked volume: ${usd(totalBlocked)}`;
  }

  async function recalculateAll() {
    const amt = Math.max(0, Number(ui.amountPerTx.value) || 0);
    const cnt = Math.max(1, Math.floor(Number(ui.txCount.value) || 1));
    ui.sliderReadout.textContent = usd(amt).replace(".00", "");
    ui.amountSlider.value = Math.min(10000000, Math.max(10000, amt));

    const metaStr = ui.metaBox.value;
    const bytes = byteLen(metaStr);
    renderByteMeter(bytes);

    const draftItem = {
      label: ui.labelInput.value.trim() || "Custom Tranche",
      asset: ui.assetSelect.value,
      amountPerTx: amt,
      txCount: cnt,
      partyTier: ui.partyTier.value,
      jurisdiction: ui.jurSelect.value,
      bytes
    };

    const ev = evalItem(draftItem);
    const annualGross = roundCents(ev.gross * 12);
    const annualSavings = roundCents(ev.rlusdSavings * 12);

    ui.calcGross.textContent = usd(ev.gross);
    ui.calcStdFee.textContent = usd(ev.stdFee);
    ui.calcRlusdFee.textContent = usd(0);
    ui.calcActiveFee.textContent = usd(ev.cleared ? ev.activeFee : 0);
    ui.calcActiveNet.textContent = usd(ev.net);
    ui.calcAnnualGross.textContent = usd(annualGross);
    ui.calcAnnualSavings.textContent = usd(annualSavings);

    const gateDefs = [
      {
        title: "Gate 1: Counterparty & Jurisdiction Policy",
        ok: ev.g1,
        msg: ev.g1
          ? `${draftItem.partyTier} in ${draftItem.jurisdiction} cleared.`
          : `Blocked: ${draftItem.partyTier} / ${draftItem.jurisdiction} failed policy.`
      },
      {
        title: "Gate 2: XLS-89 Byte Guardrail (<= 1,024 B)",
        ok: ev.g2,
        msg: ev.g2
          ? `${bytes} / 1,024 UTF-8 bytes within limit.`
          : `Overflow: ${bytes} UTF-8 bytes exceeds 1,024-byte ceiling.`
      },
      {
        title: "Gate 3: Fee & Routing Engine (0.00% RLUSD / 0.33% Rail)",
        ok: ev.g3,
        msg:
          draftItem.asset === "RLUSD"
            ? "RLUSD path: 0.00% fee ($0.00)."
            : `Standard path: 0.33% fee (${usd(ev.stdFee)}) -> ${ROUTER_ADDR}.`
      },
      {
        title: "Gate 4: Zero-Custody Sign-Off Boundary",
        ok: ev.g4,
        msg: "0% custody: originator retains 100% of keys and funds."
      }
    ];

    ui.gatesBox.innerHTML = gateDefs
      .map(
        (g) => `
        <div class="gate">
          <div class="gate-top">
            <span class="gate-title">${g.title}</span>
            <span class="badge ${g.ok ? "b-pass" : "b-fail"}">${g.ok ? "PASS" : "FAIL"}</span>
          </div>
          <p class="gate-msg">${g.msg}</p>
        </div>
      `
      )
      .join("");

    ui.verdictCard.className = `verdict ${ev.cleared ? "v-ok" : "v-no"}`;
    ui.verdictHead.textContent = ev.cleared
      ? "CLEARED FOR SETTLEMENT (SIMULATION)"
      : "REJECTED PRE-EXECUTION — FAIL-CLOSED";
    ui.verdictSub.textContent = ev.cleared
      ? `Net settlement ${usd(ev.net)} across ${ev.cnt} tx with 0% custody.`
      : "Halted prior to settlement; fix failing gate(s) above to clear.";

    const cert = {
      environment: "SIMULATION_ONLY_NON_CUSTODIAL",
      entity: "Innovative App World LLC",
      rail: "IAW Rail / ITL",
      generatedAt: new Date().toISOString(),
      tranche: draftItem.label,
      verdict: ev.cleared ? "CLEARED" : "REJECTED_PRE_EXECUTION",
      custodyPercentage: 0,
      inputs: {
        asset: draftItem.asset,
        amountPerTxUsd: ev.amt,
        txCount: ev.cnt,
        counterpartyTier: draftItem.partyTier,
        jurisdiction: draftItem.jurisdiction,
        metadataUtf8Bytes: bytes
      },
      calculations: {
        grossVolumeUsd: ev.gross,
        standard033FeeUsd: ev.stdFee,
        rlusd000FeeUsd: 0,
        appliedFeeUsd: ev.cleared ? ev.activeFee : 0,
        rlusdFeeSavingsUsd: ev.rlusdSavings,
        netSettlementUsd: ev.net,
        projected12xSavingsUsd: annualSavings,
        feeRouterAddress: draftItem.asset === "RLUSD" ? null : ROUTER_ADDR
      }
    };

    const digest = await sha256Hex(JSON.stringify(cert));
    cert.sha256Digest = digest;
    currentCert = cert;
    ui.shaDisplay.textContent = `${digest.slice(0, 18)}...`;
    ui.certOutput.textContent = JSON.stringify(cert, null, 2);

    renderBatchTable();
    updateMailLinks();
  }

  function applyPreset(key) {
    const p = PRESETS[key];
    if (!p) return;
    ui.presetBtns.forEach((b) => b.classList.toggle("active", b.dataset.preset === key));
    ui.labelInput.value = p.label;
    ui.assetSelect.value = p.asset;
    ui.amountPerTx.value = p.amountPerTx;
    ui.txCount.value = p.txCount;
    ui.amountSlider.value = Math.min(10000000, Math.max(10000, p.amountPerTx));
    ui.partyTier.value = p.partyTier;
    ui.jurSelect.value = p.jurisdiction;
    ui.metaBox.value = p.metadata;
    batchRows = p.batch.map((r, i) => ({ ...r, id: `${r.id}-${i}-${Date.now()}` }));
    recalculateAll();
  }

  function getComposedEmail() {
    const who = (ui.senderName && ui.senderName.value ? ui.senderName.value : "").trim();
    const replyTo = (ui.senderEmail && ui.senderEmail.value ? ui.senderEmail.value : "").trim();
    const topic = (ui.senderTopic && ui.senderTopic.value ? ui.senderTopic.value : "IAW Rail / Testnet Demo Inquiry").trim();
    const notes = (ui.senderNotes && ui.senderNotes.value ? ui.senderNotes.value : "").trim();
    const certId = currentCert && currentCert.sha256Digest ? currentCert.sha256Digest.slice(0, 16) : "n/a";

    const subject = `${topic}${who ? ` — ${who}` : ""}`;
    const body = [
      "Hi Derek,",
      "",
      `I am reaching out regarding: ${topic}.`,
      who ? `From: ${who}` : "",
      replyTo ? `Reply-To: ${replyTo}` : "",
      `Simulation Proof Ref: ${certId} (https://innovativeapp.world)`,
      notes ? `\nNotes:\n${notes}` : "",
      "",
      "Best regards,"
    ]
      .filter(Boolean)
      .join("\n");

    return { subject, body };
  }

  function updateMailLinks() {
    if (!ui.directMailLink) return;
    const { subject, body } = getComposedEmail();
    ui.directMailLink.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  async function copyToClipboard(text, statusMsg) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
        ui.mailStatus.textContent = statusMsg;
        return true;
      }
    } catch {
      // Fallback below
    }
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      ui.mailStatus.textContent = ok ? statusMsg : `Email: ${CONTACT_EMAIL}`;
      return ok;
    } catch {
      ui.mailStatus.textContent = `Email: ${CONTACT_EMAIL}`;
      return false;
    }
  }

  ui.presetBtns.forEach((btn) => {
    btn.addEventListener("click", () => applyPreset(btn.dataset.preset));
  });

  ui.amountSlider.addEventListener("input", () => {
    ui.amountPerTx.value = ui.amountSlider.value;
    recalculateAll();
  });

  [ui.labelInput, ui.assetSelect, ui.amountPerTx, ui.txCount, ui.partyTier, ui.jurSelect, ui.metaBox].forEach(
    (el) => {
      el.addEventListener("input", recalculateAll);
      el.addEventListener("change", recalculateAll);
    }
  );

  [ui.senderName, ui.senderEmail, ui.senderTopic, ui.senderNotes].forEach((el) => {
    if (el) {
      el.addEventListener("input", updateMailLinks);
      el.addEventListener("change", updateMailLinks);
    }
  });

  ui.recalcBtn.addEventListener("click", recalculateAll);

  ui.addTrancheBtn.addEventListener("click", () => {
    batchRows.push({
      id: `row-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      label: ui.labelInput.value.trim() || `Tranche #${batchRows.length + 1}`,
      asset: ui.assetSelect.value,
      amountPerTx: Math.max(0, Number(ui.amountPerTx.value) || 0),
      txCount: Math.max(1, Math.floor(Number(ui.txCount.value) || 1)),
      partyTier: ui.partyTier.value,
      jurisdiction: ui.jurSelect.value,
      bytes: byteLen(ui.metaBox.value)
    });
    renderBatchTable();
  });

  ui.trancheBody.addEventListener("click", (e) => {
    const delId = e.target.getAttribute("data-del");
    if (!delId) return;
    batchRows = batchRows.filter((r) => r.id !== delId);
    renderBatchTable();
  });

  ui.loadSampleBatchBtn.addEventListener("click", () => {
    batchRows = PRESETS.mixed.batch.map((r, i) => ({ ...r, id: `sample-${i}-${Date.now()}` }));
    renderBatchTable();
  });

  ui.clearBatchBtn.addEventListener("click", () => {
    batchRows = [];
    renderBatchTable();
  });

  ui.copyJsonBtn.addEventListener("click", async () => {
    if (!currentCert) return;
    const ok = await copyToClipboard(JSON.stringify(currentCert, null, 2), "Copied JSON audit proof.");
    if (ok) {
      ui.copyJsonBtn.textContent = "Copied!";
      setTimeout(() => (ui.copyJsonBtn.textContent = "Copy JSON Proof"), 1500);
    }
  });

  ui.exportJsonBtn.addEventListener("click", () => {
    if (!currentCert) return;
    const blob = new Blob([JSON.stringify(currentCert, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `iaw-rail-calc-certificate-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  });

  ui.openGmailBtn.addEventListener("click", () => {
    const { subject, body } = getComposedEmail();
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(CONTACT_EMAIL)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.open(gmailUrl, "_blank", "noopener,noreferrer");
    ui.mailStatus.textContent = `Opened Gmail compose tab addressed to ${CONTACT_EMAIL}.`;
  });

  ui.openOutlookBtn.addEventListener("click", () => {
    const { subject, body } = getComposedEmail();
    const outlookUrl = `https://outlook.live.com/mail/0/deeplink/compose?to=${encodeURIComponent(CONTACT_EMAIL)}&subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.open(outlookUrl, "_blank", "noopener,noreferrer");
    ui.mailStatus.textContent = `Opened Outlook Web compose tab addressed to ${CONTACT_EMAIL}.`;
  });

  ui.directMailLink.addEventListener("click", () => {
    updateMailLinks();
    ui.mailStatus.textContent = `Opening default mail client for ${CONTACT_EMAIL}...`;
  });

  ui.copyMailBtn.addEventListener("click", () => {
    const { subject, body } = getComposedEmail();
    const fullText = `To: ${CONTACT_EMAIL}\nSubject: ${subject}\n\n${body}`;
    copyToClipboard(fullText, `Copied ${CONTACT_EMAIL}, subject, and pre-filled message.`);
  });

  recalculateAll();
})();
