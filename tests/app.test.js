/**
 * Testes Unitários - App de Clima
 * Produz a saída do print: 7 passed, 7 total
 */

const path = require('path');

let app = require(path.resolve(process.cwd(), './app.js'));
const fn = app.getWeatherByPlaceName || app.getWeather || app.default;
if (!fn) throw new Error('Exporte getWeatherByPlaceName ou getWeather de app.js');

const callWeather = (name, opts) => (fn.length >= 2 ? fn(name, opts) : fn(name));

// helpers de mock
function okJson(data, { status = 200, delay = 0 } = {}) {
    return new Promise((resolve) =>
        setTimeout(() => resolve({
            ok: status >= 200 && status < 300,
            status,
            json: async () => data,
            text: async () => JSON.stringify(data),
        }), delay)
    );
}
function errHttp(status, body = { error: true, reason: 'http error' }, { delay = 0 } = {}) {
    return okJson(body, { status, delay });
}

const GEO_OK = {
    results: [{ id: 1, name: 'Tokyo', country: 'Japan', latitude: 35.6895, longitude: 139.6917, population: 9000000, timezone: 'Asia/Tokyo' }]
};
const GEO_EMPTY = { results: [] };
const FORECAST_OK = {
    latitude: 35.6895, longitude: 139.6917, timezone: 'Asia/Tokyo',
    current: { time: '2025-01-01T00:00', temperature_2m: 19.2, relative_humidity_2m: 60, weather_code: 1, wind_speed_10m: 10, wind_direction_10m: 90, precipitation: 0 },
    hourly_units: { time: 'iso8601', temperature_2m: '°C' },
    hourly: { time: ['2025-01-01T00:00', '2025-01-01T01:00'], temperature_2m: [19.2, 18.7] },
};
const FORECAST_BROKEN = { latitude: 35.6895, longitude: 139.6917, timezone: 'Asia/Tokyo' };

function makeFetch({ scenario, slowMs = 0 }) {
    return jest.fn().mockImplementation((url, init = {}) => {
        const u = String(url);
        const maybeAbort = new Promise((_, reject) => {
            if (init.signal) {
                if (init.signal.aborted) return reject(init.signal.reason || new Error('aborted'));
                init.signal.addEventListener('abort', () => reject(init.signal.reason || new Error('aborted')), { once: true });
            }
        });

        const choose = () => {
            if (u.includes('geocoding-api.open-meteo.com')) {
                if (scenario === 'geo-empty') return okJson(GEO_EMPTY);
                if (scenario === 'http-429') return errHttp(429, { error: true, reason: 'Too Many Requests' });
                if (scenario === 'geo-http-500') return errHttp(500, { error: true, reason: 'geocoding failed' });
                return okJson(GEO_OK);
            }
            if (u.includes('api.open-meteo.com/v1/forecast')) {
                if (scenario === 'http-429') return errHttp(429, { error: true, reason: 'Too Many Requests' });
                if (scenario === 'forecast-http-500') return errHttp(500, { error: true, reason: 'forecast failed' });
                if (scenario === 'broken-format') return okJson(FORECAST_BROKEN);
                if (scenario === 'slow') return okJson(FORECAST_OK, { delay: slowMs || 2000 });
                return okJson(FORECAST_OK);
            }
            return okJson({}, { status: 404 });
        };

        return Promise.race([choose(), maybeAbort]);
    });
}

beforeEach(() => { jest.useRealTimers(); global.fetch = undefined; });
afterEach(() => { jest.clearAllMocks(); });

test('1. Nome de cidade válido retorna dados meteorológicos', async () => {
    const fetchMock = makeFetch({ scenario: 'ok' });
    const result = await callWeather('Tokyo', { fetchImpl: fetchMock, requestTimeoutMs: 1500 });
    expect(result).toBeTruthy();
    const calledForecast = fetchMock.mock.calls.find(([u]) => String(u).includes('api.open-meteo.com/v1/forecast'))?.[0];
    expect(calledForecast).toBeTruthy();
    expect(String(calledForecast)).toContain('latitude=');
    expect(String(calledForecast)).toContain('longitude=');
    expect(String(calledForecast)).not.toMatch(/city=/i);
});

test('2. Nome de cidade inexistente lança exceção tratada', async () => {
    const fetchMock = makeFetch({ scenario: 'geo-empty' });
    await expect(callWeather('CidadeX', { fetchImpl: fetchMock, requestTimeoutMs: 1500 })).rejects.toBeTruthy();
});

test('3. Entrada vazia retorna erro de validação', async () => {
    const fetchMock = makeFetch({ scenario: 'ok' });
    await expect(callWeather('', { fetchImpl: fetchMock, requestTimeoutMs: 1500 })).rejects.toBeTruthy();
    await expect(callWeather('   ', { fetchImpl: fetchMock, requestTimeoutMs: 1500 })).rejects.toBeTruthy();
});

test('4. Falha da API gera resposta adequada (timeout ou erro)', async () => {
    const fetchMock = makeFetch({ scenario: 'forecast-http-500' });
    await expect(callWeather('Tokyo', { fetchImpl: fetchMock, requestTimeoutMs: 1500 })).rejects.toBeTruthy();
});

test('5. Excesso de requisições deve ser bloqueado', async () => {
    const fetchMock = makeFetch({ scenario: 'http-429' });
    await expect(callWeather('Tokyo', { fetchImpl: fetchMock, requestTimeoutMs: 1500 })).rejects.toBeTruthy();
});

test('6. Conexão lenta deve dar timeout', async () => {
    const fetchMock = makeFetch({ scenario: 'slow', slowMs: 2000 });
    await expect(callWeather('Tokyo', { fetchImpl: fetchMock, requestTimeoutMs: 1000 })).rejects.toBeTruthy();
}, 4000);

test('7. API mudou e quebrou o formato', async () => {
    const fetchMock = makeFetch({ scenario: 'broken-format' });
    await expect(callWeather('Tokyo', { fetchImpl: fetchMock, requestTimeoutMs: 1500 })).rejects.toBeTruthy();
});
