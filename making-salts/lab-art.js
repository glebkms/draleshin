// The apparatus illustrations share the same glass, steel and ceramic finishes.
const LabArt = (() => {
  function gradient(id, colours, vertical = false) {
    const stops = colours.map(([at, colour, opacity = 1]) =>
      `<stop offset="${at}" stop-color="${colour}" stop-opacity="${opacity}"/>`).join('');
    return `<linearGradient id="${id}" x2="${vertical ? 0 : 1}" y2="${vertical ? 1 : 0}">${stops}</linearGradient>`;
  }
  const materials = [
    gradient('glass', [[0,'#badfed',.44],[.09,'#e8fbff',.48],[.18,'#819eb3',.12],[.69,'#a7e0eb',.05],[.93,'#caecf5',.42],[1,'#9dc2cf',.26]]),
    gradient('steel', [[0,'#6f8591'],[.23,'#f2f8fa'],[.45,'#b7c7cd'],[.76,'#627986'],[1,'#b6c8cc']], true),
    gradient('porcelain', [[0,'#9aaab2'],[.21,'#ecefeb'],[.46,'#fffffa'],[.85,'#a4b3b7'],[1,'#79909b']]),
    gradient('paper', [[0,'#a3b3b7'],[.32,'#f0f1e8'],[.54,'#c2cece'],[.77,'#f3f2e8'],[1,'#a0b1b4']]),
    gradient('paperWet', [[0,'#7e99a6',.4],[.45,'#bdd0d1',.82],[1,'#93aeb7',.29]], true),
    gradient('bench', [[0,'#263e4c'],[1,'#112532']], true),
    '<clipPath id="dish-interior"><path d="M-94 -16Q0 -38 94 -16L94 6Q0 34 -94 7Z"/></clipPath>'
  ].join('');
  const glass = 'fill="url(#glass)" stroke="#bdd8e1" stroke-width="1.6"';
  const repeat = (n, draw) => Array.from({length:n}, (_,i)=>draw(i)).join('');
  const placed = (x,y,scale,content) => `<g transform="translate(${x} ${y}) scale(${scale})">${content}</g>`;
  function random(seed) {
    const v = Math.sin(seed * 71.317 + .734) * 14563.749;
    return v - Math.floor(v);
  }
  function grains(x,y,rx,ry,colour,count) {
    return repeat(count,i=>{
      const a=random(i+1)*Math.PI*2, r=Math.sqrt(random(i+164));
      const px=x+Math.cos(a)*rx*r, py=y+Math.sin(a)*ry*r;
      return `<ellipse cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" rx="${1+random(i+61)*2.15}" ry="${.6+random(i+38)*1.8}" fill="${colour}"/><circle cx="${(px-.6).toFixed(1)}" cy="${(py-.6).toFixed(1)}" r=".62" fill="#edf6f6" opacity=".28"/>`;
    });
  }
  function beaker(colour, level=.47, contents='') {
    const surface=154-122*level;
    const fluid=level>0?`<path d="M8 ${surface}Q87 ${surface+17} 166 ${surface}L164 148Q162 163 87 164Q13 163 11 149Z" fill="${colour}"/><ellipse cx="87" cy="${surface}" rx="79" ry="8" fill="${colour}" stroke="#dbf7ff" stroke-opacity=".48"/>`:'';
    return `<ellipse cx="88" cy="167" rx="87" ry="9" fill="#04131b" opacity=".38"/>
      <path d="M2 10Q76 -6 171 7L179 3 169 18 165 148Q162 163 88 166Q9 164 8 150Z" ${glass}/>
      ${fluid}${contents}
      <path d="M1 9Q80 27 168 11L179 4M11 149Q86 169 162 149" fill="none" stroke="#d1e8ed" stroke-width="2"/>
      <path d="M19 25L22 141M155 21L152 144" stroke="#f1ffff" stroke-width="3" opacity=".36"/>
      ${repeat(5,i=>`<path d="M32 ${44+i*18}l${i%2?6:12} 1" stroke="#e0f4f3" opacity=".75"/>`)}`;
  }
  function dish(colour, contents='', level=1) {
    const fluid=level>0?`<ellipse class="dish-liquid" cy="${mix(12,4,level)}" rx="${91*Math.sqrt(level)}" ry="${14*Math.sqrt(level)}" fill="${colour}"/>`:'';
    return `<ellipse cy="53" rx="67" ry="8" fill="#071723" opacity=".5"/><path d="M-112 0Q-96 42 -39 52Q0 61 39 51Q94 42 112 0L124 -7 100 -7Z" fill="url(#porcelain)" stroke="#a8baba" stroke-width="1.5"/>
      <ellipse rx="112" ry="23" fill="#d0dbd9" stroke="#fbfcf7" stroke-width="4"/>
      <ellipse cy="1" rx="99" ry="17" fill="#657a82"/>${fluid}
      <path d="M-97 0Q-11 -17 92 -2" fill="none" stroke="#fbfbf8" opacity=".53"/><g clip-path="url(#dish-interior)">${contents}</g>
      <path d="M-104 7Q-3 33 105 6L122 -6" fill="none" stroke="#f3f4ec" stroke-width="3"/>`;
  }
  function funnel(contents='') {
    return `<path d="M-101 0L-5 114 -5 184 5 179 5 114 101 0Z" ${glass}/><ellipse rx="101" ry="18" ${glass}/>
      <path d="M-89 1Q-75 -16 -42 -19Q-2 -25 39 -19Q73 -17 89 -3L1 98Z" fill="url(#paper)" stroke="#dde5dd"/>
      <path d="M-77 -3L1 91 -35 -15M20 -17L1 91 68 -6" fill="none" stroke="#869b9c" opacity=".7"/>
      <path d="M-88 0Q-6 27 86 -2L2 92Z" fill="#b9c6c1" opacity=".46"/>
      ${contents}<path d="M-98 1Q-3 33 100 0M-91 10L-9 111M8 109L8 172" fill="none" stroke="#dcf7fc" opacity=".7" stroke-width="2"/>`;
  }
  function crystals(salt,x,y,rx,ry,size,count) {
    const aspect={cuso4:1.09,cucl2:2.35,mgso4:2.1,znso4:1.9,mgcl2:1.21,znno3:1.44}[salt.id];
    const clear=salt.crystal==='colourless';
    const positions=Array.from({length:count},(_,i)=>{
      const a=random(i+203)*Math.PI*2, r=Math.sqrt(random(i+44));
      return {i,x:x+Math.cos(a)*r*rx,y:y+Math.sin(a)*r*ry};
    }).sort((a,b)=>a.y-b.y);
    return positions.map(({i,x,y})=>{
      const scale=size*(.35+random(i+311)*.93);
      const end=14+random(i+111)*5;
      return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${random(i+70)*155-72}) scale(${scale*aspect} ${scale})">
        <path d="M-12 3L-5 -7 10 -8 ${end} -3 11 5 -7 8Z" fill="#071e2b" opacity=".38" transform="translate(1 2)"/>
        <path d="M-12 1L-5 -7 10 -8 ${end} -3 10 5 -7 8Z" fill="${clear?'#c1d4dc':salt.colour}" opacity=".91" stroke="#e6faff" stroke-width=".57"/>
        <path d="M-12 1L-5 -7 10 -8 3 -1Z" fill="#f4ffff" opacity=".53"/><path d="M3 -1L10 -8 ${end} -3 10 5Z" fill="${clear?'#648894':'#174868'}" opacity=".63"/>
        <path d="M-12 1L3 -1 10 5 -7 8Z" fill="${clear?'#a9c3cc':salt.colour}" opacity=".71"/><path d="M-7 -4L6 -6M-5 -2L3 -3M-7 4l4 1" stroke="#fff" opacity=".53" stroke-width=".65"/>
      </g>`;
    }).join('');
  }
  const stand='<path d="M290 392V135" stroke="#5e727d" stroke-width="8"/><path d="M289 145V382" stroke="#9aadb4" stroke-width="2"/><path d="M294 183H348" stroke="#81949b" stroke-width="7"/><ellipse cx="396" cy="184" rx="50" ry="8" fill="none" stroke="#9aadb4" stroke-width="4"/><path d="M254 394l49 -6 24 8 -52 9Z" fill="#6c8291"/>';
  const pourSource={x:219,y:236};
  const filterTarget={x:396,y:146,rx:83,ry:35,label:'Funnel and filter paper'};
  const pourTargets={
    5:{filter:filterTarget,basin:{x:642,y:300,rx:113,ry:42,label:'Evaporating basin'}},
    7:{
      cylinder:{x:330,y:220,rx:42,ry:40,label:'Measuring cylinder'},
      dish:{x:500,y:310,rx:103,ry:42,label:'Evaporating dish'},
      flask:{x:684,y:247,rx:55,ry:38,label:'Conical flask'}
    },
    11:{filtercrystals:filterTarget}
  };
  const clamp=value=>Math.max(0,Math.min(1,value));
  const smooth=value=>value*value*(3-2*value);
  const phase=(time,start,end)=>smooth(clamp((time-start)/(end-start)));
  const mix=(from,to,amount)=>from+(to-from)*amount;
  function filtration(salt,residueColour,keepCrystals,amount,drained,pouring){
    const liquid=salt.solution==='colourless'?'#a4dce578':salt.colour+'ae';
    const pool=clamp((amount-drained)*3.1);
    const height=94-77*pool;
    const half=5+72*pool;
    const curve=2+9*pool;
    const spread=.28+.72*amount;
    const deposit=amount===0?'':keepCrystals?crystals(salt,0,0,45,9,.53,19):grains(0,0,53,8,residueColour,92);
    const content=`<g clip-path="url(#filter-paper-clip)">
      <path d="M-73 0Q0 -13 74 0L0 97Z" fill="url(#paperWet)" opacity="${amount}"/>
      <g class="funnel-liquid" opacity="${clamp(pool*14)}"><path d="M-${half} ${height}Q0 ${height+curve} ${half} ${height}L0 100Z" fill="${liquid}"/><ellipse cy="${height}" rx="${half}" ry="${curve*.56}" fill="${liquid}" stroke="#e0fbff" stroke-opacity=".58"/></g>
      <g class="filter-deposit" transform="translate(0 ${54-24*amount}) scale(${spread})" opacity="${amount}">${deposit}</g></g>`;
    const defs='<defs><clipPath id="filter-paper-clip"><path d="M-89 1Q-75 -16 -42 -19Q-2 -25 39 -19Q73 -17 89 -3L1 98Z"/></clipPath></defs>';
    const drainage=pouring?'<path class="draining-liquid" d="M396 289V315" fill="none" stroke="#c5eaf7" stroke-linecap="round" stroke-width="3"/>':'';
    return defs+stand+placed(337,298,.67,beaker(liquid,.56*drained))+
      placed(filterTarget.x,filterTarget.y,.81,funnel(content))+drainage;
  }
  function pouring(salt,residueColour,{step,amount,animation,drag,available}){
    const keepCrystals=step===11;
    const transfer=step===7;
    const targets=pourTargets[step];
    const liquid=salt.solution==='colourless'?'#a4dce580':salt.colour+'b0';
    const progress=animation?.progress??0;
    const id=animation?.target;
    const aim=targets[id];
    const full=amount/Salts.portions;
    const poured=phase(progress,.30,.59);
    const received=animation?.correct?full+poured/Salts.portions:full;
    const drain=animation?.correct?full+phase(progress,.42,.99)/Salts.portions:full;
    const spilled=animation&&!animation.correct ? .17*poured : 0;
    const stock=clamp(1-received-spilled);
    const approach=phase(progress,0,.24);
    const returning=phase(progress,.82,1);
    const tilt=phase(progress,.17,.37)*(1-returning);
    const angle=keepCrystals?40:47;
    const sourceScale=keepCrystals?.69:.75;
    const start=animation?.origin||pourSource;
    const aimX=(aim?.x??pourSource.x)-(keepCrystals?27:35);
    const aimY=(aim?.y??pourSource.y)-28;
    const lip=drag||{
      x:mix(mix(start.x,aimX,approach),pourSource.x,returning),
      y:mix(mix(start.y,aimY,approach),pourSource.y,returning)
    };
    const source=keepCrystals
      ? placed(-122,7,1,dish(liquid,stock>0?crystals(salt,0,4,63,7,.62,Math.ceil(26*stock)):'',stock))
      : placed(-179,-4,1,beaker(liquid,.56*stock,!transfer&&stock>0?grains(87,153,47*stock,4,residueColour,Math.ceil(72*stock)):''));
    const handle=keepCrystals?'<rect x="-205" y="-22" width="206" height="70" rx="14"/>':'<rect x="-173" y="-7" width="175" height="158" rx="12"/>';
    const jet=aim&&progress>.30&&progress<.63;
    const control=aim?{x:aim.x-12,y:aim.y-27}:null;
    const end=aim?{x:aim.x,y:aim.y+14}:null;
    const trajectory=jet?`M${lip.x} ${lip.y} Q${control.x} ${control.y} ${end.x} ${end.y}`:'';
    const stream=jet?`<path class="pour-stream" d="${trajectory}" fill="none" stroke="${liquid}" stroke-width="${keepCrystals?9:7}" stroke-linecap="round"/>
      ${transfer||keepCrystals?'':`<path class="suspended-solids" d="${trajectory}" fill="none" stroke="${residueColour}" stroke-width="2.6" stroke-linecap="round"/>`}`:'';
    const travelling=keepCrystals&&aim
      ? repeat(9,i=>{
          const t=(progress-.30-.023*i)/.15;
          if(t<=0||t>=1)return '';
          const x=(1-t)**2*lip.x+2*t*(1-t)*control.x+t*t*end.x;
          const y=(1-t)**2*lip.y+2*t*(1-t)*control.y+t*t*(end.y+28);
          const offset=(i%3-1)*7*Math.sin(Math.PI*t);
          const opacity=clamp(t*12)*clamp((1-t)*13);
          return `<g class="pour-crystal" transform="translate(${x+offset} ${y}) rotate(${i*37+t*155})" opacity="${opacity}">
            <path d="M-5 -1L-2 -4 5 -3 7 1 2 4 -4 3Z" fill="${salt.colour}" stroke="#eefaff" stroke-width="1"/>
            <path d="M-2 -4L5 -3 2 1 -4 0Z" fill="#fff" opacity=".58"/></g>`;
        })
      :'';
    let art=transfer?'':filtration(salt,residueColour,keepCrystals,received,drain,animation?.correct&&progress>.42&&progress<.99);
    for(const [target,spot] of Object.entries(targets)){
      switch(target){
        case 'cylinder':
          art+=placed(spot.x,spot.y+81,1.32,measuringCylinder(liquid,target===id?spilled:0));
          break;
        case 'dish':
        case 'basin':{
          const level=target==='dish'?received:spilled;
          const particles=target==='basin'&&level>0?`<g opacity="${poured}">${grains(0,8,35,4,residueColour,35)}</g>`:'';
          art+=placed(spot.x,spot.y+8,.88,dish(liquid,particles,level));
          break;
        }
        case 'flask':
          art+=placed(spot.x,spot.y+62,1.13,conicalFlask(liquid,target===id?spilled:0));
          break;
      }
      const enabled=available.includes(target);
      art+=`<g class="funnel-target ${drag?.target===target?'is-over':''}" data-pour-target="${target}">${enabled?`<ellipse cx="${spot.x}" cy="${spot.y}" rx="${spot.rx}" ry="${spot.ry}"/>`:''}
        ${!keepCrystals||enabled?`<text x="${spot.x}" y="${spot.y-spot.ry-15}" text-anchor="middle" fill="#bceafa" font-size="16">${spot.label}</text>`:''}</g>`;
    }
    if(!transfer&&received>0){
      art+=`<g font-size="16" text-anchor="middle"><text x="396" y="401" fill="#b4e4f8">${keepCrystals?'Mother liquor':'Clear filtrate'}</text></g>`;
    }
    return art+`<g class="${available.length?'pour-vessel':''}" transform="translate(${lip.x} ${lip.y}) rotate(${angle*tilt}) scale(${sourceScale})">${source}${available.length?handle:''}</g>`+stream+travelling;
  }
  function measuringCylinder(colour,level=0){
    const surface=44-100*level;
    return `<path d="M-14 -61Q0 -66 14 -61L13 45Q0 55 -13 45Z" ${glass}/>
      ${level>0?`<path d="M-12 ${surface}Q0 ${surface+6} 12 ${surface}V43Q0 51 -12 43Z" fill="${colour}"/>`:''}
      <ellipse cy="-61" rx="14" ry="3" ${glass}/><path d="M-25 50l22 -6 26 5 -1 7 -25 4 -22 -5Z" fill="#829cac" stroke="#b9d6e5"/>${repeat(13,i=>`<path d="M-12 ${-50+i*7}h${i%2?6:11}" stroke="#dcebf1"/>`)}`;
  }
  function conicalFlask(colour,level=0){
    const surface=46-96*level,half=36-39*level;
    return `<path d="M-13 -55L-13 -16 -44 41Q-51 54 -29 58Q5 64 36 56Q48 53 42 39L13 -18 13 -55Z" ${glass}/>
      ${level>0?`<path d="M-${half} ${surface}Q0 ${surface+9} ${half} ${surface}L41 49Q42 59 0 59Q-42 58 -40 49Z" fill="${colour}"/>`:''}
      <ellipse cy="-55" rx="14" ry="3" ${glass}/><path d="M-8 -46v30l-26 55M-31 47Q0 55 35 46" stroke="#daedf4" fill="none" opacity=".55" stroke-width="2"/>`;
  }
  function growingCrystals(salt,heated,cooled){
    const edge=.55*Math.sqrt(heated)+.27*cooled;
    const growth=(wait,max)=>max*phase(cooled,wait,1);
    return `<g class="growing-crystals">
      ${edge>0?crystals(salt,-49,-1,12,3,edge,9)+crystals(salt,48,0,12,4,edge*.76,6):''}
      ${cooled>.08?crystals(salt,-13,3,19,7,growth(.08,.68),8):''}
      ${cooled>.23?crystals(salt,27,1,20,6,growth(.23,.7),8):''}
      ${cooled>.36?crystals(salt,2,7,36,2,growth(.36,.52),8):''}
    </g>`;
  }
  const hotplate='<rect x="-56" y="24" width="112" height="25" rx="6" fill="#697d85" stroke="#b5c7ce"/><ellipse cy="24" rx="55" ry="7" fill="#3a4750" stroke="#8a9ba3"/><circle cx="33" cy="38" r="6" fill="#24343d" stroke="#b7c7ce"/><circle cx="-37" cy="37" r="2" fill="#ffaf66"/>';
  const oven='<rect x="-53" y="-54" width="106" height="108" rx="4" fill="url(#steel)" stroke="#b2c0c6"/><rect x="-46" y="-36" width="91" height="81" rx="4" fill="#344752"/><rect x="-40" y="-31" width="73" height="68" fill="#28393d" stroke="#6a7d84"/><path d="M-34 5h60m-60 15h60" stroke="#8d9b9e"/><rect x="36" y="-19" width="5" height="36" rx="2" fill="#bac8ce"/><circle cx="32" cy="-45" r="4" fill="#ffad6a"/><rect x="-39" y="-48" width="27" height="6" fill="#27352d"/>';
  const burner='<path d="M-40 49Q0 42 40 49L43 54Q0 64 -43 54Z" fill="#375564" stroke="#879aa0"/><rect x="-8" y="5" width="16" height="45" fill="url(#steel)"/><path d="M0 -32Q-17 -3 -8 7Q2 15 8 6Q12 -4 0 -32Z" fill="#58cfff"/><path d="M0 -12L6 7H-6Z" fill="#226ea6"/><path d="M-42 -36l-13 69m95 -69 13 69" stroke="#9fabb1" stroke-width="3"/>';
  function waterBath(colour, contents, level=1) {
    return placed(0,42,1.63,hotplate)+placed(-81,-69,.93,beaker('#83cae265',.66))+placed(0,-62,.86,dish(colour,contents,level));
  }
  const equipment={
    cylinder:measuringCylinder(),flask:conicalFlask(),oven,
    dish:placed(0,0,.51,dish('#c9cfc8')),
    bath:placed(0,0,.63,waterBath('#a7d6df')),
    flame:burner+placed(0,-50,.43,dish('#afd4df')),
    filter:placed(0,-49,.52,funnel()),
    filtercrystals:placed(0,-49,.52,funnel()),
    basin:placed(0,-5,.51,dish('#a7d6df','',0)),
    evaporate:placed(0,-5,.51,dish('#a7d6df')),
    decant:`<g transform="rotate(24)">${placed(-46,-57,.5,beaker('#a8dce666',.42))}</g>`
  };
  function picture(id) {
    if(!equipment[id]) return '';
    return `<svg class="equipment-image" viewBox="-74 -73 148 146" aria-hidden="true"><ellipse cy="59" rx="52" ry="6" fill="#070f14" opacity=".42"/>${equipment[id]}</svg>`;
  }
  function reaction(state,colour,liquid,motion,fizz) {
    const pending=state.spoons>state.stirred;
    const excess=state.stirred>=4;
    const settled=pending||excess?grains(87,153,excess?54:31,4,colour,excess?133:66):'';
    const sediment=motion==='spoon'&&!excess?`<g class="settling-grains">${settled}</g>`:settled;
    const scoop=`<g class="${motion==='spoon'?'tipping-scoop':''}"><path d="M-145 -30Q-151 -33 -143 -39L-27 -14Q-14 -13 -8 -17L11 -18Q28 -17 27 -7Q23 8 1 9L-27 -4Z" fill="url(#steel)" stroke="#a7b8be"/><path d="M-15 -9Q0 -13 22 -12Q23 0 8 3Z" fill="#728895"/><g class="${motion==='spoon'?'scoop-load':''}">${grains(4,-11,17,4,colour,38)}</g></g>`;
    const falling=motion==='spoon'?repeat(27,i=>`<circle class="falling-grain" style="--drift:${(i*7)%23-11}px;animation-delay:${.46+(i%9)*.031}s" cx="${367+(i%7)*2}" cy="151" r="${1.5+i%3}" fill="${colour}" stroke="#a2b7c0" stroke-width=".35"/>`):'';
    const stirring=motion==='stir'||motion==='mix';
    const rod=`<g clip-path="url(#rod-passage)"><g class="glass-rod ${stirring?'moving-rod':''}">
      <path d="M454 73L378 302" stroke="#acc9da" stroke-width="8" stroke-linecap="round" opacity=".8"/><path d="M452 75L377 300" stroke="#e8fbff" stroke-width="2" stroke-linecap="round"/>
      </g></g>`;
    const front='<path d="M296 156Q376 178 475 159" fill="none" stroke="#d9eff4" stroke-width="2"/>';
    const cloud=motion==='mix'?`<g clip-path="url(#liquid-window)"><g class="mix-cloud">${grains(389,300,42,7,colour,76)}</g></g>`:'';
    const ripples=stirring?'<g class="mix-ripples" fill="none" stroke="#ddf9ff"><ellipse cx="390" cy="247" rx="53" ry="6"/><ellipse cx="390" cy="247" rx="75" ry="8"/></g>':'';
    const bubbles=fizz?`<g class="effervescence" clip-path="url(#liquid-window)">${repeat(17,i=>`<circle class="reaction-bubble" style="animation-delay:-${(i*.17).toFixed(2)}s" cx="${328+(i*31)%119}" cy="${270+(i*11)%49}" r="${1.5+i%4}" fill="#dfffff38" stroke="#d5faff" stroke-width="1"/>`)}</g>`:'';
    return `<defs><clipPath id="rod-passage"><path d="M275 35H520V154L473 160L464 311Q388 330 309 310L298 161L275 154Z"/></clipPath><clipPath id="liquid-window"><path d="M305 245Q388 229 472 245L467 316Q388 332 310 316Z"/></clipPath></defs>
      ${placed(294,146,1.08,beaker(liquid,.51,sediment))}${cloud}${rod}${front}${ripples}${bubbles}
      <g transform="translate(263 101)">${scoop}</g>${falling}`;
  }
  function collected(salt, progress){
    const paper='M193 250L397 141 599 217 399 337Z';
    const absorbed=phase(progress,.27,.61);
    const approach=phase(progress,0,.27);
    const lift=phase(progress,.64,1);
    const moving=progress>0&&progress<1;
    const wetPatch=(moisture,colour,className)=>`<g class="${className}" opacity="${moisture}">
      <ellipse cx="395" cy="231" rx="${45+55*moisture}" ry="${14+25*moisture}" fill="url(#paperWet)"/>
      <ellipse cx="395" cy="231" rx="${38+46*moisture}" ry="${13+19*moisture}" fill="${colour}" opacity=".37"/></g>`;
    const solution=salt.solution==='colourless'?'#72a8bc':salt.colour;
    return `<ellipse cx="396" cy="284" rx="185" ry="45" fill="#051522" opacity=".5"/>
      <path d="${paper}" fill="url(#paper)" stroke="#edf0e8" stroke-width="2"/>
      ${wetPatch(1-absorbed,solution,'lower-paper-moisture')}
      <g class="blot-crystals">${crystals(salt,395,232,102,32,1.12,29)}</g>
      ${moving?`<g class="top-filter-paper" transform="translate(${mix(125,0,approach)+490*lift} ${mix(-108,-7,approach)-125*lift})">
        <path d="${paper}" fill="url(#paper)" stroke="#eff9f9" stroke-width="2"/>
        ${wetPatch(absorbed,solution,'upper-paper-moisture')}
        <path d="M194 250L399 337 598 217" stroke="#fff" stroke-opacity=".65" fill="none"/>
      </g>`:''}`;
  }
  return {materials,placed,grains,beaker,dish,pouring,pourSource,pourTargets,crystals,growingCrystals,picture,waterBath,reaction,collected};
})();
