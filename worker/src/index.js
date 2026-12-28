// ===== Конфиг =====
const PLAYERS = [
  { id: "p1",  name: "RedWings58" },
  { id: "p2",  name: "Maks_na_telege" },
  { id: "p3",  name: "Aleksandr145666" },
  { id: "p4",  name: "AjaxSpace" },
  { id: "p5",  name: "EremoWM" },
  { id: "p6",  name: "dramxa" },
  { id: "p7",  name: "insomnia688" },
  { id: "p8",  name: "fokandrey1987" },
  { id: "p9",  name: "V_talic" },
  { id: "p10", name: "Ataslik" },
];

const SPECIES = ["warrior","ranger","mystic","support","protector"];
const STATUSES = ["free","resting","training","busy","tower"];
const MAX_PENGUINS = 20;
const TOKEN_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 дней
const REST_AFTER_RAID_MS = 19 * 60 * 60 * 1000; // 19 часов
const ALLOWED_ORIGIN = "https://redapex58.github.io";
const RAIDS_CSV_URL = "https://docs.google.com/spreadsheets/d/e/2PACX-1vT-9DonhFhngySLKlUX6BuUqwIwbsxo9HvvJxHFTwaMR7QTUGF_xnGm-Tur3WWs8qj3h91hZXLx5l4w/pub?gid=144373067&single=true&output=csv";

// ===== Утилиты =====
const enc = new TextEncoder();

async function sha256Hex(str) {
  const buf = await crypto.subtle.digest("SHA-256", enc.encode(str));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
}

async function hmacSign(secret, data) {
  const key = await crypto.subtle.importKey(
    "raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(data));
  return btoa(String.fromCharCode(...new Uint8Array(sig)))
    .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function b64urlDecode(s) {
  s = s.replace(/-/g, "+").replace(/_/g, "/");
  while (s.length % 4) s += "=";
  return atob(s);
}

async function issueToken(env, pid) {
  const payload = JSON.stringify({ pid, exp: Date.now() + TOKEN_TTL_MS });
  const p64 = btoa(payload).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const sig = await hmacSign(env.JWT_SECRET, p64);
  return `${p64}.${sig}`;
}

async function verifyToken(env, token) {
  if (!token || !token.includes(".")) return null;
  const [p64, sig] = token.split(".");
  const expected = await hmacSign(env.JWT_SECRET, p64);
  if (sig !== expected) return null;
  try {
    const payload = JSON.parse(b64urlDecode(p64));
    if (typeof payload.exp !== "number" || payload.exp < Date.now()) return null;
    if (payload.pid !== "admin" && !PLAYERS.find(p => p.id === payload.pid)) return null;
    return payload;
  } catch { return null; }
}

function corsHeaders() {
  return {
    "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
    "Access-Control-Max-Age": "86400",
  };
}

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", ...corsHeaders() },
  });
}

// ===== Валидация =====
const MODELS = [
  // Elite
  "blacksmith_elite","builder_elite","diver_elite","fisher_elite","guardian_elite",
  "hunter_elite","navigator_elite","raider_elite","scout_elite","trader_elite",
  "garland_elite",
  // Alpha
  "ancient_alpha","crystal_alpha","cyber","dark_mage","emperor_alpha",
  "frost_keeper","ghost_alpha","lava","oracle_alpha","storm_alpha",
  "firework_alpha",
  // Eternal
  "ancient_eternal","crystal_eternal","emperor_eternal","flame_eternal","frost_eternal",
  "ghost_eternal","moon_eternal","oracle_eternal","storm_eternal","void_eternal",
  "aurora_eternal",
  // Infinity
  "abyss_inf","celestial_inf","cosmic_inf","genesis_inf","nova_inf",
  "oblivion_inf","prism_inf","quantum_inf","rift_inf","titan_inf",
  "frostfest_infinity",
];
const RARITIES = ["common","elite","alpha","eternal","infinity"];

