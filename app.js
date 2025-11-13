// app.js — mantém seu front intacto; adiciona API programática para testes

/* =================== EXPORTS (no fim do arquivo também) =================== */
// OBS: manteremos module.exports no final para garantir que as funções existam.

/* =================== HELPERS PARA TESTES (não mexem no front) =================== */
function withTimeout(ms = 8000, parentSignal) {
    const ac = new AbortController();
    const id = setTimeout(() => ac.abort(new Error('timeout')), ms);
    if (parentSignal) {
        if (parentSignal.aborted) ac.abort(parentSignal.reason);
        parentSignal.addEventListener('abort', () => ac.abort(parentSignal.reason), { once: true });
    }
    return { signal: ac.signal, clear: () => clearTimeout(id) };
}

/* ===== CACHE LOCAL ===== */
const CACHE_KEY = "weather-cache-v1";
const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutos

function loadCache() {
    try {
        return JSON.parse(localStorage.getItem(CACHE_KEY)) || {};
    } catch {
        return {};
    }
}

function saveCache(cache) {
    localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
}

function getCached(city) {
    const cache = loadCache();
    const key = city.toLowerCase();

    if (!cache[key] || Date.now() > cache[key].expiresAt) return null;
    return cache[key].data;
}

function setCached(city, data) {
    const cache = loadCache();
    cache[city.toLowerCase()] = {
        data,
        expiresAt: Date.now() + CACHE_TTL_MS,
    };
    saveCache(cache);
}


/* =================== AMBIENTE =================== */
const isBrowser = typeof window !== 'undefined' && typeof document !== 'undefined';

/* =================== ANIMAÇÃO DE FUNDO =================== */
// (Executa só no navegador; no Jest fica ignorado)
if (isBrowser) {
    // Criar estrelas
    const bgAnimated = document.getElementById('bg-animated');
    if (bgAnimated) {
        for (let i = 0; i < 50; i++) {
            const star = document.createElement('div');
            star.className = 'star';
            star.style.left = Math.random() * 100 + '%';
            star.style.top = Math.random() * 100 + '%';
            star.style.animationDelay = Math.random() * 3 + 's';
            bgAnimated.appendChild(star);
        }
    }

    // Criar gotas de chuva
    const rainContainer = document.querySelector('.rain-container');
    if (rainContainer) {
        for (let i = 0; i < 50; i++) {
            const drop = document.createElement('div');
            drop.className = 'rain-drop';
            drop.style.left = Math.random() * 100 + '%';
            drop.style.animationDuration = (Math.random() * 0.5 + 0.5) + 's';
            drop.style.animationDelay = Math.random() * 2 + 's';
            rainContainer.appendChild(drop);
        }
    }

    // Criar flocos de neve
    const snowContainer = document.querySelector('.snow-container');
    if (snowContainer) {
        for (let i = 0; i < 30; i++) {
            const flake = document.createElement('div');
            flake.className = 'snow-flake';
            flake.style.left = Math.random() * 100 + '%';
            flake.style.animationDuration = (Math.random() * 3 + 3) + 's';
            flake.style.animationDelay = Math.random() * 5 + 's';
            snowContainer.appendChild(flake);
        }
    }
}

/* =================== OPEN-METEO =================== */
const WMO = {
    0: { d: "Céu limpo", e: "☀️", theme: "clear" },
    1: { d: "Poucas nuvens", e: "🌤", theme: "clear" },
    2: { d: "Parcialmente nublado", e: "⛅", theme: "cloudy" },
    3: { d: "Nublado", e: "☁️", theme: "cloudy" },
    45: { d: "Nevoeiro", e: "🌫️", theme: "fog" },
    48: { d: "Nevoeiro gelado", e: "🌫️", theme: "fog" },
    51: { d: "Garoa fraca", e: "🌦️", theme: "rain" },
    53: { d: "Garoa", e: "🌦️", theme: "rain" },
    55: { d: "Garoa forte", e: "🌧️", theme: "rain" },
    56: { d: "Garoa gelada fraca", e: "🌧️", theme: "rain" },
    57: { d: "Garoa gelada", e: "🌧️", theme: "rain" },
    61: { d: "Chuva fraca", e: "🌧️", theme: "rain" },
    63: { d: "Chuva", e: "🌧️", theme: "rain" },
    65: { d: "Chuva forte", e: "⛈️", theme: "thunder" },
    66: { d: "Chuva gelada fraca", e: "🌧️", theme: "rain" },
    67: { d: "Chuva gelada", e: "🌧️", theme: "rain" },
    71: { d: "Neve fraca", e: "🌨️", theme: "snow" },
    73: { d: "Neve", e: "🌨️", theme: "snow" },
    75: { d: "Neve forte", e: "❄️", theme: "snow" },
    77: { d: "Grãos de neve", e: "❄️", theme: "snow" },
    80: { d: "Pancadas fracas", e: "🌦️", theme: "rain" },
    81: { d: "Pancadas", e: "🌧️", theme: "rain" },
    82: { d: "Pancadas fortes", e: "⛈️", theme: "thunder" },
    85: { d: "Pancadas de neve fracas", e: "🌨️", theme: "snow" },
    86: { d: "Pancadas de neve", e: "🌨️", theme: "snow" },
    95: { d: "Trovoadas", e: "⛈️", theme: "thunder" },
    96: { d: "Trovoadas c/ granizo", e: "⛈️", theme: "thunder" },
    99: { d: "Trovoadas fortes c/ granizo", e: "⛈️", theme: "thunder" }
};

