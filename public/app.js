async function refresh() {
  const [metrics, leads] = await Promise.all([
    fetch("/api/metrics").then((r) => r.json()),
    fetch("/api/leads").then((r) => r.json()),
  ]);
  renderMode(metrics.helloDondiLive);
  renderMetrics(metrics);
  renderLeads(leads, metrics.targetSeconds);
}

function renderMode(live) {
  const el = document.getElementById("mode");
  el.textContent = live ? "HelloDondi: LIVE" : "HelloDondi: SIMULATION";
  el.className = "badge " + (live ? "live" : "sim");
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
      return `
      <div class="lead">
        <div class="top">
          <span class="name">${esc(l.name)}</span>
          <span class="pill ${l.status}">${l.status}</span>
        </div>
        <div class="src">${esc(l.source)} · ${esc(l.phone || l.email)}</div>
        ${l.message ? `<div class="meta">"${esc(l.message)}"</div>` : ""}
        <div class="meta">
          Speed-to-lead: <span class="${fast ? "fast" : "slow"}">${stl}</span>${channel}
          ${nextFu ? ` · next follow-up: ${nextFu.channel} @ ${new Date(nextFu.dueAt).toLocaleString()}` : ""}
        </div>
      </div>`;
    })
    .join("");
}

function esc(s) {
  return String(s || "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
}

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
