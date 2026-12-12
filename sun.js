'use strict';
/* Regras puras do SunTimer — usadas pela página e pelos testes (Node). */
(function (root) {
  // Categorias da OMS pelo índice UV arredondado.
  function uvLevel(uv) {
    if (!Number.isFinite(uv) || uv < 0) return null;
    const rounded = Math.round(uv);
    if (rounded < 3) return 'Baixo';
    if (rounded < 6) return 'Moderado';
    if (rounded < 8) return 'Alto';
    if (rounded < 11) return 'Muito alto';
    return 'Extremo';
  }
  function needsProtection(uv) {
    return Number.isFinite(uv) && Math.round(uv) >= 3;
  }
  // Posição do marcador na escala ilustrativa (0–11+), em %.
  function markerPercent(uv) {
    if (!Number.isFinite(uv) || uv < 0) return 0;
    return Math.min(98, (uv / 11) * 98);
  }
  // Altura da barra do gráfico horário (teto visual em UV 12), em %.
  function barPercent(uv) {
    if (!Number.isFinite(uv) || uv <= 0) return 2;
    return Math.max(2, Math.min(100, (uv / 12) * 100));
  }
  function formatClock(totalSeconds) {
    const s = Math.max(0, Math.floor(totalSeconds));
    const pad = (n) => String(n).padStart(2, '0');
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const sec = s % 60;
    return h > 0 ? h + ':' + pad(m) + ':' + pad(sec) : pad(m) + ':' + pad(sec);
  }
  // Índice da hora vigente: último horário <= agora (segundos unix); -1 se nenhum.
  function currentIndex(times, nowSeconds) {
    let index = -1;
    for (let i = 0; i < times.length; i++) {
      if (times[i] <= nowSeconds) index = i;
      else break;
    }
    return index;
  }
  // Consulta de cidade válida: pelo menos 2 caracteres úteis.
  function normalizeQuery(text) {
    const query = String(text == null ? '' : text).trim().replace(/\s+/g, ' ');
    return query.length >= 2 ? query : null;
  }
  // Cronômetro restaurado só vale se foi mexido nas últimas 12 horas.
  function restoreTimer(saved, nowMs) {
    if (!saved || typeof saved !== 'object') return null;
    const elapsed = Number(saved.elapsed);
    const start = saved.start == null ? null : Number(saved.start);
    const touched = Number(saved.touched);
    if (!Number.isFinite(elapsed) || elapsed < 0) return null;
    if (start !== null && (!Number.isFinite(start) || start > nowMs)) return null;
    if (!Number.isFinite(touched) || nowMs - touched > 12 * 3600 * 1000) return null;
    return { elapsed, start };
  }
  const api = { uvLevel, needsProtection, markerPercent, barPercent, formatClock, currentIndex, normalizeQuery, restoreTimer };
  root.SunTimer = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
