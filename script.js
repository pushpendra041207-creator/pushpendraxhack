/* ==========================================================================
   GrievanceIQ — Simulated College Grievance Intelligence Frontend
   Pure Vanilla JS (No API key or framework required)
   ========================================================================== */

const DEMO_COMPLAINTS = [
  {
    id: "GRV-2026-148",
    summary: "Hostel Block B Wi-Fi drops every evening 8–11 PM",
    location: "Hostel Block B (3rd Floor)",
    category: "Hostel & Wi-Fi",
    cluster: "Evening Wi-Fi Congestion",
    repeatCount: 19,
    severity: "Critical",
    status: "Pattern Linked",
    reported: "2 hours ago",
    rootCause: "Single 1 Gbps uplink shared by 320 students; DHCP lease pool exhaustion during peak study/streaming hours.",
    preventiveAction: "Deploy secondary access points on 3rd/4th floors and expand DHCP subnet mask to /22."
  },
  {
    id: "GRV-2026-147",
    summary: "Water cooler near Central Mess dispensing warm & cloudy water",
    location: "Central Mess Hall",
    category: "Mess & Water",
    cluster: "RO Filter Maintenance Delay",
    repeatCount: 14,
    severity: "Critical",
    status: "Escalated",
    reported: "4 hours ago",
    rootCause: "RO membrane cartridge overdue by 45 days; no automated maintenance log per cooler.",
    preventiveAction: "Schedule bi-weekly TDS & filter checks with QR-code inspection logs on every dispenser."
  },
  {
    id: "GRV-2026-146",
    summary: "Exam registration portal times out when uploading fee receipt",
    location: "Academic ERP / Exam Cell",
    category: "Academics & Portal",
    cluster: "Portal Peak-Hour Timeout",
    repeatCount: 22,
    severity: "Critical",
    status: "Investigating",
    reported: "6 hours ago",
    rootCause: "Uncompressed PDF uploads (>10 MB) blocking synchronous server worker threads before deadline.",
    preventiveAction: "Enable client-side PDF compression and move file uploads to async object storage."
  },
  {
    id: "GRV-2026-145",
    summary: "CS Lab 3 AC tripping main breaker during afternoon practicals",
    location: "CS Block — Lab 3",
    category: "Labs & Facilities",
    cluster: "Lab Load & HVAC Fault",
    repeatCount: 9,
    severity: "High",
    status: "Action Planned",
    reported: "Yesterday",
    rootCause: "40 workstations + 2 split ACs wired to an aging 32A distribution sub-panel.",
    preventiveAction: "Split HVAC load onto a dedicated 63A line and service compressor capacitors."
  },
  {
    id: "GRV-2026-144",
    summary: "Route 4 campus shuttle arriving 25 mins late at North Gate",
    location: "North Gate Bus Bay",
    category: "Transport",
    cluster: "Morning Shuttle Bottleneck",
    repeatCount: 11,
    severity: "High",
    status: "Pattern Linked",
    reported: "Yesterday",
    rootCause: "8:15 AM shift overlaps with city highway signal congestion; single bus assigned to high-density route.",
    preventiveAction: "Advance departure by 15 minutes and add a backup shuttle for 8:00–9:00 AM."
  },
  {
    id: "GRV-2026-143",
    summary: "Hostel Block B Room 204–218 intermittent packet loss",
    location: "Hostel Block B (2nd Floor)",
    category: "Hostel & Wi-Fi",
    cluster: "Evening Wi-Fi Congestion",
    repeatCount: 19,
    severity: "High",
    status: "Pattern Linked",
    reported: "Yesterday",
    rootCause: "Shared root cause with Block B evening bandwidth saturation and co-channel interference.",
    preventiveAction: "Re-channel 5 GHz radios and enable airtime fairness on hallway APs."
  },
  {
    id: "GRV-2026-142",
    summary: "Library 2nd floor reading desks have non-working power sockets",
    location: "Central Library (2nd Floor)",
    category: "Labs & Facilities",
    cluster: "Reading Hall Power Wear",
    repeatCount: 7,
    severity: "Medium",
    status: "In Progress",
    reported: "2 days ago",
    rootCause: "Loose floor-box surge strips damaged by heavy laptop chargers over 3 semesters.",
    preventiveAction: "Replace floor strips with recessed industrial sockets and monthly electrical audits."
  },
  {
    id: "GRV-2026-141",
    summary: "Internal marks discrepancy in DBMS course dashboard",
    location: "CSE Department",
    category: "Academics & Portal",
    cluster: "Portal Peak-Hour Timeout",
    repeatCount: 5,
    severity: "Medium",
    status: "Resolved",
    reported: "3 days ago",
    rootCause: "CSV import script truncated decimal quiz scores during faculty upload.",
    preventiveAction: "Add schema validation & preview step before publishing internal marks."
  },
  {
    id: "GRV-2026-140",
    summary: "Dinner chapatis served cold in South Hostel dining hall",
    location: "South Hostel Mess",
    category: "Mess & Water",
    cluster: "RO Filter Maintenance Delay",
    repeatCount: 6,
    severity: "Low",
    status: "Resolved",
    reported: "4 days ago",
    rootCause: "Insulated serving warmers not pre-heated for the 8:30 PM second batch.",
    preventiveAction: "Mandate 15-minute warmer pre-heat checklist before second serving slot."
  }
];

