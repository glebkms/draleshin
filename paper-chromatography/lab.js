import { apparatus, cursorMarkup, dyes as referenceDyes, geometry, mixtureFill } from './apparatus.js?v=3';

const progress = document.querySelector('#progress');
const scene = document.querySelector('#scene');
const sceneTag = document.querySelector('#scene-tag');
const key = document.querySelector('#key');
const observation = document.querySelector('#observation');
const action = document.querySelector('#action');
const feedback = document.querySelector('#feedback');

const stageNames = ['Prepare paper', 'Set up', 'Develop', 'Mark & dry', 'Measure & calculate', 'Identify'];
const stagePhases = [
  ['line', 'drawing', 'spots'],
  ['depth', 'insert', 'flood', 'flooded'],
  ['run', 'ink-spreading', 'ink-failed', 'short', 'overrun'],
  ['mark', 'marking', 'dry', 'drying'],
  ['measure', 'calculate'],
  ['identify', 'complete'],
];
const pairs = [[0, 1], [0, 2], [1, 2]];
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

let s;
let frame = 0;

function makeSamples(previousPair) {
  const colourSources = referenceDyes.map((_, index) => index);
  const sharedPair = Math.random() < .5 ? pairs[Math.floor(Math.random() * pairs.length)] : null;
  if (sharedPair) {
    const source = Math.floor(Math.random() * sharedPair.length);
    colourSources[sharedPair[1 - source]] = sharedPair[source];
  }

  // Include one of the lookalike dyes, so the unknown is ambiguous by colour alone.
  const possiblePairs = pairs.filter(pair => pair !== sharedPair && pair !== previousPair);
  const pair = possiblePairs[Math.floor(Math.random() * possiblePairs.length)];
  const dyes = referenceDyes.map((dye, index) => {
    const { colour, fill } = referenceDyes[colourSources[index]];
    return { ...dye, colour, fill };
  });
  const unknownFill = mixtureFill[pair.map(index => colourSources[index]).sort().join(',')];
  return { dyes, pair, unknownFill, sharedColour: sharedPair !== null };
}

function newRun(samples, message = '') {
  cancelAnimationFrame(frame);
  s = {
    phase: 'line', samples, spotted: [], depth: 0, distance: 0, motion: 0,
    baselineTool: null, inkSpread: 0, overrun: 0, marked: false,
    spotIndex: null, target: null, cursor: 0, measurements: {}, rows: [],
  };
  show(message);
}

function go(phase, message = '', tone = '') {
  s.phase = phase;
  show(message, tone);
  document.querySelector('#action-title').focus({ preventScroll: true });
}

function swatch(dye) {
  return `<span aria-hidden="true" class="swatch" style="background:${dye.fill}"></span>`;
}

function sample(i) {
  if (i === 3) return '<span class="sample-label"><b>U</b> Unknown</span>';
  const dye = s.samples.dyes[i];
  return `<span class="sample-label">${swatch(dye)}<b>${dye.name}</b> ${dye.colour}</span>`;
}

function heading(title, text) {
  return `<h2 id="action-title" tabindex="-1">${title}</h2><p>${text}</p>`;
}

function button(id, label, type = 'primary', disabled = false) {
  return `<button id="${id}" type="button" class="${type}"${disabled ? ' disabled' : ''}>${label}</button>`;
}

function showStatus(message, tone = '') {
  feedback.hidden = !message;
  feedback.dataset.tone = tone;
  feedback.textContent = message;
}

function paint() {
  scene.innerHTML = apparatus(s);
}

