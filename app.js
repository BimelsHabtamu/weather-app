// ── Config ──────────────────────────────────────────────
const API_KEY = "73c2e5c66f07051b5e078ccb9ea1eea3";
const BASE    = "https://api.openweathermap.org/data/2.5";

// ── Weather icon map (condition id → emoji) ─────────────
function conditionIcon(id, isNight) {
  if (id >= 200 && id < 300) return "⛈";
  if (id >= 300 && id < 400) return "🌦";
  if (id >= 500 && id < 510) return isNight ? "🌧" : "🌧";
  if (id === 511)             return "🌨";
  if (id >= 520 && id < 600) return "🌧";
  if (id >= 600 && id < 700) return "❄️";
  if (id >= 700 && id < 800) return "🌫";
  if (id === 800)             return isNight ? "🌙" : "☀️";
  if (id === 801)             return isNight ? "🌙" : "🌤";
  if (id === 802)             return "⛅";
  if (id >= 803)              return "☁️";
  return "🌡";
}

// ── Body theme based on condition ───────────────────────
function applyTheme(id, isNight) {
  const body = document.body;
  body.className = "";
  if (isNight)              { body.classList.add("theme-night");  return; }
  if (id >= 200 && id < 300) body.classList.add("theme-stormy");
  else if (id >= 300 && id < 600) body.classList.add("theme-rainy");
  else if (id >= 600 && id < 700) body.classList.add("theme-snowy");
  else if (id >= 700 && id < 800) body.classList.add("theme-cloudy");
  else if (id === 800)             body.classList.add("theme-sunny");
  else                             body.classList.add("theme-cloudy");
}

// ── Particle effects ─────────────────────────────────────
function spawnParticles(id) {
  const container = document.getElementById("particles");
  container.innerHTML = "";
  let count = 0, color = "", size = 3;

  if (id >= 200 && id < 600) { count = 60; color = "rgba(150,200,255,0.5)"; size = 2; }
  else if (id >= 600 && id < 700) { count = 50; color = "rgba(220,240,255,0.7)"; size = 5; }
  else if (id === 800) { count = 20; color = "rgba(255,240,100,0.3)"; size = 2; }

  for (let i = 0; i < count; i++) {
    const p = document.createElement("div");
    p.className = "particle";
    p.style.cssText = `
      left: ${Math.random() * 100}%;
      width: ${size + Math.random() * 3}px;
      height: ${size + Math.random() * 3}px;
      background: ${color};
      animation-duration: ${3 + Math.random() * 6}s;
      animation-delay: ${Math.random() * 5}s;
    `;
    container.appendChild(p);
  }
}

// ── DOM refs ─────────────────────────────────────────────
const el = {
  form:        document.getElementById("searchForm"),
  input:       document.getElementById("cityInput"),
  statusRow:   document.getElementById("statusRow"),
  statusText:  document.getElementById("statusText"),
  result:      document.getElementById("result"),
  emptyState:  document.getElementById("emptyState"),
  place:       document.getElementById("place"),
  desc:        document.getElementById("desc"),
  dateTime:    document.getElementById("dateTime"),
  weatherIcon: document.getElementById("weatherIcon"),
  tempValue:   document.getElementById("tempValue"),
  feels:       document.getElementById("feels"),
  humidity:    document.getElementById("humidity"),
  wind:        document.getElementById("wind"),
  hiLo:        document.getElementById("hiLo"),
  visibility:  document.getElementById("visibility"),
  sunrise:     document.getElementById("sunrise"),
  sunset:      document.getElementById("sunset"),
  updatedAt:   document.getElementById("updatedAt"),
  forecastRow: document.getElementById("forecastRow"),
  locationBtn: document.getElementById("useMyLocation"),
};

// ── Helpers ──────────────────────────────────────────────
const round = (v) => (typeof v === "number" ? Math.round(v) : "—");
const fmtTemp = (v) => (typeof v === "number" ? `${round(v)}°C` : "—");
const fmtWind = (ms) => (typeof ms === "number" ? `${round(ms)} m/s` : "—");
const fmtVis  = (m)  => (typeof m  === "number" ? `${(m / 1000).toFixed(1)} km` : "—");
const fmtTime = (ts) => new Date(ts * 1000).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
const fmtDay  = (ts) => new Date(ts * 1000).toLocaleDateString([], { weekday: "short" });
const fmtDate = ()   => new Date().toLocaleDateString([], { weekday: "long", month: "long", day: "numeric" });

function setStatus(text, isError = false) {
  el.statusRow.hidden = false;
  el.statusText.textContent = text;
  el.statusText.className = isError ? "status-msg error" : "status-msg";
}
function clearStatus() { el.statusRow.hidden = true; }
function showResult(show) {
  el.result.hidden = !show;
  el.emptyState.hidden = show;
}

function requireKey() {
  if (!API_KEY || !API_KEY.trim()) {
    setStatus("Add your OpenWeather API key in app.js (API_KEY) to get started.", true);
    return false;
  }
  return true;
}


async function fetchJson(url) {
  const res  = await fetch(url);
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.message || `Error ${res.status}`);
  return data;
}