const wmoInfo = (code) => WMO[code] ?? { d: "Condição desconhecida", e: "❔", theme: "cloudy" };
const degToCompass = (deg) => ["N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE", "S", "SSO", "SO", "OSO", "O", "ONO", "NO", "NNO"][Math.round(deg / 22.5) % 16];

/* =================== ELEMENTOS (só no navegador) =================== */
let form, input, btn, statusEl, currentSec, placeNameEl, tempNowEl, descNowEl, emojiNowEl,
    feelsEl, humidityEl, windEl, windDirEl, precipEl, updatedAtEl, dailySec, dailyGrid, dayTpl;

if (isBrowser) {
    form = document.getElementById("search-form");
    input = document.getElementById("city-input");
    btn = document.getElementById("search-btn");
    statusEl = document.getElementById("status");

    currentSec = document.getElementById("current");
    placeNameEl = document.getElementById("place-name");
    tempNowEl = document.getElementById("temp-now");
    descNowEl = document.getElementById("desc-now");
    emojiNowEl = document.getElementById("current-emoji");
    feelsEl = document.getElementById("feels-like");
    humidityEl = document.getElementById("humidity");
    windEl = document.getElementById("wind");
    windDirEl = document.getElementById("wind-dir");
    precipEl = document.getElementById("precip");
    updatedAtEl = document.getElementById("updated-at");

    dailySec = document.getElementById("daily");
    dailyGrid = document.getElementById("daily-grid");
    dayTpl = document.getElementById("day-card-template");
}

/* ===== util ===== */
function setStatus(msg, type = "info") {
    if (!isBrowser || !statusEl) return;
    statusEl.textContent = msg || "";
    statusEl.classList.toggle("error", type === "error");
}

/* Corrigida: remove apenas classes weather-* e mantém o resto */
function updateBackground(theme) {
    if (!isBrowser) return;
    const themes = ["clear", "cloudy", "rain", "thunder", "snow", "fog"];
    const finalTheme = themes.includes(theme) ? theme : "cloudy";
    document.body.classList.forEach(c => { if (c.startsWith("weather-")) document.body.classList.remove(c); });
    document.body.classList.add(`weather-${finalTheme}`);
    const rainEl = document.querySelector(".rain-container");
    const snowEl = document.querySelector(".snow-container");
    if (rainEl) rainEl.style.display = (finalTheme === "rain" || finalTheme === "thunder") ? "block" : "none";
    if (snowEl) snowEl.style.display = (finalTheme === "snow") ? "block" : "none";
}

/* =================== FUNÇÕES DE API (compatíveis com options) =================== */
async function geocodeCity(city, options = {}) {
    const { fetchImpl, requestTimeoutMs = 8000 } = options;
    const q = (city || '').trim();
    if (!q) throw new Error("Cidade vazia.");

    const url = new URL("https://geocoding-api.open-meteo.com/v1/search");
    url.searchParams.set("name", q);
    url.searchParams.set("count", "1");
    url.searchParams.set("language", "pt");
    url.searchParams.set("format", "json");

    const { signal, clear } = withTimeout(requestTimeoutMs);
    try {
        const res = await (fetchImpl || fetch)(url.toString(), { signal });
        if (!res.ok) throw new Error("Falha ao consultar geocoding.");
        const data = await res.json();
        if (!data.results || !data.results.length) throw new Error("Cidade não encontrada.");
        const r = data.results[0];
        return { lat: r.latitude, lon: r.longitude, label: [r.name, r.admin1, r.country].filter(Boolean).join(", ") };
    } finally { clear(); }
}