function show(message = '', tone = '') {
  const step = stagePhases.findIndex(phases => phases.includes(s.phase));
  progress.innerHTML = stageNames.map((name, i) =>
    `<li${i === step ? ' aria-current="step"' : i < step ? ' class="complete"' : ''}><b aria-hidden="true">${i + 1}</b>${name}</li>`
  ).join('');
  sceneTag.textContent = ['Chromatography paper', 'Beaker and solvent', 'Running the chromatogram', 'Solvent front', 'Chromatogram and ruler', 'Dye comparison'][step];
  key.innerHTML = [0, 1, 2, 3].map(sample).join('');
  paint();

  switch (s.phase) {
    case 'line':
      action.innerHTML = heading('Draw the baseline', 'Choose a tool to draw a line 20 mm above the bottom edge. The pen uses water-soluble ink.')
        + `<div class="button-row">${button('draw-pencil', 'Draw with pencil')}${button('draw-pen', 'Draw with pen')}</div>`;
      observation.textContent = 'The baseline is where all four samples will start.';
      break;
    case 'drawing':
      action.innerHTML = heading('Drawing the baseline', 'Use the ruler to keep the line straight.');
      observation.textContent = 'The baseline is where all four samples will start.';
      break;
    case 'spots': {
      const { dyes } = s.samples;
      action.innerHTML = heading('Add the four samples', 'Use a separate capillary tube for each sample. Put one small spot of each on the baseline.')
        + `<div class="spot-grid">${[0, 1, 2, 3].map(i =>
          `<button type="button" data-spot="${i}"${s.spotted.includes(i) || s.spotIndex != null ? ' disabled' : ''} aria-label="Add ${i === 3 ? 'unknown U' : 'dye ' + dyes[i].name + ', ' + dyes[i].colour}">${sample(i)}${s.spotted.includes(i) ? ' ✓' : ''}</button>`
        ).join('')}</div><div class="button-row">${button('setup', 'Set up the beaker', 'primary', s.spotted.length !== 4 || s.spotIndex != null)}</div>`;
      observation.textContent = `${s.spotted.length} of 4 spots added. U contains two of the pure dyes.`;
      break;
    }
    case 'depth':
    case 'insert':
      action.innerHTML = heading('Choose the solvent depth', 'Add water to the beaker, then lower the paper in. Check where the water level will sit relative to the spots.')
        + `<div class="choices" role="group" aria-label="Water depth">
          <label><input type="radio" name="depth" value="10"${s.depth === 10 ? ' checked' : ''}${s.phase === 'insert' ? ' disabled' : ''}> 10 mm of water</label>
          <label><input type="radio" name="depth" value="30"${s.depth === 30 ? ' checked' : ''}${s.phase === 'insert' ? ' disabled' : ''}> 30 mm of water</label>
          </div>` + button('insert', s.phase === 'insert' ? 'Lowering the paper…' : 'Lower the paper', 'primary', !s.depth || s.phase === 'insert');
      observation.textContent = s.depth
        ? 'The paper will hang from the support when you lower it.'
        : 'The bottom edge must dip into the water. Look at where you placed the spots.';
      break;
    case 'flood':
    case 'flooded':
      action.innerHTML = heading('The spots are submerged', 'The spots dissolve directly into the water. The coloured plumes show dye leaving the paper and contaminating the solvent.')
        + (s.baselineTool === 'pen' ? '<p>The pen ink also dissolves, so the original baseline is lost.</p>' : '')
        + button('replace', 'Replace paper and solvent', 'primary', s.phase === 'flood');
      observation.textContent = 'Use fresh water and a newly spotted sheet for the next attempt.';
      break;
    case 'run':
      action.innerHTML = heading('Decide when to stop', 'Watch the leading edge of the wet paper. Remove the paper when the solvent front is near the top and there is still a gap.')
        + button('stop', 'Stop and remove paper', 'stop')
        + '<details class="why"><summary>Why do the dyes separate?</summary><p>Water is the mobile phase and the paper is the stationary phase. Dyes that spend more time dissolved in the water travel further. Dyes that are more strongly attracted to the paper travel less far.</p></details>';
      observation.textContent = 'Water moves up the paper by capillary action. Watch the single spot in lane U split.';
      break;
    case 'ink-spreading':
      action.innerHTML = heading('The pen ink is spreading', 'The rising water has reached the baseline. It dissolves the ink and carries it up the paper.');
      observation.textContent = 'Watch the thin line widen into a band.';
      break;
    case 'ink-failed':
      action.innerHTML = heading('The original baseline is lost', 'The ink has spread into a broad stain. You can no longer identify where the dyes started, so you cannot measure how far they travelled or calculate valid R<sub>f</sub> values.')
        + button('replace', 'Restart with fresh paper');
      observation.textContent = 'Use pencil on your next run. Graphite does not dissolve in water, so the baseline stays sharp.';
      break;
    case 'short':
      action.innerHTML = heading('The run was too short', 'The solvent front barely travelled. A longer run gives more clearly separated spots and makes the distances easier to measure.')
        + button('replace', 'Replace paper and solvent');
      observation.textContent = 'Let the solvent front travel most of the way up the paper on your next run.';
      break;
    case 'overrun':
      action.innerHTML = heading('The solvent reached the top', 'When the solvent reaches the top edge of the paper, the wet–dry boundary disappears. You can no longer measure how far the solvent front travelled from the baseline, so you cannot calculate a valid R<sub>f</sub> value.')
        + button('replace', 'Replace paper and solvent', 'primary', s.overrun < 1);
      observation.textContent = 'Stop before the solvent front reaches the top on your next run.';
      break;
    case 'mark':
    case 'marking':
      action.innerHTML = heading('Mark the solvent front', 'While the paper is still wet, draw a pencil line right at the furthest point the solvent reached.')
        + button('mark', s.phase === 'marking' ? 'Marking the front…' : 'Mark with pencil', 'primary', s.phase === 'marking');
      observation.textContent = 'The wet–dry boundary will disappear as the paper dries. The pencil mark records where it was.';
      break;
    case 'dry':
    case 'drying':
      action.innerHTML = heading('Dry the chromatogram', 'Leave the paper to air-dry so the spots and both pencil marks can be measured.')
        + button('dry', s.phase === 'drying' ? 'Paper is drying…' : 'Air-dry the paper', 'primary', s.phase === 'drying');
      observation.textContent = 'The wet shading fades as the water evaporates. The dye spots and pencil lines stay on the paper.';
      break;
    case 'measure':
      renderMeasurements();
      observation.textContent = 'The ruler starts at the baseline. Read to the solvent front or to the centre of the selected spot.';
      break;
    case 'calculate': {
      const frontDistance = s.measurements.front;
      const dye = s.rows[1];
      const dyeDistance = s.measurements[dye.id];
      action.innerHTML = heading('Calculate the R<sub>f</sub> values', 'Measure both distances from the pencil baseline. For each dye, measure to the centre of its spot.')
        + '<div class="equation" role="math" aria-label="Rf equals distance travelled by the dye spot divided by distance travelled by the solvent front"><b>R<sub>f</sub> =</b><span class="fraction"><span>distance travelled by the dye spot</span><span>distance travelled by the solvent front</span></span></div>'
        + `<p class="hint">For dye ${dye.label}, R<sub>f</sub> = ${dyeDistance} mm ÷ ${frontDistance} mm = ${(dyeDistance / frontDistance).toFixed(2)}.</p>`
        + resultsTable()
        + '<p class="hint">R<sub>f</sub> has no units because both distances are in millimetres. Values are shown to two decimal places.</p>'
        + `<div class="button-row">${button('identify', 'Identify the mixture')}</div>`;
      observation.textContent = 'Compare the Rf values of the two unknown spots with those of the three references from the same run.';
      break;
    }
    case 'identify':
    case 'complete':
      renderQuestion();
      observation.textContent = s.phase === 'complete'
        ? 'Each spot in U lines up with a reference spot. Matching Rf values support the identification.'
        : 'Use the positions or Rf values to match each spot in U to one of the reference dyes.';
      break;
  }
  showStatus(message, tone);
}

