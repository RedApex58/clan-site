const { API, SPECIES_KEYS, MODEL_KEYS, RARITY_KEYS } = window;

// ---------- Модалка входа ----------
function openLoginModal() {
  const pid = prompt("Твой id игрока (p1..p10) или admin:");
  if (!pid) return;
  const code = prompt("Код (5 цифр):");
  if (!code) return;
  API.login(pid.trim(), code.trim())
    .then(() => init())
    .catch(e => alert(e.message));
}

// ---------- Модалка редактирования ----------
window.openEditModal = function (player) {
  const modal = document.getElementById("edit-modal");
  const body  = document.getElementById("edit-body");
  let penguins = JSON.parse(JSON.stringify(player.penguins || []));

  function redraw() {
    body.innerHTML = "";
    penguins.forEach((p, i) => {
      const row = document.createElement("div");
      row.className = "edit-row";

      const rarityOptions = RARITY_KEYS.map(k =>
        `<option value="${k}" ${(p.rarity || "common") === k ? "selected" : ""}>${window.RARITIES[k].name}</option>`
      ).join("");

      const currentRarity = p.rarity || "common";
      const filteredModelKeys = MODEL_KEYS.filter(k => window.MODELS[k].rarity === currentRarity);
      const modelOptions = filteredModelKeys.map(k =>
        `<option value="${k}" ${p.model === k ? "selected" : ""}>${window.MODELS[k].name}</option>`
      ).join("");

      const speciesOptions = SPECIES_KEYS.map(k =>
        `<option value="${k}" ${p.species === k ? "selected" : ""}>${window.SPECIES[k].name}</option>`
      ).join("");

      row.innerHTML = `
        <select data-i="${i}" data-f="rarity">
          ${rarityOptions}
        </select>
        <select data-i="${i}" data-f="model">
          <option value="">— модель —</option>
          ${modelOptions}
        </select>
        <select data-i="${i}" data-f="species">
          ${speciesOptions}
        </select>
        <input type="number" min="1" max="999" value="${p.level}" data-i="${i}" data-f="level" title="Уровень">
        <select data-i="${i}" data-f="status">
          <option value="free"     ${p.status === "free"     ? "selected" : ""}>Свободен</option>
          <option value="resting"  ${p.status === "resting"  ? "selected" : ""}>Отдыхает</option>
          <option value="training" ${p.status === "training" ? "selected" : ""}>На тренировке</option>
          <option value="tower"    ${p.status === "tower"    ? "selected" : ""}>В башне</option>
        </select>
        <span class="duration ${(p.status === "free" || p.status === "tower") ? "hidden" : ""}">
          <input type="number" min="0" max="999"
            value="${p.until ? Math.max(0, Math.floor((p.until - Date.now()) / 3600000)) : 0}"
            data-i="${i}" data-f="h"> ч
          <input type="number" min="0" max="59"
            value="${p.until ? Math.max(0, Math.floor(((p.until - Date.now()) % 3600000) / 60000)) : 0}"
            data-i="${i}" data-f="m"> мин
        </span>
        <button data-del="${i}" class="del">✕</button>
      `;
      body.appendChild(row);
    });

    if (penguins.length < 20) {
      const add = document.createElement("button");
      add.className = "add-btn";
      add.textContent = "+ Добавить пингвина";
      add.onclick = () => {
        penguins.push({
          uid: crypto.randomUUID().slice(0, 8),
          model: "",
          species: SPECIES_KEYS[0],
          rarity: "common",
          level: 1,
          status: "free",
        });
        redraw();
      };
      body.appendChild(add);
    }

    const counter = document.createElement("div");
    counter.className = "counter";
    counter.textContent = `Пингвинов: ${penguins.length}/20`;
    body.appendChild(counter);
  }
  redraw();

  body.oninput = (e) => {
    const i = Number(e.target.dataset.i);
    const f = e.target.dataset.f;
    if (isNaN(i) || !f) return;
    const p = penguins[i];
    if (f === "level") {
      p.level = Math.max(1, Math.min(999, parseInt(e.target.value) || 1));
    } else if (f === "species") {
      p.species = e.target.value;
    } else if (f === "model") {
      p.model = e.target.value;
    } else if (f === "rarity") {
      p.rarity = e.target.value;
      if (p.model && window.MODELS[p.model] && window.MODELS[p.model].rarity !== p.rarity) {
        p.model = "";
      }
      redraw();
    } else if (f === "status") {
      p.status = e.target.value;
      if (p.status === "free" || p.status === "tower") delete p.until;
      else if (!p.until) p.until = Date.now() + 60 * 60 * 1000;
      redraw();
    }
  };

  body.onclick = (e) => {
    const d = e.target.dataset.del;
    if (d !== undefined) {
      if (confirm("Удалить этого пингвина?")) {
        penguins.splice(Number(d), 1);
        redraw();
      }
    }
  };

  modal.classList.remove("hidden");

  document.getElementById("edit-save").onclick = async () => {
    penguins.forEach((p, i) => {
      if (p.status !== "free" && p.status !== "tower") {
        const hEl = body.querySelector(`[data-i="${i}"][data-f="h"]`);
        const mEl = body.querySelector(`[data-i="${i}"][data-f="m"]`);
        if (hEl && mEl) {
          const h = parseInt(hEl.value) || 0;
          const m = parseInt(mEl.value) || 0;
          p.until = Date.now() + (h * 60 + m) * 60000;
        }
      }
    });
    try {
      await API.save(player.id, penguins);
      modal.classList.add("hidden");
      init();
    } catch (e) {
      alert(e.message);
    }
  };

  document.getElementById("edit-cancel").onclick = () => modal.classList.add("hidden");
};

