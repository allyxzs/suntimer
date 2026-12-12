'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { uvLevel, needsProtection, markerPercent, barPercent, formatClock, currentIndex, normalizeQuery, restoreTimer } = require('../sun.js');

test('categorias UV da OMS pelo valor arredondado', () => {
  assert.equal(uvLevel(0), 'Baixo');
  assert.equal(uvLevel(2.4), 'Baixo');
  assert.equal(uvLevel(2.6), 'Moderado');
  assert.equal(uvLevel(5.5), 'Alto');
  assert.equal(uvLevel(7.5), 'Muito alto');
  assert.equal(uvLevel(10.5), 'Extremo');
  assert.equal(uvLevel(14), 'Extremo');
  assert.equal(uvLevel(-1), null);
  assert.equal(uvLevel(NaN), null);
  assert.equal(uvLevel(null), null);
});

test('proteção recomendada a partir de UV moderado', () => {
  assert.equal(needsProtection(2.4), false);
  assert.equal(needsProtection(2.6), true);
  assert.equal(needsProtection(null), false);
});

test('marcador e barra respeitam os tetos da escala', () => {
  assert.equal(markerPercent(0), 0);
  assert.ok(Math.abs(markerPercent(5.5) - 49) < 0.001);
  assert.equal(markerPercent(11), 98);
  assert.equal(markerPercent(20), 98);
  assert.equal(barPercent(0), 2);
  assert.equal(barPercent(6), 50);
  assert.equal(barPercent(12), 100);
  assert.equal(barPercent(30), 100);
  assert.equal(barPercent(null), 2);
});

test('cronômetro formata minutos e horas', () => {
  assert.equal(formatClock(0), '00:00');
  assert.equal(formatClock(61.9), '01:01');
  assert.equal(formatClock(3599), '59:59');
  assert.equal(formatClock(3661), '1:01:01');
  assert.equal(formatClock(-5), '00:00');
});

test('hora vigente é o último horário até agora', () => {
  const times = [1000, 4600, 8200, 11800];
  assert.equal(currentIndex(times, 500), -1);
  assert.equal(currentIndex(times, 1000), 0);
  assert.equal(currentIndex(times, 8199), 1);
  assert.equal(currentIndex(times, 99999), 3);
});

test('busca exige pelo menos 2 letras úteis', () => {
  assert.equal(normalizeQuery('  '), null);
  assert.equal(normalizeQuery(' a '), null);
  assert.equal(normalizeQuery(' Rio   de  Janeiro '), 'Rio de Janeiro');
  assert.equal(normalizeQuery(null), null);
});

test('cronômetro restaurado só dentro de 12 horas', () => {
  const now = 100 * 3600 * 1000;
  assert.deepEqual(restoreTimer({ elapsed: 5000, start: now - 1000, touched: now - 1000 }, now), { elapsed: 5000, start: now - 1000 });
  assert.deepEqual(restoreTimer({ elapsed: 5000, start: null, touched: now }, now), { elapsed: 5000, start: null });
  assert.equal(restoreTimer({ elapsed: 5000, start: now - 13 * 3600 * 1000, touched: now - 13 * 3600 * 1000 }, now), null);
  assert.equal(restoreTimer({ elapsed: -1, start: null, touched: now }, now), null);
  assert.equal(restoreTimer({ elapsed: 0, start: now + 1000, touched: now }, now), null);
  assert.equal(restoreTimer(null, now), null);
});

test('index.html referencia arquivos existentes e a versão coerente', () => {
  const root = path.join(__dirname, '..');
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  for (const ref of ['style.css', 'sun.js', 'app.js']) {
    assert.ok(html.includes(ref), ref + ' referenciado');
    assert.ok(fs.existsSync(path.join(root, ref)), ref + ' existe');
  }
  const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8'));
  assert.ok(html.includes('v' + pkg.version), 'versão do cabeçalho bate com package.json');
});
