"use strict";

(() => {
  const FEE_DESTINATION = "raMQedfvpoGgi1bGjpYc94ka5NH4UA3H7c";
  const OWNER_PASSPHRASE_SHA256 = "REPLACE_WITH_SHA256_OF_OWNER_PASSPHRASE";
  const ADMIN_STORAGE_KEY = "iaw_admin_unlocked";
  const MAX_PAYLOAD_BYTES = 1024;
  const SVG_NS = "http://www.w3.org/2000/svg";

  const CORRIDORS = [
    {id: 1, name: "US retail → Mexico payout", network: "XRPL Testnet", purpose: "retail", description: "Model a retail-to-payout flow with a synthetic reference and a compact proof receipt."},
    {id: 2, name: "EU SME → US supplier", network: "XRPL Testnet", purpose: "trade", description: "Preview a small-business supplier payment with a policy-first receipt."},
    {id: 3, name: "US payroll → Philippines", network: "XRPL Testnet", purpose: "remittance", description: "Explore a payroll-to-remittance blueprint using a non-identifying reference."},
    {id: 4, name: "UK retail → EU merchant", network: "XRPL Testnet", purpose: "retail", description: "Inspect an illustrative cross-border retail purchase flow."},
    {id: 5, name: "Canada remittance → India", network: "XRPL Testnet", purpose: "remittance", description: "Review fee and memo gates for a hypothetical remittance flow."},
    {id: 6, name: "Singapore trade → UAE", network: "XRPL Testnet", purpose: "trade", description: "Model a trade settlement blueprint with hashed reference evidence."},
    {id: 7, name: "Japan supplier → US", network: "XRPL Testnet", purpose: "trade", description: "Preview a supplier-payment use case and its deterministic policy receipt."},
    {id: 8, name: "Brazil retail → Portugal", network: "XRPL Testnet", purpose: "retail", description: "Inspect an illustrative marketplace payout route."},
    {id: 9, name: "Australia payroll → NZ", network: "XRPL Testnet", purpose: "remittance", description: "Review a payroll corridor blueprint in local simulation mode."},
    {id: 10, name: "US treasury → EU", network: "XRPL Testnet", purpose: "trade", description: "Explore a treasury transfer policy preview with no settlement."},
    {id: 11, name: "Marketplace cross-border checkout", network: "XRPL Testnet", purpose: "retail", description: "Model a marketplace checkout with privacy-preserving proof metadata."},
    {id: 12, name: "Xahau invoice sandbox", network: "Xahau Testnet", purpose: "sandbox", description: "Preview a sandbox invoice lifecycle; no hook or contract source is supplied."},
    {id: 13, name: "Xahau loyalty settlement", network: "Xahau Testnet", purpose: "retail", description: "Inspect an illustrative loyalty settlement blueprint."},
    {id: 14, name: "Xahau RWA lifecycle", network: "Xahau Testnet", purpose: "rwa", description: "Review hypothetical RWA lifecycle checkpoints without issuing an asset."},
    {id: 15, name: "Xahau agent-reviewed flow", network: "Xahau Testnet", purpose: "sandbox", description: "Preview a human-reviewed agent workflow; no autonomous action is performed."}
  ];

  const PURPOSE_NAMES = {
    retail: "Retail & marketplace",
    remittance: "Remittance & payroll",
    trade: "Trade & treasury",
    rwa: "MPT & RWA",
    sandbox: "Sandbox & agents"
  };

  const SHA256_K = new Uint32Array([
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
  ]);
  const SHA256_INITIAL = new Uint32Array([
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19
  ]);

  function sha256Fallback(input) {
    const bitLength = input.length * 8;
    const paddedLength = Math.ceil((input.length + 9) / 64) * 64;
    const padded = new Uint8Array(paddedLength);
    padded.set(input);
    padded[input.length] = 0x80;
    const view = new DataView(padded.buffer);
    view.setUint32(paddedLength - 8, Math.floor(bitLength / 0x100000000));
    view.setUint32(paddedLength - 4, bitLength >>> 0);

    const hash = new Uint32Array(SHA256_INITIAL);
    const words = new Uint32Array(64);
    const rotateRight = (value, bits) => (value >>> bits) | (value << (32 - bits));

    for (let offset = 0; offset < padded.length; offset += 64) {
      for (let index = 0; index < 16; index += 1) {
        words[index] = view.getUint32(offset + index * 4);
      }
      for (let index = 16; index < 64; index += 1) {
        const x = words[index - 15];
        const y = words[index - 2];
        const sigma0 = rotateRight(x, 7) ^ rotateRight(x, 18) ^ (x >>> 3);
        const sigma1 = rotateRight(y, 17) ^ rotateRight(y, 19) ^ (y >>> 10);
        words[index] = (words[index - 16] + sigma0 + words[index - 7] + sigma1) >>> 0;
      }

      let a = hash[0];
      let b = hash[1];
      let c = hash[2];
      let d = hash[3];
      let e = hash[4];
      let f = hash[5];
      let g = hash[6];
      let h = hash[7];

      for (let index = 0; index < 64; index += 1) {
        const sum1 = rotateRight(e, 6) ^ rotateRight(e, 11) ^ rotateRight(e, 25);
        const choose = (e & f) ^ (~e & g);
        const temp1 = (h + sum1 + choose + SHA256_K[index] + words[index]) >>> 0;
        const sum0 = rotateRight(a, 2) ^ rotateRight(a, 13) ^ rotateRight(a, 22);
        const majority = (a & b) ^ (a & c) ^ (b & c);
        const temp2 = (sum0 + majority) >>> 0;
        h = g;
        g = f;
        f = e;
        e = (d + temp1) >>> 0;
        d = c;
        c = b;
        b = a;
        a = (temp1 + temp2) >>> 0;
      }

      hash[0] = (hash[0] + a) >>> 0;
      hash[1] = (hash[1] + b) >>> 0;
      hash[2] = (hash[2] + c) >>> 0;
      hash[3] = (hash[3] + d) >>> 0;
      hash[4] = (hash[4] + e) >>> 0;
      hash[5] = (hash[5] + f) >>> 0;
      hash[6] = (hash[6] + g) >>> 0;
      hash[7] = (hash[7] + h) >>> 0;
    }

    return Array.from(hash, word => word.toString(16).padStart(8, "0")).join("");
  }

  async function sha256Hex(value) {
    const bytes = new TextEncoder().encode(value);
    if (globalThis.crypto?.subtle?.digest) {
      try {
        const digest = await globalThis.crypto.subtle.digest("SHA-256", bytes);
        return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
      } catch {
        return sha256Fallback(bytes);
      }
    }
    return sha256Fallback(bytes);
  }

  function init() {
    const requiredIds = [
      "corridor-rows", "purpose-filter", "corridor-select", "amount", "asset", "reference", "current-amount",
      "destination-account", "rlusd-involved", "fee-destination", "toast", "live-controls",
      "admin-unlock", "selected-corridor", "use-case-description", "gate-status", "gate-list",
      "gate-message", "flow-gross", "flow-fee", "flow-net", "flow-fee-label", "flow-note",
      "gross-fill", "fee-fill", "net-fill", "budget-used", "budget-remaining", "budget-track",
      "budget-fill", "pii-status", "live-hash", "batch-gross", "batch-fees", "batch-net",
      "batch-rate", "batch-gates", "batch-caption", "corridor-math-list", "receipt-content",
      "run-all", "inspect", "clear-preview", "copy-summary", "copy-json", "export-txt",
      "testnet-toggle", "broadcast-testnet", "brand-home", "view-control-plane"
    ];
    const elements = Object.create(null);
    for (const id of requiredIds) {
      const element = document.getElementById(id);
      if (!element) throw new Error(`Required page element #${id} is missing.`);
      elements[id] = element;
    }

    const tabs = Array.from(document.querySelectorAll(".nav-tab"));
    const views = Array.from(document.querySelectorAll(".control-view, .module-view"));
    if (tabs.length !== 6) throw new Error(`Expected six navigation tabs; found ${tabs.length}.`);
    if (views.length !== 6) throw new Error(`Expected six navigation panels; found ${views.length}.`);
    for (const tab of tabs) {
      if (!views.some(view => view.id === `view-${tab.dataset.view}`)) {
        throw new Error(`Navigation tab references missing panel: ${tab.dataset.view}.`);
      }
    }

    const state = {
      selectedId: 1,
      results: [],
      receipt: null,
      inspected: false,
      calculationVersion: 0,
      adminUnlocked: false
    };

    function formatExactMoney(value) {
      const fixed = value.toFixed(6);
      const [whole, fraction = ""] = fixed.replace(/0+$/, "").replace(/\.$/, "").split(".");
      return `$${whole}.${fraction.padEnd(2, "0")}`;
    }

    function formatGross(value) {
      return `$${value.toFixed(2)}`;
    }

    function showFeedback(message, isError = false) {
      elements.toast.textContent = message;
      elements.toast.classList.toggle("error", isError);
      elements.toast.hidden = false;
      window.clearTimeout(showFeedback.timeoutId);
      showFeedback.timeoutId = window.setTimeout(() => {
        elements.toast.hidden = true;
      }, 4500);
    }

    function reportError(label, error) {
      const message = `${label}: ${error instanceof Error ? error.message : String(error)}`;
      showFeedback(message, true);
      elements["gate-message"].textContent = message;
    }

    function safely(label, action) {
      return async event => {
        try {
          await action(event);
        } catch (error) {
          reportError(label, error);
        }
      };
    }

    function setAdminUnlocked(unlocked) {
      state.adminUnlocked = unlocked === true;
      elements["live-controls"].hidden = !state.adminUnlocked;
      elements["admin-unlock"].textContent = state.adminUnlocked ? "🔓 Admin" : "🔒 Admin";
    }

    function getInputs() {
      const amountText = elements.amount.value.trim();
      const amount = Number(amountText);
      const reference = elements.reference.value.trim();
      const destination = elements["destination-account"].value.trim();
      const asset = elements.asset.value;
      const rlusdInvolved = asset === "RLUSD" || elements["rlusd-involved"].checked;
      const errors = [];

      if (!amountText || !Number.isFinite(amount) || amount <= 0) errors.push("Enter an amount greater than zero.");
      if (amount > 999999999) errors.push("Amount exceeds the supported simulation limit.");
      if (Number.isFinite(amount) && Math.abs(amount * 100 - Math.round(amount * 100)) > 1e-8) errors.push("Enter an amount with no more than two decimal places.");
      if (!reference || reference.length > 64 || /[\u0000-\u001f\u007f]/.test(reference)) errors.push("Enter a synthetic reference of 1–64 printable characters.");
      if (!/^r[1-9A-HJ-NP-Za-km-z]{24,34}$/.test(destination)) errors.push("Enter a syntactically valid XRPL/Xahau classic destination account.");
      if (!["XRP", "RLUSD", "Other"].includes(asset)) errors.push("Choose a supported simulation asset.");
      return {amount, reference, destination, asset, rlusdInvolved, feeBps: rlusdInvolved ? 0 : 33, errors};
    }

    function mathFor(amount, feeBps) {
      const fee = feeBps === 0 ? 0 : amount * 0.0033;
      return {gross: amount, fee, net: amount - fee, feeBps, feePercent: feeBps / 100};
    }

    function setGate(compliant, messages) {
      elements["gate-status"].className = `status ${compliant ? "pass" : "violation"}`;
      elements["gate-status"].textContent = compliant ? "Compliant" : "Policy Violation";
      elements["gate-list"].replaceChildren();
      for (const message of messages) {
        const row = document.createElement("div");
        row.className = "check-item";
        const icon = document.createElement("span");
        icon.className = `check-icon${compliant ? "" : " fail"}`;
        icon.textContent = compliant ? "✓" : "!";
        const text = document.createElement("span");
        text.textContent = message;
        row.append(icon, text);
        elements["gate-list"].append(row);
      }
    }

    function makePayload(corridor, inputs, referenceHash) {
      const values = mathFor(inputs.amount, inputs.feeBps);
      const payload = {
        type: "ITL/ANCHOR",
        mode: "simulation",
        corridor: corridor.id,
        network: corridor.network,
        sequence: corridor.id,
        amount_usd: Number(inputs.amount.toFixed(2)),
        asset: inputs.asset,
        target_destination: inputs.destination,
        rlusd_involved: inputs.rlusdInvolved,
        fee_bps: values.feeBps,
        fee_rate_percent: values.feePercent.toFixed(2),
        fee_amount_usd: values.fee.toFixed(6),
        net_amount_usd: values.net.toFixed(6),
        fee_destination: values.feeBps === 0 ? null : FEE_DESTINATION,
        purpose: corridor.purpose,
        reference_sha256: referenceHash
      };
      return {payload, payloadText: JSON.stringify(payload), values};
    }

    async function calculateCorridor(corridor, inputs) {
      if (inputs.errors.length) {
        return {corridorId: corridor.id, compliant: false, error: inputs.errors.join(" ")};
      }
      const referenceHash = await sha256Hex(inputs.reference);
      const {payload, payloadText, values} = makePayload(corridor, inputs, referenceHash);
      const byteLength = new TextEncoder().encode(payloadText).length;
      const containsRawReference = payloadText.includes(inputs.reference);
      const compliant = byteLength <= MAX_PAYLOAD_BYTES && !containsRawReference;
      const proofHash = await sha256Hex(payloadText);
      const error = byteLength > MAX_PAYLOAD_BYTES
        ? `Payload is ${byteLength} bytes; maximum is ${MAX_PAYLOAD_BYTES}.`
        : containsRawReference ? "Raw synthetic reference found in payload." : null;
      return {
        corridorId: corridor.id,
        ...values,
        payload,
        payloadText,
        byteLength,
        remainingBytes: MAX_PAYLOAD_BYTES - byteLength,
        referenceHash,
        proofHash,
        compliant,
        error
      };
    }

    function updateSvgRect(element, width) {
      element.setAttribute("width", String(Math.max(0, Math.min(100, width))));
    }

    function renderFlow(result) {
      const netPercent = result.gross > 0 ? result.net / result.gross * 100 : 0;
      const feePercent = result.gross > 0 ? result.fee / result.gross * 100 : 0;
      elements["flow-gross"].textContent = formatGross(result.gross);
      elements["flow-fee"].textContent = formatExactMoney(result.fee);
      elements["flow-net"].textContent = formatExactMoney(result.net);
      elements["flow-fee-label"].textContent = `Fee · ${result.feeBps} bps`;
      updateSvgRect(elements["gross-fill"], 100);
      updateSvgRect(elements["fee-fill"], feePercent);
      updateSvgRect(elements["net-fill"], netPercent);
      elements["fee-fill"].setAttribute("aria-label", `${feePercent.toFixed(4)}% of gross`);
      elements["flow-note"].textContent = result.feeBps === 0
        ? "0.00% (0 bps) fee · $0.00 deducted · 100.00% net to target."
        : `0.33% (33 bps) baseline fee · ${formatExactMoney(result.fee)} routed to ${FEE_DESTINATION}`;
    }

    function renderBudget(result) {
      const capacityPercent = result.byteLength / MAX_PAYLOAD_BYTES * 100;
      elements["budget-used"].textContent = `${result.byteLength.toLocaleString("en-US")} / 1,024 B used`;
      elements["budget-remaining"].textContent = `${result.remainingBytes.toLocaleString("en-US")} B remaining`;
      elements["budget-track"].setAttribute("aria-valuenow", String(result.byteLength));
      updateSvgRect(elements["budget-fill"], capacityPercent);
      elements["budget-fill"].classList.toggle("over", !result.compliant);
      elements["pii-status"].classList.toggle("fail", !result.compliant);
      elements["pii-status"].textContent = result.compliant
        ? "✓ No raw reference or PII in payload; SHA-256 digest only."
        : `✕ ${result.error}`;
      elements["live-hash"].textContent = `SHA-256 · ${result.proofHash}`;
    }

    function makeSvgMeter(result) {
      const svg = document.createElementNS(SVG_NS, "svg");
      svg.setAttribute("class", "corridor-meter");
      svg.setAttribute("viewBox", "0 0 100 5");
      svg.setAttribute("preserveAspectRatio", "none");
      svg.setAttribute("aria-hidden", "true");
      const track = document.createElementNS(SVG_NS, "rect");
      track.setAttribute("width", "100");
      track.setAttribute("height", "5");
      track.setAttribute("rx", "2.5");
      track.setAttribute("fill", "var(--line)");
      const fill = document.createElementNS(SVG_NS, "rect");
      fill.setAttribute("class", `corridor-meter-fill${result.compliant ? "" : " fail"}`);
      fill.setAttribute("width", String(result.error ? 0 : Math.min(result.byteLength / MAX_PAYLOAD_BYTES * 100, 100)));
      fill.setAttribute("height", "5");
      fill.setAttribute("rx", "2.5");
      svg.append(track, fill);
      return svg;
    }

    function renderBatch() {
      const valid = state.results.filter(result => !result.error);
      const totalGross = valid.reduce((sum, result) => sum + result.gross, 0);
      const totalFees = valid.reduce((sum, result) => sum + result.fee, 0);
      const totalNet = valid.reduce((sum, result) => sum + result.net, 0);
      const passing = state.results.filter(result => result.compliant).length;
      const selected = state.results.find(result => result.corridorId === state.selectedId);
      elements["batch-gross"].textContent = formatExactMoney(totalGross);
      elements["batch-fees"].textContent = formatExactMoney(totalFees);
      elements["batch-net"].textContent = formatExactMoney(totalNet);
      elements["batch-rate"].textContent = selected && !selected.error ? `${selected.feePercent.toFixed(2)}% · ${selected.feeBps} bps` : "—";
      elements["batch-gates"].textContent = `${passing} pass · ${state.results.length - passing} fail of ${state.results.length} corridors`;
      elements["corridor-math-list"].replaceChildren();

      for (const corridor of CORRIDORS) {
        const result = state.results.find(entry => entry.corridorId === corridor.id);
        const row = document.createElement("div");
        row.className = "corridor-math-row";
        const id = document.createElement("strong");
        id.textContent = `#${corridor.id}`;
        const detail = document.createElement("span");
        if (result && !result.error) {
          detail.append(makeSvgMeter(result));
          const text = document.createElement("span");
          text.className = "corridor-math-net";
          text.textContent = `${formatExactMoney(result.fee)} fee · ${formatExactMoney(result.net)} net · ${result.byteLength} B`;
          detail.append(text);
        } else {
          detail.textContent = result?.error ?? "Calculating";
        }
        const gate = document.createElement("span");
        gate.className = `status ${result?.compliant ? "pass" : result ? "violation" : ""}`;
        gate.textContent = result ? (result.compliant ? "Pass" : "Fail") : "Pending";
        row.append(id, detail, gate);
        elements["corridor-math-list"].append(row);
      }
    }

    function renderRows() {
      const purpose = elements["purpose-filter"].value;
      const visibleCorridors = CORRIDORS.filter(corridor => purpose === "all" || corridor.purpose === purpose);
      elements["corridor-rows"].replaceChildren();
      for (const corridor of visibleCorridors) {
        const result = state.results.find(entry => entry.corridorId === corridor.id);
        const row = document.createElement("tr");
        if (corridor.id === state.selectedId) row.classList.add("selected");
        const values = [
          `#${corridor.id}`,
          corridor.name,
          corridor.network,
          PURPOSE_NAMES[corridor.purpose],
          result && !result.error ? `${formatGross(result.gross)} / ${formatExactMoney(result.fee)}` : "—",
          result && !result.error ? formatExactMoney(result.net) : "—",
          result ? (result.compliant ? "Compliant" : "Policy Violation") : "Calculating"
        ];
        for (const [index, value] of values.entries()) {
          const cell = document.createElement("td");
          if (index === 0) {
            const id = document.createElement("span");
            id.className = "corridor-id mono";
            id.textContent = value;
            cell.append(id);
          } else if (index === 1) {
            const name = document.createElement("span");
            name.className = "corridor-name";
            name.textContent = value;
            cell.append(name);
          } else if (index === 2) {
            const network = document.createElement("span");
            network.className = `network${corridor.network.startsWith("Xahau") ? " xahau" : ""}`;
            network.textContent = value;
            cell.append(network);
          } else if (index === 6) {
            const status = document.createElement("span");
            status.className = `status ${result?.compliant ? "pass" : result ? "violation" : ""}`;
            status.textContent = value;
            cell.append(status);
          } else {
            cell.textContent = value;
          }
          row.append(cell);
        }
        const actionCell = document.createElement("td");
        const inspectButton = document.createElement("button");
        inspectButton.type = "button";
        inspectButton.className = "btn inspect-row";
        inspectButton.dataset.id = String(corridor.id);
        inspectButton.textContent = "Inspect";
        actionCell.append(inspectButton);
        row.append(actionCell);
        elements["corridor-rows"].append(row);
      }
    }

    function renderReceipt(result) {
      elements["receipt-content"].replaceChildren();
      if (!result || !result.compliant) {
        const placeholder = document.createElement("div");
        placeholder.className = "receipt-placeholder";
        placeholder.textContent = result?.error ?? "Inspect a corridor to generate its compact simulation receipt.";
        elements["receipt-content"].append(placeholder);
        state.receipt = null;
        for (const id of ["copy-summary", "copy-json", "export-txt"]) elements[id].disabled = true;
        return;
      }

      state.receipt = result;
      const metrics = document.createElement("div");
      metrics.className = "receipt-metrics";
      const info = [
        ["Memo size", `≤1,024B · ${result.byteLength} B · ${result.remainingBytes} B left`],
        ["Fee · net", `${result.feePercent.toFixed(2)}% (${result.feeBps} bps) · ${formatExactMoney(result.fee)} / ${formatExactMoney(result.net)}`],
        ["SHA-256 proof", result.proofHash]
      ];
      for (const [label, value] of info) {
        const metric = document.createElement("div");
        metric.className = "metric";
        if (label === "SHA-256 proof") metric.style.gridColumn = "1 / -1";
        const metricLabel = document.createElement("div");
        metricLabel.className = "metric-label";
        metricLabel.textContent = label;
        const metricValue = document.createElement("div");
        metricValue.className = `metric-value${label === "SHA-256 proof" ? " mono hash" : ""}`;
        metricValue.textContent = value;
        metric.append(metricLabel, metricValue);
        metrics.append(metric);
      }
      const pre = document.createElement("pre");
      pre.id = "receipt-json";
      pre.textContent = result.payloadText;
      elements["receipt-content"].append(metrics, pre);
      for (const id of ["copy-summary", "copy-json", "export-txt"]) elements[id].disabled = false;
    }

    function renderSelected(result) {
      const corridor = CORRIDORS.find(entry => entry.id === state.selectedId);
      elements["selected-corridor"].textContent = `Corridor #${corridor.id} · ${corridor.network} · ${PURPOSE_NAMES[corridor.purpose]}`;
      elements["use-case-description"].textContent = corridor.description;
      if (!result || result.error) {
        elements["flow-gross"].textContent = "—";
        elements["flow-fee"].textContent = "—";
        elements["flow-net"].textContent = "—";
        elements["flow-note"].textContent = result?.error ?? "Calculating selected corridor.";
        elements["live-hash"].textContent = "SHA-256 unavailable";
        elements["budget-used"].textContent = "— / 1,024 B";
        elements["budget-remaining"].textContent = "— B remaining";
        elements["budget-track"].setAttribute("aria-valuenow", "0");
        updateSvgRect(elements["gross-fill"], 0);
        updateSvgRect(elements["fee-fill"], 0);
        updateSvgRect(elements["net-fill"], 0);
        updateSvgRect(elements["budget-fill"], 0);
        elements["pii-status"].classList.add("fail");
        elements["pii-status"].textContent = result?.error ?? "Calculation pending.";
        setGate(false, [result?.error ?? "Calculation pending."]);
        if (state.inspected) renderReceipt(null);
        return;
      }

      renderFlow(result);
      renderBudget(result);
      if (state.inspected) renderReceipt(result);
      else renderReceipt(null);
      setGate(result.compliant, [
        "Simulation only; no wallet, private key, or network adapter is connected.",
        "The synthetic reference is SHA-256 hashed and excluded from the payload.",
        result.feeBps === 0 ? "RLUSD path: 0.00% fee and 100.00% net to target." : `Standard fee: 0.33% (33 bps) routed to ${FEE_DESTINATION}.`,
        `Payload size: ${result.byteLength} bytes; ${result.remainingBytes} bytes remaining.`
      ]);
    }

    function updateCorridorSelector() {
      const selector = elements["corridor-select"];
      const selected = selector.value;
      selector.replaceChildren();
      for (const corridor of CORRIDORS) {
        const option = document.createElement("option");
        option.value = String(corridor.id);
        option.textContent = `#${corridor.id} · ${corridor.name} · ${corridor.network}`;
        selector.append(option);
      }
      selector.value = String(CORRIDORS.some(corridor => String(corridor.id) === selected) ? selected : state.selectedId);
    }

    function renderAll() {
      renderRows();
      renderBatch();
      const selectedResult = state.results.find(result => result.corridorId === state.selectedId);
      renderSelected(selectedResult);
      elements["current-amount"].textContent = Number.isFinite(Number(elements.amount.value))
        ? formatGross(Number(elements.amount.value)) : "Invalid";
    }

    async function calculateAll() {
      const version = ++state.calculationVersion;
      const amountText = elements.amount.value.trim();
      const inputs = readInputs();
      if (inputs.errors.length) {
        state.results = CORRIDORS.map(corridor => ({corridorId: corridor.id, compliant: false, error: inputs.errors.join(" ")}));
        state.inspected = false;
        renderAll();
        elements["gate-message"].textContent = inputs.errors.join(" ");
        return;
      }
      const results = await Promise.all(CORRIDORS.map(corridor => calculateCorridor(corridor, inputs)));
      if (version !== state.calculationVersion) return;
      state.results = results;
      renderAll();
      const passing = results.filter(result => result.compliant).length;
      elements["gate-message"].textContent = `${passing} of 15 corridor calculations pass; no transaction was sent.`;
      if (amountText) elements["current-amount"].textContent = formatGross(inputs.amount);
    }

    function readInputs() {
      return getInputs();
    }

    function selectCorridor(id) {
      const corridor = CORRIDORS.find(entry => entry.id === Number(id));
      if (!corridor) throw new Error(`Unknown corridor selection: ${id}`);
      state.selectedId = corridor.id;
      state.inspected = false;
      state.receipt = null;
      elements["corridor-select"].value = String(corridor.id);
      renderRows();
      const result = state.results.find(entry => entry.corridorId === corridor.id);
      renderSelected(result);
    }

    function activateView(viewName) {
      const target = views.find(view => view.id === `view-${viewName}`);
      if (!target) throw new Error(`Navigation view ${viewName} is unavailable.`);
      for (const view of views) view.hidden = view !== target;
      for (const tab of tabs) tab.setAttribute("aria-selected", String(tab.dataset.view === viewName));
    }

    function makeSummary(receipt) {
      const corridor = CORRIDORS.find(entry => entry.id === receipt.corridorId);
      return [
        "InnovativeApp.world — SIMULATION DEMO ONLY — NOT LIVE MAINNET SETTLEMENT",
        `Corridor: #${receipt.corridorId} (${corridor.name})`,
        `Gross: ${formatGross(receipt.gross)}`,
        `Fee: ${receipt.feePercent.toFixed(2)}% (${receipt.feeBps} bps) · ${formatExactMoney(receipt.fee)}`,
        `Net settlement: ${formatExactMoney(receipt.net)}`,
        `Memo: ${receipt.byteLength} UTF-8 bytes · ${receipt.remainingBytes} bytes remaining`,
        `Target destination: ${receipt.payload.target_destination}`,
        `Fee destination: ${receipt.feeBps === 0 ? "None (RLUSD zero-fee path)" : FEE_DESTINATION}`,
        `SHA-256: ${receipt.proofHash}`,
        "No network transaction was sent."
      ].join("\n");
    }

    async function copyToClipboard(text, label) {
      if (navigator.clipboard?.writeText) {
        try {
          await navigator.clipboard.writeText(text);
          showFeedback(`${label} copied to clipboard.`);
          return;
        } catch {
          // Use the browser selection fallback below.
        }
      }
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.setAttribute("readonly", "");
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.append(textarea);
      textarea.select();
      const copied = typeof document.execCommand === "function" && document.execCommand("copy");
      textarea.remove();
      showFeedback(copied ? `${label} copied to clipboard.` : `Select the visible receipt to copy ${label}.`, !copied);
    }

    async function inspectCorridor(id) {
      selectCorridor(id);
      await calculateAll();
      const result = state.results.find(entry => entry.corridorId === state.selectedId);
      state.inspected = Boolean(result?.compliant);
      renderSelected(result);
      if (result?.compliant) showFeedback(`Corridor #${id} inspected. Simulation only; no transaction sent.`);
    }

    function bindEvents() {
      for (const tab of tabs) {
        tab.addEventListener("click", () => activateView(tab.dataset.view));
      }
      elements["brand-home"].addEventListener("click", event => {
        event.preventDefault();
        activateView("control-plane");
        elements["view-control-plane"].scrollIntoView({behavior: "smooth", block: "start"});
      });

      elements["purpose-filter"].addEventListener("change", renderRows);
      elements["purpose-filter"].addEventListener("input", renderRows);
      elements["corridor-select"].addEventListener("change", safely("Corridor selection failed", async event => {
        selectCorridor(event.currentTarget.value);
        await calculateAll();
      }));
      elements["corridor-rows"].addEventListener("click", safely("Inspect failed", async event => {
        const button = event.target.closest("button.inspect-row");
        if (!button || !elements["corridor-rows"].contains(button)) return;
        await inspectCorridor(button.dataset.id);
      }));

      const liveInputs = [
        elements.amount,
        elements["destination-account"],
        elements.reference,
        elements.asset,
        elements["rlusd-involved"]
      ];
      const updateFromInput = safely("Calculation failed", async () => {
        state.inspected = Boolean(state.receipt);
        await calculateAll();
      });
      for (const input of liveInputs) {
        input.addEventListener("input", updateFromInput);
        input.addEventListener("change", updateFromInput);
      }

      elements.inspect.addEventListener("click", safely("Inspect failed", () => inspectCorridor(state.selectedId)));
      elements["run-all"].addEventListener("click", safely("Run All failed", async () => {
        await calculateAll();
        const passCount = state.results.filter(result => result.compliant).length;
        const failCount = state.results.length - passCount;
        elements["batch-caption"].textContent = `Batch run complete: ${passCount} pass · ${failCount} fail across all 15 corridor calculations.`;
        const selected = state.results.find(result => result.corridorId === state.selectedId);
        state.inspected = Boolean(selected?.compliant);
        renderSelected(selected);
        showFeedback(`Run All complete: ${passCount} pass, ${failCount} fail. No transactions were sent.`);
      }));
      elements["clear-preview"].addEventListener("click", safely("Reset failed", async () => {
        state.inspected = false;
        state.receipt = null;
        elements["batch-caption"].textContent = "Live totals for the current inputs across all corridor blueprints.";
        await calculateAll();
        showFeedback("Preview reset. Calculations remain local.");
      }));

      elements["copy-summary"].addEventListener("click", safely("Copy Summary failed", async () => {
        if (!state.receipt) throw new Error("Inspect a corridor before copying its summary.");
        await copyToClipboard(makeSummary(state.receipt), "Summary");
      }));
      elements["copy-json"].addEventListener("click", safely("Copy JSON failed", async () => {
        if (!state.receipt) throw new Error("Inspect a corridor before copying its JSON.");
        await copyToClipboard(state.receipt.payloadText, "JSON");
      }));
      elements["export-txt"].addEventListener("click", safely("Download failed", () => {
        if (!state.receipt) throw new Error("Inspect a corridor before downloading its receipt.");
        const content = `${makeSummary(state.receipt)}\n\nPayload JSON:\n${state.receipt.payloadText}\n`;
        const url = URL.createObjectURL(new Blob([content], {type: "text/plain;charset=utf-8"}));
        const link = document.createElement("a");
        link.href = url;
        link.download = `iaw-simulation-receipt-corridor-${state.receipt.corridorId}.txt`;
        link.click();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
        showFeedback("Simulation receipt downloaded as .txt.");
      }));

      elements["testnet-toggle"].addEventListener("change", event => {
        elements["broadcast-testnet"].disabled = !state.adminUnlocked || !event.currentTarget.checked;
      });
      elements["broadcast-testnet"].addEventListener("click", () => {
        showFeedback("No signing or broadcast adapter is configured. No transaction was sent.");
        elements["gate-message"].textContent = "Testnet execution is unavailable in this static simulation.";
      });
      elements["admin-unlock"].addEventListener("click", safely("Admin unlock failed", toggleAdminUnlock));
      document.addEventListener("keydown", event => {
        if ((event.ctrlKey || event.metaKey) && event.shiftKey && event.key.toLowerCase() === "a") {
          event.preventDefault();
          safely("Admin unlock failed", toggleAdminUnlock)(event);
        }
      });
    }

    async function toggleAdminUnlock() {
      if (state.adminUnlocked) {
        try {
          sessionStorage.removeItem(ADMIN_STORAGE_KEY);
        } catch {
          // The in-memory lock still applies if storage is unavailable.
        }
        setAdminUnlocked(false);
        elements["testnet-toggle"].checked = false;
        elements["broadcast-testnet"].disabled = true;
        showFeedback("Admin controls hidden for this tab.");
        return;
      }
      if (OWNER_PASSPHRASE_SHA256 === "REPLACE_WITH_SHA256_OF_OWNER_PASSPHRASE") {
        showFeedback("Admin unlock is disabled until you replace the placeholder hash in app.js.", true);
        return;
      }
      const passphrase = window.prompt("Owner passphrase");
      if (passphrase === null) return;
      const candidate = await sha256Hex(passphrase);
      if (candidate !== OWNER_PASSPHRASE_SHA256.toLowerCase()) {
        showFeedback("Admin unlock failed: passphrase hash did not match.", true);
        return;
      }
      try {
        sessionStorage.setItem(ADMIN_STORAGE_KEY, "1");
      } catch {
        showFeedback("Session storage is unavailable; admin controls remain locked.", true);
        return;
      }
      setAdminUnlocked(true);
      showFeedback("Admin controls revealed for this tab. No transaction integration is configured.");
    }

    function initialize() {
      const sessionUnlocked = (() => {
        try {
          return sessionStorage.getItem(ADMIN_STORAGE_KEY) === "1";
        } catch {
          return false;
        }
      })();
      setAdminUnlocked(sessionUnlocked);
      elements["fee-destination"].value = FEE_DESTINATION;
      updateCorridorSelector();
      bindEvents();
      selectCorridor(1);
      calculateAll().catch(error => reportError("Initial calculation failed", error));
    }

    try {
      initialize();
    } catch (error) {
      const toast = document.getElementById("toast");
      if (toast) {
        toast.textContent = `Simulation initialization failed: ${error.message}`;
        toast.hidden = false;
        toast.classList.add("error");
      }
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init, {once: true});
  } else {
    init();
  }
})();
