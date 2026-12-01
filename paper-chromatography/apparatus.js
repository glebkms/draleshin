export const geometry = {
  left: 183, right: 429, top: 67, bottom: 427, origin: 367,
  floor: 443, scale: 3, ruler: 446, lanes: [217, 278, 339, 400],
};

export const dyes = [
  { name: 'A', colour: 'Pink', fill: '#db3e76', dark: '#9d2556', rf: .28 },
  { name: 'B', colour: 'Blue', fill: '#377bd5', dark: '#245499', rf: .53 },
  { name: 'C', colour: 'Yellow', fill: '#e9af21', dark: '#9d6711', rf: .79 },
];

export const mixtureFill = {
  '0,1': '#724494',
  '0,2': '#dd7850',
  '1,2': '#499775',
};

const { left, right, top, bottom, origin, floor, scale, ruler, lanes } = geometry;
const glass = 'M159 74V410Q161 442 192 443H438Q469 441 472 414V95L491 74Z';
const bench = `
  <defs>
    <linearGradient id="room" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#162f44"/><stop offset="1" stop-color="#0a1725"/></linearGradient>
    <linearGradient id="sheet" x2="1" y2=".25" gradientUnits="objectBoundingBox"><stop stop-color="#f9f3dc"/><stop offset=".58" stop-color="#fffbed"/><stop offset="1" stop-color="#e8e0c7"/></linearGradient>
    <linearGradient id="wet" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#a8c8cc"/><stop offset="1" stop-color="#69a6b9"/></linearGradient>
    <linearGradient id="glass" x2="1" y2="0" gradientUnits="objectBoundingBox"><stop stop-color="#77c8e8" stop-opacity=".24"/><stop offset=".19" stop-color="#7bbdda" stop-opacity=".04"/><stop offset=".81" stop-color="#7bbdda" stop-opacity=".025"/><stop offset="1" stop-color="#9cdef0" stop-opacity=".28"/></linearGradient>
    <linearGradient id="water" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#49bcef" stop-opacity=".26"/><stop offset="1" stop-color="#246d99" stop-opacity=".64"/></linearGradient>
    <linearGradient id="wood" x2="0" y2="1" gradientUnits="objectBoundingBox"><stop stop-color="#ecd4a0"/><stop offset=".48" stop-color="#c59966"/><stop offset="1" stop-color="#89613d"/></linearGradient>
    <pattern id="fibres" width="18" height="15" patternUnits="userSpaceOnUse"><path d="M3 4h2m5 8h4m0-9h2" stroke="#908263" stroke-width=".6" opacity=".24"/></pattern>
    <pattern id="grid" width="30" height="30" patternUnits="userSpaceOnUse"><path d="M30 0H0V30" fill="none" stroke="#7baac6" stroke-opacity=".105"/></pattern>
    <clipPath id="paper-clip"><rect x="${left}" y="${top}" width="${right-left}" height="${bottom-top}" rx="3"/></clipPath>
    <clipPath id="beaker-clip"><path d="${glass}"/></clipPath>
    <filter id="paper-shadow" x="-.2" y="-.15" width="1.4" height="1.4"><feDropShadow dx="3" dy="8" stdDeviation="8" flood-color="#040912" flood-opacity=".5"/></filter>
  </defs>
  <path d="M0 0h620v480H0z" fill="url(#room)"/>
  <path d="M0 0h620v445H0z" fill="url(#grid)"/>
  <path d="M0 447h620v33H0z" fill="#12283a"/>
  <path d="M0 447h620" stroke="#436074" stroke-opacity=".7"/>
`;

function pencil(x, y, angle) {
  return `<g transform="translate(${x} ${y}) rotate(${angle})">
    <path d="M0 0 20-5V5Z" fill="#eec597"/><path d="M0 0 6-1.5V1.5Z" fill="#394452"/>
    <path d="M20-5h80v10H20z" fill="#eab752"/><path d="M20-2h80" stroke="#ffe29a" stroke-width="2"/>
    <path d="M98-5h9v10h-9z" fill="#a7acaf"/><path d="M107-5h8q4 0 4 4v2q0 4-4 4h-8Z" fill="#e68092"/>
  </g>`;
}

function pen(x, y, angle) {
  return `<g transform="translate(${x} ${y}) rotate(${angle})">
    <path d="M0 0 7-2V2Z" fill="#25395f"/><path d="M7-2 17-5V5L7 2Z" fill="#bfd1e4"/>
    <rect x="16" y="-5" width="88" height="10" rx="3" fill="#32629a"/>
    <path d="M24-2h59m5-4h12" stroke="#9cc9e4" stroke-width="2" stroke-linecap="round"/>
  </g>`;
}

