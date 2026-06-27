async function refresh() {
  const [metrics, leads] = await Promise.all([
    fetch("/api/metrics").then((r) => r.json()),
    fetch("/api/leads").then((r) => r.json()),
  ]);
  renderMode(metrics);
  renderMetrics(metrics);
  renderLeads(leads, metrics.targetSeconds);
}

function renderMode(m) {
  const el = document.getElementById("mode");
  const dondi = m.helloDondiLive ? "HelloDondi LIVE" : "HelloDondi SIM";
  const email = m.emailLive ? "Email LIVE" : "Email SIM";
  el.textContent = `${dondi} · ${email}`;
  el.className = "badge " + (m.helloDondiLive && m.emailLive ? "live" : "sim");
}

function renderMetrics(m) {
  const cards = [
    { num: m.totalLeads, label: "Total leads" },
    { num: m.engagementRate + "%", label: "Engaged (HelloDondi)" },
    { num: m.avgSpeedToLeadSeconds + "s", label: "Avg speed-to-lead" },
    { num: m.withinTargetRate + "%", label: `Within ${m.targetSeconds}s target` },
  ];
  document.getElementById("metrics").innerHTML = cards
    .map((c) => `<div class="metric"><div class="num">${c.num}</div><div class="label">${c.label}</div></div>`)
    .join("");
}

function renderLeads(leads, target) {
  const el = document.getElementById("leads");
  if (!leads.length) {
    el.innerHTML = '<p class="hint">No leads yet. Submit one, or run <code>npm run seed</code>.</p>';
    return;
  }
  el.innerHTML = leads
    .map((l) => {
      const stl = l.engagedAt
        ? ((new Date(l.engagedAt) - new Date(l.createdAt)) / 1000).toFixed(1) + "s"
        : "—";
      const fast = l.engagedAt && (new Date(l.engagedAt) - new Date(l.createdAt)) / 1000 <= target;
      const channel = l.answering?.channel ? ` · ${l.answering.channel}` : "";
      const nextFu = (l.followups || []).find((f) => f.status === "scheduled");
      const sentFu = (l.followups || []).filter((f) => f.status === "sent").length;
      const totalFu = (l.followups || []).length;
      const emails = (l.emails || [])
        .map((e) => `<li>${esc(e.kind)} → ${esc(e.to || "—")} <span class="src">[${esc(e.mode)}]</span></li>`)
        .join("");
      return `
      <div class="lead">
        <div class="top">
          <span class="name">${esc(l.name)}</span>
          <span class="pill ${l.status}">${l.status}</span>
        </div>
        <div class="src">${esc(l.source)} · ${esc(l.phone || l.email)}</div>
        ${l.message ? `<div class="meta">"${esc(l.message)}"</div>` : ""}
        ${l.transcript ? `<details class="meta"><summary>Transcript</summary><pre>${esc(l.transcript)}</pre></details>` : ""}
        <div class="meta">
          Speed-to-lead: <span class="${fast ? "fast" : "slow"}">${stl}</span>${channel}
        </div>
        ${emails ? `<div class="meta">Emails sent:<ul>${emails}</ul></div>` : ""}
        <div class="meta">
          Follow-ups: ${sentFu}/${totalFu} sent${
            nextFu ? ` · next: ${esc(nextFu.key)} @ ${new Date(nextFu.dueAt).toLocaleString()}` : ""
          }
        </div>
      </div>`;
    })
    .join("");
}

function esc(s) {
  return String(s || "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
}

document.getElementById("callForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const body = Object.fromEntries(new FormData(e.target).entries());
  body.source = "HelloDondi call";
  const out = document.getElementById("callResult");
  const res = await fetch("/api/hellodondi/callback", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (res.ok) {
    const r = await res.json();
    out.textContent = `✓ Transcript → realtor (${r.realtorEmailed ? "sent" : "skipped"}), confirmation → caller (${r.callerEmailed ? "sent" : "skipped"}). Follow-up emails scheduled.`;
    e.target.reset();
    refresh();
  } else {
    const err = await res.json().catch(() => ({}));
    out.textContent = "✗ " + (err.error || "Failed");
  }
});

document.getElementById("leadForm").addEventListener("submit", async (e) => {
  e.preventDefault();
  const fd = new FormData(e.target);
  const body = Object.fromEntries(fd.entries());
  const res = await fetch("/api/leads", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const out = document.getElementById("formResult");
  if (res.ok) {
    const r = await res.json();
    out.textContent = `✓ Engaged in ${r.speedToLeadSeconds}s via HelloDondi (${r.answering.mode}/${r.answering.channel}). Follow-ups scheduled.`;
    e.target.reset();
    refresh();
  } else {
    const err = await res.json().catch(() => ({}));
    out.textContent = "✗ " + (err.error || "Failed");
  }
});

refresh();
setInterval(refresh, 5000);