function animate(duration, draw, finish, essential = false) {
  cancelAnimationFrame(frame);
  if (reducedMotion.matches && !essential) {
    draw(1);
    finish();
    return;
  }
  const start = performance.now();
  let previous = -Infinity;
  function tick(now) {
    const t = Math.min((now - start) / duration, 1);
    if (now - previous >= (reducedMotion.matches ? 150 : 28) || t === 1) {
      previous = now;
      draw(t);
    }
    if (t < 1) frame = requestAnimationFrame(tick);
    else finish();
  }
  frame = requestAnimationFrame(tick);
}

function move(duration, finish) {
  s.motion = 0;
  animate(duration, t => {
    s.motion = t;
    paint();
  }, finish);
}

function startDevelopment() {
  const initial = (geometry.origin - (geometry.floor - geometry.scale * s.depth)) / geometry.scale;
  const duration = 27000;
  const distanceAt = elapsed => initial + (100 - initial) * Math.sqrt(elapsed / duration);
  s.distance = initial;
  go('run');
  if (s.baselineTool === 'pen') {
    const timeToBaseline = duration * (-initial / (100 - initial)) ** 2;
    animate(timeToBaseline, t => {
      s.distance = distanceAt(t * timeToBaseline);
      paint();
    }, () => {
      go('ink-spreading');
      const spreadDuration = 2800;
      animate(spreadDuration, t => {
        s.inkSpread = t;
        s.distance = distanceAt(timeToBaseline + t * spreadDuration);
        paint();
      }, () => go('ink-failed'));
    }, true);
    return;
  }
  animate(duration, t => {
    s.distance = distanceAt(t * duration);
    paint();
  }, () => {
    go('overrun');
    animate(1450, t => {
      s.overrun = t;
      paint();
    }, () => show('Replace the paper and solvent, then repeat the run.', 'warn'));
  }, true);
}