// ---------- Инициализация ----------
async function init() {
  try {
    const state = await API.loadState();
    window.PLAYERS_CACHE = state.players;
    window.renderPlayers(state.players, state.raids);
    renderAdminPanel(state.raids);
    renderActivityPanel(state.players, state.raids);
  } catch (e) {
    document.getElementById("players").innerHTML =
      `<div class="error">${e.message}</div>`;
  }

  const loginBtn = document.getElementById("login-btn");
  if (API.isLoggedIn()) {
    loginBtn.textContent = "Выйти";
    loginBtn.onclick = () => { API.logout(); init(); };
  } else {
    loginBtn.textContent = "Войти";
    loginBtn.onclick = openLoginModal;
  }
}

// ---------- Админ-панель ----------
function renderAdminPanel(raids) {
  const panel = document.getElementById("admin-panel");
  if (!panel) return;
  if (!API.isAdmin()) {
    panel.classList.add("hidden");
    panel.innerHTML = "";
    return;
  }
  panel.classList.remove("hidden");

  const now = Date.now();
  const active = (raids || []).filter(r => r.until > now);

  let html = `<div class="admin-title">Админ-панель</div>`;
  html += `<button id="new-raid-btn" class="raid-new">+ Новый рейд</button>`;

  if (active.length) {
    html += `<div class="raid-list">`;
    for (const r of active) {
      const left = r.until - now;
      const membersText = r.members.map(m => {
        const pl = (window.PLAYERS_CACHE || []).find(x => x.id === m.playerId);
        if (!pl) return m.playerId;
        const peng = (pl.penguins || []).find(p => p && p.uid === m.uid);
        const modelName = peng && peng.model && window.MODELS[peng.model]
          ? window.MODELS[peng.model].name
          : "?";
        const lvl = peng ? peng.level : "?";
        return `${pl.name} (${modelName}, LVL ${lvl})`;
      }).join(", ");
      html += `<div class="raid-item">
        <span class="raid-name">${r.name || "Рейд"}</span>
        <span class="raid-members">${membersText}</span>
        <span class="raid-left">${fmt(left)}</span>
      </div>`;
    }
    html += `</div>`;
  } else {
    html += `<div class="raid-empty">Активных рейдов нет</div>`;
  }

  panel.innerHTML = html;

  document.getElementById("new-raid-btn").onclick = () => openRaidModal();
}

