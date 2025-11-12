# ☁️ Previsão do Tempo — Open-Meteo (HTML + CSS + JS puro)

Aplicativo web **leve, responsivo e sem dependências externas** que exibe as condições atuais e a **previsão para 5 dias**, usando a **Open-Meteo API**.  
O visual remete ao *céu*, com nuvens, estrelas, chuva, neve e **fundo dinâmico que muda conforme o clima**.

✅ Sem chave de API  
✅ Sem frameworks  
✅ Apenas **`fetch()` no navegador**

---

## ✨ Recursos principais

- **Frontend vanilla** → *HTML + CSS + JavaScript puro (arquivos separados)*
- **Open-Meteo APIs**
  - *Geocoding*: transforma o nome da cidade em lat/long
  - *Forecast*: clima atual + previsão de 5 dias
- **UI responsiva** (desktop e mobile)
- **Tema dinâmico por clima**, via CSS:
  - `weather-clear`, `weather-cloudy`, `weather-rain`, `weather-thunder`, `weather-snow`, `weather-fog`
- **Modo noturno automático** (`prefers-color-scheme`)
- **Animações leves em CSS**: estrelas, nuvens, gotas de chuva, flocos de neve
- Sem dependências, sem build, sem complicação

---

## 🗂 Estrutura

```
/projeto_clima
  ├─ index.html       # markup + template
  ├─ styles.css       # estilos + temas + modo noturno
  └─ app.js           # lógica de geocoding, forecast e renderização
```

### Fluxo da aplicação

1. Usuário digita uma cidade.
2. `app.js` consulta a API de **Geocoding** → recebe `lat` e `lon`.
3. `app.js` consulta a API de **Forecast** → recebe `current` + `daily`.
4. A UI renderiza:
   - **Card atual** (temperatura, sensação, umidade, vento, precipitação)
   - **Previsão de 5 dias** (emoji, min/máx, vento, chuva)
5. O CSS ajusta o **tema visual do céu** automaticamente.

---

## 🚀 Executando localmente

> Por causa de CORS, **não abra o `index.html` direto**.  
> Sirva via servidor local.

### Opção 1 — Python 3

```sh
python -m http.server 5500
```
Acesse: http://localhost:5500/

### Opção 2 — Node.js

```sh
npx http-server -p 5500
```

---

## 🔌 APIs utilizadas

### 1) Geocoding — buscar coordenadas

```
GET https://geocoding-api.open-meteo.com/v1/search
  ?name=<cidade>
  &count=1
  &language=pt
  &format=json
```

### 2) Forecast — clima atual + 5 dias

```
GET https://api.open-meteo.com/v1/forecast
  ?latitude=<lat>
  &longitude=<lon>
  &timezone=auto
  &current=temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,...
  &daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max
  &forecast_days=5
```

---

## 🎨 Tema visual do céu

O JS só define `weather-<tema>`, e o CSS cuida do resto:

| Tema | Condições (WMO) | Visual |
|------|------------------|--------|
| `clear` | 0–1 | Céu azul vivo / noite estrelada |
| `cloudy` | 2–3 | Cinzas suaves |
| `rain` | 51–57, 61–67, 80–81 | Ativa `.rain-container` |
| `thunder` | 65, 82, 95–99 | Céu dramático (tempestade) |
| `snow` | 71–77, 85–86 | Ativa `.snow-container` |
| `fog` | 45, 48 | Nevoeiro / baixa visibilidade |

O modo noturno ajusta tudo automaticamente baseado no sistema.

---

## 🔎 Acessibilidade

- `aria-live="polite"` para mensagens de status (loading / erros)
- Texto com alto contraste
- Emojis climáticos ajudam na interpretação visual

---

## ⚡ Performance

- Zero dependências
- Animações com **CSS (opacity/transform)** — barato para GPU
- Apenas **2 requisições por busca** (geocoding + forecast)
- Botão de busca desabilita enquanto carrega (evita spam)

---

## 🧪 Testes rápidos

Experimente:

- **São Paulo**
- **Lisboa**
- **Miami**
- **Lima**

✔ Ver mudança do tema quando alterna entre **ensolarado → chuva**  
✔ Ative **tema escuro do sistema** e veja o visual noturno

---

## 🩹 Solução de Problemas

| Problema | Solução |
|----------|---------|
| Nada aparece | Rode via servidor (`localhost`). |
| Cidade não encontrada | Adicione país/estado (ex: `Limeira, BR`). |
| Forecast vazio | Open-Meteo pode estar indisponível → tente outra cidade. |

---

## 🤝 Licença e créditos

- Código: **MIT**
- Dados meteorológicos: **Open-Meteo**
- Emojis: do sistema operacional (sem imagens externas)

---

## ✅ Check-list (opcional para produção)

- [ ] Cache via CDN (5–10 min)
- [ ] Manifest + `service worker` → PWA (instalável)
- [ ] Monitoramento de erros (Sentry/LogRocket)
- [ ] SEO (título, descrição, print para `og:image`)

---

> **Feito para ser bonito, rápido e simples.**  
> Aproveite e adapte como quiser! ☀️🌧❄️⚡