const PRIORITY_ISSUES = [
  {
    id: "GRV-2026-146",
    title: "Exam Portal Timeout Before Deadlines",
    cluster: "22 linked complaints • Academics & Portal",
    severity: "Critical",
    rootCause: "Synchronous large PDF uploads exhausting server workers.",
    impact: "Affects 1,400+ students"
  },
  {
    id: "GRV-2026-148",
    title: "Hostel Block B Evening Wi-Fi Dropouts",
    cluster: "19 linked complaints • Hostel & Wi-Fi",
    severity: "Critical",
    rootCause: "DHCP lease exhaustion + 1 Gbps uplink bottleneck.",
    impact: "Affects 320 residents"
  },
  {
    id: "GRV-2026-147",
    title: "Central Mess Water Cooler Quality",
    cluster: "14 linked complaints • Mess & Water",
    severity: "Critical",
    rootCause: "Overdue RO membrane replacement (45+ days).",
    impact: "Health & hygiene risk"
  },
  {
    id: "GRV-2026-144",
    title: "Route 4 Morning Shuttle Delays",
    cluster: "11 linked complaints • Transport",
    severity: "High",
    rootCause: "Single-bus schedule clashes with peak traffic.",
    impact: "Late attendance in 9 AM labs"
  }
];

const PATTERN_CLUSTERS = [
  {
    name: "Evening Wi-Fi Congestion",
    category: "Hostel & Wi-Fi",
    tickets: 19,
    window: "8:00 PM – 11:30 PM",
    summary: "Repeated disconnects and high latency clustered in Hostel Block B floors 2–4."
  },
  {
    name: "Portal Peak-Hour Timeout",
    category: "Academics & Portal",
    tickets: 22,
    window: "48h before fee/exam deadlines",
    summary: "HTTP 504 timeouts triggered during concurrent receipt PDF uploads."
  },
  {
    name: "RO Filter Maintenance Delay",
    category: "Mess & Water",
    tickets: 14,
    window: "Ongoing (14 days)",
    summary: "High TDS readings and slow flow reported across Central & South Mess coolers."
  },
  {
    name: "Morning Shuttle Bottleneck",
    category: "Transport",
    tickets: 11,
    window: "Mon–Fri, 8:15 AM",
    summary: "Students missing first-hour classes due to Route 4 arrival delays."
  },
  {
    name: "Lab Load & HVAC Fault",
    category: "Labs & Facilities",
    tickets: 9,
    window: "2:00 PM – 4:30 PM",
    summary: "Breaker trips when full lab batch runs simultaneously with AC units."
  },
  {
    name: "Reading Hall Power Wear",
    category: "Labs & Facilities",
    tickets: 7,
    window: "All day",
    summary: "Dead power outlets on 2nd floor library desks forcing students to relocate."
  }
];

const PREVENTIVE_ACTIONS = [
  {
    title: "Expand Hostel Block B Subnet & Add 4 Dual-Band APs",
    owner: "Campus IT Network Team",
    target: "Eliminates ~19 recurring Wi-Fi tickets/month",
    status: "In Progress",
    badgeClass: "badge-info"
  },
  {
    title: "Async Object-Storage Upload + Client PDF Compression",
    owner: "ERP & Exam Cell Dev Team",
    target: "Eliminates ~22 portal timeout tickets/semester",
    status: "Approved",
    badgeClass: "badge-medium"
  },
  {
    title: "QR-Tracked Bi-Weekly RO Filter & TDS Audit",
    owner: "Hostel & Estate Maintenance",
    target: "Prevents recurring drinking water quality complaints",
    status: "Active",
    badgeClass: "badge-success"
  },
  {
    title: "Dedicated 63A HVAC Sub-Panel for CS Lab 3",
    owner: "Electrical Engineering Dept",
    target: "Stops afternoon breaker trips during practicals",
    status: "Scheduled",
    badgeClass: "badge-high"
  }
];