function inkStain(progress) {
  const x = left + 9;
  const end = right - 9;
  const rise = 21 * progress;
  const y = origin - rise;
  const width = 2 + 39 * progress;
  return `<g id="ink-stain" fill="none" stroke-linecap="round">
    <path d="M${x} ${y + rise * .18}Q239 ${y - rise * .45} 300 ${y - rise * .15}T${end} ${y - rise * .22}" stroke="#495e97" stroke-width="${width}" opacity="${.38 * progress}"/>
    <path d="M${x + 3} ${y + rise * .08}Q239 ${y - rise * .24} 307 ${y + rise * .13}T${end - 4} ${y - rise * .31}" stroke="#333a73" stroke-width="${width * .63}" opacity="${.50 * progress}"/>
    <path d="M${x + 12} ${y + rise * .32}Q241 ${y + rise * .23} 304 ${y - rise * .14}T${end - 8} ${y + rise * .2}" stroke="#302d65" stroke-width="${width * .27}" opacity="${.44 * progress}"/>
  </g>`;
}

function horizontalRuler(y) {
  const marks = Array.from({ length: 24 }, (_, i) => {
    const x = 177 + i * 11;
    return `M${x} ${y + 1}v${i % 5 === 0 ? 11 : 5}`;
  }).join('');
  return `<rect x="170" y="${y}" width="270" height="21" rx="3" fill="#c9e4df" fill-opacity=".86" stroke="#92c4bd"/><path d="${marks}" class="ruler-tick"/>`;
}

function callout(x, y, lines, path, anchor = 'start') {
  return `<path class="leader" d="${path}"/><text x="${x}" y="${y}" class="callout" text-anchor="${anchor}">${lines.map((line, i) => `<tspan x="${x}" dy="${i ? 19 : 0}">${line}</tspan>`).join('')}</text>`;
}

function spot(x, y, fill, radius, opacity = 1, blur = false) {
  return `<g opacity="${opacity}">
    <ellipse cx="${x}" cy="${y}" rx="${radius + 2.5}" ry="${radius * .76 + 1.6}" fill="${fill}" opacity="${blur ? .24 : .37}"/>
    <ellipse cx="${x}" cy="${y}" rx="${radius}" ry="${radius * .73}" fill="${fill}" opacity="${blur ? .55 : .92}"/>
  </g>`;
}

function resolvedSpots(s) {
  const { dyes, pair, unknownFill } = s.samples;
  const risen = Math.max(0, s.distance ?? 0);
  const radius = 5.8 + risen / 60;
  const shift = s.overrun ? 12 * s.overrun : 0;
  const shape = (i, col) => spot(
    lanes[col],
    origin - scale * risen * dyes[i].rf - shift * dyes[i].rf,
    dyes[i].fill,
    radius + (s.overrun ?? 0) * (3 + dyes[i].rf * 5),
    1, s.overrun > 0,
  );
  const separation = Math.min(risen / 19, 1);
  return dyes.map((_, i) => shape(i, i)).join('')
    + spot(lanes[3], origin, unknownFill, 6.5, 1 - separation)
    + `<g opacity="${separation}">${pair.map(i => shape(i, 3)).join('')}</g>`;
}

function originalSpots(s) {
  const { dyes, unknownFill } = s.samples;
  return s.spotted.map(i => spot(lanes[i], origin, dyes[i]?.fill ?? unknownFill, 6)).join('');
}

function capillary(s) {
  if (s.spotIndex == null) return '';
  const x = lanes[s.spotIndex];
  const y = origin - 35 * (1 - Math.sin(Math.PI * s.motion));
  const { dyes, unknownFill } = s.samples;
  const fill = dyes[s.spotIndex]?.fill ?? unknownFill;
  return `<g transform="translate(${x} ${y}) rotate(30)">
    <rect x="-3" y="-105" width="6" height="105" rx="2" fill="#e7f5fc" fill-opacity=".67" stroke="#6594aa" stroke-width="1.2"/>
    <path d="M0-20V-1" stroke="${fill}" stroke-width="2.6"/>
  </g>`;
}

function plumes(s, waterY) {
  const { dyes, unknownFill } = s.samples;
  const t = s.motion;
  return s.spotted.map((i) => {
    const fill = dyes[i]?.fill ?? unknownFill;
    const x = lanes[i];
    return `<ellipse cx="${x}" cy="${origin + t * 33}" rx="${7 + t * 42}" ry="${6 + t * 23}" fill="${fill}" opacity="${.23 * Math.min(t * 5, 1)}"/>
      <ellipse cx="${x + (i - 1.5) * t * 14}" cy="${origin + 9 + t * 42}" rx="${5 + t * 21}" ry="${4 + t * 13}" fill="${fill}" opacity="${.32 * Math.min(t * 7, 1)}"/>`;
  }).join('') + `<rect x="159" y="${waterY}" width="315" height="${floor-waterY}" fill="${unknownFill}" opacity="${t * .31}"/>`;
}