// ---------- Панель «Клановая активность» (read-only, для всех) ----------
function renderActivityPanel(players, raids) {
  const panel = document.getElementById("activity-panel");
  if (!panel) return;

  const now = Date.now();
  const activeRaids = (raids || []).filter(r => r.until > now);

  // Собираем пингвинов в башне
  const towerPenguins = [];
  for (const pl of (players || [])) {
    for (const p of (pl.penguins || [])) {
      if (p && p.status === "tower") {
        towerPenguins.push({ player: pl, penguin: p });
      }
    }
  }

  let html = `<div class="activity-title">Клановая активность</div>`;

  // Рейды
  if (activeRaids.length) {
    html += `<div class="activity-section">`;
    html += `<div class="activity-subtitle">Рейды</div>`;
    html += `<div class="raid-list">`;
    for (const r of activeRaids) {
      const left = r.until - now;
      const membersText = r.members.map(m => {
        const pl = (players || []).find(x => x.id === m.playerId);
        if (!pl) return m.playerId;
        const peng = (pl.penguins || []).find(p => p && p.uid === m.uid);
        const modelName = peng && peng.model && window.MODELS[peng.model]
          ? window.MODELS[peng.model].name
          : "?";
        const lvl = peng ? peng.level : "?";
        return `${pl.name} (${modelName}, LVL ${lvl})`;
      }).join(", ");
      html += `<div class="raid-item">
        <span class="raid-name">${r.name || "Рейд"}</span>
        <span class="raid-members">${membersText}</span>
        <span class="raid-left">${fmt(left)}</span>
      </div>`;
    }
    html += `</div></div>`;
  }

  // Башня
  if (towerPenguins.length) {
    html += `<div class="activity-section">`;
    html += `<div class="activity-subtitle">Башня (${towerPenguins.length}/10)</div>`;
    html += `<div class="tower-list">`;
    for (const { player, penguin } of towerPenguins) {
      const modelName = penguin.model && window.MODELS[penguin.model]
        ? window.MODELS[penguin.model].name
        : "?";
      html += `<span class="tower-item">${player.name} (${modelName}, LVL ${penguin.level})</span>`;
    }
    html += `</div></div>`;
  }

  // Пусто
  if (!activeRaids.length && !towerPenguins.length) {
    html += `<div class="activity-empty">Активности нет</div>`;
  }

  panel.innerHTML = html;

  // Рейды из Google Таблицы (загружаем асинхронно)
  renderRaidsFromSheet(panel);
}

// ---------- Цвет исхода ----------
function outcomeColorClass(outcome) {
  const o = String(outcome || "").trim().toLowerCase();
  if (o === "успех") return "outcome-success";
  if (o === "провал") return "outcome-fail";
  return "";
}