const TREND_SERIES = {
  "7d": {
    labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
    total: [18, 22, 27, 24, 31, 14, 12],
    recurring: [7, 10, 13, 11, 16, 4, 3]
  },
  "30d": {
    labels: ["Wk 1", "Wk 2", "Wk 3", "Wk 4"],
    total: [32, 39, 44, 33],
    recurring: [12, 17, 21, 14]
  },
  "sem": {
    labels: ["Aug", "Sep", "Oct", "Nov", "Dec"],
    total: [95, 128, 164, 148, 112],
    recurring: [28, 49, 72, 64, 41]
  }
};

const VIEW_META = {
  overview: {
    title: "Intelligence Overview",
    subtitle: "Grievance Root-Cause Intelligence & Repeat-Complaint Prevention"
  },
  complaints: {
    title: "All Complaints",
    subtitle: "Complete simulated campus grievance log with pattern linkage"
  },
  patterns: {
    title: "Repeat Patterns",
    subtitle: "Clusters of similar complaints grouped by location, timing, and symptom"
  },
  "root-causes": {
    title: "Root Causes",
    subtitle: "Underlying systemic issues identified across recurring complaints"
  },
  prevention: {
    title: "Preventive Actions",
    subtitle: "Permanent fixes tracked to stop repeat grievances at the source"
  },
  submit: {
    title: "Submit Grievance",
    subtitle: "Simulate filing a new campus complaint and see live pattern linkage"
  }
};

let kpiCounts = {
  total: 148,
  recurring: 64,
  critical: 11,
  rootCauses: 9
};

let nextTicketNumber = 149;

let currentRange = "7d";
let hoveredIndex = -1;

let complaintsData = [...DEMO_COMPLAINTS];
let patternsData = [...PATTERN_CLUSTERS];
let actionsData = [...PREVENTIVE_ACTIONS];
let usingBackendApi = false;

function categoryPillClass(category) {
  if (category.includes("Wi-Fi")) return "cat-wifi";
  if (category.includes("Mess")) return "cat-mess";
  if (category.includes("Portal")) return "cat-portal";
  if (category.includes("Labs")) return "cat-labs";
  return "cat-transport";
}

function setDbBadge(connected) {
  usingBackendApi = connected;
  const badge = document.getElementById("dbStatusBadge");
  if (!badge) return;
  if (connected) {
    badge.className = "db-badge connected";
    badge.innerHTML = `<span class="demo-pill-dot" style="background:#34d399;"></span> Backend + DB Connected`;
  } else {
    badge.className = "db-badge local";
    badge.innerHTML = `<span class="demo-pill-dot" style="background:#38bdf8;"></span> Local Browser DB (Demo)`;
  }
}

function saveLocalFallback() {
  try {
    localStorage.setItem(
      "grievanceiq_local_db",
      JSON.stringify({
        complaints: complaintsData,
        patterns: patternsData,
        kpi: kpiCounts,
        nextTicketNumber
      })
    );
  } catch (_) {}
}

async function loadInitialData() {
  try {
    const res = await fetch("/api/dashboard", { cache: "no-store" });
    if (res.ok) {
      const data = await res.json();
      complaintsData = data.complaints || [];
      patternsData = data.patterns || PATTERN_CLUSTERS;
      actionsData = data.actions || PREVENTIVE_ACTIONS;
      if (data.kpi) kpiCounts = data.kpi;
      setDbBadge(true);
      return;
    }
  } catch (_) {
    // Fallback to browser localStorage when opened via file://
  }

  setDbBadge(false);
  try {
    const saved = localStorage.getItem("grievanceiq_local_db");
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed.complaints)) complaintsData = parsed.complaints;
      if (Array.isArray(parsed.patterns)) patternsData = parsed.patterns;
      if (parsed.kpi) kpiCounts = parsed.kpi;
      if (parsed.nextTicketNumber) nextTicketNumber = parsed.nextTicketNumber;
    }
  } catch (_) {}
}

/* ==========================================================================
   DOM Helpers
   ========================================================================== */
function severityBadgeClass(severity) {
  const map = {
    Critical: "badge-critical",
    High: "badge-high",
    Medium: "badge-medium",
    Low: "badge-low"
  };
  return map[severity] || "badge-low";
}

