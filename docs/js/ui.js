const { SPECIES, MODELS, RARITIES } = window;

function fmt(ms) {
  const s = Math.max(0, Math.floor(ms / 1000));
  const h = String(Math.floor(s / 3600)).padStart(2, "0");
  const m = String(Math.floor((s % 3600) / 60)).padStart(2, "0");
  const sec = String(s % 60).padStart(2, "0");
  return `${h}:${m}:${sec}`;
}

function statusLabel(p) {
  if (p.status === "free") return { text: "Свободен", cls: "free" };
  if (p.status === "tower") return { text: "В башне", cls: "tower" };
  const left = p.until - Date.now();
  if (left <= 0) return { text: "Свободен", cls: "free" };
  let base = "Отдыхает";
  if (p.status === "training") base = "На тренировке";
  else if (p.status === "busy") base = "В рейде";
  return { text: `${base} · ${fmt(left)}`, cls: p.status, until: p.until };
}

function renderPenguin(p, raidInfo) {
  const model = MODELS[p.model] || null;
  const species = SPECIES[p.species] || { name: p.species || "?" };
  const rarity = RARITIES[p.rarity] || RARITIES.common;

  // Если пингвин в рейде — статус busy с until рейда
  let st;
  if (raidInfo) {
    const left = raidInfo.until - Date.now();
    if (left > 0) {
      st = { text: `В рейде · ${fmt(left)}`, cls: "busy", until: raidInfo.until };
    } else {
      st = statusLabel(p);
    }
  } else {
    st = statusLabel(p);
  }

  const el = document.createElement("div");
  el.className = "penguin";

  const imgSrc = model ? model.icon : "";
  const imgAlt = model ? model.name : "нет модели";
  const placeholder = !model;

  el.innerHTML = `
    <div class="penguin-model">
      ${placeholder
        ? `<div class="model-placeholder">?</div>`
        : `<img src="${imgSrc}" alt="${imgAlt}" title="${imgAlt}">`}
    </div>
    <div class="penguin-meta">
      <span class="species">${species.name}</span>
      ${rarity.icon
        ? `<img class="rarity-badge" src="${rarity.icon}" alt="${rarity.name}" title="${rarity.name}">`
        : `<span class="rarity-text">${rarity.name}</span>`}
    </div>
    <div class="lvl">LVL ${p.level}</div>
    <div class="status ${st.cls}" data-until="${st.until || ""}">${st.text}</div>
  `;
  return el;
}

window.renderPlayers = function (players, raids) {
  const root = document.getElementById("players");
  root.innerHTML = "";
  const myPid = window.API.getPid();
  const loggedIn = window.API.isLoggedIn();

  // Индекс: "playerId:uid" → raid (только активные рейды)
  const raidIndex = new Map();
  const now = Date.now();
  for (const raid of (raids || [])) {
    if (raid.until <= now) continue;
    for (const mem of raid.members) {
      raidIndex.set(`${mem.playerId}:${mem.uid}`, raid);
    }
  }

  for (const pl of players) {
    const row = document.createElement("div");
    row.className = "player-row";
    row.dataset.pid = pl.id;

    const header = document.createElement("div");
    header.className = "player-header";
    header.innerHTML = `<span class="player-name">${pl.name}</span>`;

    const canEdit = loggedIn && (myPid === pl.id || window.API.isAdmin());
    if (canEdit) {
      const btn = document.createElement("button");
      btn.className = "edit-btn";
      btn.textContent = "✎";
      btn.title = "Редактировать";
      btn.onclick = () => window.openEditModal(pl, raidIndex);
      header.appendChild(btn);
    }
    row.appendChild(header);

    const grid = document.createElement("div");
    grid.className = "penguins";
    if (!pl.penguins.length) {
      grid.innerHTML = `<span class="empty">Нет пингвинов</span>`;
    } else {
      for (const p of pl.penguins) {
        const raid = raidIndex.get(`${pl.id}:${p.uid}`);
        grid.appendChild(renderPenguin(p, raid));
      }
    }
    row.appendChild(grid);
    root.appendChild(row);
  }
};

// Тикер таймеров
setInterval(() => {
  document.querySelectorAll(".status[data-until]").forEach(el => {
    const until = Number(el.dataset.until);
    if (!until) return;
    const left = until - Date.now();
    if (left <= 0) {
      el.textContent = "Свободен";
      el.className = "status free";
      el.removeAttribute("data-until");
    } else {
      let base = "Отдыхает";
      if (el.classList.contains("training")) base = "На тренировке";
      else if (el.classList.contains("busy")) base = "В рейде";
      el.textContent = `${base} · ${fmt(left)}`;
    }
  });
}, 1000);