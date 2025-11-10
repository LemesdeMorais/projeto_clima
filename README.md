# Previsão do Tempo — Open‑Meteo (HTML + CSS + JS puro)

Aplicativo web **leve, responsivo e sem dependências** que mostra condições atuais e a **previsão para 5 dias** usando a **Open‑Meteo API**.  
O visual remete ao **céu**: nuvens suaves, estrelas e **fundo dinâmico** que muda conforme o clima (ensolarado, nublado, chuva, trovoada, neve, neblina).  
Sem chaves de API. Apenas **`fetch()`** no navegador.

---

## ✨ Destaques

- **Frontend vanilla**: **HTML + CSS + JavaScript puro** (arquivos separados).
- **APIs Open‑Meteo**:
  - Geocoding: converte **nome da cidade → latitude/longitude**.
  - Forecast: busca **condições atuais** e **diário (5 dias)**.
- **UI responsiva** (desktop e mobile).
- **Acessível**: textos vivos/aria‑live para status de busca.
- **Tema dinâmico** no **CSS** por condição do tempo (sem alterar JS):
  - Ensolarado (`weather-clear`), Nublado (`weather-cloudy`), Chuva (`weather-rain`),
    Trovoada (`weather-thunder`), Neve (`weather-snow`), Névoa (`weather-fog`).
- **Modo noturno automático** via `@media (prefers-color-scheme: dark)`:
  - Paletas “céu noturno” para todas as condições.
- **Animação de céu** (CSS only): nuvens, estrelas, chuva e neve.

---

## 🧱 Arquitetura & Estrutura

/projeto_clima
  ├─ index.html    # marcação e templates
  ├─ styles.css    # estilos, fundos dinâmicos e modo noturno
  └─ app.js        # lógica (fetch, render, animações utilitárias)

### Fluxo
1. Usuário digita a cidade → **submit**.
2. `app.js` chama **Open‑Meteo Geocoding** → recebe `lat`/`lon`.
3. `app.js` chama **Open‑Meteo Forecast** → recebe `current` + `daily`.
4. Renderização:
   - **Card atual**: temperatura, sensação, umidade, vento, chuva, descrição.
   - **Grade 5 dias**: ícone/emoji, min/máx, vento e precipitação.
5. **Tema**: de acordo com o `weather_code` mapeado para `weather-<tema>`.
6. **CSS** aplica **gradiente do céu** (dia/noite) e ativa chuva/neve.

---

## 🚀 Como rodar localmente

1) Baixe/clique “Download ZIP” ou copie os 3 arquivos.  
2) Sirva a pasta com um servidor simples (evita CORS do `file://`). Exemplos:

**Python 3**
python -m http.server 5500
Acesse: `http://localhost:5500/`

**Node (http-server)**
npx http-server -p 5500

---

## 🛠️ Tecnologias

- **HTML5** + **CSS3** (gradientes, animações, `prefers-color-scheme`)
- **JavaScript** (ES6+), **Fetch API**
- **Open‑Meteo**:
  - Geocoding: `https://geocoding-api.open-meteo.com/v1/search`
  - Forecast:  `https://api.open-meteo.com/v1/forecast`

---

## 🔌 Endpoints & Parâmetros

### 1) Geocoding (buscar lat/lon)
GET https://geocoding-api.open-meteo.com/v1/search
  ?name=<cidade>
  &count=1
  &language=pt
  &format=json

### 2) Forecast (condições + 5 dias)
GET https://api.open-meteo.com/v1/forecast
  ?latitude=<lat>&longitude=<lon>
  &timezone=auto
  &current=temperature_2m,apparent_temperature,relative_humidity_2m,precipitation,weather_code,wind_speed_10m,wind_direction_10m
  &daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,wind_speed_10m_max
  &forecast_days=5

---

## 🎨 Temas do “Céu”

O **JS** atribui `weather-<tema>` conforme `weather_code` da Open‑Meteo.  
O **CSS** cuida das paletas (gradientes) e ativa **chuva/neve** quando necessário.

**Mapeamento resumido**:
- `clear`: 0–1 (céu limpo / poucas nuvens) → **azul vivo** (dia) / **indigo** (noite)
- `cloudy`: 2–3 → azuis/cinzas suaves
- `rain`: 51–57, 61–67, 80–81 → aciona **.rain-container**
- `thunder`: 65, 82, 95–99 → tons dramáticos (céu de tempestade)
- `snow`: 71–77, 85–86 → aciona **.snow-container**
- `fog`: 45, 48 → cinzas/azuis dessaturados

**Modo noturno**: variações das mesmas paletas quando o sistema estiver no tema escuro
(`@media (prefers-color-scheme: dark)`), sem alterar o JS.

---

## 🔎 Acessibilidade

- `aria-live="polite"` para mensagens de status (busca, erros).
- Contraste de texto com gradientes escuros.
- Emojis climáticos enriquecem a semântica visual (sem depender de imagens).

---

## ⚡ Performance

- Zero bibliotecas externas.
- Animações CSS baratas (transform/opacity).
- Apenas **duas requisições** por busca (geocoding + forecast).
- Evite múltiplos submits seguidos; o botão é desabilitado durante a busca.

---

## 🧪 Testes rápidos

- Busque “**São Paulo**”, “**Lisboa**”, “**Lima**” ou “**Miami**”.
- Valide mudança de fundo entre **ensolarado** e **chuva**.
- Ative o **tema escuro do sistema** para ver a paleta noturna.

---

## 🩹 Solução de problemas

- **Nada aparece?** Sirva via `http://localhost` (não abra `index.html` direto com `file://`).  
- **Erro de cidade**: confira grafia; adicione país/estado (ex.: *Limeira, BR*).  
- **Previsão vazia**: a Open‑Meteo pode estar temporariamente indisponível; tente outra cidade.

---

## 🤝 Licença e créditos

- Código do app: **MIT** (adicione a licença que preferir).  
- Dados meteorológicos: **Open‑Meteo**.  
- Ícones/Emojis: nativos do sistema.

---

## 📦 Check‑list para produção

- [ ] Configurar cache de 5–10 min (CDN/servidor).  
- [ ] PWA (manifest + service worker) para “Adicionar à Tela Inicial”.  
- [ ] Monitorar erros com Sentry/LogRocket (opcional).  
- [ ] SEO básico: título, descrição, og:image (screenshot).


<!--## 📸 Screenshots (sugestões)

- Home (Ensolarado – dia)  
- Chuva (com partículas)  
- Noturno (tema escuro ativo)

> Dica: mantenha os prints em `/docs/` e referencie no README para o GitHub Pages.
-->
---

## 💬 FAQ

**Precisa de chave de API?**  
Não. A Open‑Meteo não exige chave.

**Posso usar em app híbrido (Cordova/Capacitor)?**  
Sim. Apenas garanta permissões de rede e sirva os arquivos corretamente.



---

**Feito para ser bonito, rápido e sem dor de cabeça. Bom proveito!**

