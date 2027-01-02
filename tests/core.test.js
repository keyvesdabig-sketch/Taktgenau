// Ausführen: node --test tests/core.test.js
const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const html = fs.readFileSync(path.join(__dirname, '..', 'taktgenau.html'), 'utf8');
const src = html.match(/\/\* CORE-START[\s\S]*?CORE-END \*\//)[0];
const { Session, UNITS, summarize, Calibration, Ladder, buildExercise, EXERCISES, notation, staffPos, keySignature, keyboardRange, foldKey, isBlack, spell, clickWave, findClick, clickDelay, findOnset, onsetNear, clamp, gapBars, ledgerLines, micResult, StrikeDetector, strikeLevel, isLeak, compareTakes, clickOn, silentBar, placeCue, cuePlace, LiveCompare, StartTaps, historyEntry, cleanEntry, mergeHistory, adoptStored, comparable, trendText, describeTask, Progress, suggestTempo, factorFor, starsFor, recordKey, updateRecord, tempoName, SCALE, scalePlace, scaleBpm, flowPlan, flowName, changeText, roundPlan, stageBars, swingText, swingCue, swingState } =
  new Function(src + '; return { Session, UNITS, summarize, Calibration, Ladder, buildExercise, EXERCISES, notation, staffPos, keySignature, keyboardRange, foldKey, isBlack, spell, clickWave, findClick, clickDelay, findOnset, onsetNear, clamp, gapBars, ledgerLines, micResult, StrikeDetector, strikeLevel, isLeak, compareTakes, clickOn, silentBar, placeCue, cuePlace, LiveCompare, StartTaps, historyEntry, cleanEntry, mergeHistory, adoptStored, comparable, trendText, describeTask, Progress, suggestTempo, factorFor, starsFor, recordKey, updateRecord, tempoName, SCALE, scalePlace, scaleBpm, flowPlan, flowName, changeText, roundPlan, stageBars, swingText, swingCue, swingState };')();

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
  assert.equal(late.stats(20).rate, 0); // gleichmäßig, aber neben dem Klick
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

// Spielt Viertel in die Kalibrierung; raw(k) ist die ungefilterte Abweichung des Geräts.
const calibrate = (raw, max = 80) => {
  const s = make({ n: 1, bpm: 80 }), c = new Calibration(s);
  let k = 0;
  for (; k < max && c.phase !== 'done' && c.phase !== 'error'; k++) c.add(s.add(s.time(k) + raw(k) / 1000));
  return { c, k };
};
const noise = (k, a) => a * Math.sin(k * 2.399); // reproduzierbare Streuung, Mittel nahe 0

test('Kalibrierung: gleichmäßiges Spiel endet früh, Einschwingen und Ausreißer zählen nicht', () => {
  const { c, k } = calibrate(k => k < 4 ? 150 : k === 7 ? 160 : 42 + noise(k, 5));
  assert.equal(c.phase, 'done');
  assert.ok(Math.abs(c.offsetMs - 42) <= 2, String(c.offsetMs));
  assert.ok(k <= 24, String(k));
  assert.equal(c.confirmed, true); near(c.residual, 0, 3);
});

test('Kalibrierung: ungleichmäßiges Spiel misst länger oder bricht nach 40 ab', () => {
  const even = calibrate(k => 42 + noise(k, 5)).k, rough = calibrate(k => 42 + noise(k, 18));
  assert.ok(rough.k > even); assert.equal(rough.c.phase, 'done');
  const wild = calibrate(k => k % 2 ? 90 : -90);
  assert.equal(wild.c.phase, 'error'); assert.equal(wild.k, 40);
  assert.equal(wild.c.s.offsetMs, 0);
});

test('Kalibrierung: abweichender Gegentest wird nicht bestätigt', () => {
  const { c } = calibrate(k => k < 14 ? 40 : 70);
  assert.equal(c.phase, 'done'); assert.equal(c.confirmed, false); near(c.residual, 30);
});

test('Tempowechsel: Raster bleibt stetig, Zuordnung und Toleranz folgen', () => {
  const s = make({ n: 4, bpm: 120 });
  s.setTempo(16, 240);
  near(s.time(16), 12); near(s.time(20), 12.25); near(s.indexAt(12.25), 20); near(s.indexAt(9.5), -4);
  for (let k = 0; k < 40; k++) near(s.indexAt(s.time(k)), k);
  play(s, 40, () => -6);
  const st = s.stats(20); near(st.mean, -6); assert.equal(st.missed, 0); assert.equal(st.rate, 1);
  assert.equal(s.tolerance(50, 0), 31.25); assert.equal(s.tolerance(50, 16), 15.625); assert.equal(s.stats(50).tolMin, 15.625);
});

// Spielt die Leiter Note für Note; dev(k, bpm) === null lässt die Note aus.
const climb = (count, dev, o = {}, inc = 5) => {
  const s = make({ bpm: 80, ...o }), l = new Ladder(s, 20, inc);
  for (let k = 0; k < count; k++) {
    const d = dev(k, s.seg(k).bpm);
    if (d !== null) s.add(s.time(k) + d / 1000);
    l.advance(s.time(k) + s.seg(k).step * 0.5 + 0.051);
    l.advance(s.time(k + 1));
  }
  return { s, l };
};

test('Tempo-Leiter steigt ab 80 % und genau nach vier Takten', () => {
  const { s, l } = climb(64 * 3, () => 0);
  assert.deepEqual(l.stages.map(x => [x.bar, x.bpm]), [[0, 80], [4, 85], [8, 90], [12, 95]]);
  assert.deepEqual(s.segs.map(x => x.k), [0, 64, 128, 192]);
  assert.equal(l.top, 90);
  const held = climb(64 * 3, (k, bpm) => bpm === 85 ? (k % 2 ? 40 : -40) : 0).l;
  assert.deepEqual(held.stages.map(x => x.bpm), [80, 85]); assert.equal(held.top, 80);
  assert.deepEqual(held.byTempo().map(x => [x.bpm, x.rate, x.bars, x.passed]), [[80, 1, 4, true], [85, 0, 8, false]]);
  assert.equal(climb(64, k => k < 9 ? null : 0).l.stages[1].bar, 4); // 39 von 48
  assert.equal(climb(96, k => k < 10 ? null : 0).l.stages[1].bar, 5); // 38 von 48, einen Takt später reicht es
});

test('Tempo-Leiter: nach einem schwachen Anfang zählen nur die letzten drei Takte', () => {
  const { l } = climb(16 * 9, k => k < 16 * 5 ? null : 0);
  assert.deepEqual(l.stages.map(x => [x.bar, x.bpm]), [[0, 80], [9, 85]]); // 2 1/2 von 3 Takten ab Takt 8
});

test('Tempo-Leiter: die Säule beginnt leer, wächst und springt beim Tempowechsel nicht auf null', () => {
  const s = make({ bpm: 80 }), l = new Ladder(s, 20, 5), seen = [];
  for (let k = 0; k < 16 * 10; k++) {
    s.add(s.time(k)); l.advance(s.time(k + 1)); seen.push(l.level(s.time(k + 1) - 0.001));
  }
  assert.ok(seen[0] < 0.05); near(seen[23], 0.5, 0.03);
  assert.ok(Math.min(...seen.slice(50)) > 0.97);
  assert.equal(l.stage.bpm, 90);
});

test('Tempo-Leiter: Grenze 240, Pause und vierter Takt', () => {
  assert.deepEqual(climb(128, () => 0, { bpm: 236 }, 10).l.stages.map(x => x.bpm), [236, 240]);
  assert.deepEqual(climb(128, () => null).l.stages.map(x => x.bpm), [80]);
  assert.equal(climb(64, k => k >= 48 ? null : 0).l.stages[1].bpm, 85);
});

test('Tempo-Leiter: Zusatznoten zählen gegen die Stufe', () => {
  const s = make({ bpm: 80 }), l = new Ladder(s, 20, 5);
  for (let k = 0; k < 48; k++) { s.add(s.time(k)); s.add(s.time(k) + 0.06); }
  assert.equal(l.advance(s.time(48)), null);
});

test('Tempo-Leiter schlägt einen passenden Beginn vor', () => {
  const sug = (...a) => { const { s, l } = climb(...a); return l.suggest(s.stats(20)); };
  assert.equal(sug(64 * 5, () => 0).bpm, 90); // geschafft bis 100
  assert.equal(sug(64, k => k % 2 ? 60 : -60).bpm, 70);
  assert.equal(sug(10, () => 0).bpm, 80);
  // Wer nur neben dem Klick liegt, braucht kein tieferes Tempo.
  const early = sug(64 * 3, k => k % 2 ? -36 : -24);
  assert.equal(early.bpm, 80); assert.match(early.text, /^Bleib bei diesem Tempo und spiel etwas später/);
  // Auch mit geschaffter Stufe sagt der Rat, dass die Lage bremst.
  const some = sug(64, k => k % 6 ? -12 : -30);
  assert.equal(some.bpm, 80); assert.match(some.text, /^Spiel etwas später/);
  const gaps = sug(64, k => k % 3 ? 0 : null);
  assert.equal(gaps.bpm, 70); assert.match(gaps.text, /ausgelassene Noten/);
});

const names = (...a) => buildExercise(...a).notes.map(n => n.name).join(' ');
const fingers = (...a) => buildExercise(...a).notes.map(n => n.finger).join('');
test('Übungen: Töne, Namen und Fingersätze', () => {
  assert.equal(names('five', 'C', 'right'), 'C D E F G F E D');
  assert.equal(names('scale', 'F', 'right'), 'F G A B C D E F E D C B A G');
  assert.equal(names('scale', 'E', 'right').slice(0, 27), 'E Fis Gis A H Cis Dis E Dis');
  assert.equal(names('triad', 'D', 'left'), 'D Fis A D A Fis');
  assert.equal(names('hanon', 'C', 'right').slice(0, 31), 'C E F G A G F E D F G A H A G F');
  assert.equal(fingers('scale', 'G', 'right'), '12312345432132');
  assert.equal(fingers('scale', 'F', 'right'), '12341234321432');
  assert.equal(fingers('scale', 'C', 'left'), '54321321231234');
  assert.equal(fingers('triad', 'E', 'left'), '532123');
  for (const type of Object.keys(EXERCISES)) for (const key of 'CGDAEF') for (const hand of ['right', 'left']) {
    const { notes } = buildExercise(type, key, hand);
    for (const q of notes) assert.ok(q.finger >= 1 && q.finger <= 5 && Number.isInteger(q.midi) && q.name);
  }
});

test('Falscher Ton: kein Treffer, Rhythmus zählt trotzdem, Oktave ist frei', () => {
  const pattern = buildExercise('five', 'C', 'right').notes;
  const s = make({ pattern }), p = new Progress(s, 20);
  assert.equal(p.hit(s.add(s.time(0), 60)).label, 'Perfekt');
  assert.equal(p.hit(s.add(s.time(1), 50)).label, 'Perfekt'); // D, eine Oktave tiefer
  assert.equal(p.hit(s.add(s.time(2) + 0.004, 65)).label, 'Falscher Ton');
  assert.equal(p.streak, 0);
  p.hit(s.add(s.time(3) + 0.012, 65));
  const st = s.stats(20);
  assert.equal(st.wrong, 1); near(st.rate, 0.75); near(st.mean, 4);
  assert.equal(st.fingers[2], null); near(st.fingers[3].mean, 12);
});

test('Fingerprofil benennt den auffälligen Finger', () => {
  const pattern = buildExercise('scale', 'C', 'right').notes, s = make({ pattern });
  for (let k = 0; k < 112; k++) s.add(s.time(k) + (s.target(k).finger === 1 ? 0.014 : 0), s.target(k).midi);
  assert.match(summarize(s.stats(20)), /Finger 1 \(Daumen\): im Mittel 14 ms zu spät/);
});

// Spielt mit Fortschritt; dev(k) === null lässt die Note aus. Gibt die Hinweise je Takt zurück.
const live = (s, count, dev = () => 0, game = true) => {
  const p = new Progress(s, 20, game), hints = [];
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
  assert.deepEqual(live(make(), 16, () => -35).hints, ['']);
  assert.deepEqual(live(make(), 16, k => 15 + (k % 2 ? 25 : -25)).hints, ['']);
});