function validatePenguins(penguins) {
  if (!Array.isArray(penguins)) return "penguins must be array";
  if (penguins.length > MAX_PENGUINS) return `max ${MAX_PENGUINS} penguins`;
  const seenUids = new Set();
  for (const p of penguins) {
    if (!p || typeof p !== "object") return "bad penguin";
    if (typeof p.uid !== "string" || p.uid.length < 1 || p.uid.length > 32) return "bad uid";
    if (seenUids.has(p.uid)) return "duplicate uid";
    seenUids.add(p.uid);
    if (!SPECIES.includes(p.species)) return "bad species";
    if (!Number.isInteger(p.level) || p.level < 1 || p.level > 999) return "bad level";
    if (!STATUSES.includes(p.status)) return "bad status";
    if (p.status !== "free" && p.status !== "tower") {
      if (typeof p.until !== "number" || !isFinite(p.until)) return "bad until";
    }
    if (p.model !== undefined && p.model !== null && p.model !== "" && !MODELS.includes(p.model)) return "bad model";
    if (p.rarity !== undefined && !RARITIES.includes(p.rarity)) return "bad rarity";
  }
  return null;
}

function sanitizePenguins(penguins) {
  return penguins.map(p => ({
    uid: String(p.uid).slice(0, 32),
    model: p.model || null,
    species: p.species,
    rarity: p.rarity || "common",
    level: p.level,
    status: p.status,
    ...(p.status !== "free" && p.status !== "tower" ? { until: p.until } : {}),
  }));
}

// ===== Google Sheets: рейды =====
function parseCSV(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') { cell += '"'; i++; }
        else inQuotes = false;
      } else cell += ch;
    } else {
      if (ch === '"') inQuotes = true;
      else if (ch === ",") { row.push(cell); cell = ""; }
      else if (ch === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; }
      else if (ch === "\r") { /* skip */ }
      else cell += ch;
    }
  }
  if (cell.length > 0 || row.length > 0) { row.push(cell); rows.push(row); }
  return rows;
}

function toNumber(v) {
  if (v == null) return 0;
  const s = String(v).replace(/\s/g, "").replace(",", ".").replace(/[^\d.\-]/g, "");
  const n = parseFloat(s);
  return isFinite(n) ? n : 0;
}

async function loadRaidsFromSheet() {
  const r = await fetch(RAIDS_CSV_URL, { cf: { cacheTtl: 60 } });
  if (!r.ok) throw new Error("sheet fetch failed: " + r.status);
  const csv = await r.text();
  const rows = parseCSV(csv);
  if (rows.length < 2) return { last5: [], totalNet: 0 };

  const dataRows = rows.slice(1).filter(r => r.some(c => String(c).trim() !== ""));

  // A=0 Дата, B=1 Тип, C=2 Подробнее, D=3 Взносы,
  // E=4 Траты, F=5 Исход, G=6 Доходы, H=7 Баланс
  const events = dataRows.map(r => ({
    date: (r[0] || "").trim(),
    type: (r[1] || "").trim(),
    details: (r[2] || "").trim(),
    contributions: (r[3] || "").trim(),
    spend: (r[4] || "").trim(),
    outcome: (r[5] || "").trim(),
    income: (r[6] || "").trim(),
    balance: toNumber(r[7]),
  }));

  const last5 = events.slice(-5).reverse();
  const totalNet = events.reduce((s, e) => s + e.balance, 0);

  return { last5, totalNet };
}

