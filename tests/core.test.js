// Ausführen: node --test tests/core.test.js
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, '..', 'taktgenau.html'), 'utf8');
const src = html.match(/\/\* CORE-START[\s\S]*?CORE-END \*\//)[0];
const { Session, UNITS, summarize, calibrationResult, Progress, suggestTempo, factorFor, starsFor, recordKey, updateRecord } =
  new Function(src + '; return { Session, UNITS, summarize, calibrationResult, Progress, suggestTempo, factorFor, starsFor, recordKey, updateRecord };')();

const near = (a, b, eps = 1e-6) => assert.ok(Math.abs(a - b) < eps, `${a} != ${b}`);
const make = (o = {}) => new Session({ bpm: 120, n: 4, start: 10, ...o });
const play = (s, count, dev = () => 0) => { for (let k = 0; k < count; k++) s.add(s.time(k) + dev(k) / 1000); };

test('exaktes Spiel ergibt null Abweichung in allen Einheiten und Tempi', () => {
  for (const { n } of UNITS) for (const bpm of [30, 97, 240]) {
    const s = make({ n, bpm });
    play(s, n * 40);
    const st = s.stats(20);
    assert.equal(st.count, n * 40);
    near(st.mean, 0); near(st.sd, 0);
    assert.equal(st.rate, 1); assert.equal(st.missed, 0); assert.equal(st.extra, 0);
  }
});

test('Vorzeichen und Betrag: früh negativ, spät positiv', () => {
  const early = make(); play(early, 16, () => -12); near(early.stats(20).mean, -12);
  const late = make(); play(late, 16, () => 25); near(late.stats(20).mean, 25);
  assert.equal(late.stats(20).rate, 0);
});

test('Streuung ist die Stichproben-Standardabweichung', () => {
  const s = make(); play(s, 4, k => k % 2 ? 10 : -10);
  near(s.stats(20).sd, Math.sqrt(400 / 3));
});

test('Quintolenprofil findet die verfrühte vierte Note', () => {
  const s = make({ n: 5, bpm: 80 }); play(s, 50, k => k % 5 === 3 ? -12 : 0);
  const st = s.stats(20);
  near(st.profile[3].mean, -12); near(st.profile[0].mean, 0);
  assert.match(summarize(st), /Note 4: im Mittel 12 ms zu früh/);
});

test('Viertel werden pro Schlag im Takt ausgewertet', () => {
  const s = make({ n: 1 }); play(s, 16, k => k % 4 === 1 ? 9 : 0);
  assert.equal(s.stats(20).profile.length, 4);
  near(s.stats(20).profile[1].mean, 9);
});

test('ausgelassene Noten zählen, Pausen am Rand nicht', () => {
  const s = make();
  for (const k of [8, 9, 11, 12]) s.add(s.time(k));
  const st = s.stats(20);
  assert.equal(st.expected, 5); assert.equal(st.missed, 1); near(st.rate, 0.8);
});

test('zusätzliche Note: der nähere Anschlag bleibt gewertet', () => {
  const s = make();
  s.add(s.time(0));
  s.add(s.time(1) - 0.05); s.add(s.time(1) + 0.002);
  s.add(s.time(2)); s.add(s.time(2) + 0.05);
  const st = s.stats(20);
  assert.equal(st.extra, 2); assert.equal(st.count, 3); near(s.hits.get(1), 2);
});

test('Akkord gilt als ein Anschlag', () => {
  const s = make();
  for (const d of [0, 0.004, 0.015]) s.add(s.time(0) + d);
  assert.equal(s.stats(20).count, 1); assert.equal(s.extras.length, 0); near(s.hits.get(0), 0);
});

test('schnellste Einheit wird nicht als Akkord verschluckt', () => {
  const s = make({ n: 8, bpm: 240 }); play(s, 64, k => k % 2 ? 4 : -4);
  assert.equal(s.stats(20).count, 64);
});

test('Einzähler wird ignoriert, leicht verfrühte Eins nicht', () => {
  const s = make({ n: 1 });
  s.add(8); s.add(9); assert.equal(s.stats(20), null);
  s.add(9.98); near(s.hits.get(0), -20);
});

test('Versatz wird abgezogen', () => {
  const s = make({ offsetMs: 35 }); play(s, 8, () => 35); near(s.stats(20).mean, 0);
});

test('Toleranz ist bei schnellen Noten auf ein Viertel des Schritts begrenzt', () => {
  near(make({ n: 8, bpm: 240 }).tolerance(50), 7.8125);
  assert.equal(make().tolerance(20), 20);
});

test('zufälliges Spiel wird als unzuverlässig gemeldet', () => {
  const s = make(); play(s, 200, k => ((k * 37) % 100) - 50);
  assert.equal(s.stats(20).unreliable, true);
});

test('Kalibrierung: Median, zu wenige und ungleichmäßige Anschläge', () => {
  const ok = make({ n: 1, bpm: 80 }); play(ok, 16, k => k === 5 ? 120 : 42);
  assert.deepEqual(calibrationResult(ok), { offsetMs: 42 });
  const few = make({ n: 1, bpm: 80 }); play(few, 6); assert.match(calibrationResult(few).error, /6 von 16/);
  const wild = make({ n: 1, bpm: 80 }); play(wild, 16, k => k % 2 ? 90 : -90); assert.ok(calibrationResult(wild).error);
});

// Spielt mit Fortschritt; dev(k) === null lässt die Note aus. Gibt die Hinweise je Takt zurück.
const live = (s, count, dev = () => 0, tol = 20) => {
  const p = new Progress(s, tol), hints = [];
  for (let k = 0; k < count; k++) {
    const d = dev(k);
    if (d !== null) p.hit(s.add(s.time(k) + d / 1000));
    const h = p.advance(s.time(k) + s.step * 0.5 + 0.051);
    if (h !== null) hints.push(h);
  }
  return { p, hints };
};

test('Serie zählt Treffer und bricht bei Abweichung, Auslassung und Zusatznote', () => {
  assert.equal(live(make(), 32).p.streak, 32);
  const off = live(make(), 32, k => k === 20 ? 30 : 0).p;
  assert.equal(off.best, 20); assert.equal(off.streak, 11);
  const miss = live(make(), 32, k => k === 20 ? null : 0).p;
  assert.equal(miss.best, 20); assert.equal(miss.streak, 11);
  const s = make(), p = new Progress(s, 20);
  p.hit(s.add(s.time(0))); p.hit(s.add(s.time(0) + 0.05));
  assert.equal(p.streak, 0); assert.equal(p.best, 1);
});

test('Spielpause beendet die Serie, beste Serie bleibt', () => {
  const s = make(), { p } = live(s, 10);
  p.advance(s.time(14));
  assert.equal(p.streak, 0); assert.equal(p.best, 10);
});

test('Takte: Anteil, sauber und Hinweise', () => {
  const { p, hints } = live(make(), 48, k => k === 40 ? null : 0);
  assert.deepEqual(p.bars.map(b => b.clean), [true, true, false]);
  near(p.bars[2].fraction, 15 / 16);
  assert.deepEqual(hints, ['Sauberer Takt', '2 saubere Takte in Folge', '']);
  assert.deepEqual(live(make(), 16, () => -15).hints, ['Sauberer Takt']);
  assert.deepEqual(live(make(), 16, () => -25).hints, ['Etwas ruhiger, du treibst']);
  assert.deepEqual(live(make(), 16, () => 25).hints, ['Bleib dran, du schleppst']);
});

test('Neue beste Serie wird einmal gemeldet', () => {
  const { hints } = live(make(), 64, k => k === 10 ? 30 : 0);
  assert.deepEqual(hints.filter(h => h === 'Neue beste Serie').length, 1);
  assert.equal(hints[1], 'Neue beste Serie');
});

test('Tempovorschlag an den Schwellen und Grenzen', () => {
  const st = (rate, o = {}) => ({ rate, expected: 100, unreliable: false, ...o });
  assert.equal(suggestTempo(st(0.9), 80).bpm, 85);
  assert.equal(suggestTempo(st(0.89), 80).bpm, 80);
  assert.equal(suggestTempo(st(0.7), 80).bpm, 80);
  assert.equal(suggestTempo(st(0.69), 80).bpm, 75);
  assert.equal(suggestTempo(st(1), 238).bpm, 240);
  assert.equal(suggestTempo(st(0.1), 30).bpm, 30);
  assert.equal(suggestTempo(st(1, { expected: 8 }), 80).bpm, 80);
});

test('Faktor steigt ab 8, 16 und 32 Treffern', () => {
  assert.deepEqual([0, 7, 8, 15, 16, 31, 32, 99].map(factorFor), [1, 1, 2, 2, 3, 3, 4, 4]);
});

test('Punkte: Perfekt, Gut, Faktor und Meldung beim Stufenwechsel', () => {
  const s = make(), p = new Progress(s, 20), at = (k, d) => p.hit(s.add(s.time(k) + d / 1000));
  assert.deepEqual(at(0, 9), { label: 'Perfekt', points: 100, factor: 1, up: false });
  assert.deepEqual(at(1, -15), { label: 'Gut', points: 50, factor: 1, up: false });
  for (let k = 2; k < 7; k++) at(k, 0);
  assert.deepEqual(at(7, 0), { label: 'Perfekt', points: 200, factor: 2, up: true });
  assert.equal(at(8, 0).up, false);
  const score = p.score;
  assert.deepEqual(at(9, -30), { label: 'Früh', points: 0, factor: 1, up: false });
  assert.equal(at(9, 50).label, 'Zusätzlich');
  assert.equal(at(10, 30).label, 'Spät');
  assert.equal(p.score, score);
  assert.equal(at(11, 0).points, 100);
});

test('Feste Runde: nach dem Ende zählt nichts mehr, Ränder zählen mit', () => {
  const s = make({ bars: 8 });
  assert.equal(s.limit, 128);
  for (let k = 16; k < 140; k++) s.add(s.time(k));
  assert.equal(s.stats(20).rate, 1); // abgebrochen: nur der gespielte Teil
  s.complete();
  const st = s.stats(20);
  assert.equal(st.expected, 128); assert.equal(st.missed, 16); near(st.rate, 112 / 128);
  const empty = make({ bars: 8 }); empty.complete(); assert.equal(empty.stats(20), null);
});

test('Sterne an den Schwellen', () => {
  assert.deepEqual([0.69, 0.7, 0.84, 0.85, 0.94, 0.95, 1].map(starsFor), [0, 1, 1, 2, 2, 3, 3]);
});

test('Rekord je Einheit, Tempo, Toleranz und Rundenlänge', () => {
  const rec = {}, a = recordKey(4, 80, 20, 8), b = recordKey(4, 85, 20, 8);
  assert.deepEqual(updateRecord(rec, a, 500), { previous: 0, isNew: true });
  assert.deepEqual(updateRecord(rec, a, 500), { previous: 500, isNew: false });
  assert.deepEqual(updateRecord(rec, a, 600), { previous: 500, isNew: true });
  assert.equal(updateRecord(rec, b, 0).isNew, false);
  assert.deepEqual(rec, { [a]: 600 });
});