function stopDevelopment() {
  cancelAnimationFrame(frame);
  s.distance = Math.min(99, Math.round(s.distance));
  if (s.distance < 34) {
    go('short', 'Remove the paper only after the spots have had time to separate clearly.', 'warn');
  } else {
    go('mark', s.distance < 72 ? 'You can measure this run. For clearer separation, let the solvent travel a little further next time.' : '');
  }
}

function setUpMeasurements() {
  const { dyes, pair } = s.samples;
  s.rows = [
    { id: 'front', label: 'Solvent front', exact: s.distance, x: geometry.right },
    ...dyes.map((dye, i) => ({ id: dye.name, label: dye.name, exact: s.distance * dye.rf, x: geometry.lanes[i] })),
    ...pair.map((i, spot) => ({
      id: `U${spot + 1}`,
      label: spot === 0 ? 'U · lower spot' : 'U · upper spot',
      exact: s.distance * dyes[i].rf,
      x: geometry.lanes[3],
    })),
  ];
  s.target = s.rows[0];
  go('measure');
}

function renderMeasurements() {
  action.innerHTML = heading('Measure with the ruler', 'Select a target, then move the measuring line to it using the ruler or slider. Read to the nearest millimetre.')
    + `<table class="data"><thead><tr><th scope="col">Target</th><th scope="col">Distance</th></tr></thead><tbody>${
      s.rows.map(row => `<tr${row === s.target ? ' class="active"' : ''}><th scope="row"><button type="button" data-target="${row.id}" aria-pressed="${row === s.target}" aria-label="Measure ${row.label}">${row.label}</button></th><td class="num">${s.measurements[row.id] == null ? '—' : s.measurements[row.id] + ' mm'}</td></tr>`).join('')
    }</tbody></table>`
    + `<div class="measure-controls">
      <label for="cursor"><span>${s.target?.label ?? 'Ruler reading'}</span><output id="cursor-value" for="cursor">${s.cursor} mm</output></label>
      <input type="range" id="cursor" min="0" max="100" step="1" value="${s.cursor}">
      <div class="button-row">${button('align', 'Show alignment', 'secondary')}${button('record', 'Record distance')}</div>
    </div>`
    + `<div class="button-row">${button('calculate', 'Calculate R<sub>f</sub>', 'primary', s.rows.some(row => s.measurements[row.id] == null))}</div>`;
}

function setCursor(value) {
  s.cursor = Math.max(0, Math.min(100, Math.round(value)));
  document.querySelector('#cursor').value = s.cursor;
  document.querySelector('#cursor-value').value = `${s.cursor} mm`;
  document.querySelector('#ruler-cursor').innerHTML = cursorMarkup(s.cursor, s.target);
}

function record() {
  const expected = Math.round(s.target.exact);
  if (s.cursor !== expected) {
    showStatus('Move the measuring line to the highlighted centre or solvent front. Read the nearest millimetre mark.', 'warn');
    return;
  }
  s.measurements[s.target.id] = s.cursor;
  const next = s.rows.find(row => s.measurements[row.id] == null);
  const message = `${s.target.label} recorded at ${s.cursor} mm.`;
  if (next) s.target = next;
  show(message, 'good');
  document.querySelector(next ? '#cursor' : '#calculate').focus({ preventScroll: true });
}

function resultsTable() {
  const front = s.measurements.front;
  return `<table class="data"><thead><tr><th scope="col">Spot</th><th scope="col">Working</th><th scope="col">R<sub>f</sub></th></tr></thead><tbody>${
    s.rows.slice(1).map(row => {
      const distance = s.measurements[row.id];
      return `<tr><th scope="row">${row.label}</th><td class="num">${distance} ÷ ${front}</td><td class="num">${(distance / front).toFixed(2)}</td></tr>`;
    }).join('')
  }</tbody></table>`;
}

function renderQuestion() {
  const { dyes, pair, sharedColour } = s.samples;
  const done = s.phase === 'complete';
  action.innerHTML = heading(done ? 'Mixture identified' : 'Which two dyes were in U?', done
    ? `U contains dye ${dyes[pair[0]].name} (${dyes[pair[0]].colour.toLowerCase()}) and dye ${dyes[pair[1]].name} (${dyes[pair[1]].colour.toLowerCase()}). Their R<sub>f</sub> values match the two spots in the unknown.`
    : 'Match each spot in U to a reference dye using its R<sub>f</sub> value. Choose two dyes, then check your answer.')
    + (!done && sharedColour ? '<p class="hint">Two reference dyes have the same colour. Use their different R<sub>f</sub> values to tell them apart.</p>' : '')
    + resultsTable()
    + (done ? button('new-mixture', 'Try a different mixture')
      : `<div class="choices" role="group" aria-label="Choose two dyes">${dyes.map((dye, i) =>
        `<label><input type="checkbox" name="answer" value="${i}">${sample(i)}</label>`
      ).join('')}</div>${button('check', 'Check answer')}`);
}