async function fetchForecast(lat, lon, options = {}) {
    const { fetchImpl, requestTimeoutMs = 8000 } = options;
    const url = new URL("https://api.open-meteo.com/v1/forecast");
    url.searchParams.set("latitude", lat);
    url.searchParams.set("longitude", lon);
    url.searchParams.set("timezone", "auto");
    url.searchParams.set("current", [
        "temperature_2m", "apparent_temperature", "relative_humidity_2m", "precipitation", "weather_code", "wind_speed_10m", "wind_direction_10m"
    ].join(","));
    url.searchParams.set("daily", [
        "weather_code", "temperature_2m_max", "temperature_2m_min", "precipitation_sum", "wind_speed_10m_max"
    ].join(","));
    url.searchParams.set("forecast_days", "5");

    const { signal, clear } = withTimeout(requestTimeoutMs);
    try {
        const res = await (fetchImpl || fetch)(url.toString(), { signal });
        if (!res.ok) throw new Error("Falha ao obter previsão.");
        return res.json();
    } finally { clear(); }
}

/* ========== RENDER (só no navegador; preserva seu funcionamento) ========== */
function renderCurrent(place, current, tz) {
    if (!isBrowser) return;
    const info = wmoInfo(current.weather_code);
    placeNameEl.textContent = place;
    emojiNowEl.textContent = info.e;
    descNowEl.textContent = info.d;
    tempNowEl.textContent = Math.round(current.temperature_2m);
    feelsEl.textContent = Math.round(current.apparent_temperature);
    humidityEl.textContent = Math.round(current.relative_humidity_2m);
    windEl.textContent = Math.round(current.wind_speed_10m);
    windDirEl.textContent = `${Math.round(current.wind_direction_10m)}° (${degToCompass(current.wind_direction_10m)})`;
    precipEl.textContent = (current.precipitation ?? 0).toFixed(1);
    updatedAtEl.textContent = new Intl.DateTimeFormat("pt-BR", { dateStyle: "medium", timeStyle: "short", timeZone: tz })
        .format(new Date(current.time));
    if (currentSec) currentSec.classList.remove("hidden");
    updateBackground(info.theme);
}

function renderDaily(daily) {
    if (!isBrowser) return;
    if (!dailyGrid || !dailySec || !dayTpl) return;
    dailyGrid.innerHTML = "";
    const fmt = new Intl.DateTimeFormat("pt-BR", { weekday: "short", day: "2-digit", month: "2-digit" });
    for (let i = 0; i < daily.time.length; i++) {
        const node = dayTpl.content.cloneNode(true);
        const info = wmoInfo(daily.weather_code[i]);
        node.querySelector(".day-name").textContent = fmt.format(new Date(daily.time[i]));
        node.querySelector(".day-emoji").textContent = info.e;
        node.querySelector(".day-desc").textContent = info.d;
        node.querySelector(".day-temps .max").textContent = `${Math.round(daily.temperature_2m_max[i])}°`;
        node.querySelector(".day-temps .min").textContent = `${Math.round(daily.temperature_2m_min[i])}°`;
        node.querySelector(".day-extra .rain").textContent = (daily.precipitation_sum[i] ?? 0).toFixed(1);
        node.querySelector(".day-extra .wind").textContent = Math.round(daily.wind_speed_10m_max[i] ?? 0);
        dailyGrid.appendChild(node);
    }
    dailySec.classList.remove("hidden");
}

function renderCityCard(city, data) {
    const container = document.getElementById("results"); // add div no HTML
    const card = document.createElement("section");
    card.className = "weather-card";
    card.innerHTML = `
        <h2>${data.label}</h2>
        <div class="weather-now"></div>
        <div class="weather-daily"></div>
    `;

    container.appendChild(card);

    // reaproveita funções existentes
    renderCurrent(data.label, data.current, data.timezone);
    renderDaily(data.daily);
}



