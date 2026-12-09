const $ = (id) => document.getElementById(id);
const pages = ["inicio", "punto-medio", "distancia", "estadistica", "gps", "repaso"];
const labels = { "inicio": "Inicio", "punto-medio": "Punto medio", "distancia": "Distancia entre puntos", "estadistica": "Estadística descriptiva", "gps": "GPS y mapa", "repaso": "Reto matemático" };
function showPage(name) {
  document.querySelectorAll(".page").forEach(p => p.classList.toggle("active", p.id === `page-${name}`));
  document.querySelectorAll(".nav-link").forEach(b => b.classList.toggle("active", b.dataset.page === name));
  $("crumb").textContent = labels[name] || "Inicio";
  $("sidebar").classList.remove("open");
  if (name === "gps" && map) setTimeout(() => map.invalidateSize(), 120);
  if (name === "punto-medio") drawMid();
  if (name === "distancia") drawDist();
  window.scrollTo({ top: 0, behavior: "smooth" });
}
document.querySelectorAll("[data-page]").forEach(el => el.addEventListener("click", () => showPage(el.dataset.page)));
document.querySelectorAll("[data-open]").forEach(el => el.addEventListener("click", () => showPage(el.dataset.open)));
$("mobileMenu").addEventListener("click", () => $("sidebar").classList.toggle("open"));