function verticalRuler() {
  const markings = Array.from({ length: 101 }, (_, mm) => {
    const tickY = origin - scale * mm;
    const length = mm % 10 === 0 ? 13 : mm % 5 === 0 ? 9 : 5;
    const label = mm % 10 === 0 ? `<text x="${ruler + 29}" y="${tickY + 4}" class="ruler-number">${mm}</text>` : '';
    return `<path d="M${ruler} ${tickY}h${length}" class="ruler-tick"/>${label}`;
  }).join('');
  return `<rect x="${ruler}" y="55" width="47" height="337" rx="4" fill="#d3e6de" stroke="#8bbdb9"/>
    ${markings}<text x="${ruler+25}" y="385" class="ruler-number">mm</text>`;
}

export function cursorMarkup(mm, target) {
  const y = origin - scale * mm;
  const from = target?.x ?? right;
  return `<path d="M${from} ${y}H${ruler}" stroke="#194966" stroke-width="1.5" stroke-dasharray="4 4"/>
    <path d="M${ruler-3} ${y}h50" stroke="#075682" stroke-width="2"/>
    <path d="M${ruler+49} ${y}l7-5v10Z" fill="#91e2ff"/>
    <path d="M${left} ${origin}H${ruler}" fill="none" stroke="#194966" stroke-dasharray="4 4" opacity=".62"/>`;
}

function targetMarkup(target) {
  if (!target) return '';
  const y = origin - scale * target.exact;
  return target.x === right
    ? `<path d="M${left} ${y}H${right}" stroke="#3188b3" stroke-width="2.5" stroke-dasharray="7 4"/>`
    : `<circle cx="${target.x}" cy="${y}" r="12" stroke="#174c6b" stroke-width="1.6" fill="none"/><circle cx="${target.x}" cy="${y}" r="1.5" fill="#122b42"/>`;
}