// ── Render ───────────────────────────────────────────────
function renderWeather(data, forecast) {
  const id      = data?.weather?.[0]?.id ?? 800;
  const isNight = data?.dt < data?.sys?.sunrise || data?.dt > data?.sys?.sunset;

  applyTheme(id, isNight);
  spawnParticles(id);

  el.weatherIcon.textContent = conditionIcon(id, isNight);
  el.place.textContent       = `${data?.name ?? "—"}${data?.sys?.country ? ", " + data.sys.country : ""}`;
  el.desc.textContent        = data?.weather?.[0]?.description ?? "—";
  el.dateTime.textContent    = fmtDate();
  el.tempValue.textContent   = fmtTemp(data?.main?.temp);
  el.feels.textContent       = `Feels like ${fmtTemp(data?.main?.feels_like)}`;
  el.humidity.textContent    = typeof data?.main?.humidity === "number" ? `${data.main.humidity}%` : "—";
  el.wind.textContent        = fmtWind(data?.wind?.speed);
  el.hiLo.textContent        = `${fmtTemp(data?.main?.temp_max)} / ${fmtTemp(data?.main?.temp_min)}`;
  el.visibility.textContent  = fmtVis(data?.visibility);
  el.sunrise.textContent     = data?.sys?.sunrise ? fmtTime(data.sys.sunrise) : "—";
  el.sunset.textContent      = data?.sys?.sunset  ? fmtTime(data.sys.sunset)  : "—";
  el.updatedAt.textContent   = `Updated ${new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}`;

  renderForecast(forecast);
  showResult(true);
}

function renderForecast(data) {
  if (!data?.list) { el.forecastRow.innerHTML = ""; return; }

  // Pick one entry per day (noon-ish)
  const days = {};
  for (const item of data.list) {
    const day = fmtDay(item.dt);
    if (!days[day]) days[day] = item;
  }

  const entries = Object.values(days).slice(0, 5);
  el.forecastRow.innerHTML = entries.map((item) => {
    const id     = item?.weather?.[0]?.id ?? 800;
    const icon   = conditionIcon(id, false);
    const hi     = fmtTemp(item?.main?.temp_max);
    const lo     = fmtTemp(item?.main?.temp_min);
    const day    = fmtDay(item.dt);
    return `
      <div class="forecast-day">
        <div class="fc-day">${day}</div>
        <div class="fc-icon">${icon}</div>
        <div class="fc-hi">${hi}</div>
        <div class="fc-lo">${lo}</div>
      </div>`;
  }).join("");
}

// ── API calls ────────────────────────────────────────────
async function fetchByCity(city) {
  const q = encodeURIComponent(city);
  const [weather, forecast] = await Promise.all([
    fetchJson(`${BASE}/weather?q=${q}&appid=${API_KEY}&units=metric`),
    fetchJson(`${BASE}/forecast?q=${q}&appid=${API_KEY}&units=metric`),
  ]);
  return { weather, forecast };
}

async function fetchByCoords(lat, lon) {
  const [weather, forecast] = await Promise.all([
    fetchJson(`${BASE}/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`),
    fetchJson(`${BASE}/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`),
  ]);
  return { weather, forecast };
}

// ── Search ───────────────────────────────────────────────
async function searchCity(city) {
  if (!requireKey()) return;
  const clean = (city || "").trim();
  if (!clean) { setStatus("Type a city name first.", true); return; }

  showResult(false);
  setStatus(`Fetching weather for "${clean}"…`);

  try {
    const { weather, forecast } = await fetchByCity(clean);
    clearStatus();
    renderWeather(weather, forecast);
  } catch (e) {
    setStatus(`Couldn't find "${clean}". ${e?.message ? `(${e.message})` : ""}`, true);
    showResult(false);
  }
}

async function useLocation() {
  if (!requireKey()) return;
  if (!navigator.geolocation) { setStatus("Geolocation not supported.", true); return; }

  showResult(false);
  setStatus("Getting your location…");

  navigator.geolocation.getCurrentPosition(
    async ({ coords }) => {
      try {
        setStatus("Fetching local weather…");
        const { weather, forecast } = await fetchByCoords(coords.latitude, coords.longitude);
        clearStatus();
        renderWeather(weather, forecast);
      } catch (e) {
        setStatus(`Couldn't load local weather. ${e?.message ?? ""}`, true);
      }
    },
    (err) => setStatus(`Location error: ${err?.message ?? "Permission denied."}`, true),
    { enableHighAccuracy: true, timeout: 10000 }
  );
}

// ── Events ───────────────────────────────────────────────
el.form.addEventListener("submit", (e) => { e.preventDefault(); searchCity(el.input.value); });
el.locationBtn.addEventListener("click", useLocation);

document.querySelectorAll(".quick-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    el.input.value = btn.dataset.city;
    searchCity(btn.dataset.city);
  });
});

// ── Boot ─────────────────────────────────────────────────
(function boot() {
  if (!API_KEY || !API_KEY.trim()) {
    setStatus("Add your OpenWeather API key in app.js to get started.", true);
  }
})();
