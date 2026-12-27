const { API_BASE } = window.APP_CONFIG;
const TOKEN_KEY = "clan_token";
const PID_KEY   = "clan_pid";

window.API = {
  getToken() { return localStorage.getItem(TOKEN_KEY); },
  getPid()   { return localStorage.getItem(PID_KEY); },
  getRole() { return localStorage.getItem("clan_role") || "player"; },
  isAdmin() { return this.getRole() === "admin"; },
  isLoggedIn() { return !!this.getToken(); },
  logout() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(PID_KEY);
    localStorage.removeItem("clan_role");
  },

  async login(playerId, code) {
    const r = await fetch(`${API_BASE}/api/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ playerId, code }),
    });
    if (!r.ok) throw new Error("Неверный код");
    const data = await r.json();
    localStorage.setItem(TOKEN_KEY, data.token);
    localStorage.setItem(PID_KEY, data.playerId);
    localStorage.setItem("clan_role", data.role || "player");
    return data;
  },

  async loadPlayers() {
    const r = await fetch(`${API_BASE}/api/players`);
    if (!r.ok) throw new Error("Не удалось загрузить данные");
    return r.json();
  },

  async loadState() {
    const r = await fetch(`${API_BASE}/api/state`);
    if (!r.ok) throw new Error("Не удалось загрузить данные");
    return r.json();
  },

  async loadRaids() {
    const r = await fetch(`${API_BASE}/api/raids`);
    if (!r.ok) throw new Error("Не удалось загрузить рейды");
    return r.json();
  },

  async createRaid(members, hours, minutes, name) {
    const r = await fetch(`${API_BASE}/api/raids`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${this.getToken()}`,
      },
      body: JSON.stringify({ members, hours, minutes, name }),
    });
    if (r.status === 401) { this.logout(); throw new Error("Сессия истекла"); }
    if (r.status === 403) throw new Error("Нет прав (нужен админ)");
    if (!r.ok) {
      const e = await r.json().catch(() => ({}));
      throw new Error(e.error || "Ошибка создания рейда");
    }
    return r.json();
  },

  async save(playerId, penguins) {
    const r = await fetch(`${API_BASE}/api/players/${playerId}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${this.getToken()}`,
      },
      body: JSON.stringify({ penguins }),
    });
    if (r.status === 401) {
      this.logout();
      throw new Error("Сессия истекла — войди заново");
    }
    if (!r.ok) {
      const e = await r.json().catch(() => ({}));
      throw new Error(e.error || "Ошибка сохранения");
    }
    return r.json();
  },
};