function statusBadgeClass(status) {
  if (status === "Resolved" || status === "Active") return "badge-success";
  if (status === "Escalated") return "badge-critical";
  if (status === "Pattern Linked" || status === "In Progress") return "badge-info";
  return "badge-medium";
}

/* ==========================================================================
   Navigation & Responsive Sidebar
   ========================================================================== */
function initNavigation() {
  const navItems = document.querySelectorAll("[data-nav]");
  const views = document.querySelectorAll(".view");
  const pageTitle = document.getElementById("pageTitle");
  const pageSubtitle = document.getElementById("pageSubtitle");
  const sidebar = document.getElementById("sidebar");
  const backdrop = document.getElementById("sidebarBackdrop");
  const openBtn = document.getElementById("openSidebarBtn");
  const closeBtn = document.getElementById("closeSidebarBtn");

  function setSidebarOpen(isOpen) {
    sidebar.classList.toggle("open", isOpen);
    backdrop.classList.toggle("open", isOpen);
  }

  openBtn?.addEventListener("click", () => setSidebarOpen(true));
  closeBtn?.addEventListener("click", () => setSidebarOpen(false));
  backdrop?.addEventListener("click", () => setSidebarOpen(false));

  navItems.forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.preventDefault();
      const target = btn.dataset.nav;
      if (!target) return;

      document.querySelectorAll(".nav-item").forEach((el) => {
        el.classList.toggle("active", el.dataset.nav === target);
      });

      views.forEach((v) => {
        v.classList.toggle("active", v.id === `view-${target}`);
      });

      if (VIEW_META[target]) {
        pageTitle.textContent = VIEW_META[target].title;
        pageSubtitle.textContent = VIEW_META[target].subtitle;
      }

      setSidebarOpen(false);
      if (target === "overview") {
        drawTrendChart();
      }
    });
  });
}

/* ==========================================================================
   Render Tables & Panels
   ========================================================================== */
function getFilteredComplaints() {
  const query = (document.getElementById("globalSearch").value || "").trim().toLowerCase();
  const category = document.getElementById("categoryFilter").value;
  const severity = document.getElementById("severityFilter").value;

  return complaintsData.filter((item) => {
    const matchesQuery =
      !query ||
      item.id.toLowerCase().includes(query) ||
      item.summary.toLowerCase().includes(query) ||
      item.location.toLowerCase().includes(query) ||
      item.cluster.toLowerCase().includes(query) ||
      item.category.toLowerCase().includes(query);

    const matchesCategory = category === "all" || item.category === category;
    const matchesSeverity = severity === "all" || item.severity === severity;
    return matchesQuery && matchesCategory && matchesSeverity;
  });
}

function renderComplaintsTables() {
  const filtered = getFilteredComplaints();
  const recentBody = document.getElementById("recentComplaintsBody");
  const allBody = document.getElementById("allComplaintsBody");
  const countBadge = document.getElementById("allComplaintsCount");

  const emptyRow = (cols) =>
    `<tr><td colspan="${cols}" style="text-align:center;color:var(--text-muted);padding:24px;">No matching demo complaints found.</td></tr>`;

  if (filtered.length === 0) {
    recentBody.innerHTML = emptyRow(7);
    allBody.innerHTML = emptyRow(7);
  } else {
    recentBody.innerHTML = filtered
      .slice(0, 6)
      .map(
        (c) => `
      <tr data-complaint-id="${c.id}">
        <td class="mono-id">${c.id}</td>
        <td class="summary-cell">${c.summary}</td>
        <td><span class="cat-pill ${categoryPillClass(c.category)}">${c.category}</span></td>
        <td><span class="cluster-tag">${c.cluster} (${c.repeatCount})</span></td>
        <td><span class="badge ${severityBadgeClass(c.severity)}">${c.severity}</span></td>
        <td><span class="badge ${statusBadgeClass(c.status)}">${c.status}</span></td>
        <td style="color:var(--text-muted);white-space:nowrap;">${c.reported}</td>
      </tr>`
      )
      .join("");

    allBody.innerHTML = filtered
      .map(
        (c) => `
      <tr data-complaint-id="${c.id}">
        <td class="mono-id">${c.id}</td>
        <td class="summary-cell">${c.summary}</td>
        <td style="color:var(--text-secondary);">${c.location}</td>
        <td><span class="cat-pill ${categoryPillClass(c.category)}">${c.category}</span></td>
        <td><span class="cluster-tag">${c.cluster} (${c.repeatCount})</span></td>
        <td><span class="badge ${severityBadgeClass(c.severity)}">${c.severity}</span></td>
        <td><span class="badge ${statusBadgeClass(c.status)}">${c.status}</span></td>
      </tr>`
      )
      .join("");
  }

  countBadge.textContent = `Showing ${filtered.length} of ${complaintsData.length} records`;

  document.querySelectorAll("[data-complaint-id]").forEach((row) => {
    row.addEventListener("click", () => openComplaintModal(row.dataset.complaintId));
  });
}