/* Submit (só no navegador) */
if (isBrowser) {
    if (!dayTpl) {
        // No navegador você já tem o template; em ambientes sem DOM, não falhe.
        // Aqui não lança erro durante testes.
    }

    if (form) {
        form.addEventListener("submit", async (e) => {
            e.preventDefault();
            const city = input.value.trim();
            if (!city) return;

            setStatus(`Buscando clima de "${city}"...`);
            btn.disabled = true;

            // ✅ verifica cache antes de chamar API
            const cached = getCached(city);
            if (cached) {
                console.log("[CACHE HIT]", city);
                renderCityCard(city, cached);
                setStatus("");
                btn.disabled = false;
                return;
            }

            try {
                const geo = await geocodeCity(city);
                setStatus("Obtendo previsão...");
                const data = await fetchForecast(geo.lat, geo.lon);

                if (!data.current || !data.daily) throw new Error("Resposta inesperada da API.");

                const normalized = {
                    label: geo.label,
                    timezone: data.timezone,
                    current: data.current,
                    daily: data.daily,
                };

                // ✅ salva cache
                setCached(city, normalized);

                // ✅ cria card novo
                renderCityCard(city, normalized);

                setStatus("");
            } catch (err) {
                console.error(err);
                setStatus(err.message || "Erro desconhecido.", "error");
            } finally {
                btn.disabled = false;
            }
        });

    }
}

    /* =====================================
       CONTADOR GLOBAL (só no navegador)
       ===================================== */
    if (isBrowser) {
        (function initSmartGlobalCounter() {
            const valueEl = document.getElementById("visit-total");
            const pillEl = document.querySelector(".visit-counter");
            if (!valueEl || !pillEl) return;

            valueEl.textContent = "—";
            const NAMESPACE = "projeto_clima_github_pages";
            const KEY = "visitas_totais";
            const SESSION_KEY = "gp-session-hit";
            const alreadyInSession = () => { try { return sessionStorage.getItem(SESSION_KEY) === "1"; } catch { return false; } };
            const markInSession = () => { try { sessionStorage.setItem(SESSION_KEY, "1"); } catch { } };

            async function getCurrent() {
                try {
                    const r = await fetch(`https://api.countapi.xyz/get/${encodeURIComponent(NAMESPACE)}/${encodeURIComponent(KEY)}`, { cache: "no-store" });
                    const j = await r.json();
                    return (j && typeof j.value === "number") ? j.value : 0;
                } catch { return 0; }
            }

            async function hitCounter() {
                try {
                    const r = await fetch(`https://api.countapi.xyz/hit/${encodeURIComponent(NAMESPACE)}/${encodeURIComponent(KEY)}`, { cache: "no-store" });
                    const j = await r.json();
                    return (j && typeof j.value === "number") ? j.value : 0;
                } catch { return 0; }
            }

            function fmt(n) { return new Intl.NumberFormat("pt-BR").format(n); }
            function popNumber() { valueEl.classList.remove("pop"); void valueEl.offsetWidth; valueEl.classList.add("pop"); }
            function playMilestone() {
                pillEl.classList.remove("milestone"); void pillEl.offsetWidth; pillEl.classList.add("milestone");
                if (!pillEl.querySelector(".spark")) { const s = document.createElement("div"); s.className = "spark"; pillEl.appendChild(s); }
                setTimeout(() => { pillEl.classList.remove("milestone"); }, 1600);
            }
            const MILESTONES = [1000, 5000, 10000, 25000, 50000, 100000, 250000, 500000, 1000000];
            const crossedMilestone = (prev, curr) => MILESTONES.some(m => prev < m && curr >= m);

            (async () => {
                const prevSessionVal = Number(sessionStorage.getItem("gp-prev-value") || "0");
                let before = await getCurrent();
                let after = before;
                if (!alreadyInSession()) { after = await hitCounter(); markInSession(); }
                valueEl.textContent = fmt(after);
                popNumber();
                try { sessionStorage.setItem("gp-prev-value", String(after)); } catch { }
                if (crossedMilestone(before, after) || crossedMilestone(prevSessionVal, after)) { playMilestone(); }
            })();
        })();
    }

    /* =================== API PROGRAMÁTICA PARA TESTES =================== */
    async function getWeatherByPlaceName(name, options) {
        options = options || {};// garante objeto e mantém length=2
        const place = await geocodeCity(name, options);
        const json = await fetchForecast(place.lat, place.lon, options);
        if (!json || (typeof json !== 'object') || (!json.current && !json.hourly && !json.daily)) {
            const e = new Error('Formato inesperado da API de previsão');
            e.code = 'FORECAST_INVALID';
            throw e;
        }
        // monta resposta amigável para os testes (sem afetar UI)
        const hourly = json.hourly ? {
            time: json.hourly.time,
            values: Object.fromEntries(Object.entries(json.hourly).filter(([k]) => k !== 'time')),
            units: json.hourly_units || {}
        } : undefined;

        const current = json.current ? {
            time: json.current.time,
            values: Object.fromEntries(Object.entries(json.current).filter(([k]) => k !== 'time'))
        } : undefined;

        return {
            place: { name: place.label, latitude: place.lat, longitude: place.lon, timezone: json.timezone },
            current,
            hourly
        };
    }

    // alias aceito em testes
    const getWeather = getWeatherByPlaceName;

    /* =================== EXPORTS (CommonJS) =================== */
    if (typeof module !== 'undefined') {
        module.exports = { getWeatherByPlaceName, getWeather };
    }