// ---------- Рейды из Google Таблицы ----------
async function renderRaidsFromSheet(panel) {
  // Создаём контейнер, если ещё нет
  let box = document.getElementById("raids-sheet");
  if (!box) {
    box = document.createElement("div");
    box.id = "raids-sheet";
    box.className = "activity-section";
    panel.appendChild(box);
  }

  box.innerHTML = `<div class="activity-subtitle">Рейды (из таблицы)</div><div class="raids-loading">Загрузка…</div>`;

  try {
    const { last5, totalNet } = await API.loadRaids();

    if (!last5 || !last5.length) {
      box.innerHTML = `<div class="activity-subtitle">Рейды (из таблицы)</div><div class="activity-empty">Пока нет событий</div>`;
      return;
    }

    const rows = last5.map(e => {
      const balanceClass = e.balance < 0 ? "balance-negative" : "balance-positive";
      const outcomeClass = outcomeColorClass(e.outcome);
      return `
        <tr>
          <td>${e.date}</td>
          <td>${e.type}</td>
          <td>${e.details}</td>
          <td>${e.contributions}</td>
          <td>${e.spend}</td>
          <td class="${outcomeClass}">${e.outcome}</td>
          <td class="${balanceClass}">${e.balance.toLocaleString("ru-RU")}</td>
        </tr>
      `;
    }).join("");

    box.innerHTML = `
      <div class="activity-subtitle">Рейды (из таблицы)</div>
      <div class="raids-total">
        Всего заработано чистыми: <strong>${totalNet.toLocaleString("ru-RU")}</strong>
      </div>
      <table class="raids-table">
        <thead>
          <tr>
            <th>Дата</th>
            <th>Тип</th>
            <th>Подробнее</th>
            <th>Взносы</th>
            <th>Траты</th>
            <th>Исход</th>
            <th>Баланс</th>
          </tr>
        </thead>
        <tbody>${rows}</tbody>
      </table>
    `;
  } catch (e) {
    box.innerHTML = `<div class="activity-subtitle">Рейды (из таблицы)</div><div class="error">Ошибка загрузки: ${e.message}</div>`;
  }
}

// ---------- Модалка создания рейда ----------
async function openRaidModal() {
  const modal = document.getElementById("raid-modal");
  const body = document.getElementById("raid-body");

  let state;
  try {
    state = await API.loadState();
  } catch (e) {
    alert("Не удалось загрузить данные: " + e.message);
    return;
  }
  window.PLAYERS_CACHE = state.players;

  const now = Date.now();
  const busyUids = new Set();
  for (const raid of (state.raids || [])) {
    if (raid.until <= now) continue;
    for (const mem of raid.members) busyUids.add(`${mem.playerId}:${mem.uid}`);
  }

  body.innerHTML = "";
  for (const pl of state.players) {
    const row = document.createElement("div");
    row.className = "raid-row";
    row.innerHTML = `<div class="raid-player">${pl.name}</div>`;

    const select = document.createElement("select");
    select.dataset.playerId = pl.id;
    select.innerHTML = `<option value="">— не участвует —</option>`;

    for (const p of pl.penguins) {
      const key = `${pl.id}:${p.uid}`;
      if (busyUids.has(key)) continue;
      const modelName = p.model && window.MODELS[p.model] ? window.MODELS[p.model].name : "?";
      const opt = document.createElement("option");
      opt.value = p.uid;
      opt.textContent = `${modelName} · LVL ${p.level}`;
      select.appendChild(opt);
    }

    if (select.options.length <= 1) {
      const opt = document.createElement("option");
      opt.value = "";
      opt.textContent = "— нет свободных пингвинов —";
      opt.disabled = true;
      select.appendChild(opt);
    }

    row.appendChild(select);
    body.appendChild(row);
  }

  modal.classList.remove("hidden");

  document.getElementById("raid-cancel").onclick = () => modal.classList.add("hidden");
  document.getElementById("raid-create").onclick = async () => {
    const members = [];
    body.querySelectorAll("select[data-player-id]").forEach(sel => {
      if (sel.value) members.push({ playerId: sel.dataset.playerId, uid: sel.value });
    });
    if (!members.length) {
      alert("Выбери хотя бы одного пингвина");
      return;
    }
    const h = parseInt(document.getElementById("raid-hours").value) || 0;
    const m = parseInt(document.getElementById("raid-minutes").value) || 0;
    if (h <= 0 && m <= 0) {
      alert("Укажи длительность больше 0");
      return;
    }
    const name = (document.getElementById("raid-name")?.value || "").trim();
    try {
      await API.createRaid(members, h, m, name);
      modal.classList.add("hidden");
      init();
    } catch (e) {
      alert(e.message);
    }
  };
}
init();