function renderPriorityPanel() {
  const list = document.getElementById("priorityList");
  list.innerHTML = PRIORITY_ISSUES.map(
    (issue) => `
    <div class="priority-item" data-complaint-id="${issue.id}">
      <div class="priority-top">
        <span class="priority-title">${issue.title}</span>
        <span class="badge ${severityBadgeClass(issue.severity)}">${issue.severity}</span>
      </div>
      <p class="priority-desc">${issue.rootCause}</p>
      <div class="priority-footer">
        <span>${issue.cluster}</span>
        <strong>${issue.impact}</strong>
      </div>
    </div>`
  ).join("");

  list.querySelectorAll("[data-complaint-id]").forEach((el) => {
    el.addEventListener("click", () => openComplaintModal(el.dataset.complaintId));
  });
}

function renderSecondaryViews() {
  const patternsGrid = document.getElementById("patternsGrid");
  patternsGrid.innerHTML = patternsData.map(
    (p) => `
    <article class="insight-card">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
        <span class="cat-pill ${categoryPillClass(p.category)}">${p.category}</span>
        <span class="cluster-tag">${p.tickets} repeat tickets</span>
      </div>
      <h3>${p.name}</h3>
      <p>${p.summary}</p>
      <div class="insight-meta">
        <span>Peak Window: ${p.window}</span>
        <span style="color:var(--cyan);">Cluster Active</span>
      </div>
    </article>`
  ).join("");

  const rootCausesGrid = document.getElementById("rootCausesGrid");
  rootCausesGrid.innerHTML = complaintsData.slice(0, 6)
    .map(
      (c) => `
    <article class="insight-card">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
        <span class="mono-id">${c.id}</span>
        <span class="badge ${severityBadgeClass(c.severity)}">${c.severity}</span>
      </div>
      <h3>${c.cluster}</h3>
      <p><strong style="color:var(--text-primary);">Root Cause:</strong> ${c.rootCause}</p>
      <div class="insight-meta">
        <span>${c.location}</span>
        <span style="color:#c4b5fd;">${c.repeatCount} linked reports</span>
      </div>
    </article>`
    )
    .join("");

  const preventionList = document.getElementById("preventionList");
  preventionList.innerHTML = actionsData.map(
    (a) => `
    <article class="prevention-card">
      <div>
        <h3>${a.title}</h3>
        <p>${a.target} &bull; Owner: <strong style="color:var(--text-primary);">${a.owner}</strong></p>
      </div>
      <span class="badge ${a.badgeClass}">${a.status}</span>
    </article>`
  ).join("");
}

/* ==========================================================================
   Complaint Detail Modal
   ========================================================================== */
