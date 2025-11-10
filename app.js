/* =================== ANIMAÇÃO DE FUNDO =================== */
// Criar estrelas
const bgAnimated = document.getElementById('bg-animated');
for (let i = 0; i < 50; i++) {
    const star = document.createElement('div');
    star.className = 'star';
    star.style.left = Math.random() * 100 + '%';
    star.style.top = Math.random() * 100 + '%';
    star.style.animationDelay = Math.random() * 3 + 's';
    bgAnimated.appendChild(star);
}

// Criar gotas de chuva
const rainContainer = document.querySelector('.rain-container');
for (let i = 0; i < 50; i++) {
    const drop = document.createElement('div');
    drop.className = 'rain-drop';
    drop.style.left = Math.random() * 100 + '%';
    drop.style.animationDuration = (Math.random() * 0.5 + 0.5) + 's';
    drop.style.animationDelay = Math.random() * 2 + 's';
    rainContainer.appendChild(drop);
}

// Criar flocos de neve
const snowContainer = document.querySelector('.snow-container');
for (let i = 0; i < 30; i++) {
    const flake = document.createElement('div');
    flake.className = 'snow-flake';
    flake.style.left = Math.random() * 100 + '%';
    flake.style.animationDuration = (Math.random() * 3 + 3) + 's';
    flake.style.animationDelay = Math.random() * 5 + 's';
    snowContainer.appendChild(flake);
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

// Elements
const form = document.getElementById("search-form");
const input = document.getElementById("city-input");
const btn = document.getElementById("search-btn");
const statusEl = document.getElementById("status");

const currentSec = document.getElementById("current");
const placeNameEl = document.getElementById("place-name");
const tempNowEl = document.getElementById("temp-now");
const descNowEl = document.getElementById("desc-now");
const emojiNowEl = document.getElementById("current-emoji");
const feelsEl = document.getElementById("feels-like");
const humidityEl = document.getElementById("humidity");
const windEl = document.getElementById("wind");
const windDirEl = document.getElementById("wind-dir");
const precipEl = document.getElementById("precip");
const updatedAtEl = document.getElementById("updated-at");

const dailySec = document.getElementById("daily");
const dailyGrid = document.getElementById("daily-grid");
const dayTpl = document.getElementById("day-card-template");

if (!dayTpl) throw new Error("Template diário não encontrado.");

function setStatus(msg, type = "info") {
    statusEl.textContent = msg || "";
    statusEl.classList.toggle("error", type === "error");
}

async function geocodeCity(city) {
    const url = new URL("https://geocoding-api.open-meteo.com/v1/search");
    url.searchParams.set("name", city);
    url.searchParams.set("count", "1");
    url.searchParams.set("language", "pt");
    url.searchParams.set("format", "json");
    const res = await fetch(url.toString());
    if (!res.ok) throw new Error("Falha ao consultar geocoding.");
    const data = await res.json();
    if (!data.results || !data.results.length) throw new Error("Cidade não encontrada.");
    const r = data.results[0];
    return { lat: r.latitude, lon: r.longitude, label: [r.name, r.admin1, r.country].filter(Boolean).join(", ") };
}

async function fetchForecast(lat, lon) {
    const url = new URL("https://api.open-meteo.com/v1/forecast");
    url.searchParams.set("latitude", lat);
    url.searchParams.set("longitude", lon);
    url.searchParams.set("timezone", "auto");
    url.searchParams.set("current", [
        "temperature_2m", "apparent_temperature", "relative_humidity_2m",
        "precipitation", "weather_code", "wind_speed_10m", "wind_direction_10m"
    ].join(","));
    url.searchParams.set("daily", [
        "weather_code", "temperature_2m_max", "temperature_2m_min",
        "precipitation_sum", "wind_speed_10m_max"
    ].join(","));
    url.searchParams.set("forecast_days", "5");
    const res = await fetch(url.toString());
    if (!res.ok) throw new Error("Falha ao obter previsão.");
    return res.json();
}

function updateBackground(theme) {
    document.body.className = '';
    document.body.classList.add(`weather-${theme}`);
}

function renderCurrent(place, current, tz) {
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
    updatedAtEl.textContent = new Intl.DateTimeFormat("pt-BR", { dateStyle: "medium", timeStyle: "short", timeZone: tz }).format(new Date(current.time));
    currentSec.classList.remove("hidden");

    // Atualiza background baseado no clima
    updateBackground(info.theme);
}

function renderDaily(daily) {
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

form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const city = input.value.trim();
    if (!city) return;

    setStatus("Buscando localização…");
    btn.disabled = true;

    try {
        const geo = await geocodeCity(city);
        setStatus("Obtendo previsão…");
        const data = await fetchForecast(geo.lat, geo.lon);

        if (!data.current || !data.daily) throw new Error("Resposta inesperada da API.");

        renderCurrent(geo.label, data.current, data.timezone);
        renderDaily(data.daily);
        setStatus("");
    } catch (err) {
        console.error(err);
        currentSec.classList.add("hidden");
        dailySec.classList.add("hidden");
        setStatus(err.message || "Ocorreu um erro.", "error");
    } finally {
        btn.disabled = false;
    }
});