function val(id) { return Number($(id).value) }
function fmt(n) { return Number.isInteger(n) ? String(n) : Number(n.toFixed(3)).toString() }
function readCoords(prefix) { return [val(prefix + "x1"), val(prefix + "y1"), val(prefix + "x2"), val(prefix + "y2")] }
function validCoords(a) { return a.every(Number.isFinite) && a.every(v => Math.abs(v) <= 100000) }
function canvasGraph(canvasId, points, mode, scale) {
  const canvas = $(canvasId), ctx = canvas.getContext("2d"), w = canvas.width, h = canvas.height;
  ctx.clearRect(0, 0, w, h); ctx.fillStyle = "#0b1220"; ctx.fillRect(0, 0, w, h);
  const unit = 34 * scale, ox = w / 2, oy = h / 2;
  ctx.lineWidth = 1; ctx.strokeStyle = "#1b2b43";
  for (let x = ox % unit; x < w; x += unit) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke() }
  for (let y = oy % unit; y < h; y += unit) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke() }
  ctx.strokeStyle = "#3b9dff"; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, oy); ctx.lineTo(w, oy); ctx.moveTo(ox, 0); ctx.lineTo(ox, h); ctx.stroke();
  ctx.fillStyle = "#8da8c7"; ctx.font = "11px DM Sans"; ctx.textAlign = "center";
  for (let i = -Math.floor(ox / unit); i <= Math.floor((w - ox) / unit); i++) { if (i !== 0) ctx.fillText(i, ox + i * unit, oy + 16) }
  ctx.textAlign = "right";
  for (let i = -Math.floor((h - oy) / unit); i <= Math.floor(oy / unit); i++) { if (i !== 0) ctx.fillText(i, ox - 8, oy - i * unit + 4) }
  ctx.textAlign = "left"; ctx.fillText("x", w - 15, oy - 9); ctx.fillText("y", ox + 9, 14);
  if (!points) return;
  const [a, b] = points.map(p => ({ x: ox + p.x * unit, y: oy - p.y * unit }));
  ctx.lineWidth = 3; ctx.strokeStyle = mode === "mid" ? "#ff5268" : "#168dff"; ctx.setLineDash(mode === "mid" ? [7, 5] : []);
  ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke(); ctx.setLineDash([]);
  if (mode === "mid") { const m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; dot(ctx, a, "#ff5268", "A"); dot(ctx, b, "#4b9dff", "B"); dot(ctx, m, "#ff5268", "M") }
  else { dot(ctx, a, "#ff5268", "A"); dot(ctx, b, "#4b9dff", "B"); ctx.fillStyle = "#168dff"; ctx.font = "bold 13px DM Sans"; ctx.fillText("d", ((a.x + b.x) / 2) + 8, ((a.y + b.y) / 2) - 8) }
}
function dot(ctx, p, color, label) { ctx.beginPath(); ctx.arc(p.x, p.y, 7, 0, Math.PI * 2); ctx.fillStyle = color; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = "#f4f8ff"; ctx.stroke(); ctx.fillStyle = "#dceaff"; ctx.font = "bold 12px DM Sans"; ctx.fillText(label, p.x + 10, p.y - 10) }
let midScale = 1, distScale = 1, midPoints = null, distPoints = null;
function drawMid() { canvasGraph("midCanvas", midPoints, "mid", midScale) }
function drawDist() { canvasGraph("distCanvas", distPoints, "dist", distScale) }
function calculateMid() {
  const c = readCoords("m"); if (!validCoords(c)) return $("midResult").textContent = "Escribe cuatro coordenadas válidas.";
  const [x1, y1, x2, y2] = c, mx = (x1 + x2) / 2, my = (y1 + y2) / 2; midPoints = [{ x: x1, y: y1 }, { x: x2, y: y2 }];
  $("midResult").innerHTML = `<strong>✓ Punto medio: M(${fmt(mx)}, ${fmt(my)})</strong><br>Mx = (${fmt(x1)} + ${fmt(x2)}) ÷ 2 = ${fmt(mx)} · My = (${fmt(y1)} + ${fmt(y2)}) ÷ 2 = ${fmt(my)}`;
  drawMid();
}
function calculateDist() {
  const c = readCoords("d"); if (!validCoords(c)) return $("distResult").textContent = "Escribe cuatro coordenadas válidas.";
  const [x1, y1, x2, y2] = c, dx = x2 - x1, dy = y2 - y1, d = Math.hypot(dx, dy); distPoints = [{ x: x1, y: y1 }, { x: x2, y: y2 }];
  $("distResult").innerHTML = `<strong>✓ Distancia: ${fmt(d)} unidades</strong><br>d = √[(${fmt(x2)} − ${fmt(x1)})² + (${fmt(y2)} − ${fmt(y1)})²] = √(${fmt(dx * dx)} + ${fmt(dy * dy)})`;
  drawDist();
}
$("calcMid").addEventListener("click", calculateMid);
$("calcDist").addEventListener("click", calculateDist);
$("clearMid").addEventListener("click", () => { ["mx1", "my1", "mx2", "my2"].forEach(id => $(id).value = ""); midPoints = null; $("midResult").textContent = "Ingresa los puntos y pulsa calcular."; drawMid() });
$("clearDist").addEventListener("click", () => { ["dx1", "dy1", "dx2", "dy2"].forEach(id => $(id).value = ""); distPoints = null; $("distResult").textContent = "Ingresa los puntos y pulsa calcular."; drawDist() });
$("midZoomIn").onclick = () => { midScale = Math.min(2, midScale * 1.2); drawMid() };
$("midZoomOut").onclick = () => { midScale = Math.max(.5, midScale / 1.2); drawMid() };
$("midReset").onclick = () => { midScale = 1; drawMid() };
$("distZoomIn").onclick = () => { distScale = Math.min(2, distScale * 1.2); drawDist() };
$("distZoomOut").onclick = () => { distScale = Math.max(.5, distScale / 1.2); drawDist() };
$("distReset").onclick = () => { distScale = 1; drawDist() };
calculateMid(); calculateDist();