function openComplaintModal(id) {
  const item = complaintsData.find((c) => c.id === id);
  if (!item) return;

  document.getElementById("modalId").textContent = `${item.id} • ${item.location}`;
  document.getElementById("modalTitle").textContent = item.summary;
  document.getElementById("modalBody").innerHTML = `
    <div class="modal-grid">
      <div class="modal-box">
        <div class="modal-box-label">Category &amp; Severity</div>
        <div>${item.category} &bull; <strong>${item.severity}</strong></div>
      </div>
      <div class="modal-box">
        <div class="modal-box-label">Repeat Pattern Cluster</div>
        <div>${item.cluster} (${item.repeatCount} similar reports)</div>
      </div>
    </div>
    <div class="modal-box">
      <div class="modal-box-label">Investigated Root Cause</div>
      <div>${item.rootCause}</div>
    </div>
    <div class="modal-box">
      <div class="modal-box-label">Recommended Preventive Action</div>
      <div>${item.preventiveAction}</div>
    </div>
    <div class="modal-actions">
      <button id="modalResolveBtn" class="btn-primary" type="button">
        ${item.status === "Resolved" ? "Already Resolved" : "Mark as Resolved"}
      </button>
      <button id="modalDeleteBtn" class="btn-danger" type="button">Delete Ticket</button>
    </div>
  `;

  document.getElementById("modalResolveBtn").addEventListener("click", async () => {
    item.status = "Resolved";
    if (usingBackendApi) {
      await fetch("/api/complaints/status", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: item.id, status: "Resolved" })
      }).catch(() => {});
    } else {
      saveLocalFallback();
    }
    renderComplaintsTables();
    document.getElementById("detailModal").hidden = true;
    showToast(`<strong>${item.id}</strong> marked as <strong>Resolved</strong>.`);
  });

  document.getElementById("modalDeleteBtn").addEventListener("click", async () => {
    complaintsData = complaintsData.filter((c) => c.id !== item.id);
    kpiCounts.total = Math.max(0, kpiCounts.total - 1);
    if (usingBackendApi) {
      await fetch(`/api/complaints/${encodeURIComponent(item.id)}`, {
        method: "DELETE"
      }).catch(() => {});
    } else {
      saveLocalFallback();
    }
    updateKpiDisplay();
    renderComplaintsTables();
    renderSecondaryViews();
    document.getElementById("detailModal").hidden = true;
    showToast(`<strong>${item.id}</strong> deleted from database.`);
  });

  document.getElementById("detailModal").hidden = false;
}

function initModal() {
  const modal = document.getElementById("detailModal");
  const closeBtn = document.getElementById("closeModalBtn");

  closeBtn.addEventListener("click", () => {
    modal.hidden = true;
  });

  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.hidden = true;
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !modal.hidden) modal.hidden = true;
  });
}

/* ==========================================================================
   Custom Responsive Canvas Trend Chart (Zero external dependencies)
   ========================================================================== */