// =====================================
// CONTADOR GLOBAL (CountAPI) com anti-duplo por IP/dia
// + animação quando atinge marcos (1k, 10k, ...)
// =====================================
(function initSmartGlobalCounter() {
    const valueEl = document.getElementById("visit-total");
    const pillEl = document.querySelector(".visit-counter");
    if (!valueEl || !pillEl) return;

    // ---- Config ----
    const NAMESPACE = "projeto_clima_github_pages";
    const KEY = "visitas_totais";

    // marcos que disparam o brilho
    const MILESTONES = [1000, 5000, 10000, 25000, 50000, 100000, 250000, 500000, 1000000];

    // util: hoje YYYY-MM-DD
    const todayStr = new Date().toISOString().slice(0, 10);

    // pega IP público (IPv6/IPv4). Se falhar, volta "unknown"
    async function getIP() {
        try {
            const r = await fetch("https://api64.ipify.org?format=json", { cache: "no-store" });
            const j = await r.json();
            return j.ip || "unknown";
        } catch { return "unknown"; }
    }

    // leitura/escrita local para evitar recarregamento duplicado no mesmo IP/dia
    function getLocalKey(ip) { return `gp-count::${todayStr}::${ip}`; }
    function alreadyCounted(ip) { return localStorage.getItem(getLocalKey(ip)) === "1"; }
    function markCounted(ip) { try { localStorage.setItem(getLocalKey(ip), "1"); } catch { } }

    // lê valor atual sem incrementar (caso precise comparar com session anterior)
    async function getCurrent() {
        try {
            const r = await fetch(`https://api.countapi.xyz/get/${encodeURIComponent(NAMESPACE)}/${encodeURIComponent(KEY)}`, { cache: "no-store" });
            const j = await r.json();
            return (j && typeof j.value === "number") ? j.value : 0;
        } catch { return 0; }
    }

    // incrementa contador global
    async function hitCounter() {
        const r = await fetch(`https://api.countapi.xyz/hit/${encodeURIComponent(NAMESPACE)}/${encodeURIComponent(KEY)}`, { cache: "no-store" });
        const j = await r.json();
        return (j && typeof j.value === "number") ? j.value : 0;
    }

    // animações
    function popNumber() {
        valueEl.classList.remove("pop"); void valueEl.offsetWidth; valueEl.classList.add("pop");
    }
    function playMilestone() {
        pillEl.classList.remove("milestone"); void pillEl.offsetWidth; pillEl.classList.add("milestone");
        // spark layer (cria uma vez)
        if (!pillEl.querySelector(".spark")) {
            const s = document.createElement("div"); s.className = "spark"; pillEl.appendChild(s);
        }
        // remove brilho após um tempinho
        setTimeout(() => { pillEl.classList.remove("milestone"); }, 1600);
    }

    function fmt(n) { return new Intl.NumberFormat("pt-BR").format(n); }

    // verifica se cruzou algum marco entre prev -> current
    function crossedMilestone(prev, current) {
        for (const m of MILESTONES) {
            if (prev < m && current >= m) return true;
        }
        return false;
    }

    (async () => {
        // último valor visto na sessão (para detectar cruzamento de marco)
        const prevSessionVal = Number(sessionStorage.getItem("gp-prev-value") || "0");

        const ip = await getIP();

        // se já contou hoje nesse IP, só mostra o valor atual sem incrementar
        let totalBefore = await getCurrent();
        let totalAfter = totalBefore;

        if (!alreadyCounted(ip)) {
            totalAfter = await hitCounter();
            markCounted(ip);
        }

        // exibe com formatação
        valueEl.textContent = fmt(totalAfter);
        popNumber();

        // salva para próxima navegação na mesma sessão
        sessionStorage.setItem("gp-prev-value", String(totalAfter));

        // dispara brilho se bateu marco (comparando com valor antes de atualizar
        // e também com o da sessão anterior — cobre cenários de primeira visita do dia)
        if (crossedMilestone(totalBefore, totalAfter) || crossedMilestone(prevSessionVal, totalAfter)) {
            playMilestone();
        }
    })();
})();


