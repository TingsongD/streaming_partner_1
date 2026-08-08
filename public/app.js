const fmt = new Intl.NumberFormat("en-US");

async function fetchJSON(url, options) {
  const res = await fetch(url, options);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data;
}

async function refreshHealth() {
  const el = document.getElementById("health");
  try {
    await fetchJSON("/api/health");
    el.textContent = "API healthy";
    el.classList.add("ok");
  } catch {
    el.textContent = "API unavailable";
    el.classList.remove("ok");
  }
}

async function refreshStats() {
  const stats = await fetchJSON("/api/stats");
  document.getElementById("stat-partners").textContent = fmt.format(stats.totalPartners);
  document.getElementById("stat-live").textContent = fmt.format(stats.livePartners);
  document.getElementById("stat-viewers").textContent = fmt.format(stats.totalViewers);
}

async function refreshPartners() {
  const partners = await fetchJSON("/api/partners");
  const list = document.getElementById("partners");
  list.innerHTML = "";
  for (const p of partners) {
    const li = document.createElement("li");
    li.className = "partner";
    li.innerHTML = `
      <div>
        <div class="partner-name">${escapeHtml(p.name)}</div>
        <div class="partner-meta">${escapeHtml(p.platform)}</div>
      </div>
      <div class="partner-right">
        <span class="viewers">${fmt.format(p.viewers)} viewers</span>
        <span class="status ${p.live ? "live" : ""}">
          <span class="dot"></span>${p.live ? "Live" : "Offline"}
        </span>
      </div>`;
    list.appendChild(li);
  }
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[c]));
}

async function refreshAll() {
  await Promise.all([refreshStats(), refreshPartners()]);
}

document.getElementById("add-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.target;
  const errorEl = document.getElementById("form-error");
  errorEl.textContent = "";
  const payload = {
    name: form.name.value,
    platform: form.platform.value,
    viewers: Number(form.viewers.value) || 0,
    live: form.live.checked,
  };
  try {
    await fetchJSON("/api/partners", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    form.reset();
    form.viewers.value = "0";
    form.live.checked = false;
    await refreshAll();
  } catch (err) {
    errorEl.textContent = err.message;
  }
});

refreshHealth();
refreshAll();
setInterval(refreshHealth, 10000);