function drawTrendChart() {
  const canvas = document.getElementById("trendChart");
  if (!canvas) return;
  const rect = canvas.parentElement.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return;

  const dpr = window.devicePixelRatio || 1;
  canvas.width = rect.width * dpr;
  canvas.height = rect.height * dpr;
  const ctx = canvas.getContext("2d");
  ctx.scale(dpr, dpr);

  const w = rect.width;
  const h = rect.height;
  const pad = { top: 18, right: 18, bottom: 32, left: 38 };
  const plotW = w - pad.left - pad.right;
  const plotH = h - pad.top - pad.bottom;

  const series = TREND_SERIES[currentRange];
  const maxVal = Math.max(...series.total) * 1.15;
  const n = series.labels.length;

  ctx.clearRect(0, 0, w, h);

  // Horizontal grid lines & Y labels
  ctx.strokeStyle = "rgba(148, 163, 184, 0.12)";
  ctx.lineWidth = 1;
  ctx.font = "11px Inter, sans-serif";
  ctx.fillStyle = "#64748b";
  ctx.textAlign = "right";
  ctx.textBaseline = "middle";

  const steps = 4;
  for (let i = 0; i <= steps; i++) {
    const y = pad.top + (plotH / steps) * i;
    const val = Math.round(maxVal - (maxVal / steps) * i);
    ctx.beginPath();
    ctx.moveTo(pad.left, y);
    ctx.lineTo(w - pad.right, y);
    ctx.stroke();
    ctx.fillText(val, pad.left - 8, y);
  }

  const getX = (i) => pad.left + (n === 1 ? plotW / 2 : (plotW / (n - 1)) * i);
  const getY = (v) => pad.top + plotH - (v / maxVal) * plotH;

  // X-axis labels
  ctx.textAlign = "center";
  ctx.textBaseline = "top";
  ctx.fillStyle = "#94a3b8";
  series.labels.forEach((lbl, i) => {
    ctx.fillText(lbl, getX(i), h - pad.bottom + 10);
  });

  function drawAreaLine(data, strokeColor, fillStart, fillEnd) {
    const grad = ctx.createLinearGradient(0, pad.top, 0, pad.top + plotH);
    grad.addColorStop(0, fillStart);
    grad.addColorStop(1, fillEnd);

    ctx.beginPath();
    data.forEach((val, i) => {
      const x = getX(i);
      const y = getY(val);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.lineTo(getX(n - 1), pad.top + plotH);
    ctx.lineTo(getX(0), pad.top + plotH);
    ctx.closePath();
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.beginPath();
    data.forEach((val, i) => {
      const x = getX(i);
      const y = getY(val);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.strokeStyle = strokeColor;
    ctx.lineWidth = 2.5;
    ctx.lineJoin = "round";
    ctx.stroke();

    data.forEach((val, i) => {
      const x = getX(i);
      const y = getY(val);
      ctx.beginPath();
      ctx.arc(x, y, hoveredIndex === i ? 5.5 : 3.5, 0, Math.PI * 2);
      ctx.fillStyle = "#0b1120";
      ctx.fill();
      ctx.lineWidth = 2.2;
      ctx.strokeStyle = strokeColor;
      ctx.stroke();
    });
  }

  // Hover vertical guide
  if (hoveredIndex >= 0 && hoveredIndex < n) {
    const hx = getX(hoveredIndex);
    ctx.beginPath();
    ctx.moveTo(hx, pad.top);
    ctx.lineTo(hx, pad.top + plotH);
    ctx.strokeStyle = "rgba(34, 211, 238, 0.28)";
    ctx.setLineDash([4, 4]);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  drawAreaLine(series.total, "#22d3ee", "rgba(34, 211, 238, 0.25)", "rgba(34, 211, 238, 0.0)");
  drawAreaLine(series.recurring, "#8b5cf6", "rgba(139, 92, 246, 0.28)", "rgba(139, 92, 246, 0.0)");
}

function initChart() {
  const canvas = document.getElementById("trendChart");
  const tooltip = document.getElementById("chartTooltip");
  const rangeBtns = document.querySelectorAll(".seg-btn");

  rangeBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      rangeBtns.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      currentRange = btn.dataset.range;
      hoveredIndex = -1;
      tooltip.hidden = true;
      drawTrendChart();
    });
  });

  canvas.addEventListener("mousemove", (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const padLeft = 38;
    const padRight = 18;
    const plotW = rect.width - padLeft - padRight;
    const series = TREND_SERIES[currentRange];
    const n = series.labels.length;

    let closest = -1;
    let minDist = Infinity;
    for (let i = 0; i < n; i++) {
      const px = padLeft + (n === 1 ? plotW / 2 : (plotW / (n - 1)) * i);
      const dist = Math.abs(x - px);
      if (dist < minDist) {
        minDist = dist;
        closest = i;
      }
    }

    if (closest !== -1 && minDist < 48) {
      hoveredIndex = closest;
      tooltip.hidden = false;
      tooltip.innerHTML = `
        <div style="font-weight:600;margin-bottom:3px;color:#f1f5f9;">${series.labels[closest]}</div>
        <div style="color:#67e8f9;">Total: <strong>${series.total[closest]}</strong></div>
        <div style="color:#c4b5fd;">Recurring: <strong>${series.recurring[closest]}</strong></div>
      `;
      const tipX = Math.min(rect.width - 130, Math.max(12, x + 12));
      tooltip.style.left = `${tipX}px`;
      tooltip.style.top = `14px`;
      drawTrendChart();
    } else if (hoveredIndex !== -1) {
      hoveredIndex = -1;
      tooltip.hidden = true;
      drawTrendChart();
    }
  });

  canvas.addEventListener("mouseleave", () => {
    hoveredIndex = -1;
    tooltip.hidden = true;
    drawTrendChart();
  });

  window.addEventListener("resize", drawTrendChart);
  drawTrendChart();
}

function showToast(htmlMessage) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.innerHTML = htmlMessage;
  toast.hidden = false;
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => {
    toast.hidden = true;
  }, 4500);
}

function updateKpiDisplay() {
  document.getElementById("kpiTotal").textContent = kpiCounts.total;
  document.getElementById("kpiRecurring").textContent = kpiCounts.recurring;
  document.getElementById("kpiCritical").textContent = kpiCounts.critical;
  document.getElementById("kpiRootCauses").textContent = kpiCounts.rootCauses;
  document.getElementById("navTotalBadge").textContent = kpiCounts.total;
}