document.querySelector('#restart').addEventListener('click', () => newRun(s.samples));

action.addEventListener('input', event => {
  const input = event.target;
  if (input.name === 'depth') {
    s.depth = Number(input.value);
    paint();
    document.querySelector('#insert').disabled = false;
    observation.textContent = 'The paper will hang from the support when you lower it.';
  }
  if (input.id === 'cursor') setCursor(Number(input.value));
});

function readRuler(event) {
  const svg = scene.querySelector('svg');
  const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(svg.getScreenCTM().inverse());
  setCursor((geometry.origin - point.y) / geometry.scale);
}

scene.addEventListener('pointerdown', event => {
  if (event.target.id !== 'ruler-hitbox') return;
  event.preventDefault();
  event.target.setPointerCapture(event.pointerId);
  readRuler(event);
});
scene.addEventListener('pointermove', event => {
  if (event.target.id === 'ruler-hitbox' && event.target.hasPointerCapture(event.pointerId)) readRuler(event);
});

action.addEventListener('click', event => {
  const pressed = event.target.closest('button');
  if (!pressed || pressed.disabled) return;
  if (pressed.dataset.spot != null) {
    const index = Number(pressed.dataset.spot);
    s.spotIndex = index;
    show();
    animate(620, t => {
      s.motion = t;
      if (t >= .49 && !s.spotted.includes(index)) s.spotted.push(index);
      paint();
    }, () => {
      s.spotIndex = null;
      show();
      action.querySelector('[data-spot]:enabled, #setup:enabled')?.focus({ preventScroll: true });
    });
  }
  if (pressed.dataset.target) {
    s.target = s.rows.find(row => row.id === pressed.dataset.target);
    show();
    action.querySelector(`[data-target="${s.target.id}"]`).focus();
  }
  switch (pressed.id) {
    case 'draw-pencil':
    case 'draw-pen':
      s.baselineTool = pressed.id === 'draw-pen' ? 'pen' : 'pencil';
      go('drawing');
      move(1050, () => go('spots'));
      break;
    case 'setup':
      go('depth');
      break;
    case 'insert':
      s.motion = 0;
      go('insert');
      move(900, () => {
        if (s.depth === 30) {
          s.motion = 0;
          go('flood');
          move(2500, () => go('flooded', 'The sample was washed off the paper. Keep the water below the baseline when you retry.', 'warn'));
        } else {
          startDevelopment();
        }
      });
      break;
    case 'stop':
      stopDevelopment();
      break;
    case 'replace':
      if (s.baselineTool === 'pen') {
        newRun(s.samples, 'Use fresh water and draw a new baseline.');
        document.querySelector('#action-title').focus({ preventScroll: true });
        break;
      }
      s.depth = 0;
      s.distance = 0;
      s.overrun = 0;
      s.motion = 0;
      s.spotted = [];
      go('spots', 'A fresh sheet has been marked with a pencil baseline. Add the four samples again.');
      break;
    case 'mark':
      s.motion = 0;
      go('marking');
      move(850, () => {
        s.marked = true;
        go('dry');
      });
      break;
    case 'dry':
      s.motion = 0;
      go('drying');
      move(1900, setUpMeasurements);
      break;
    case 'align':
      setCursor(Math.round(s.target.exact));
      showStatus('The measuring line is now aligned to the nearest millimetre. Read the ruler and record the distance.');
      break;
    case 'record':
      record();
      break;
    case 'calculate':
      go('calculate');
      break;
    case 'identify':
      go('identify');
      break;
    case 'check': {
      const selected = Array.from(action.querySelectorAll('input[name=answer]:checked'), input => Number(input.value));
      if (selected.length !== 2) {
        showStatus('Select two dyes.', 'warn');
      } else if (selected.every(i => s.samples.pair.includes(i))) {
        go('complete', 'Correct. Both matches are on the same chromatogram and were developed in the same solvent.', 'good');
      } else {
        showStatus('Compare each U value with the three reference values. Look for an exact match for each spot.', 'warn');
      }
      break;
    }
    case 'new-mixture': {
      newRun(makeSamples(s.samples.pair));
      action.querySelector('#action-title').focus({ preventScroll: true });
      break;
    }
  }
});

newRun(makeSamples());