// ===== Роутер =====
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const path = url.pathname;

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders() });
    }

    try {
      // GET /api/players (оставляем для совместимости)
      if (request.method === "GET" && path === "/api/players") {
        const out = [];
        for (const pl of PLAYERS) {
          const raw = await env.CLAN_KV.get(`player:${pl.id}`);
          let penguins = [];
          if (raw) {
            try { penguins = JSON.parse(raw).penguins || []; } catch {}
          }
          out.push({ id: pl.id, name: pl.name, penguins });
        }
        return json(out);
      }

      // GET /api/raids — данные из Google Таблицы (статистика)
      if (request.method === "GET" && path === "/api/raids") {
        try {
          const data = await loadRaidsFromSheet();
          return json(data);
        } catch (e) {
          return json({ error: "sheet unavailable", detail: String(e) }, 502);
        }
      }

      // GET /api/state — игроки + рейды + миграция истёкших рейдов в resting 19ч
      if (request.method === "GET" && path === "/api/state") {
        // Читаем всех игроков
        const playersMap = new Map();
        for (const pl of PLAYERS) {
          const raw = await env.CLAN_KV.get(`player:${pl.id}`);
          let penguins = [];
          if (raw) {
            try { penguins = JSON.parse(raw).penguins || []; } catch {}
          }
          playersMap.set(pl.id, { id: pl.id, name: pl.name, penguins });
        }

        // Читаем рейды
        const raidsRaw = await env.CLAN_KV.get("raids");
        let raids = [];
        if (raidsRaw) {
          try { raids = JSON.parse(raidsRaw) || []; } catch {}
        }

        // Миграция: истёкшие рейды → resting на 19ч для их участников
        const now = Date.now();
        const activeRaids = [];
        const dirtyPlayers = new Set();

        for (const raid of raids) {
          if (raid.until > now) {
            activeRaids.push(raid);
            continue;
          }
          for (const mem of (raid.members || [])) {
            const pl = playersMap.get(mem.playerId);
            if (!pl) continue;
            const peng = (pl.penguins || []).find(p => p && p.uid === mem.uid);
            if (!peng) continue;
            peng.status = "resting";
            peng.until = now + REST_AFTER_RAID_MS;
            dirtyPlayers.add(mem.playerId);
          }
        }

        for (const pid of dirtyPlayers) {
          const pl = playersMap.get(pid);
          if (!pl) continue;
          await env.CLAN_KV.put(`player:${pid}`, JSON.stringify(pl));
        }

        if (activeRaids.length !== raids.length) {
          await env.CLAN_KV.put("raids", JSON.stringify(activeRaids));
        }

        return json({ players: [...playersMap.values()], raids: activeRaids });
      }

      // POST /api/login
      if (request.method === "POST" && path === "/api/login") {
        const body = await request.json().catch(() => null);
        if (!body || typeof body.playerId !== "string" || typeof body.code !== "string") {
          return json({ error: "bad request" }, 400);
        }

        if (body.playerId === "admin") {
          const adminHash = env.CODE_HASH_P1;
          if (!adminHash) return json({ error: "invalid credentials" }, 401);
          const calcHash = await sha256Hex(env.SALT + body.code);
          if (calcHash !== adminHash) return json({ error: "invalid credentials" }, 401);
          const token = await issueToken(env, "admin");
          return json({ token, playerId: "admin", role: "admin" });
        }

        const player = PLAYERS.find(p => p.id === body.playerId);
        if (!player) return json({ error: "invalid credentials" }, 401);

        const storedHash = env[`CODE_HASH_${player.id.toUpperCase()}`];
        if (!storedHash) return json({ error: "invalid credentials" }, 401);

        const calcHash = await sha256Hex(env.SALT + body.code);
        if (calcHash !== storedHash) return json({ error: "invalid credentials" }, 401);

        const token = await issueToken(env, player.id);
        return json({ token, playerId: player.id, role: "player" });
      }

      // POST /api/players/:id
      const m = path.match(/^\/api\/players\/(p\d{1,2})$/);
      if (request.method === "POST" && m) {
        const playerId = m[1];
        if (!PLAYERS.find(p => p.id === playerId)) return json({ error: "not found" }, 404);

        const auth = request.headers.get("Authorization") || "";
        const token = auth.startsWith("Bearer ") ? auth.slice(7) : null;
        const payload = await verifyToken(env, token);
        if (!payload) return json({ error: "unauthorized" }, 401);
        if (payload.pid !== "admin" && payload.pid !== playerId) {
          return json({ error: "forbidden" }, 403);
        }

        const text = await request.text();
        if (text.length > 32 * 1024) return json({ error: "too large" }, 413);
        let body;
        try { body = JSON.parse(text); } catch { return json({ error: "bad json" }, 400); }

        // Проверка лимита башни: не больше 10 по клану и не больше 1 от игрока
        const towerCountInPayload = (body.penguins || []).filter(p => p && p.status === "tower").length;
        if (towerCountInPayload > 1) {
          return json({ error: "max 1 tower penguin per player" }, 400);
        }
        if (towerCountInPayload === 1) {
          let totalTower = 0;
          for (const pl of PLAYERS) {
            if (pl.id === playerId) continue;
            const raw = await env.CLAN_KV.get(`player:${pl.id}`);
            if (raw) {
              try {
                const data = JSON.parse(raw);
                totalTower += (data.penguins || []).filter(p => p && p.status === "tower").length;
              } catch {}
            }
          }
          if (totalTower >= 10) {
            return json({ error: "tower is full (max 10 in clan)" }, 400);
          }
        }

        const err = validatePenguins(body.penguins);
        if (err) return json({ error: err }, 400);

        const clean = {
          id: playerId,
          name: PLAYERS.find(p => p.id === playerId).name,
          penguins: sanitizePenguins(body.penguins),
        };
        await env.CLAN_KV.put(`player:${playerId}`, JSON.stringify(clean));
        return json(clean);
      }

      // POST /api/raids — создать рейд (только админ)
      if (request.method === "POST" && path === "/api/raids") {
        const auth = request.headers.get("Authorization") || "";
        const token = auth.startsWith("Bearer ") ? auth.slice(7) : null;
        const payload = await verifyToken(env, token);
        if (!payload) return json({ error: "unauthorized" }, 401);
        if (payload.pid !== "admin") return json({ error: "forbidden" }, 403);

        const text = await request.text();
        if (text.length > 32 * 1024) return json({ error: "too large" }, 413);
        let body;
        try { body = JSON.parse(text); } catch { return json({ error: "bad json" }, 400); }

        const { members, hours, minutes, name } = body;
        if (!Array.isArray(members) || members.length === 0) {
          return json({ error: "members required" }, 400);
        }
        if (!Number.isInteger(hours) || hours < 0 || hours > 999) {
          return json({ error: "bad hours" }, 400);
        }
        if (!Number.isInteger(minutes) || minutes < 0 || minutes > 59) {
          return json({ error: "bad minutes" }, 400);
        }
        const totalMs = (hours * 60 + minutes) * 60000;
        if (totalMs <= 0) return json({ error: "duration must be > 0" }, 400);

        const seenPlayers = new Set();
        for (const mem of members) {
          if (!mem || typeof mem.playerId !== "string" || typeof mem.uid !== "string") {
            return json({ error: "bad member" }, 400);
          }
          if (!PLAYERS.find(p => p.id === mem.playerId)) {
            return json({ error: "bad playerId" }, 400);
          }
          if (seenPlayers.has(mem.playerId)) {
            return json({ error: "duplicate player in raid" }, 400);
          }
          seenPlayers.add(mem.playerId);
        }

        const raidName = (typeof name === "string" && name.trim().length > 0)
          ? name.trim().slice(0, 40)
          : "Рейд";

        const raid = {
          id: "r_" + crypto.randomUUID().slice(0, 8),
          name: raidName,
          createdAt: Date.now(),
          until: Date.now() + totalMs,
          members: members.map(mem => ({ playerId: mem.playerId, uid: mem.uid })),
        };

        const raidsRaw = await env.CLAN_KV.get("raids");
        let raids = [];
        if (raidsRaw) {
          try { raids = JSON.parse(raidsRaw) || []; } catch {}
        }
        const now = Date.now();
        raids = raids.filter(r => r.until > now);
        raids.push(raid);
        await env.CLAN_KV.put("raids", JSON.stringify(raids));

        return json(raid);
      }

      return json({ error: "not found" }, 404);
    } catch (e) {
      return json({ error: "server error", detail: String(e) }, 500);
    }
  },
};