function inferPatternFromText(summary, category) {
  const text = summary.toLowerCase();
  if (text.includes("wifi") || text.includes("wi-fi") || text.includes("internet") || text.includes("network")) {
    return {
      cluster: "Evening Wi-Fi Congestion",
      rootCause: "Peak-hour bandwidth saturation and DHCP lease exhaustion in hostel blocks.",
      preventiveAction: "Deploy secondary dual-band APs and expand DHCP subnet capacity.",
      matched: true
    };
  }
  if (text.includes("water") || text.includes("cooler") || text.includes("mess") || text.includes("food")) {
    return {
      cluster: "RO Filter Maintenance Delay",
      rootCause: "Overdue RO filter maintenance and missing automated hygiene checklists.",
      preventiveAction: "Enforce bi-weekly TDS checks with QR-code inspection logs.",
      matched: true
    };
  }
  if (text.includes("portal") || text.includes("exam") || text.includes("upload") || text.includes("erp")) {
    return {
      cluster: "Portal Peak-Hour Timeout",
      rootCause: "Synchronous large file uploads blocking server worker threads near deadlines.",
      preventiveAction: "Enable client-side PDF compression and async object-storage uploads.",
      matched: true
    };
  }
  if (text.includes("ac") || text.includes("lab") || text.includes("power") || text.includes("socket")) {
    return {
      cluster: "Lab Load & HVAC Fault",
      rootCause: "High electrical load on aging lab sub-panels during afternoon sessions.",
      preventiveAction: "Dedicate a 63A HVAC line and perform monthly electrical load audits.",
      matched: true
    };
  }
  if (text.includes("bus") || text.includes("shuttle") || text.includes("transport") || text.includes("late")) {
    return {
      cluster: "Morning Shuttle Bottleneck",
      rootCause: "Single-bus schedule overlapping with peak morning highway congestion.",
      preventiveAction: "Advance morning departure by 15 minutes and add a peak-hour backup shuttle.",
      matched: true
    };
  }
  return {
    cluster: `${category} New Pattern`,
    rootCause: "Under initial investigation — queued for repeat-pattern correlation.",
    preventiveAction: "Monitor incoming reports over the next 7 days for recurring signatures.",
    matched: false
  };
}

function initSubmitFlow() {
  const quickBtn = document.getElementById("quickSubmitBtn");
  const form = document.getElementById("grievanceForm");

  quickBtn?.addEventListener("click", () => {
    const submitNav = document.querySelector('.nav-item[data-nav="submit"]');
    submitNav?.click();
  });

  form?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const summary = document.getElementById("grievanceSummary").value.trim();
    const location = document.getElementById("grievanceLocation").value.trim();
    const category = document.getElementById("grievanceCategory").value;
    const severity = document.getElementById("grievanceSeverity").value;

    if (!summary || !location) return;

    let newTicket;
    let matched = false;

    if (usingBackendApi) {
      try {
        const res = await fetch("/api/complaints", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ summary, location, category, severity })
        });
        const data = await res.json();
        newTicket = data.complaint;
        matched = data.matched;
        const existingCluster = patternsData.find((p) => p.name === newTicket.cluster);
        if (existingCluster) existingCluster.tickets = newTicket.repeatCount;
      } catch (_) {}
    }

    if (!newTicket) {
      const match = inferPatternFromText(summary, category);
      matched = match.matched;
      const existingCluster = patternsData.find((p) => p.name === match.cluster);
      let repeatCount = 1;
      if (existingCluster) {
        existingCluster.tickets += 1;
        repeatCount = existingCluster.tickets;
      }
      newTicket = {
        id: `GRV-2026-${nextTicketNumber++}`,
        summary,
        location,
        category,
        cluster: match.cluster,
        repeatCount,
        severity,
        status: matched ? "Pattern Linked" : "Investigating",
        reported: "Just now",
        rootCause: match.rootCause,
        preventiveAction: match.preventiveAction
      };
    }

    complaintsData.unshift(newTicket);
    kpiCounts.total += 1;
    if (matched) kpiCounts.recurring += 1;
    if (severity === "Critical") kpiCounts.critical += 1;
    if (!usingBackendApi) saveLocalFallback();

    updateKpiDisplay();
    renderComplaintsTables();
    renderSecondaryViews();
    form.reset();

    document.querySelector('.nav-item[data-nav="overview"]')?.click();
    showToast(
      `<strong>${newTicket.id}</strong> saved to ${usingBackendApi ? "backend database" : "browser DB"} &bull; Linked to <strong>${newTicket.cluster}</strong>.`
    );
  });
}

/* ==========================================================================
   Bootstrap
   ========================================================================== */
document.addEventListener("DOMContentLoaded", async () => {
  initNavigation();
  initModal();
  initSubmitFlow();
  await loadInitialData();
  updateKpiDisplay();
  renderPriorityPanel();
  renderComplaintsTables();
  renderSecondaryViews();
  initChart();

  document.getElementById("globalSearch").addEventListener("input", renderComplaintsTables);
  document.getElementById("categoryFilter").addEventListener("change", renderComplaintsTables);
  document.getElementById("severityFilter").addEventListener("change", renderComplaintsTables);
});