// Estadística descriptiva: media, mediana, moda y desviación estándar.
function calculateStats() {
  const raw = $("statsData").value.trim();
  const error = $("statsError"), results = $("statsResults");
  error.textContent = "";
  if (!raw) { error.textContent = "Escribe al menos dos datos separados por comas."; results.innerHTML = ""; return }
  const tokens = raw.split(/[;,\s]+/).filter(Boolean);
  const data = tokens.map(v => Number(v));
  if (data.length < 2 || data.some(v => !Number.isFinite(v))) { error.textContent = "Revisa los datos: escribe al menos dos números válidos separados por comas, punto y coma o espacios."; results.innerHTML = ""; return }
  if (data.length > 500) { error.textContent = "Para mantener el cálculo ágil, introduce como máximo 500 datos."; results.innerHTML = ""; return }
  const sorted = [...data].sort((a, b) => a - b), n = data.length;
  const sum = data.reduce((a, b) => a + b, 0), mean = sum / n;
  const median = n % 2 ? sorted[Math.floor(n / 2)] : (sorted[n / 2 - 1] + sorted[n / 2]) / 2;
  const freq = new Map(); sorted.forEach(v => freq.set(v, (freq.get(v) || 0) + 1));
  const maxFreq = Math.max(...freq.values());
  const modes = [...freq.entries()].filter(([, f]) => f === maxFreq).map(([v]) => v);
  const modeText = maxFreq === 1 ? "No hay moda (todos aparecen una vez)" : modes.map(fmt).join(", ");
  const type = $("stdType").value;
  const divisor = type === "sample" ? n - 1 : n;
  const variance = data.reduce((acc, v) => acc + (v - mean) ** 2, 0) / divisor;
  const deviation = Math.sqrt(variance);
  const frequencyRows = [...freq.entries()].sort((a, b) => a[0] - b[0]).map(([v, f]) => `<tr><td>${fmt(v)}</td><td>${f}</td></tr>`).join("");
  const deviations = data.map(v => `(${fmt(v)} − ${fmt(mean)})²`).join(" + ");
  results.innerHTML = `
    <div class="stats-result-heading"><span class="card-kicker">RESULTADOS</span><span class="stats-count">${n} datos</span></div>
    <div class="stats-metric-grid">
      <article class="stats-metric"><span>MEDIA</span><strong>${fmt(mean)}</strong><small>Σx ÷ N</small></article>
      <article class="stats-metric"><span>MEDIANA</span><strong>${fmt(median)}</strong><small>Centro de los datos</small></article>
      <article class="stats-metric"><span>MODA</span><strong>${modeText}</strong><small>Frecuencia máxima: ${maxFreq}</small></article>
      <article class="stats-metric accent"><span>DESVIACIÓN ESTÁNDAR</span><strong>${fmt(deviation)}</strong><small>${type === "sample" ? "Muestral (n − 1)" : "Poblacional (N)"}</small></article>
    </div>
    <div class="stats-detail"><h3>1. Datos ordenados</h3><p>${sorted.map(fmt).join(" · ")}</p></div>
    <div class="stats-detail"><h3>2. Tabla de frecuencias</h3><div class="table-wrap"><table class="stats-table"><thead><tr><th>Valor</th><th>Frecuencia</th></tr></thead><tbody>${frequencyRows}</tbody></table></div></div>
    <div class="stats-detail"><h3>3. Procedimiento</h3>
      <p><strong>Media:</strong> ${data.map(fmt).join(" + ")} = ${fmt(sum)}; ${fmt(sum)} ÷ ${n} = <strong>${fmt(mean)}</strong>.</p>
      <p><strong>Mediana:</strong> ${n % 2 ? `el dato central es ${fmt(median)}.` : `el promedio de ${fmt(sorted[n / 2 - 1])} y ${fmt(sorted[n / 2])} es ${fmt(median)}.`}</p>
      <p><strong>Moda:</strong> ${modeText}${maxFreq === 1 ? "." : ` aparece ${maxFreq} veces.`}</p>
      <p><strong>Desviación estándar:</strong> √[(${deviations}) ÷ ${divisor}] = <strong>${fmt(deviation)}</strong>.</p>
    </div>
    <p class="stats-note">La desviación estándar se expresa en las mismas unidades que los datos. Un valor menor indica que los datos están más agrupados alrededor de la media.</p>`;
}
$("calcStats").addEventListener("click", calculateStats);
$("clearStats").addEventListener("click", () => { $("statsData").value = ""; $("statsError").textContent = ""; $("statsResults").innerHTML = '<div class="stats-placeholder">Ingresa un conjunto de datos y pulsa <strong>Calcular medidas</strong> para ver los resultados.</div>'; });
calculateStats();

