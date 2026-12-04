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

      // модель
      const modelOptions = MODEL_KEYS.map(k =>
        `<option value="${k}" ${p.model === k ? "selected" : ""}>${window.MODELS[k].name}</option>`
      ).join("");

      // класс
      const speciesOptions = SPECIES_KEYS.map(k =>
        `<option value="${k}" ${p.species === k ? "selected" : ""}>${window.SPECIES[k].name}</option>`
      ).join("");

      // рарность
      const rarityOptions = RARITY_KEYS.map(k =>
        `<option value="${k}" ${(p.rarity || "common") === k ? "selected" : ""}>${window.RARITIES[k].name}</option>`
      ).join("");

      row.innerHTML = `
        <select data-i="${i}" data-f="model">
          <option value="">— модель —</option>
          ${modelOptions}
        </select>
        <select data-i="${i}" data-f="species">
          ${speciesOptions}
        </select>
        <select data-i="${i}" data-f="rarity">
          ${rarityOptions}
        </select>
        <input type="number" min="1" max="999" value="${p.level}" data-i="${i}" data-f="level" title="Уровень">
        <select data-i="${i}" data-f="status">
          <option value="free"     ${p.status === "free"     ? "selected" : ""}>Свободен</option>
          <option value="resting"  ${p.status === "resting"  ? "selected" : ""}>Отдыхает</option>
          <option value="training" ${p.status === "training" ? "selected" : ""}>На тренировке</option>
        </select>
        <span class="duration ${p.status === "free" ? "hidden" : ""}">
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

    if (penguins.length < 10) {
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
    counter.textContent = `Пингвинов: ${penguins.length}/10`;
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
    } else if (f === "status") {
      p.status = e.target.value;
      if (p.status === "free") delete p.until;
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
      if (p.status !== "free") {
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
    const players = await API.loadPlayers();
    window.renderPlayers(players);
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

init();