export function apparatus(s) {
  const inkRun = s.phase === 'ink-spreading' || s.phase === 'ink-failed';
  const inGlass = inkRun || ['depth', 'insert', 'run', 'flood', 'flooded', 'overrun'].includes(s.phase);
  const measuring = ['measure', 'calculate', 'identify', 'complete'].includes(s.phase);
  const offGlass = s.phase === 'depth' ? -62 : s.phase === 'insert' ? -62 * (1 - s.motion) : 0;
  const frontY = Math.max(top, origin - scale * (s.distance ?? 0));
  const waterY = floor - scale * s.depth;
  const wetPaper = inkRun || ['dry', 'mark', 'marking', 'run', 'short', 'overrun'].includes(s.phase);
  const wetness = s.phase === 'drying' ? 1 - s.motion : Number(wetPaper);
  const flooded = s.phase === 'flood' || s.phase === 'flooded';
  const inInk = s.baselineTool === 'pen';
  const spread = inInk ? (flooded ? s.motion : s.inkSpread) : 0;
  const baselineOpacity = .85 * Math.max(0, 1 - spread * 2);
  const beforeRun = ['line', 'drawing', 'spots', 'depth', 'insert'].includes(s.phase);
  const originEnd = left + 9 + (right - left - 18) * (s.phase === 'drawing' ? s.motion : 1);
  const frontEnd = left + 5 + (right - left - 10) * (s.phase === 'marking' ? s.motion : 1);
  const title = inkRun ? 'Chromatography paper with a spreading ink stain'
    : measuring ? 'Chromatogram and ruler' : inGlass ? 'Chromatography beaker and paper' : 'Chromatography paper on the bench';
  const labels = s.phase !== 'line' && s.phase !== 'drawing';
  return `<svg viewBox="0 0 620 480" role="${s.phase === 'measure' ? 'group' : 'img'}" aria-label="${title}" xmlns="http://www.w3.org/2000/svg">
    ${bench}
    ${inGlass ? `<ellipse cx="314" cy="444" rx="175" ry="15" fill="#050e19" opacity=".6"/>
    <path d="${glass}" fill="url(#glass)" stroke="#55849e" stroke-width="2"/>
    <path d="M160 74H491" stroke="#afd5e9" stroke-opacity=".54" stroke-width="2"/>
    <g clip-path="url(#beaker-clip)"><rect x="159" y="${waterY}" width="320" height="${floor-waterY}" fill="url(#water)"/></g>` : ''}
    <g transform="translate(0 ${offGlass})">
      <rect x="${left}" y="${top}" width="${right-left}" height="${bottom-top}" rx="3" fill="url(#sheet)" filter="url(#paper-shadow)"/>
      <g clip-path="url(#paper-clip)">
        ${wetness ? `<rect x="${left}" y="${frontY}" width="${right-left}" height="${bottom-frontY}" fill="url(#wet)" opacity="${wetness * .75}"/>` : ''}
        <rect x="${left}" y="${top}" width="${right-left}" height="${bottom-top}" fill="url(#fibres)"/>
        ${s.phase !== 'line' && baselineOpacity > 0 ? `<path id="baseline-line" d="M${left+9} ${origin}H${originEnd}" stroke="${inInk ? '#2c3468' : '#4c4d52'}" stroke-width="${inInk ? 2.3 : 1.7}" opacity="${baselineOpacity}"/>` : ''}
        ${spread > 0 ? inkStain(spread) : ''}
        ${s.marked || s.phase === 'marking' ? `<path d="M${left+5} ${frontY}H${frontEnd}" stroke="#40444c" stroke-width="1.8"/>` : ''}
        ${s.phase === 'run' || s.phase === 'mark' || inkRun ? `<path d="M${left} ${frontY}H${right}" stroke="#226e89" stroke-width="1.5" stroke-dasharray="4 4" opacity=".9"/>` : ''}
        ${labels ? lanes.map((x, i) => `<text class="paper-text" text-anchor="middle" x="${x}" y="${origin+26}">${['A','B','C','U'][i]}</text>`).join('') : ''}
        ${beforeRun ? originalSpots(s) : flooded ? `<g opacity="${1 - s.motion * .94}">${originalSpots(s)}</g>` : resolvedSpots(s)}
      </g>
      ${inGlass ? `<rect x="146" y="62" width="339" height="13" rx="6" fill="url(#wood)" stroke="#ddbd8e" stroke-width=".9"/>
      <path d="M302 78v-7q0-5 4-5t4 5v16q0 5-4 5t-4-5v-8" stroke="#647b81" stroke-width="2.1" fill="none"/>` : ''}
    </g>
    ${inGlass ? `<g clip-path="url(#beaker-clip)">
      <rect x="159" y="${waterY}" width="320" height="${floor-waterY}" fill="url(#water)" opacity=".7"/>
      ${flooded ? plumes(s, waterY) : ''}
      ${s.depth ? `<path d="M160 ${waterY}q140 4 313 0" fill="none" stroke="#92e5fc" opacity=".78" stroke-width="2"/>` : ''}
      </g><path d="M159 87V410Q161 442 192 443H438Q469 441 472 414V95L491 74" stroke="#a3cfdf" stroke-opacity=".73" stroke-width="2.1" fill="none"/>
      <path d="M166 93V404m296-282v267" stroke="#c0e9f5" stroke-opacity=".33" stroke-width="2" stroke-linecap="round"/>
      ${[0,1,2,3,4].map(i => `<path d="M${i % 2 ? 455 : 448} ${355-i*43}h${i % 2 ? 13 : 20}" stroke="#accadc" stroke-width="1.3" opacity=".7"/>`).join('')}
      ${s.depth ? callout(495, Math.max(344, waterY + 1), ['Water level'], `M473 ${waterY}h15v${Math.max(344, waterY+1)-5-waterY}`) : ''}
    ` : ''}
    ${s.phase === 'depth'
      ? `<path d="M${left} ${origin}H${right}" stroke="#c7dbea" opacity=".8" stroke-dasharray="5 5"/>
        ${callout(17, 356, ['Baseline', 'when lowered'], `M122 ${origin}H${left}`)}`
      : labels && s.phase !== 'insert' && !inkRun && spread === 0 ? callout(24, 357, [inInk ? 'Ink' : 'Pencil', 'baseline'], `M91 365h${left-92}`) : ''}
    ${((s.phase === 'run' || inkRun) && s.distance > 11) || s.phase === 'mark' || s.marked ? callout(23, Math.max(51, frontY - 4), ['Solvent', 'front'], `M91 ${frontY}h${left-92}`) : ''}
    ${s.phase === 'line' || s.phase === 'drawing' ? `${horizontalRuler(origin + 2)}
      ${s.phase === 'drawing' ? (inInk ? pen(originEnd, origin, -36) : pencil(originEnd, origin, -36)) : ''}
      ${callout(22, 408, ['20 mm'], `M110 ${origin}h30m-11 0v60m-19 0h30`)}` : ''}
    ${s.phase === 'spots' ? capillary(s) : ''}
    ${s.phase === 'marking' ? pencil(frontEnd, frontY, -29) : ''}
    ${measuring ? verticalRuler() : ''}
    ${s.phase === 'measure' ? `${targetMarkup(s.target)}<g id="ruler-cursor">${cursorMarkup(s.cursor, s.target)}</g>
      <rect id="ruler-hitbox" x="${ruler-4}" y="56" width="75" height="330" fill="transparent"/>` : ''}
  </svg>`;
}