// Mapa interactivo: Leaflet/OpenStreetMap necesita conexión a internet.
let map = null, marker = null;
function initMap() {
  if (!window.L) { $("map").innerHTML = '<div class="map-fallback">Para mostrar el mapa necesitas conexión a internet.<br>Las coordenadas y calculadoras siguen funcionando.</div>'; return }
  map = L.map("map", { scrollWheelZoom: true }).setView([19.0985, -99.5904], 13);

  // Esri World Street Map: mosaicos raster que no requieren API key.
  // Se usa este proveedor para evitar el mensaje "API KEY REQUIRED" de CARTO.
  const baseTiles = L.tileLayer(
    "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}",
    {
      maxZoom: 19,
      attribution: 'Tiles &copy; <a href="https://www.esri.com/" target="_blank" rel="noopener">Esri</a> — Sources: Esri, TomTom, Garmin, FAO, NOAA, USGS, &copy; OpenStreetMap contributors',
      crossOrigin: true,
      updateWhenIdle: true,
      keepBuffer: 3
    }
  ).addTo(map);

  baseTiles.on("tileerror", () => {
    $("mapStatus").textContent = "El proveedor del mapa no respondió. Comprueba tu conexión a internet e inténtalo de nuevo.";
  });
  baseTiles.on("load", () => {
    $("mapStatus").textContent = "Mapa interactivo listo. Ubicación de ejemplo: Tenango del Valle, Estado de México.";
  });
  marker = L.marker([19.0985, -99.5904]).addTo(map).bindPopup("<b>Tenango del Valle</b><br>Estado de México").openPopup();
}
function showCoordinates() {
  const lat = val("latitude"), lon = val("longitude");
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) { $("mapStatus").textContent = "Coordenadas inválidas. Latitud: −90 a 90; longitud: −180 a 180."; return }
  $("latSummary").textContent = fmt(lat) + "°"; $("lonSummary").textContent = fmt(lon) + "°";
  $("mapStatus").textContent = `Ubicación seleccionada: ${fmt(lat)}°, ${fmt(lon)}°.`;
  if (map) { map.setView([lat, lon], 14); marker.setLatLng([lat, lon]).bindPopup(`<b>Ubicación seleccionada</b><br>Lat: ${fmt(lat)}°<br>Lon: ${fmt(lon)}°`).openPopup() }
}
$("showMap").addEventListener("click", showCoordinates);
$("useExample").addEventListener("click", () => { $("latitude").value = "19.0985"; $("longitude").value = "-99.5904"; showCoordinates(); $("mapStatus").textContent = "Ubicación de ejemplo: Tenango del Valle, Estado de México." });
initMap();

