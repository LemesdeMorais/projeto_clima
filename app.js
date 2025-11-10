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