test('Neue beste Serie wird einmal gemeldet', () => {
  const { hints } = live(make(), 64, k => k === 10 ? 30 : 0);
  assert.deepEqual(hints.filter(h => h === 'Neue beste Serie').length, 1);
  assert.equal(hints[1], 'Neue beste Serie');
});

test('Tempovorschlag an den Schwellen und Grenzen', () => {
  const st = (rate, o = {}) => ({ rate, expected: 100, unreliable: false, mean: -5, sd: 14, even: 0.8, missed: 0, wrong: 0, ...o });
  assert.equal(suggestTempo(st(0.9), 80).bpm, 85);
  assert.equal(suggestTempo(st(0.89), 80, true).bpm, 80);
  assert.equal(suggestTempo(st(0.7), 80, true).bpm, 80);
  assert.equal(suggestTempo(st(0.89), 80).bpm, 75);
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
  assert.deepEqual(at(0, 9), { label: 'Perfekt', hit: true, points: 125, factor: 1, up: false });
  assert.deepEqual(at(1, -15), { label: 'Gut', hit: true, points: 50, factor: 1, up: false });
  for (let k = 2; k < 7; k++) at(k, 0);
  assert.deepEqual(at(7, 0), { label: 'Perfekt', hit: true, points: 250, factor: 2, up: true });
  assert.equal(at(8, 0).up, false);
  const score = p.score;
  assert.deepEqual(at(9, -30), { label: 'Zu früh', hit: false, points: 0, factor: 1, up: false });
  assert.equal(at(9, 50).label, 'Zusätzlich');
  assert.equal(at(10, 30).label, 'Zu spät');
  assert.equal(p.score, score);
  assert.equal(at(11, 0).points, 125);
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

test('Notation: Balken und Gruppenzahl', () => {
  assert.deepEqual(UNITS.map(u => notation(u.n).beams), [0, 1, 1, 2, 2, 2, 2, 3]);
  assert.deepEqual(UNITS.map(u => notation(u.n).tuplet), [0, 0, 3, 0, 5, 6, 7, 0]);
});

test('Notenhöhe und Vorzeichen in beiden Schlüsseln', () => {
  const pos = (key, hand) => buildExercise('five', key, hand).notes.slice(0, 5).map(q => staffPos(q, hand));
  assert.deepEqual(pos('C', 'right'), [-2, -1, 0, 1, 2]);  // c1 auf der ersten Hilfslinie
  assert.deepEqual(pos('E', 'right'), [0, 1, 2, 3, 4]);    // e1 auf der untersten Linie
  assert.deepEqual(pos('G', 'right'), [-5, -4, -3, -2, -1]);
  assert.deepEqual(pos('G', 'left'), [0, 1, 2, 3, 4]);     // G auf der untersten Linie
  assert.deepEqual(pos('C', 'left'), [3, 4, 5, 6, 7]);
  assert.deepEqual(keySignature('C', 'right'), []);
  assert.deepEqual(keySignature('D', 'right').map(s => s.pos), [8, 5]);
  assert.deepEqual(keySignature('E', 'left').map(s => s.pos), [6, 3, 7, 4]);
  assert.deepEqual(keySignature('F', 'left'), [{ sign: 'b', pos: 2 }]);
});

test('Klaviatur zeigt alle Töne und holt andere Oktaven herein', () => {
  for (const type of Object.keys(EXERCISES)) for (const key of 'CGDAEF') for (const hand of ['right', 'left']) {
    const { notes } = buildExercise(type, key, hand), r = keyboardRange(notes);
    assert.ok(!isBlack(r.lo) && !isBlack(r.hi) && r.hi - r.lo >= 24);
    for (const q of notes) for (let m = 21; m <= 108; m++) {
      const f = foldKey(m, q.midi, r);
      assert.ok(f >= r.lo && f <= r.hi && (f - m) % 12 === 0);
      if ((m - q.midi) % 12 === 0) assert.equal(f, q.midi);
    }
  }
});

test('Zusammenfassung der Aufgabe', () => {
  const base = { bpm: 80, bars: 8, ladder: false, inc: 5 };
  assert.equal(describeTask(base), '8 Takte, rund 24 Sekunden · Klick auf jedem Schlag');
  assert.equal(describeTask({ ...base, bars: 32 }), '32 Takte, rund 1,5 Minuten · Klick auf jedem Schlag');
  assert.equal(describeTask({ ...base, bars: 0, ladder: true, sub: true }), 'ab 80 BPM, +5 je geschaffter Stufe · Klick auf jedem Schlag, mit Unterteilung');
  assert.equal(describeTask({ ...base, bars: 0 }), 'endlos, bis Stopp · Klick auf jedem Schlag');
});

test('Gespielte Töne in der Tonart schreiben', () => {
  assert.deepEqual(spell(66, 'G'), { staff: 38, sign: '' });   // Fis gehört zu G-Dur
  assert.deepEqual(spell(65, 'G'), { staff: 38, sign: 'n' });  // F mit Auflösungszeichen
  assert.deepEqual(spell(61, 'C'), { staff: 35, sign: '#' });
  assert.deepEqual(spell(70, 'F'), { staff: 41, sign: '' });   // B auf der Höhe von H
  assert.deepEqual(spell(71, 'F'), { staff: 41, sign: 'n' });
  for (const key of 'CGDAEF') {
    for (const q of buildExercise('scale', key, 'right').notes) assert.deepEqual(spell(q.midi, key), { staff: q.staff, sign: '' });
    for (let m = 36; m < 96; m++) assert.ok(Number.isInteger(spell(m, key).staff) && spell(m, key).staff >= 21);
  }
});

// ---------- Künstliche Aufnahmen für die Mikrofonmessung ----------
const RATE = 48000;
const random = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647 * 2 - 1;
const room = (seconds, level, seed) => { const r = random(seed); return Float32Array.from({ length: seconds * RATE }, () => level * r()); };
const template = clickWave(RATE, 1760, 0.9);
const withClick = (ms, seed, { gain = 0.1, noise = 0.005, echo = 0 } = {}) => {
  const x = room(0.58, noise, seed), at = Math.round(ms * RATE / 1000);
  template.forEach((v, i) => { x[at + i] += gain * v; if (echo) x[at + 480 + i] += echo * v; });
  return x;
};
const withThud = (ms, seed, { gain = 0.1, noise = 0.002, hum = 0 } = {}) => {
  const x = room(0.28, noise, seed), r = random(seed + 99), at = Math.round(ms * RATE / 1000);
  for (let i = 0; at + i < x.length; i++) x[at + i] += gain * r() * Math.exp(-i / RATE * 60) * Math.min(1, i / 48);
  return x.map((v, i) => v + hum * Math.sin(2 * Math.PI * 50 * i / RATE));
};

test('Mikrofon: Klick wird trotz Rauschen, Echo und Phasendrehung gefunden', () => {
  for (const ms of [3, 87.5, 312]) for (const o of [{}, { echo: 0.05 }, { gain: -0.1 }, { gain: 0.01 }])
    near(findClick(withClick(ms, 7, o), template) / RATE * 1000, ms, 0.3);
});

test('Mikrofon: unhörbare Klicks ergeben kein Ergebnis', () => {
  near(clickDelay([1, 2, 3, 4, 5, 6, 7, 8].map(s => withClick(120, s)), template, RATE).mean, 120, 0.3);
  assert.equal(clickDelay([1, 2, 3, 4, 5, 6, 7, 8].map(s => room(0.58, 0.01, s * 1000 + 5)), template, RATE), null);
  near(clickDelay([1, 2, 3, 4, 5, 6, 7, 8].map(s => s < 3 ? room(0.58, 0.01, s * 1000 + 5) : withClick(120, s)), template, RATE).mean, 120, 0.3);
});

test('Mikrofon: Beginn des Anschlags, auch mit Brummen, und Stille', () => {
  for (const ms of [40, 160, 240]) for (const o of [{}, { hum: 0.1 }, { gain: 0.03 }])
    near(findOnset(withThud(ms, 3, o), RATE) / RATE * 1000, ms, 2);
  assert.equal(findOnset(room(0.28, 0.01, 5), RATE), null);
  assert.equal(findOnset(new Float32Array(RATE * 0.28), RATE), null);
});

test('Mikrofon: Versatz aus Klick und Tasten, Ausreißer und Fehler', () => {
  const strikes = [-88, -87, -89, -88, -87, -89, -88, -88, -40, -88];
  const r = micResult(120, 121, strikes);
  assert.equal(r.offsetMs, 33); near(r.click, 120.5); near(r.key, -88); assert.equal(r.used, 9); near(r.keySd, Math.sqrt(4 / 8));
  near(r.click + r.key, r.offsetMs, 0.501); // gerundet
  assert.match(micResult(120, 130, strikes).error, /verschoben/);
  assert.match(micResult(120, 120, strikes.map((v, i) => v + (i % 2 ? 40 : -40))).error, /nicht eindeutig/);
});

// Schläge zu den Zeiten at (ms) im laufenden Ton, in Blöcken wie vom Browser
const listen = (at, { seconds = 3, noise = 0.001, hum = 0, gain = () => 0.1, decay = 60, sens = 0.5 } = {}) => {
  const x = room(seconds, noise, 11), r = random(77), d = new StrikeDetector(RATE), out = [];
  at.forEach((ms, j) => { for (let i = 0, a = Math.round(ms * RATE / 1000); i < RATE * 0.3 && a + i < x.length; i++) x[a + i] += gain(j) * r() * Math.exp(-i / RATE * decay) * Math.min(1, i / 48); });
  for (let i = 0; i < x.length; i++) x[i] += hum * Math.sin(2 * Math.PI * 50 * i / RATE);
  for (let i = 0; i + 128 <= x.length; i += 128) out.push(...d.push(5000 + i, x.subarray(i, i + 128), strikeLevel(sens)));
  return out.map(f => (f - 5000) / RATE * 1000);
};
const same = (got, want) => { assert.equal(got.length, want.length, got.join(' ')); got.forEach((v, i) => near(v, want[i], 2.5)); };

test('Mikrofon als Eingabe: Schläge genau erkannt, auch dicht, leise und mit Brummen', () => {
  const even = (step, n) => Array.from({ length: n }, (_, i) => 300 + i * step);
  same(listen(even(250, 10)), even(250, 10));
  same(listen(even(83.3, 30)), even(83.3, 30)); // Sechzehntel bei 180 BPM
  same(listen(even(250, 10), { hum: 0.1 }), even(250, 10));
  same(listen(even(250, 10), { gain: j => j % 2 ? 0.03 : 0.2 }), even(250, 10));
  same(listen(even(400, 6), { decay: 20 }), even(400, 6)); // lang nachklingend
  same(listen([]), []);
});

test('Mikrofon als Eingabe: Empfindlichkeit blendet leise Geräusche aus', () => {
  const at = [500, 1000, 1500], quiet = { gain: () => 0.01 };
  same(listen(at, { ...quiet, sens: 0.9 }), at);
  same(listen(at, { ...quiet, sens: 0.2 }), []);
});

test('Mikrofon als Eingabe: Klick im Einzähler von Mitspielen unterscheiden', () => {
  assert.equal(isLeak([80, 81, 80]), false);
  assert.equal(isLeak([80, 81, 80, 82]), true);
  assert.equal(isLeak([-10, 5, 12, -3]), false);
});

test('Späte Zustellung: Die Serie reißt erst nach dem Versatz der Eingabe', () => {
  for (const [offsetMs, kept] of [[0, 0], [150, 1]]) {
    const s = make({ offsetMs }), p = new Progress(s, 20);
    p.hit(s.add(s.time(0) + offsetMs / 1000));
    p.advance(s.time(1.5) + 0.1);
    assert.equal(p.streak, kept);
  }
});

test('Prüfrunde: stumme Takte und Urteil über die Kalibrierung', () => {
  const check = make({ n: 1, click: '1+1' });
  assert.deepEqual([-1, 0, 3, 4, 7, 8, 12, 31].map(k => check.silent(k)), [false, false, false, true, true, false, true, true]);
  const rows = (d, jitter = 1, n = 16) => Array.from({ length: n }, (_, i) => ({ heard: -55 + 6 * Math.sin(i), prog: -55 + 6 * Math.sin(i) + d + (i % 2 ? jitter : -jitter) }));
  const ok = compareTakes(rows(2), 12);
  assert.equal(ok.verdict, 'ok'); near(ok.diff, 2); near(ok.prog - ok.heard, 2);
  // Programm meldet 40 ms zu viel Vorlauf: Der Versatz ist 40 ms zu groß.
  const off = compareTakes(rows(-40), 12);
  assert.equal(off.verdict, 'off'); assert.equal(off.offsetMs, -28);
  assert.equal(compareTakes(rows(0, 15), 12).verdict, 'unsteady');
  assert.equal(compareTakes(rows(0, 1, 5), 12).verdict, 'few');
});

test('Wertung nach Klick: gleichmäßiges Spiel daneben bringt nur den Bonus', () => {
  const s = make({ n: 1, bpm: 60 }); play(s, 32, k => -50 + noise(k, 8));
  const st = s.stats(20);
  assert.equal(st.rate, 0); assert.equal(st.even, 1); near(st.mean, -50, 2);
  assert.match(summarize(st), /^(49|50|51) ms vor dem Klick, aber gleichmäßig\.$/);
  const steady = live(make(), 16, () => -35).p;
  assert.equal(steady.best, 0); assert.equal(steady.score, 16 * 25);
  assert.equal(suggestTempo(st, 60).bpm, 60); assert.match(suggestTempo(st, 60).text, /etwas später/);
});

test('Wertung nach Klick: im Mittel auf dem Klick reicht nicht', () => {
  const s = make({ n: 1, bpm: 60 }); play(s, 32, k => k % 2 ? 40 : -40);
  assert.ok(s.stats(20).rate < 0.2);
  assert.match(summarize(s.stats(20)), /^Im Mittel auf dem Klick, aber noch ungleichmäßig/);
});

test('Lage: Ausrutscher verschieben sie kaum, einer Verlagerung folgt sie, bei Doppelanschlägen zählt der nähere am Klick', () => {
  const s = make({ n: 1, bpm: 60 }); play(s, 40, k => k === 10 ? 150 : k < 20 ? -50 : -20);
  near(s.center(11), -50); near(s.center(39), -20); near(s.center(0), -50);
  assert.equal(s.even(10, 20), false); assert.equal(s.even(11, 20), true); assert.equal(s.good(11, 20), false);
  const d = make({ n: 1, bpm: 60 }); play(d, 8, () => -50);
  d.add(d.time(8) - 0.05); d.add(d.time(8) - 0.01);
  near(d.hits.get(8), -10);
  const fast = make({ n: 8, bpm: 240 }); play(fast, 32, () => -14);
  near(fast.place(), -31.25 * 0.35);
});

test('Tempo-Leiter steigt nur bei Spiel auf dem Klick', () => {
  const s = make({ n: 1, bpm: 60 }), l = new Ladder(s, 20, 5);
  play(s, 12, () => -50);
  assert.equal(l.advance(s.time(12)), null);
});

test('Klickarten: Schläge, Pausen und voller Einzähler', () => {
  const heard = (click, beats) => Array.from({ length: beats }, (_, b) => clickOn(click, b) ? 'x' : '.').join('');
  assert.equal(heard('all', 8), 'xxxxxxxx');
  assert.equal(heard('backbeat', 8), '.x.x.x.x');
  assert.equal(heard('3+1', 32), 'xxxxxxxxxxxx....'.repeat(2));
  assert.equal(heard('2+2', 16), 'xxxxxxxx........');
  assert.equal(heard('1+1', 16), 'xxxx....xxxx....');
  for (const click of ['all', 'backbeat', '3+1', '1+1']) for (let b = -4; b < 0; b++) assert.ok(clickOn(click, b));
});

// In jeder Pause läuft das Spiel mit dem Faktor f davon; dazu eine feste Lage und Streuung.
const drifting = (f, { place = -50, noise = () => 0, ...o } = {}) => {
  const s = make({ n: 1, bpm: 60, click: '3+1', ...o });
  play(s, 64 * s.n, k => {
    const inGap = Math.max(0, k / s.n % 16 - 12);
    return place + noise(k) + inGap * 60 / s.bpm * 1000 * (1 / f - 1);
  });
  return s.drift();
};
test('Tempo in den Pausen: unabhängig von der Lage zum Klick', () => {
  for (const [f, state] of [[1, 'held'], [1.03, 'faster'], [0.97, 'slower']]) for (const n of [1, 4]) {
    const d = drifting(f, { n });
    assert.equal(d.state, state); near(d.factor, f, 1e-4);
  }
  assert.equal(drifting(1.03, { place: 40 }).state, 'faster');
});

test('Tempo in den Pausen: Streuung und wenige Anschläge', () => {
  const noise = k => [40, -40, -35, 38, -20][k % 5];
  assert.equal(drifting(1, { noise, bpm: 120 }).state, 'unclear');
  assert.equal(make().drift(), null);
  assert.equal(make({ click: 'backbeat' }).drift(), null);
  const s = make({ n: 1, click: '3+1' }); play(s, 14);
  assert.equal(s.drift().state, 'unclear');
  const later = make({ n: 1, bpm: 60, click: '2+2' }); play(later, 32);
  later.setTempo(32, 65); for (let k = 32; k < 48; k++) later.add(later.time(k));
  assert.equal(later.drift().state, 'held');
});

test('Rekorde und Zusammenfassung je Klickart', () => {
  assert.equal(recordKey(4, 80, 20, 8, undefined, 'all'), recordKey(4, 80, 20, 8));
  assert.equal(new Set(['all', 'backbeat', '3+1', '2+2'].map(c => recordKey(4, 80, 20, 8, 'scale-C', c))).size, 4);
  assert.equal(describeTask({ bpm: 80, bars: 8, click: 'backbeat' }), '8 Takte, rund 24 Sekunden · Klick auf 2 und 4');
});

test('Lage zum Klick beim Spielen: Zustand und Rat', () => {
  assert.deepEqual(placeCue(-10), { state: 'on', text: 'Im Schnitt auf dem Klick' });
  assert.deepEqual(placeCue(-20), { state: 'near', text: 'Im Schnitt etwas vor dem Klick: spiel ein wenig später' });
  assert.deepEqual(placeCue(-50), { state: 'far', text: 'Im Schnitt deutlich vor dem Klick: spiel später' });
  assert.deepEqual(placeCue(40), { state: 'far', text: 'Im Schnitt deutlich hinter dem Klick: spiel früher' });
});

test('Lage zum Klick beim Spielen: letzte Anschläge ohne zusätzliche', () => {
  const devs = (...a) => a.map(dev => ({ dev }));
  assert.equal(cuePlace(devs(-50, -50, -50), 4), null);
  assert.equal(cuePlace(devs(-50, -48, -52, -50), 4), -50);
  assert.equal(cuePlace([...devs(-50, -50, -50), { dev: 90, extra: true }], 4), null);
  assert.equal(cuePlace(devs(...Array(8).fill(-50), ...Array(8).fill(0)), 4), 0);
  assert.equal(cuePlace(devs(...Array(8).fill(-50), ...Array(5).fill(0)), 1), 0);
});

// Künstliche Aufnahme: Klicks alle 2 s, um lag ms verspätet, dazu Padschläge als Rauschen.
function liveTake({ lag = 30, midiDelay, offset, devs, onClick = false }) {
  const start = 1, rec = new Float32Array(RATE * 70), r = random(7), noise = () => r() / 2;
  for (let i = 0; i < rec.length; i++) rec[i] = noise() * 1e-4;
  const add = (wave, t) => { const at = Math.round(t * RATE); wave.forEach((v, i) => { rec[at + i] += v * 0.3; }); };
  const live = new LiveCompare(start, offset, template, RATE, (from, to) => rec.slice(Math.round(from * RATE), Math.round(to * RATE)));
  for (let i = 0; i < 30; i++) add(template, live.clickTime(i) + lag / 1000);
  const played = devs.map((d, i) => start + 7 + i * 2 + (onClick ? 1 : 0) + d / 1000);
  for (const t of played) add(Float32Array.from({ length: 1500 }, (_, i) => noise() * Math.exp(-i / 300)), t + lag / 1000);
  live.listen(60);
  for (const t of played) live.hit(t + midiDelay / 1000);
  return live;
}

test('Live-Vergleich: MIDI und Audio stimmen bei richtigem Versatz überein', () => {
  const devs = [-50, -20, 0, 15, 40, -35, 5, -10], live = liveTake({ midiDelay: 12, offset: 12, devs }), r = live.result();
  near(live.click.mean, 30, 0.1);
  assert.equal(r.count, 8);
  live.compared.forEach((row, i) => { near(row.prog, devs[i], 0.01); near(row.heard, devs[i], 2); });
  assert.equal(r.verdict, 'ok');
});

test('Live-Vergleich: falscher Versatz fällt auf und der richtige wird genannt', () => {
  const r = liveTake({ midiDelay: 12, offset: 40, devs: [-50, -20, 0, 15, 40, -35, 5, -10] }).result();
  assert.equal(r.verdict, 'off');
  near(r.offsetMs, 12, 2);
});

test('Live-Vergleich: Schläge auf dem hörbaren Klick und stumme Schläge zählen nicht', () => {
  const live = liveTake({ midiDelay: 12, offset: 12, devs: [0, -30, 20, 0, 0, 0], onClick: true });
  assert.deepEqual(live.rows.map(row => row.why), Array(6).fill('click'));
  assert.equal(live.result().verdict, 'few');
  live.hit(live.start + 41);
  assert.equal(live.rows.at(-1).why, 'quiet');
});

// Aufnahme, in der nur der Klick steht, je Klick mit eigener Verzögerung in ms. null: überdeckt, also nicht zu finden.
function heardClicks(lags) {
  const live = new LiveCompare(0, 0, template, RATE, from => {
    const lag = lags[Math.round(from / 2)], x = new Float32Array(Math.round(0.58 * RATE));
    if (lag !== null) template.forEach((v, i) => { x[Math.round(lag / 1000 * RATE) + i] = v; });
    return x;
  });
  return lags.map((_, i) => { live.listen(i * 2 + 0.8); return live.click && Math.round(live.click.mean); });
}

test('Live-Vergleich: Schläge, die den Klick überdecken, löschen die bekannte Verzögerung nicht', () => {
  assert.deepEqual(heardClicks([30, 30, 30, ...Array(10).fill(null)]), [null, null, ...Array(11).fill(30)]);
});

test('Live-Vergleich: verschiebt sich die Tonausgabe, folgt die Verzögerung nach', () => {
  const seen = heardClicks([...Array(8).fill(30), ...Array(8).fill(60)]);
  assert.ok(seen.slice(2).every(ms => ms !== null));
  assert.equal(seen.at(-1), 60);
});

test('Live-Vergleich: „Schlagen“ leuchtet nur, wo ein Schlag auch zählt', () => {
  const offset = 12, live = liveTake({ midiDelay: 12, offset, devs: [] });
  let lit = 0;
  for (let t = live.start + 10; t < live.start + 12; t += 0.01) {
    if (!live.strikeNow(t)) continue;
    lit++; live.last = -Infinity;
    assert.notEqual(live.hit(t + offset / 1000).why, 'click');
  }
  near(lit, 110, 2);
  assert.equal(new LiveCompare(1, 0, template, RATE, () => new Float32Array(1)).strikeNow(2), false); // Klick noch nicht gemessen
});

test('Stummes Mikrofon gilt nicht als gehörter Klick', () => {
  assert.equal(clickDelay(Array.from({ length: 8 }, () => new Float32Array(27840)), template, 48000), null);
  const live = new LiveCompare(1, 0, template, 48000, (from, to) => new Float32Array(Math.round((to - from) * 48000)));
  live.listen(20);
  assert.equal(live.click, null);
});

test('Wertung nach Klick: Korrektur zum Klick zählt, gleichmäßiges Abdriften hält nur die Serie', () => {
  const back = live(make(), 48, k => k < 32 ? -18 : 2).p;
  assert.equal(back.best, 48); // der Sprung zurück zum Klick kostet nichts
  const away = live(make(), 48, k => k < 16 ? 0 : k < 32 ? -15 : k < 40 ? -22 : 0).p;
  assert.equal(away.best, 40); // acht Schläge knapp daneben: keine Treffer, aber auch kein Abbruch
  assert.equal(live(make(), 48, k => k < 32 ? 0 : -40).p.streak, 0);
});

const meta = (o = {}) => ({ t: 1000, n: 4, bpm: 100, bars: 8, click: 'all', ex: '', mode: 'training', ...o });
const entry = (o = {}) => ({ ...meta(), acc: 20, mean: -15, sd: 12, rate: 0.8, tol: 20, missed: 0, extra: 0, ...o });

test('Verlauf: Genauigkeit ist der typische Abstand zum Klick, nur brauchbare Runden zählen', () => {
  const s = make({ bars: 8 }); play(s, 128, k => k % 2 ? 20 : -10); s.complete();
  const e = historyEntry(s.stats(20), meta());
  near(e.acc, 15); near(e.mean, 5); assert.equal(e.rate, 1);
  assert.equal(historyEntry(null, meta()), null);
  const short = make(); play(short, 40, () => 0);
  assert.equal(historyEntry(short.stats(20), meta()), null); // endlos, unter vier Takten
  const sparse = make({ bars: 8 }); play(sparse, 20, () => 0); sparse.complete();
  assert.equal(historyEntry(sparse.stats(20), meta()), null);
});

test('Verlauf: nur ähnliche Runden sind vergleichbar', () => {
  const list = [entry({ bpm: 96 }), entry({ bpm: 104 }), entry({ bpm: 110 }), entry({ n: 2 }), entry({ click: '3+1' }), entry({ ex: 'scale-G-right' })];
  assert.deepEqual(comparable(list, entry()), list.slice(0, 2));
});

test('Verlauf: Zusammenführen ohne Doppelte, ungültige Einträge fallen weg', () => {
  const a = [entry({ t: 3 }), entry({ t: 1 })], b = [entry({ t: 1 }), entry({ t: 2 }), null, {}, entry({ t: 4, bpm: 'x' }), entry({ t: 5, ex: 'boese-X-right' }), entry({ t: 6, click: 'constructor' }), entry({ t: 7, n: 9 })];
  assert.deepEqual(mergeHistory(a, b).map(e => e.t), [1, 2, 3]);
  assert.equal('fremd' in cleanEntry({ ...entry(), fremd: 1 }), false);
  assert.equal(cleanEntry(entry({ ex: 'scale-G-right' })).ex, 'scale-G-right');
});

test('Verlauf: Vergleich mit den letzten fünf Runden', () => {
  const before = [60, 60, 20, 20, 20, 20, 20].map(acc => entry({ acc }));
  assert.match(trendText(entry({ acc: 14 }), before), /^Genauer als in den letzten 5 Runden dieser Art \(dort 20 ms\)\.$/);
  assert.match(trendText(entry({ acc: 21 }), before), /^Etwa so genau wie/);
  assert.match(trendText(entry({ acc: 30 }), before.slice(-1)), /^Ungenauer als in der vorigen Runde/);
  assert.match(trendText(entry(), []), /^Erste gespeicherte Runde/);
});

test('Training: keine Meldung über die beste Serie', () => {
  assert.equal(live(make(), 64, k => k === 10 ? 30 : 0, false).hints.includes('Neue beste Serie'), false);
});

test('Vorschlag nennt die Hauptursache der Fehler', () => {
  const st = (o = {}) => ({ rate: 0.78, expected: 100, unreliable: false, mean: -5, sd: 14, even: 0.83, missed: 0, wrong: 0, ...o });
  const spread = suggestTempo(st(), 100, true);
  assert.equal(spread.sub, true); assert.match(spread.text, /^Im Schnitt triffst du den Klick, aber manche Noten kommen noch zu früh oder zu spät\./);
  assert.match(suggestTempo(st({ rate: 0.5 }), 100).text, /^Im Schnitt triffst du den Klick, aber viele Noten/);
  assert.match(suggestTempo(st({ mean: -12, sd: 30, even: 0.5 }), 100).text, /^Manche Noten kommen noch/); // Lage daneben: kein Lob für den Schnitt
  assert.ok(!suggestTempo(st({ rate: 0.5 }), 100, true).sub); // zu viele Fehler: erst langsamer
  assert.match(suggestTempo(st({ mean: -20 }), 100, true).text, /etwas später/);
  assert.match(suggestTempo(st({ missed: 15 }), 100, true).text, /ausgelassene Noten/);
  assert.match(suggestTempo(st({ wrong: 15 }), 100, true).text, /falsche Töne/);
});

test('Start per Pad: vier gleichmäßige Schläge nach einer Pause', () => {
  const run = (times, notes = []) => { const s = new StartTaps(); s.block(0); return times.map((t, i) => s.add(t, notes[i] ?? 38)).indexOf(true); };
  assert.equal(run([2000, 2500, 3010, 3500]), 3);
  assert.equal(run([500, 1000, 1500, 2000, 2500]), -1);      // Weiterspielen nach dem Rundenende
  assert.equal(run([2000, 2500, 3200, 3500]), -1);           // ungleichmäßig
  assert.equal(run([2000, 2500, 3000, 3500], [38, 38, 40, 38]), -1); // verschiedene Pads
  assert.equal(run([2000, 2010, 2500, 3000, 3500]), 4);      // Prellen
  assert.equal(run([2000, 2100, 2200, 2300]), -1);           // Wirbel
});

test('Begrenzen und Pausenlängen', () => {
  assert.deepEqual([-7, 3, 12].map(v => clamp(v, -5, 5)), [-5, 3, 5]);
  assert.deepEqual(['3+1', '2+2', '1+1'].map(gapBars), [[3, 1], [2, 2], [1, 1]]);
});

test('Anschlagsuche rund um die erwartete Zeit', () => {
  const rate = 48000, data = new Float32Array(rate * 2), noise = i => { const x = Math.sin(i * 12.9898) * 43758.5453; return (x - Math.floor(x)) * 2 - 1; };
  for (let i = 0; i < data.length; i++) data[i] = noise(i) * 1e-4;
  for (let i = 0; i < 3000; i++) data[rate + i] += noise(i) * 0.4 * Math.exp(-i / 400); // Anschlag bei 1 s
  const read = (from, to) => data.slice(Math.round(from * rate), Math.round(to * rate));
  for (const off of [-0.05, 0, 0.1]) near(onsetNear(read, 1 + off, rate), 1, 0.002);
  assert.equal(onsetNear(read, 0.7, rate), null); // nur Grundrauschen
  assert.equal(onsetNear(read, 1.3, rate), null); // Anschlag liegt vor dem Fenster
});

test('Hilfslinien nur außerhalb des Notensystems', () => {
  for (const pos of [-1, 0, 4, 8, 9]) assert.deepEqual(ledgerLines(pos), []);
  assert.deepEqual([-2, -5, 10, 13].map(ledgerLines), [[-2], [-2, -4], [10], [10, 12]]);
});

test('Tempobezeichnung wechselt genau an den Grenzen', () => {
  const names = [[30, 'Largo'], [59, 'Largo'], [60, 'Larghetto'], [66, 'Adagio'], [75, 'Adagio'], [76, 'Andante'], [107, 'Andante'],
    [108, 'Moderato'], [119, 'Moderato'], [120, 'Allegro'], [167, 'Allegro'], [168, 'Presto'], [199, 'Presto'], [200, 'Prestissimo'], [240, 'Prestissimo']];
  for (const [bpm, name] of names) assert.equal(tempoName(bpm), name, `${bpm} BPM`);
});

const mixed = (flow, o = {}) => new Session({ bpm: 120, start: 10, bars: 8, plan: flowPlan(flow), ...o });

test('Wechselnde Notenwerte: Ablauf lesen, Unbekanntes ablehnen', () => {
  assert.deepEqual(flowPlan('2-3x2'), [2, 2, 3, 3]);
  assert.equal(flowPlan('pyramide').length, 8);
  for (const bad of ['', '2-2x1', '2-9x1', '2-3x3', 'x', null, {}]) assert.equal(flowPlan(bad), null);
  assert.equal(flowName('2-3x1'), 'Achtel und Triole');
  assert.match(describeTask({ bpm: 80, bars: 8, click: 'all', flow: '2-3x1' }), /^im Wechsel, je 1 Takt · 8 Takte/);
});

test('Wechselnde Notenwerte: Raster, Takte und Schläge passen zusammen', () => {
  for (const flow of ['2-3x1', '8-1x2', '5-7x4', 'pyramide']) for (const bars of [8, 0]) {
    const s = mixed(flow, { bars });
    for (let beat = -4; beat < 80; beat++) {
      const k = s.beatStart(beat);
      near(s.time(k), 10 + beat * 0.5); near(s.beatIndex(k), beat);
      assert.equal(s.barOf(k), Math.floor(beat / 4));
      if (beat >= 0) assert.equal(s.positionIn(k), 0);
    }
    for (let k = -3; k < 200; k++) near(s.indexAt(s.time(k) + 1e-9), k, 1e-4);
  }
  assert.equal(mixed('2-3x1').limit, 4 * 8 + 4 * 12);
});

test('Wechselnde Notenwerte: genaues Spiel trifft alles, auch in der Punktejagd', () => {
  for (const flow of ['2-3x1', '1-8x1', 'pyramide']) {
    const s = mixed(flow), p = new Progress(s, 20);
    for (let k = 0; k < s.limit; k++) { p.advance(s.time(k)); p.hit(s.add(s.time(k))); }
    p.advance(s.time(s.limit) + 1); s.complete();
    const st = s.stats(20);
    assert.equal(st.rate, 1); assert.equal(st.missed, 0); assert.equal(st.extra, 0); assert.equal(st.unreliable, false);
    assert.equal(p.best, s.limit); assert.ok(p.bars.slice(0, 8).every(b => b.clean));
    assert.equal(st.values.reduce((sum, v) => sum + v.expected, 0), s.limit);
  }
});

test('Wechselnde Notenwerte: an der Grenze gilt der kürzere Abstand', () => {
  const s = mixed('8-1x1'), k = s.barStart(1); // 32stel: 62,5 ms, Viertel: 500 ms
  near(s.tolerance(50, k), 62.5 / 4); near(s.tolerance(50, k + 1), 50); near(s.tolerance(50, k - 1), 62.5 / 4);
  assert.equal(s.add(s.time(k) - 0.015).k, k);
  assert.equal(s.add(s.time(k) + 0.2).k, k);
});

test('Wechselnde Notenwerte: Werte je Notenwert und verschobener erster Schlag', () => {
  const s = mixed('2-3x1');
  play(s, s.limit, k => { const bar = s.barOf(k); return s.nAt(bar) === 3 ? k - s.barStart(bar) < 3 ? -18 + bar % 4 : 2 : 5; });
  s.complete();
  const st = s.stats(20), [eighth, triplet] = st.values, up = st.changes.find(c => c.to === 3);
  near(eighth.mean, 5); near(eighth.sd, 0); assert.equal(eighth.profile.length, 2); assert.equal(triplet.profile.length, 3);
  assert.equal(up.count, 4); near(up.rest, 2); near(up.head, -16);
  assert.equal(st.changes.find(c => c.to === 2).count, 3);
  assert.match(changeText(st), /von Achtel zu Triole kommt der erste Schlag im Mittel 18 ms früher/);
  const hard = s.stats(15); // 92 % Treffer, aber der Übergang misslingt
  assert.match(suggestTempo({ ...hard, rate: 0.92 }, 120).text, /bis auch der Wechsel von Achtel zu Triole sicher ist/);
  assert.equal(suggestTempo({ ...hard, rate: 0.92, changes: undefined }, 120).bpm, 125);
});

test('Wechselnde Notenwerte: ohne klaren Unterschied oder mit zu wenigen Wechseln kein Urteil', () => {
  const even = mixed('2-3x1'); play(even, even.limit, k => k * 7919 % 13 - 6); even.complete();
  assert.match(changeText(even.stats(20)), /nicht eindeutig/);
  const few = mixed('2-3x4'); play(few, few.limit); few.complete();
  assert.match(changeText(few.stats(20)), /mindestens 3 Wechsel/);
  const pyramid = mixed('pyramide'); play(pyramid, pyramid.limit, k => pyramid.beatIndex(k) % 4 < 1 && pyramid.barOf(k) < 4 ? 15 : 0); pyramid.complete();
  assert.match(changeText(pyramid.stats(20)), /zu kürzeren Noten kommt der erste Schlag im Mittel 15 ms später/);
});

test('Wechselnde Notenwerte: abgebrochene Runde und Klick mit Pausen', () => {
  const s = mixed('2-3x1', { bars: 0, click: '1+1' });
  for (let k = 3; k < 50; k++) s.add(s.time(k));
  const st = s.stats(20);
  assert.equal(st.expected, 47); assert.equal(st.values.reduce((sum, v) => sum + v.expected, 0), 47);
  assert.equal(s.silent(7), false); assert.equal(s.silent(8), true);
  assert.equal(s.drift().state, 'held');
});

test('Wechselnde Notenwerte: eigener Verlauf und eigene Rekorde, alte Daten bleiben gültig', () => {
  const s = mixed('2-3x1'); play(s, s.limit); s.complete();
  const e = historyEntry(s.stats(20), meta({ n: 2, flow: '2-3x1' }));
  assert.equal(cleanEntry(e).flow, '2-3x1');
  assert.equal('flow' in cleanEntry(entry()), false);
  assert.equal(comparable([entry({ n: 2, bpm: e.bpm })], e).length, 0);
  assert.equal(comparable([e], e).length, 1);
  for (const o of [{ flow: 'x' }, { flow: '3-2x1' }, { flow: 'zufall-x1' }]) assert.equal(cleanEntry({ ...e, ...o }), null);
  assert.equal(cleanEntry({ ...e, ex: 'scale-G-right' }).flow, '2-3x1'); // auch am Klavier
  assert.equal(recordKey(2, 100, 20, 8), '2|100|20|8');
  assert.equal(recordKey(2, 100, 20, 8, undefined, 'all', '2-3x1'), '2|100|20|8|ablauf 2-3x1');
});

// Wiederholbarer Zufall
const dice = seed => () => (seed = seed * 16807 % 2147483647) / 2147483647;

test('Zufällige Notenwerte: ausgewogen, nie zweimal derselbe, jede Runde anders', () => {
  const seen = new Set();
  for (let seed = 1; seed <= 300; seed++) for (const each of [1, 2, 4]) for (const bars of [8, 16, 0]) {
    const plan = roundPlan(`zufall-x${each}`, bars, dice(seed)), blocks = plan.filter((_, i) => i % each === 0);
    assert.equal(plan.length, bars || 64 * each);
    plan.forEach((n, i) => assert.equal(n, blocks[Math.floor(i / each)]));
    blocks.forEach((n, i) => { if (i || !bars) assert.notEqual(n, blocks.at(i - 1)); });
    assert.equal(plan.reduce((a, b) => a + b), plan.length * 2.5); // gleich viele Noten, sonst wären Rekorde nicht vergleichbar
    if (each === 1 && bars === 8) seen.add(plan.join(''));
  }
  assert.ok(seen.size > 100);
  assert.deepEqual(roundPlan('2-3x1', 8), [2, 3]); assert.equal(roundPlan('', 8), null);
  assert.equal(flowPlan('zufall-x3'), null); assert.equal(flowName('zufall-x1'), 'Zufällige Notenwerte');
});

test('Notenwert und Tempo wechseln zusammen: Raster bleibt stetig', () => {
  const s = mixed('2-3x1', { bars: 0 });
  s.setTempo(s.barStart(4), 240); s.setTempo(s.barStart(8), 60);
  near(s.time(s.barStart(4)), 18); near(s.time(s.barStart(8)), 22); near(s.time(s.barStart(9)), 26);
  near(s.time(s.barStart(5) + 1) - s.time(s.barStart(5)), 0.25 / 3);
  for (let k = 0; k < 120; k++) { near(s.indexAt(s.time(k) + 1e-9), k, 1e-4); assert.ok(s.time(k + 1) > s.time(k)); }
  near(s.tolerance(50, s.barStart(8)), 250 * 0.25 / 3); // erste Note nach der schnellen Triole
  play(s, 120, () => -6);
  const st = s.stats(20);
  near(st.mean, -6); assert.equal(st.rate, 1); assert.equal(st.missed, 0);
});

test('Tempo-Leiter mit wechselnden Notenwerten: eine Stufe umfasst mindestens einen Durchgang', () => {
  assert.deepEqual(['', '2-3x1', '2-3x2', '2-3x4', 'pyramide', 'zufall-x1', 'zufall-x4'].map(stageBars), [4, 4, 4, 8, 8, 4, 8]);
  for (const [flow, size] of [['2-3x1', 4], ['1-8x4', 8], ['pyramide', 8], ['zufall-x1', 4]]) {
    const s = mixed(flow, { bars: 0, plan: roundPlan(flow, 0, dice(7)), bpm: 80 }), l = new Ladder(s, 20, 5, stageBars(flow));
    for (let k = 0; k < s.barStart(size * 3); k++) {
      if (s.seg(k).bpm !== 85) s.add(s.time(k));
      l.advance(s.time(k) + s.seg(k).step * 0.5 + 0.051); l.advance(s.time(k + 1));
    }
    assert.deepEqual(l.stages.map(x => [x.bar, x.bpm]), [[0, 80], [size, 85]]);
  }
});

test('Wechselnde Notenwerte am Klavier: die Tonfolge läuft über den Wechsel weiter', () => {
  const ex = buildExercise('scale', 'C', 'right'), s = mixed('2-3x1', { pattern: ex.notes });
  for (let k = 0; k < s.limit; k++) s.add(s.time(k), ex.notes[k % ex.notes.length].midi);
  s.complete();
  const st = s.stats(20);
  assert.equal(st.rate, 1); assert.equal(st.wrong, 0); assert.equal(st.fingers.length, 5);
  assert.equal(st.fingers.reduce((sum, p) => sum + (p?.count ?? 0), 0), s.limit);
});

const swung = (swing, o = {}) => make({ n: 2, bars: 8, swing, ...o }); // 120 BPM, Schlag 500 ms

test('Swing: die zweite Achtel liegt im gewählten Verhältnis, Schläge bleiben auf dem Klick', () => {
  for (const r of [1, 1.5, 2, 3]) {
    const s = swung(r);
    for (let beat = -4; beat < 32; beat++) {
      near(s.time(2 * beat), 10 + beat / 2);
      near(s.time(2 * beat + 1), 10 + (beat + r / (r + 1)) / 2);
    }
    for (let x = -6; x < 60; x += 0.25) near(s.indexAt(s.time(x)), x);
  }
  const other = make({ n: 3, swing: 2 });
  assert.equal(other.swung, false); near(other.time(1), 10 + 0.5 / 3);
});

test('Swing: genaues Spiel trifft alles, auch mit Tempowechsel und wechselnden Notenwerten', () => {
  for (const o of [{}, { plan: flowPlan('2-3x1') }, { plan: flowPlan('pyramide') }]) for (const r of [1.5, 2, 3]) {
    const s = swung(r, { ...o, bars: 0 }), p = new Progress(s, 20);
    s.setTempo(s.barStart(4), 200);
    for (let k = 0; k < s.barStart(8); k++) {
      assert.ok(s.time(k + 1) > s.time(k)); near(s.indexAt(s.time(k) + 1e-9), k, 1e-4);
      p.advance(s.time(k)); p.hit(s.add(s.time(k)));
    }
    const st = s.stats(20);
    assert.equal(st.rate, 1); assert.equal(st.unreliable, false); assert.equal(p.best, s.barStart(8));
    near(st.swing.ratio, r, 1e-6); near(st.swing.early, 0, 1e-6);
    assert.equal(swingState(st.swing), 'on');
  }
});

test('Swing: Toleranz nach der kurzen Achtel', () => {
  const s = swung(3, { bpm: 200 }); // kurze Achtel 75 ms
  near(s.tolerance(50, 2), 18.75); near(s.tolerance(50, 3), 18.75);
  near(s.stats.call(Object.assign(s, { hits: new Map([[0, 0]]), first: 0, last: 0 }), 50).tol, 18.75);
  near(make({ n: 2, bpm: 200 }).tolerance(50, 3), 37.5);
});

test('Swing: das eigene Verhältnis hängt nicht von der Lage zum Klick ab', () => {
  for (const shift of [-15, 0, 15]) {
    const s = swung(2); play(s, 64, () => shift); s.complete();
    near(s.stats(20).swing.ratio, 2, 1e-6);
  }
  const straight = swung(3); // gerade gespielt: zweite Achtel 125 ms vor dem Ziel
  play(straight, 64, k => k % 2 ? -125 : 0); straight.complete();
  const st = straight.stats(20);
  near(st.swing.ratio, 1, 1e-6); near(st.swing.early, 125, 1e-6); assert.equal(st.unreliable, false);
  assert.match(swingText(st.swing), /gerader als das Ziel \(1:1 statt 3:1\): Spiel die zweite Achtel später/);
  const sug = suggestTempo(st, 120, true);
  assert.equal(sug.bpm, 120); assert.equal(sug.sub, true); assert.match(sug.text, /zweite Achtel/);
  near(st.mean, 0, 1e-6); near(straight.place(), 0, 1e-6); // die Schläge liegen auf dem Klick
  assert.equal(summarize(st), 'Im Mittel auf dem Klick, aber noch ungleichmäßig.');
  const hard = swung(1.5); play(hard, 64, k => k % 2 ? 40 : 0); hard.complete();
  assert.match(swingText(hard.stats(20).swing), /stärker als das Ziel .* früher/);
});

test('Swing: schwankend oder zu kurz gibt kein Urteil, zufälliges Spiel ist unzuverlässig', () => {
  const few = swung(2); play(few, 10);
  assert.match(swingText(few.stats(20).swing), /mindestens 8/);
  assert.equal(swingState({ count: 10, early: 20, sd: 60 }), 'loose');
  const s = swung(2, { bars: 0 }), rnd = dice(3);
  for (let t = 10, i = 0; i < 300; i++) s.add(t += 0.1 + rnd() * 0.4);
  assert.equal(s.stats(20).unreliable, true);
});

test('Swing: Rat beim Spielen nur bei deutlichem Unterschied', () => {
  const recent = off => Array.from({ length: 8 }, (_, i) => ({ dev: i % 2 ? off : 5, second: i % 2 === 1 }));
  assert.match(swingCue(recent(-60)), /später/); assert.match(swingCue(recent(60)), /früher/);
  assert.equal(swingCue(recent(-10)), null); assert.equal(swingCue(recent(-60).slice(0, 4)), null);
});

test('Swing: Tempo in den Pausen', () => {
  const s = swung(2, { bars: 16, click: '2+2' });
  for (let b = 0, t = 10; b < 64; b++) { // in den Pausen 3 % schneller
    const quiet = s.silent(2 * b), beat = quiet ? 0.5 / 1.03 : 0.5;
    if (!quiet) t = 10 + b / 2;
    s.add(t); s.add(t + beat * 2 / 3); t += beat;
  }
  assert.equal(s.drift().state, 'faster'); near(s.drift().factor, 1.03, 0.005);
});

test('Swing: eigener Verlauf und eigene Rekorde', () => {
  const s = swung(2); play(s, 64); s.complete();
  const e = historyEntry(s.stats(20), meta({ n: 2, swing: 2 }));
  assert.equal(cleanEntry(e).swing, 2); assert.equal('swing' in cleanEntry(entry()), false);
  assert.equal(comparable([entry({ n: 2 })], e).length, 0);
  for (const o of [{ swing: 1 }, { swing: 2.5 }, { swing: 'toString' }, { n: 3 }]) assert.equal(cleanEntry({ ...e, ...o }), null);
  assert.equal(recordKey(2, 100, 20, 8, undefined, 'all', '', 2), '2|100|20|8|swing 2');
  assert.match(describeTask({ bpm: 80, bars: 8, click: 'all', swing: 1.5 }), /^Swing 1,5:1 · 8 Takte/);
});

test('Swing: ein anderes Verhältnis verschiebt bei wechselnden Notenwerten weder Lage noch Übergänge', () => {
  const s = swung(2, { plan: flowPlan('2-3x1') });
  play(s, s.limit, k => s.isSecond(k) ? -60 : 2); s.complete();
  const st = s.stats(20);
  for (const v of st.values) near(v.mean, 2, 1e-6);
  for (const c of st.changes) { near(c.head, 2, 1e-6); near(c.rest, 2, 1e-6); }
  assert.match(changeText(st), /nicht eindeutig/); assert.equal(swingState(st.swing), 'flat');
});

test('zwei Fenster: Versatz und Rekorde des anderen kommen dazu, der höhere Rekord bleibt', () => {
  const own = { bpm: 90, offsets: { Maus: 5, Pad: 1 }, records: { a: 100, b: 300 } };
  adoptStored(own, { bpm: 60, offsets: { Pad: 42 }, records: { a: 200, b: 50, c: 7 } });
  assert.deepEqual(own, { bpm: 90, offsets: { Maus: 5, Pad: 42 }, records: { a: 200, b: 300, c: 7 } });
  for (const nothing of [null, {}]) adoptStored(own, nothing);
  assert.deepEqual(own.offsets, { Maus: 5, Pad: 42 });
});

test('erst zu früh, dann genau auf derselben Note: Treffer, aber die Serie bricht ab', () => {
  const s = make({ n: 1 }), p = new Progress(s, 20);
  for (let k = 0; k < 10; k++) p.hit(s.add(s.time(k)));
  p.hit(s.add(s.time(10) - 0.06));
  const r = s.add(s.time(10) + 0.002);
  assert.equal(p.hit(r).label, 'Zusätzlich');
  assert.equal(p.streak, 0);
  assert.equal(s.hitBy(r, 20), true);
  assert.equal(s.hitBy(s.add(s.time(10) + 0.05), 20), false); // ein weiterer Anschlag ist selbst kein Treffer
});

test('Tempo-Skala: gleiche Abstände, Zwischenwerte anteilig, beim Ziehen nächster Wert', () => {
  assert.equal(SCALE[0], 30); assert.equal(SCALE.at(-1), 240);
  SCALE.forEach((bpm, i) => { assert.equal(scalePlace(bpm), i); assert.equal(scaleBpm(i), bpm); });
  near(scalePlace(78), SCALE.indexOf(76) + 0.5);
  assert.equal(scalePlace(0), 0); // Largo beginnt am oberen Rand
  assert.equal(scaleBpm(-3), 30); assert.equal(scaleBpm(999), 240);
  assert.equal(scaleBpm(SCALE.indexOf(80) + 0.4), 80);
});
