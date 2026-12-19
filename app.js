(() => {
  "use strict";

  const PRESETS = {
    reefer: {
      label: "28-Truck Cold-Chain Reefer Fleet",
      p_data: 68, p_workflow: 71, p_fraud: 75, p_gov: 58, p_roi: 64,
      trucks: 28, brokered_loads: 60, staff_count: 5, hourly_wage: 35,
      hours_saved: 6.0, detention_events: 55, avg_detention: 185,
      det_current: 44, det_target: 80, edi_exceptions: 65,
      impl_cost: 22000, annual_cost: 28000
    },
    hybrid: {
      label: "65-Truck Asset Carrier + $18M Brokerage",
      p_data: 74, p_workflow: 78, p_fraud: 66, p_gov: 62, p_roi: 72,
      trucks: 65, brokered_loads: 420, staff_count: 11, hourly_wage: 36,
      hours_saved: 6.5, detention_events: 85, avg_detention: 165,
      det_current: 48, det_target: 80, edi_exceptions: 140,
      impl_cost: 32000, annual_cost: 42000
    },
    drayage: {
      label: "140-Truck Port & Rail Intermodal Drayage + 3PL",
      p_data: 84, p_workflow: 82, p_fraud: 80, p_gov: 79, p_roi: 86,
      trucks: 140, brokered_loads: 900, staff_count: 22, hourly_wage: 38,
      hours_saved: 7.5, detention_events: 170, avg_detention: 195,
      det_current: 50, det_target: 82, edi_exceptions: 260,
      impl_cost: 48000, annual_cost: 66000
    },
    bulk: {
      label: "45-Truck Bulk, Grain & Aggregate Hauler",
      p_data: 65, p_workflow: 70, p_fraud: 72, p_gov: 60, p_roi: 68,
      trucks: 45, brokered_loads: 90, staff_count: 6, hourly_wage: 34,
      hours_saved: 5.5, detention_events: 48, avg_detention: 145,
      det_current: 50, det_target: 76, edi_exceptions: 115,
      impl_cost: 24000, annual_cost: 30000
    }
  };

  const PILLARS = [
    { id: "p-data", outId: "p-data-out", name: "Data & TMS Hygiene", weight: 0.25 },
    { id: "p-workflow", outId: "p-workflow-out", name: "Dispatch & Brokerage Workflow Fit", weight: 0.20 },
    { id: "p-fraud", outId: "p-fraud-out", name: "Carrier Fraud & Compliance Controls", weight: 0.20 },
    { id: "p-gov", outId: "p-gov-out", name: "Governance & Human-in-the-Loop Rungs", weight: 0.20 },
    { id: "p-roi", outId: "p-roi-out", name: "Financial ROI Measurement", weight: 0.15 }
  ];

  const form = document.getElementById("freight-roi-form");
  const statusEl = document.getElementById("form-status");
  const presetBtns = Array.from(document.querySelectorAll(".preset-btn"));

  const fmtUsd = (n) => {
    const sign = n < 0 ? "-" : "";
    return sign + "$" + Math.round(Math.abs(n)).toLocaleString("en-US");
  };

  const numVal = (id) => {
    const el = document.getElementById(id);
    const v = parseFloat(el.value);
    return Number.isFinite(v) ? v : 0;
  };

  function classifyTier(score) {
    if (score >= 82) {
      return {
        tier: "Tier 4: Production Scale-Ready",
        guidance: "Ready for multi-workflow AI deployment with continuous audit telemetry."
      };
    }
    if (score >= 68) {
      return {
        tier: "Tier 3: Production Pilot-Ready (Targeted Hardening)",
        guidance: "Launch 1-2 bounded high-ROI workflows while tightening governance gates."
      };
    }
    if (score >= 52) {
      return {
        tier: "Tier 2: Foundation Modernization Required",
        guidance: "Standardize TMS master data, EDI mapping, and approval rules before automation."
      };
    }
    return {
      tier: "Tier 1: Pre-Readiness Advisory",
      guidance: "Complete core TMS/ERP workflow cleanup and compliance controls first."
    };
  }

  function simulateRoi(params, mult) {
    const weeklyHours = params.staffCount * params.hoursSaved * mult;
    const annualHours = weeklyHours * 50;
    const laborValue = annualHours * params.hourlyWage;

    const rateLift = Math.max(0, (params.detTarget - params.detCurrent) / 100) * mult;
    const detentionLift = params.detentionEvents * 12 * params.avgDetention * rateLift;

    const ediReduction = Math.min(0.95, 0.62 * mult);
    const ediSavings = params.ediExceptions * 12 * 28 * ediReduction;

    const grossAnnual = laborValue + detentionLift + ediSavings;
    const year1Cost = params.implCost + params.annualCost;
    const year1Net = grossAnnual - year1Cost;
    const steadyNet = grossAnnual - params.annualCost;
    const threeYrNet = year1Net + 2 * steadyNet;
    const year1RoiPct = year1Cost > 0 ? (year1Net / year1Cost) * 100 : 0;
    const netMonthly = (grossAnnual - params.annualCost) / 12;
    const paybackMonths = netMonthly > 0 ? params.implCost / netMonthly : Infinity;

    return {
      weeklyHours,
      detentionLift,
      ediSavings,
      grossAnnual,
      year1Net,
      threeYrNet,
      year1RoiPct,
      paybackMonths
    };
  }

  function computeAndRender(announceText) {
    let weightedScore = 0;
    const pillarScores = [];

    for (const p of PILLARS) {
      const val = numVal(p.id);
      document.getElementById(p.outId).textContent = String(Math.round(val));
      weightedScore += val * p.weight;
      pillarScores.push({ name: p.name, score: val });
    }

    const { tier, guidance } = classifyTier(weightedScore);
    document.getElementById("res-score").textContent = weightedScore.toFixed(1);
    document.getElementById("res-tier").textContent = tier;
    document.getElementById("res-guidance").textContent = guidance;

    const params = {
      staffCount: numVal("staff-count"),
      hourlyWage: numVal("hourly-wage"),
      hoursSaved: numVal("hours-saved"),
      detentionEvents: numVal("detention-events"),
      avgDetention: numVal("avg-detention"),
      detCurrent: numVal("det-current"),
      detTarget: numVal("det-target"),
      ediExceptions: numVal("edi-exceptions"),
      implCost: numVal("impl-cost"),
      annualCost: numVal("annual-cost")
    };

    const base = simulateRoi(params, 1.0);
    document.getElementById("res-gross").textContent = fmtUsd(base.grossAnnual);
    document.getElementById("res-hours").textContent =
      base.weeklyHours.toFixed(1) + " hrs/wk staff capacity unlocked";
    document.getElementById("res-net").textContent = fmtUsd(base.year1Net);
    document.getElementById("res-3yr").textContent = "3-Yr Net Value: " + fmtUsd(base.threeYrNet);
    document.getElementById("res-roi").textContent = base.year1RoiPct.toFixed(1) + "%";
    document.getElementById("res-detention").textContent =
      "Detention lift: " + fmtUsd(base.detentionLift) + " / yr";
    document.getElementById("res-payback").textContent =
      Number.isFinite(base.paybackMonths) ? base.paybackMonths.toFixed(1) + " mo" : "N/A";
    document.getElementById("res-edi").textContent =
      "EDI rework saved: " + fmtUsd(base.ediSavings) + " / yr";

    const scenarios = [
      { label: "Conservative (70%)", mult: 0.70 },
      { label: "Base Case (100%)", mult: 1.00 },
      { label: "High Execution (125%)", mult: 1.25 }
    ];
    const tbody = document.getElementById("sensitivity-tbody");
    tbody.textContent = "";
    for (const sc of scenarios) {
      const r = simulateRoi(params, sc.mult);
      const tr = document.createElement("tr");
      const cells = [
        sc.label,
        fmtUsd(r.grossAnnual),
        fmtUsd(r.year1Net),
        r.year1RoiPct.toFixed(1) + "%",
        Number.isFinite(r.paybackMonths) ? r.paybackMonths.toFixed(1) + " mo" : "N/A"
      ];
      for (const text of cells) {
        const td = document.createElement("td");
        td.textContent = text;
        tr.appendChild(td);
      }
      tbody.appendChild(tr);
    }

    pillarScores.sort((a, b) => a.score - b.score);
    const gapsList = document.getElementById("priority-gaps-list");
    gapsList.textContent = "";
    for (const g of pillarScores.slice(0, 2)) {
      const li = document.createElement("li");
      li.textContent = g.name + " (" + Math.round(g.score) + "/100)";
      gapsList.appendChild(li);
    }

    if (announceText) {
      statusEl.textContent = announceText;
    }
  }

  function applyPreset(key) {
    const preset = PRESETS[key];
    if (!preset) return;
    const mapping = {
      "p-data": preset.p_data,
      "p-workflow": preset.p_workflow,
      "p-fraud": preset.p_fraud,
      "p-gov": preset.p_gov,
      "p-roi": preset.p_roi,
      "trucks": preset.trucks,
      "brokered-loads": preset.brokered_loads,
      "staff-count": preset.staff_count,
      "hourly-wage": preset.hourly_wage,
      "hours-saved": preset.hours_saved,
      "detention-events": preset.detention_events,
      "avg-detention": preset.avg_detention,
      "det-current": preset.det_current,
      "det-target": preset.det_target,
      "edi-exceptions": preset.edi_exceptions,
      "impl-cost": preset.impl_cost,
      "annual-cost": preset.annual_cost
    };
    for (const [id, value] of Object.entries(mapping)) {
      document.getElementById(id).value = String(value);
    }
    for (const btn of presetBtns) {
      btn.classList.toggle("is-active", btn.dataset.preset === key);
    }
    computeAndRender("Loaded preset: " + preset.label + ".");
  }

  for (const btn of presetBtns) {
    btn.addEventListener("click", () => applyPreset(btn.dataset.preset));
  }

  form.addEventListener("input", () => computeAndRender(""));
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!form.reportValidity()) {
      const firstInvalid = form.querySelector(":invalid");
      if (firstInvalid) firstInvalid.focus();
      statusEl.textContent = "Please correct highlighted numeric fields.";
      return;
    }
    computeAndRender("Readiness score and payback model updated.");
  });

  document.getElementById("reset-btn").addEventListener("click", () => {
    applyPreset("hybrid");
  });

  computeAndRender("");
})();