// Cuestionario con retroalimentación.
const questions = [
  { q: "¿Qué representa el punto medio de un segmento?", a: ["El punto más alto del plano", "El punto que está a igual distancia de ambos extremos", "La distancia total entre dos puntos"], c: 1, why: "El punto medio divide el segmento en dos partes de igual longitud." },
  { q: "¿Cuál es el punto medio entre A(2, 4) y B(6, 8)?", a: ["M(4, 6)", "M(8, 12)", "M(2, 2)"], c: 0, why: "Se promedian las coordenadas: (2+6)/2 = 4 y (4+8)/2 = 6." },
  { q: "¿Qué teorema se relaciona con la fórmula de distancia?", a: ["Teorema de Tales", "Teorema de Pitágoras", "Teorema fundamental del álgebra"], c: 1, why: "La fórmula de distancia aplica el Teorema de Pitágoras a las diferencias en x y en y." },
  { q: "¿Cuál es la distancia entre A(1, 2) y B(4, 6)?", a: ["4 unidades", "5 unidades", "7 unidades"], c: 1, why: "d = √[(4−1)²+(6−2)²] = √(9+16) = √25 = 5." },
  { q: "¿Qué información utiliza un GPS para ubicar un punto en la Tierra?", a: ["Latitud y longitud", "Solo la altitud", "El punto medio de una calle"], c: 0, why: "La latitud y la longitud permiten expresar la ubicación geográfica." },
  { q: "¿Cuál es la mediana del conjunto 2, 4, 6, 8, 10?", a: ["4", "6", "8"], c: 1, why: "Los datos ya están ordenados y el valor central es 6." },
  { q: "¿Qué indica la desviación estándar?", a: ["El dato que más se repite", "El promedio del conjunto", "Qué tan dispersos están los datos respecto a la media"], c: 2, why: "Una desviación estándar pequeña indica que los datos suelen estar más cerca de la media." }
];
let qIndex = 0, score = 0, selected = null, answered = false;
function renderQuestion() {
  const q = questions[qIndex]; selected = null; answered = false;
  $("questionCount").textContent = `PREGUNTA ${qIndex + 1} DE ${questions.length}`;
  $("quizProgress").style.width = `${(qIndex / questions.length) * 100}%`;
  $("quizFeedback").textContent = "Selecciona una respuesta para continuar.";
  $("nextQuestion").disabled = true; $("nextQuestion").textContent = "Comprobar respuesta →";
  $("quizContent").innerHTML = `<div class="question-title">${qIndex + 1}. ${q.q}</div><div class="answers">${q.a.map((a, i) => `<label class="answer-option"><input type="radio" name="answer" value="${i}"><span>${a}</span></label>`).join("")}</div>`;
  document.querySelectorAll(".answer-option").forEach((el, i) => el.addEventListener("click", () => { if (answered) return; selected = i; document.querySelectorAll(".answer-option").forEach(x => x.classList.remove("selected")); el.classList.add("selected"); $("nextQuestion").disabled = false }));
}
$("nextQuestion").addEventListener("click", () => {
  if (!answered) {
    answered = true; const q = questions[qIndex], correct = selected === q.c; if (correct) score++;
    document.querySelectorAll(".answer-option").forEach((el, i) => { if (i === q.c) el.classList.add("selected"); if (i === selected && !correct) el.style.borderColor = "#d97872" });
    $("quizFeedback").textContent = (correct ? "¡Correcto! " : "No exactamente. ") + q.why; $("nextQuestion").textContent = qIndex === questions.length - 1 ? "Ver resultado" : "Siguiente pregunta →"; return
  }
  qIndex++; if (qIndex < questions.length) { renderQuestion(); return }
  $("quizProgress").style.width = "100%"; $("questionCount").textContent = "RETO COMPLETADO";
  $("quizContent").innerHTML = `<div class="result-final"><div class="result-medal">✦</div><h2>¡Terminaste el reto!</h2><p>Obtuviste <strong>${score} de ${questions.length}</strong> respuestas correctas.</p><p class="result-message">${score === 5 ? "¡Excelente dominio de los conceptos!" : score >= 3 ? "¡Buen trabajo! Sigue practicando para dominar todos los temas." : "Repasa los módulos y vuelve a intentarlo. ¡Tú puedes!"}</p></div>`;
  $("quizFeedback").textContent = "Puedes repetir el cuestionario cuando quieras."; $("nextQuestion").textContent = "Volver a intentar"; $("nextQuestion").onclick = () => { qIndex = 0; score = 0; $("nextQuestion").onclick = null; renderQuestion() };
});
renderQuestion();
