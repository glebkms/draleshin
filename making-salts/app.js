const $=selector=>document.querySelector(selector);
const E=Salts;
const storageKey='salts-quiz-v3';
let s=null;
let storageOK=true;
try{s=E.restore(JSON.parse(localStorage.getItem(storageKey)))}catch{}
function save(){
  try{
    if(s)localStorage.setItem(storageKey,JSON.stringify(s));
    else localStorage.removeItem(storageKey);
  }catch{storageOK=false}
}

$('#lab-materials').innerHTML=LabArt.materials;
let benchMotion='';
let fizzTimer;
let fizzStartTimer;
let sceneStep=null;
let pourDrag=null;
let pourAnimation=null;
let pourFrame=0;
let heatFrame=0;
let heatHeld=false;
let heatUntil=0;
let processFrame=0;
let processProgress=null;
const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');
const currentSalt=()=>E.salts.find(salt=>salt.id===s.salt);
const transfer=()=>E.transfers[s?.step];
function availableTargets(){
  const options=transfer();
  if(!options||E.transferred(s))return [];
  return s.resolved?[options.correct]:options.targets;
}
function fizzing(){
  return s.step===3&&Date.now()<(s.fizzUntil||0);
}
function scheduleFizzEnd(){
  clearTimeout(fizzTimer);
  clearTimeout(fizzStartTimer);
  if(!fizzing())return;
  const wait=Math.max(0,(s.fizzSince||0)-Date.now());
  if(wait)fizzStartTimer=setTimeout(()=>{
    if(s?.step===3)setObservation(reactionObservation(currentSalt()));
  },wait+10);
  fizzTimer=setTimeout(()=>{
    if(s?.step!==3)return;
    $('#scene .effervescence')?.remove();
    setObservation(reactionObservation(currentSalt()));
  },Math.max(0,s.fizzUntil-Date.now())+25);
}
const crystal = salt => `<svg class="crystalicon" viewBox="-64 -46 128 92" aria-hidden="true">${LabArt.crystals(salt,0,0,30,12,.95,15)}</svg>`;
$('#salts').innerHTML=E.salts.map(d=>`<button class="salt" data-salt="${d.id}">${crystal(d)}<span class="formula">${d.formula}</span><span>${d.name}</span><small>${d.crystal[0].toUpperCase()+d.crystal.slice(1)} hydrated crystals</small></button>`).join('');
function details(){let d=E.salts.find(d=>d.id===s.salt);let other=d.oxide==='CuO'?'MgO':'CuO';let otherName=other==='MgO'?'Magnesium oxide, MgO':'Copper(II) oxide, CuO';return [
{q:`Which acid will make ${d.name.replace(/^./,c=>c.toLowerCase())}?`,context:'Goggles on. Choose the dilute acid that supplies the correct negative ion.',choices:[['hydrochloric','Hydrochloric acid, HCl'],['sulfuric','Sulfuric acid, H₂SO₄'],['nitric','Nitric acid, HNO₃']]},
{q:'How should you heat the acid?',context:'You have measured dilute acid into a beaker. Decide how far to heat it.',choices:[['boil','Boil the acid vigorously'],['warm','Warm gently to about 50 °C'],['cold','Do not warm it at all']]},
{q:'Which base should you use?',context:'Choose an insoluble oxide or carbonate containing the required metal.',choices:[[other,otherName],['alkali','Sodium hydroxide solution, NaOH(aq)'],[d.oxide,`${d.metal[0].toUpperCase()+d.metal.slice(1)} oxide, ${d.oxide}`],[d.carbonate,`${d.metal[0].toUpperCase()+d.metal.slice(1)} carbonate, ${d.carbonate}`],['metal','The metal itself']]},
{q:'Have you added enough base?',context:'Add small spoonfuls and stir after each one. Judge the reaction from what remains after stirring.',choices:[['enough','Yes — stop adding base'],['more','No — add more base']]},
{q:'Build the balanced chemical equation',context:'Build a balanced equation with coefficients and state symbols.',choices:[]},
{q:'How will you separate the mixture?',context:'Drag the beaker to the apparatus you would use. Pour one portion at a time, or use the choices below.',choices:[['decant','Pour off the top layer only'],['filter','Pour through filter paper in a funnel'],['basin','Pour straight into the evaporating basin']]},
{q:'Which fraction do you keep?',context:'Look at the filter paper and the liquid collected underneath.',choices:[['solid','Keep the solid residue on the paper'],['liquid','Keep the liquid filtrate in the beaker']]},
{q:'Where should the filtrate go?',context:'Drag the beaker to one of the three vessels, or use a choice below to pour into it.',choices:[['cylinder','A measuring cylinder'],['dish','An evaporating dish'],['flask','A conical flask']]},
{q:'How should you evaporate the water?',context:'Choose a controlled, gentle way to heat the solution in this practical.',choices:[['flame','Strong direct heating over a flame'],['oven','Place the dish in a very hot oven'],['bath','Heat the dish over a hot water bath']]},
{q:'When should you stop heating?',context:'Press and hold Continue heating or tap it for a short burst. Watch the solution level and the crystals starting to grow.',choices:[['stop','Stop now and remove the dish from heat']]},
{q:'How will you grow the crystals?',context:'Heating has stopped at the crystallisation point.',choices:[['water','Add plenty of cold water'],['cool','Leave to cool slowly and undisturbed'],['stirhard','Stir vigorously while heating']]},
{q:'How will you collect the crystals?',context:'Choose which fraction to collect. Drag the dish to the funnel or use the pour button to transfer it in portions.',choices:[['keepliquid','Filter, then keep the liquid'],['filtercrystals','Filter, then keep the solid crystals'],['boil','Boil away all remaining water']]},
{q:'How will you remove surface solution?',context:'Your crystals are wet after filtration.',choices:[['pat','Gently pat between clean filter papers'],['flame','Heat strongly over a flame'],['rinse','Rinse with a large volume of water']]},
{q:'How should drying finish?',context:'You want dry hydrated crystals, with no solution on their surface.',choices:[['heatstrong','Heat strongly until completely anhydrous'],['dry','Leave at room temperature in a suitable dry place or desiccator'],['wet','Seal the wet crystals in a damp container']]}
][Math.min(s.step,13)]}
function action(id){
  if(pourAnimation||processFrame)return;
  if(availableTargets().includes(id)){pour(id);return}
  if(s.resolved)return;
  if(s.step===9&&id==='stop')cancelHeat();
  if(s.step===3&&id==='more'&&s.stirred<4){
    s.notice='Continue adding small portions, stirring after each spoonful. This action does not spend an attempt.';
    s.outcome='info';
    save();
    render();
    return;
  }
  const previous=s;
  s=E.answer(s,id);
  if(id==='spoon'&&s.spoons>previous.spoons){
    benchMotion='spoon';
    if(s.base===currentSalt().carbonate&&s.spoons<=4){
      s.fizzSince=Date.now()+560;
      s.fizzUntil=s.fizzSince+(s.spoons===4?1250:2600);
      scheduleFizzEnd();
    }
  }
  if(id==='stir'&&s.step===3)benchMotion=previous.spoons>previous.stirred||previous.stirred>=4?'mix':'stir';
  s.selected=id;
  save();
  if([10,12].includes(s.step)&&s.resolved&&!reducedMotion.matches){animateProcess(s.step);return}
  render();
  const control=document.getElementById(id)||(id==='restore-heat'?$('#evaporate'):null);
  control?.focus({preventScroll:true});
  if(s.resolved&&E.transferred(s))$('#feedback').focus({preventScroll:true});
}
function render(){
  const active=!!s;
  const done=active&&s.step>=E.titles.length;
  const changed=sceneStep!==(active?s.step:null);
  const oldScene=changed&&sceneStep!==null?$('#scene').cloneNode(true):null;
  sceneStep=active?s.step:null;
  $('#chooser').hidden=active;
  $('#practical').hidden=!active||done;
  $('#results').hidden=!done;
  $('#score').textContent=`${active?E.score(s):0} / ${E.total}`;
  $('#target').textContent=active?currentSalt().name:'Choose your salt';
  $('#progressText').textContent=active?`${s.records.length} / ${E.titles.length} steps complete`:'Ready to begin';
  $('#progress').style.width=(active?s.records.length/E.titles.length*100:0)+'%';
  if(!active||done){
    if(done)results();
    if(changed)fadeIn(active?$('#results'):$('#chooser'));
    return;
  }
  const salt=currentSalt();
  const question=details();
  $('#stageNumber').textContent=`Step ${s.step+1} of ${E.titles.length}`;
  $('#stageTitle').textContent=E.titles[s.step];
  const available=2-s.mistakes;
  $('#attempt').textContent=s.resolved?`${s.records.at(-1).points} / 2 marks earned`:`${available} ${available===1?'mark':'marks'} available`;
  $('#question').textContent=question.q;
  $('#context').textContent=question.context;
  $('#choices').innerHTML=question.choices.map(([id,title],i)=>{
    const selected=s.selected===id?(s.outcome==='correct'?'right':['wrong','revealed'].includes(s.outcome)?'wrong':''):'';
    return `<button data-answer="${id}" ${s.resolved?'disabled':''} class="${selected}"><span class="letter" aria-hidden="true">${String.fromCharCode(65+i)}</span>${LabArt.picture(id)}<span>${title}</span></button>`;
  }).join('');
  document.querySelectorAll('[data-answer]').forEach(button=>button.onclick=()=>action(button.dataset.answer));
  renderFeedback();
  $('#next').hidden=!s.resolved||!E.transferred(s)||(processProgress!==null&&processProgress<1);
  $('#next').textContent=s.step===13?'See my final score':'Continue practical';
  renderBenchControls();
  $('#recordCount').textContent=`(${s.records.length} completed)`;
  $('#records').replaceChildren(...s.records.map(record=>{
    const item=document.createElement('li');
    const title=document.createElement('b');
    title.textContent=record.title;
    const mark=document.createElement('span');
    mark.className='recordmark';
    mark.textContent=record.points+'/2';
    const feedback=document.createElement('p');
    feedback.textContent=record.feedback;
    item.append(title,mark,feedback);
    return item;
  }));
  if(s.step===4)equationBuilder(salt);
  draw(salt);
  benchMotion='';
  if(changed){
    crossfadeBench(oldScene);
    fadeIn($('.question-card'));
  }
  if(!storageOK)$('#context').textContent+=' Browser storage is unavailable. Keep this tab open and export your result.';
}
function renderFeedback(){
  const box=$('#feedback');
  box.className=s.outcome;
  box.replaceChildren();
  if(!s.notice)return;
  if(!['correct','wrong','revealed'].includes(s.outcome)){box.textContent=s.notice;return}
  const [strength,revision]=E.stepFeedback[s.step];
  const list=document.createElement('ul');
  list.className='step-feedback';
  function add(label,text,tone){
    const item=document.createElement('li');
    const heading=document.createElement('strong');
    heading.className=tone;
    heading.textContent=label;
    item.append(heading,' '+text);
    list.append(item);
  }
  if(s.outcome==='correct')add(strength,'','feedback-good');
  else{
    const issue=s.issue||s.notice;
    const end=issue.indexOf('. ');
    add(s.outcome==='revealed'?'Answer shown.':'Try again.',end===-1?issue:issue.slice(0,end+1),'feedback-revise');
  }
  if(s.mistakes)add('Revise.',revision,'feedback-revise');
  box.append(list);
}
function fadeIn(element){
  if(reducedMotion.matches)return;
  element.animate([{opacity:.45,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:270,easing:'ease-out'});
}
function crossfadeBench(previous){
  if(reducedMotion.matches)return;
  if(!previous){fadeIn($('#bench'));return}
  previous.removeAttribute('id');
  previous.setAttribute('aria-hidden','true');
  previous.classList.add('previous-scene');
  previous.querySelectorAll('[id]').forEach(element=>{
    const id=element.id;
    element.id='previous-'+id;
    for(const attribute of ['clip-path','fill']){
      previous.querySelectorAll(`[${attribute}="url(#${id})"]`).forEach(clipped=>clipped.setAttribute(attribute,`url(#previous-${id})`));
    }
  });
  $('#bench .previous-scene')?.remove();
  $('#bench').append(previous);
  previous.animate([{opacity:1},{opacity:0}],{duration:290,easing:'ease-in-out'}).finished.then(()=>previous.remove());
}
function renderBenchControls(){
  const bench=$('#benchControls');
  const physical=$('#physical');
  const isMixing=s.step===3&&!s.resolved;
  const isHeating=s.step===9&&!s.resolved;
  const isPouring=!!transfer()&&!E.transferred(s);
  const target=transfer()?.correct;
  const showPourFallback=isPouring&&(s.step===11||s.resolved);
  bench.innerHTML=isMixing
    ?'<button class="bench-button spoon-control" id="spoon">Add one spoonful</button><button class="bench-button stir-control" id="stir">Stir</button>'
    :isHeating
      ?s.heat===E.heatTime?'<button class="bench-button heat-control" id="restore-heat">Restore sample</button>'
        :'<button class="bench-button heat-control" id="evaporate">Continue heating</button>'
      :showPourFallback?'<button class="bench-button pour-control" id="pour">Pour one portion</button>':'';
  physical.innerHTML=isMixing?`<p>Small portions added: ${s.spoons} · portions stirred: ${s.stirred}</p>`:
    isPouring?`<p>Portions transferred: ${s.poured[transfer().index]} of ${E.portions}</p>`:'';
  for(const id of ['spoon','stir','restore-heat']){
    const button=document.getElementById(id);
    if(button)button.onclick=()=>action(id);
  }
  if($('#pour'))$('#pour').onclick=()=>pour(target);
  if($('#evaporate'))bindHeating($('#evaporate'));
}
const heatPulse=480;
function bindHeating(button){
  const end=()=>{
    if(heatHeld)heatUntil=Math.max(heatUntil,performance.now());
    heatHeld=false;
  };
  button.onpointerdown=event=>{
    if(event.button!==0||!event.isPrimary)return;
    button.setPointerCapture(event.pointerId);
    heatHeld=true;
    startHeating();
  };
  button.onpointerup=end;
  button.onpointercancel=end;
  button.onlostpointercapture=end;
  button.onkeydown=event=>{
    if(!['Enter',' '].includes(event.key))return;
    event.preventDefault();
    if(event.repeat)return;
    heatHeld=true;
    startHeating();
  };
  button.onkeyup=event=>{
    if(!['Enter',' '].includes(event.key))return;
    event.preventDefault();
    end();
  };
  button.onblur=end;
  button.onclick=event=>{if(event.detail===0)startHeating()};
}
function startHeating(){
  if(!s||s.step!==9||s.resolved||s.heat===E.heatTime)return;
  const now=performance.now();
  heatUntil=Math.max(now,heatUntil)+heatPulse;
  if(heatFrame)return;
  let previous=now;
  let drawn=now;
  function update(at){
    heatFrame=0;
    const end=heatHeld?at:Math.min(at,heatUntil);
    const elapsed=Math.max(0,end-previous);
    previous=at;
    s=E.answer(s,'evaporate',elapsed);
    if(s.heat===E.heatTime){
      cancelHeat();
      save();
      render();
      ($('#restore-heat')||$('#feedback')).focus({preventScroll:true});
      return;
    }
    const running=heatHeld||at<heatUntil;
    if(at-drawn>30||!running){
      draw(currentSalt());
      drawn=at;
    }
    if(running)heatFrame=requestAnimationFrame(update);
    else save();
  }
  heatFrame=requestAnimationFrame(update);
}
function cancelHeat(){
  cancelAnimationFrame(heatFrame);
  heatFrame=0;
  heatUntil=0;
  heatHeld=false;
}
function animateProcess(step){
  const duration=step===10?3000:2800;
  const start=performance.now();
  processProgress=0;
  render();
  let drawn=start;
  function frame(now){
    if(!s||s.step!==step)return;
    processProgress=Math.min(1,(now-start)/duration);
    if(processProgress===1){
      processFrame=0;
      render();
      $('#feedback').focus({preventScroll:true});
      return;
    }
    if(now-drawn>35){
      draw(currentSalt());
      drawn=now;
    }
    processFrame=requestAnimationFrame(frame);
  }
  processFrame=requestAnimationFrame(frame);
}
function equationBuilder(salt,focusId){
  const tokens=[...new Set([
    salt.oxide+'(s)',salt.carbonate+'(s)','H₂SO₄(aq)','HCl(aq)','HNO₃(aq)',
    salt.formula+'(aq)',salt.formula+'(s)','H₂O(l)','CO₂(g)','H₂(g)'
  ])];
  const builder=document.createElement('div');
  builder.className='builder';
  const label=(term,count)=>count>1?count+term:term;
  const disabled=s.resolved?'disabled':'';
  builder.innerHTML=`
    <p class="muted" id="equation-instructions">Drag a formula into a box. Drag in another copy to increase its coefficient, or drag a tile outside both boxes to remove it.</p>
    <div class="equation-sides" aria-label="Chemical equation">${s.equation.map((side,i)=>{
      const name=i===0?'Reactants':'Products';
      const counts=new Map();
      side.forEach(term=>counts.set(term,(counts.get(term)||0)+1));
      const tiles=Array.from(counts,([term,count],index)=>`<button type="button" class="placed-tile" id="term-${i}-${index}" data-side="${i}" data-formula="${term}" aria-keyshortcuts="ArrowLeft ArrowRight Delete" aria-label="${label(term,count)}, drag to move or remove" ${disabled}>${label(term,count)}</button>`).join('<span class="equation-plus" aria-hidden="true">+</span>');
      return `<section class="equation-side" data-equation-side="${i}" aria-label="${name}"><h3>${name}</h3><div class="side-terms">${tiles||'<span class="empty-side">Drop formulae here</span>'}</div></section>`;
    }).join('<span class="equation-arrow" aria-label="produces">→</span>')}</div>
    <div class="tilebank" aria-label="Available formulae">${tokens.map((term,i)=>`<button type="button" data-formula="${term}" id="bank-${i}" aria-keyshortcuts="ArrowLeft ArrowRight" aria-describedby="equation-keyboard" ${disabled}>${term}</button>`).join('')}</div>
    <p class="muted equation-keyboard" id="equation-keyboard">Keyboard: focus a tile and press ← for Reactants or → for Products. Press Delete to remove a placed tile.</p>
    <button id="checkEquation" class="primary" ${disabled}>Check equation</button>`;
  $('#choices').replaceChildren(builder);
  if(focusId)document.getElementById(focusId)?.focus({preventScroll:true});
  if(s.resolved)return;
  function placeTile(button,to){
    const from=button.dataset.side===undefined?null:Number(button.dataset.side);
    if(from===to)return;
    const term=button.dataset.formula;
    const copies=from===null?[term]:s.equation[from].filter(formula=>formula===term);
    if(from!==null)s.equation[from]=s.equation[from].filter(formula=>formula!==term);
    if(to!==null)s.equation[to].push(...copies);
    const group=to===null?null:[...new Set(s.equation[to])].indexOf(term);
    const focus=from===null?button.id:to===null?'bank-'+tokens.indexOf(term):`term-${to}-${group}`;
    save();
    equationBuilder(salt,focus);
  }
  builder.querySelectorAll('[data-formula]').forEach(button=>{
    const boxAt=point=>document.elementFromPoint(point.clientX,point.clientY)?.closest('[data-equation-side]');
    let ghost;
    let hover;
    button.onkeydown=event=>{
      if(!['ArrowLeft','ArrowRight','Delete','Backspace'].includes(event.key))return;
      event.preventDefault();
      if(event.repeat)return;
      placeTile(button,event.key==='ArrowLeft'?0:event.key==='ArrowRight'?1:null);
    };
    button.onpointerdown=event=>trackDrag(event,button,{
      move(point){
        if(!ghost){
          ghost=document.createElement('span');
          ghost.className='tile-ghost';
          ghost.textContent=button.textContent;
          document.body.append(ghost);
        }
        ghost.style.left=point.clientX+'px';
        ghost.style.top=point.clientY+'px';
        hover?.classList.remove('drop-over');
        hover=boxAt(point);
        hover?.classList.add('drop-over');
      },
      end(point,dragged){
        ghost?.remove();
        ghost=null;
        hover?.classList.remove('drop-over');
        if(!dragged||!point)return;
        const box=boxAt(point);
        placeTile(button,box?Number(box.dataset.equationSide):null);
      }
    });
  });
  $('#checkEquation').onclick=()=>action('equation');
}
function trackDrag(event,element,handlers){
  if(event.button!==0||!event.isPrimary)return;
  const {clientX,clientY,pointerId}=event;
  let dragged=false;
  element.setPointerCapture(pointerId);
  function move(point){
    if(point.pointerId!==pointerId)return;
    dragged||=Math.hypot(point.clientX-clientX,point.clientY-clientY)>5;
    if(dragged)handlers.move(point);
  }
  function finish(point){
    if(point.pointerId!==pointerId)return;
    element.removeEventListener('pointermove',move);
    element.removeEventListener('pointerup',finish);
    element.removeEventListener('pointercancel',finish);
    element.removeEventListener('lostpointercapture',finish);
    handlers.end(point.type==='pointerup'?point:null,dragged);
  }
  element.addEventListener('pointermove',move);
  element.addEventListener('pointerup',finish);
  element.addEventListener('pointercancel',finish);
  element.addEventListener('lostpointercapture',finish);
}
function scenePoint(event){
  const scene=$('#scene');
  return new DOMPoint(event.clientX,event.clientY).matrixTransform(scene.getScreenCTM().inverse());
}
$('#scene').addEventListener('pointerdown',event=>{
  if(!event.target.closest('.pour-vessel')||!s||pourAnimation||!availableTargets().length)return;
  event.preventDefault();
  const start=scenePoint(event);
  const source=LabArt.pourSource;
  const targets=LabArt.pourTargets[s.step];
  const choices=availableTargets();
  const step=s.step;
  function vesselPosition(point){
    const here=scenePoint(point);
    const x=source.x+here.x-start.x;
    const y=source.y+here.y-start.y;
    const inside=(px,py)=>choices.find(key=>{
      const target=targets[key];
      return ((px-target.x)/target.rx)**2+((py-target.y)/target.ry)**2<=1;
    });
    return {x,y,target:inside(here.x,here.y)||inside(x,y)};
  }
  trackDrag(event,$('#scene'),{
    move(point){
      if(s?.step!==step)return;
      pourDrag=vesselPosition(point);
      draw(currentSalt());
    },
    end(point,dragged){
      if(s?.step!==step)return;
      const origin=point&&dragged?vesselPosition(point):null;
      pourDrag=null;
      if(origin?.target)pour(origin.target,origin);
      else draw(currentSalt());
    }
  });
});
function pour(target,origin){
  if(pourAnimation||!availableTargets().includes(target))return;
  const step=s.step;
  const duration=target===transfer().correct?(step===7?1750:2350):1450;
  const start=performance.now();
  let frameTime=0;
  const focused=document.activeElement;
  const focusSelector=focused.id===''&&focused.dataset.answer
    ?`[data-answer="${focused.dataset.answer}"]`
    :focused.id==='pour'?'#pour':null;
  pourAnimation={progress:0,target,origin,correct:target===transfer().correct};
  $('#benchControls').querySelectorAll('button').forEach(button=>button.disabled=true);
  $('#choices').querySelectorAll('button').forEach(button=>button.disabled=true);
  function finish(){
    pourAnimation=null;
    pourFrame=0;
    s=E.answer(s,'pour:'+target);
    s.selected=target;
    save();
    render();
    const focus=focusSelector&&$(focusSelector);
    if(focus&&!focus.disabled)focus.focus({preventScroll:true});
    else if(s.resolved||s.outcome==='wrong')$('#feedback').focus({preventScroll:true});
  }
  if(reducedMotion.matches){finish();return}
  function frame(now){
    if(s?.step!==step)return;
    const progress=(now-start)/duration;
    if(progress>=1){finish();return}
    if(now-frameTime>=31){
      pourAnimation.progress=progress;
      draw(currentSalt());
      frameTime=now;
    }
    pourFrame=requestAnimationFrame(frame);
  }
  pourFrame=requestAnimationFrame(frame);
}
function reactionObservation(salt){
  const carbonate=s.base===salt.carbonate;
  const solidName=carbonate?salt.carbonateColour:salt.solid;
  const colour=solidName[0].toUpperCase()+solidName.slice(1);
  const pending=s.spoons>s.stirred;
  const excess=s.stirred>=4;
  let observation='Warm dilute acid, ready for the first small spoonful.';
  if(pending)observation=`${colour} powder enters the liquid. Stir before judging whether it reacts.`;
  else if(excess)observation=`${colour} solid remains after stirring, beneath the ${salt.solution} solution.`;
  else if(s.spoons)observation=`The portion dissolves completely. ${salt.solution[0].toUpperCase()+salt.solution.slice(1)} solution with no solid remaining.`;
  if(carbonate&&s.spoons>0){
    if(fizzing()&&Date.now()>=(s.fizzSince||0))observation+=' Carbon dioxide bubbles are rising.';
    else if(!fizzing())observation+=' Fizzing has stopped.';
  }
  return observation;
}
function setObservation(text){
  $('#scene').setAttribute('aria-label',text);
  if($('#observation').textContent===text)return;
  $('#observation').textContent=text;
}
function draw(salt) {
  // The equation step shares the preceding reaction scene.
  const stage = s.step>4 ? s.step-1 : Math.min(s.step,3);
  const done = s.resolved;
  const carbonate = s.base===salt.carbonate;
  const solidName = carbonate ? salt.carbonateColour : salt.solid;
  const solid = {green:'#3f987f',black:'#1e252c',white:'#e6eee7'}[solidName];
  const reagent = carbonate ? 'carbonate' : 'oxide';
  const colourless = '#9edfeb58';
  const liquid = salt.solution==='colourless' ? colourless : salt.colour+'ad';
  const cap = text => text[0].toUpperCase()+text.slice(1);
  const label = (x,y,text,colour='#b6d0e0',size=17) =>
    `<text x="${x}" y="${y}" fill="${colour}" font-size="${size}" text-anchor="middle">${text}</text>`;
  const steam = '<g class="steam" fill="none" stroke="#bad5df" opacity=".45" stroke-width="2"><path d="M347 159q-10-13 0-27t0-27m50 47q-10-13 0-27t0-27m50 61q-10-13 0-27t0-27"/></g>';
  function beaker(fill, level=.48, hasResidue=false) {
    const residue = hasResidue ? LabArt.grains(87,153,48,4,solid,135) : '';
    return LabArt.placed(299,172,1.11,LabArt.beaker(fill,level,residue));
  }
  const basin = (fill, crystals='', level=1) => LabArt.placed(398,256,1.4,LabArt.dish(fill,crystals,level));
  const heated=Math.min(1,Math.max(0,(s.heat-E.crystalTime+380)/(E.heatTime-E.crystalTime+380)));
  const waterFraction=s.water/20;
  function transferScene(step,amount,available=[]){
    return LabArt.pouring(salt,solid,{step,amount,available,animation:pourAnimation,drag:pourDrag});
  }
  let art='', observation='';
  switch(stage) {
    case 0: {
      const acid={sulfuric:'H₂SO₄',hydrochloric:'HCl',nitric:'HNO₃'}[salt.acid];
      art=beaker(colourless,done?.48:0)+
        '<path d="M144 172v27q-27 15-27 37v91q0 13 43 14 44-1 44-14v-91q0-23-28-37v-27Z" fill="url(#glass)" stroke="#a8c6d5" stroke-width="2"/><rect x="138" y="161" width="44" height="18" rx="3" fill="url(#steel)"/><path d="M121 250Q159 257 201 249v44q-40 10-80-1Z" fill="#c4d2ce"/>';
      art+=label(160,278,done?acid:'Acid?','#203749',17);
      observation=done?'The correct dilute acid is measured into the beaker.':'A clean beaker and a choice of dilute acids. Goggles are worn throughout.';
      break;
    }
    case 1:
      art='<rect x="265" y="354" width="267" height="34" rx="7" fill="url(#steel)" stroke="#8399a3"/><ellipse cx="398" cy="351" rx="129" ry="12" fill="#5b7079" stroke="#9eacb1"/><circle cx="495" cy="372" r="5" fill="#f9ba6d"/>'+
        beaker(colourless)+label(397,124,done?'50 °C · warm':'20 °C · room temperature','#ffcc93',21);
      observation=done?'The acid is warm. It is not boiling.':'The acid has not yet been heated. Choose a safe warming action.';
      break;
    case 2:
      art=beaker(colourless)+
        '<path d="M118 208Q155 198 197 208V325Q158 343 118 325Z" fill="url(#glass)" stroke="#a2b5c0"/><rect x="113" y="196" width="89" height="16" rx="4" fill="url(#steel)"/><path d="M119 244Q156 255 197 244V289Q158 300 119 289Z" fill="#c7d6d4"/>'+
        label(158,273,done?s.base:'Base?','#203749',19);
      observation=done?`${cap(solidName)} ${salt.metal} ${reagent} selected.`:'Select an insoluble oxide or carbonate containing the required metal.';
      break;
    case 3: {
      const fizz=fizzing();
      art=LabArt.reaction(s,solid,s.stirred?liquid:colourless,benchMotion,fizz);
      observation=reactionObservation(salt);
      break;
    }
    case 4: {
      art=transferScene(5,s.poured[0],availableTargets());
      observation=pourAnimation
        ?pourAnimation.correct?'The solid stays on the filter paper as the liquid drains into the beaker.':'Both the liquid and excess solid enter the basin.'
        :E.transferred(s)?`The filter traps wet ${solidName} ${reagent}. The ${salt.solution} filtrate collects below.`
          :'Drag the beaker over the apparatus you would use. Let each portion drain before pouring the next.';
      break;
    }
    case 5:
      art=transferScene(5,E.portions);
      observation=`The filter traps wet ${solidName} ${reagent}. The ${salt.solution} filtrate collects below.`;
      break;
    case 6:
      art=transferScene(7,s.poured[1],availableTargets());
      observation=pourAnimation?'Watch where the clear filtrate collects.':
        E.transferred(s)?'The clear filtrate is in the shallow evaporating dish.':'Choose where to transfer the clear filtrate.';
      break;
    case 7:
      art=done?LabArt.placed(398,256,1.23,LabArt.waterBath(liquid))+steam:basin(liquid);
      observation=done?'The dish sits above hot water in a beaker on an electric hotplate.':'Choose how to heat the salt solution gently.';
      break;
    case 8: {
      const dry=s.heat===E.heatTime;
      const ready=s.heat>=E.crystalTime;
      const almostDry=s.water<1.6;
      const damaged=LabArt.grains(0,5,69,9,salt.id==='cuso4'?'#9ea8a9':'#a49a88',108);
      const crystals=dry?damaged:LabArt.growingCrystals(salt,heated,0);
      art=done&&!dry?basin(liquid,crystals,waterFraction):
        LabArt.placed(398,256,1.23,LabArt.waterBath(liquid,crystals,waterFraction))+(dry?'':steam);
      art+=label(398,66,dry?'Heated to dryness':ready?'Crystals growing in the dish':'Watch the edge of the solution',dry?'#ffbd85':'#a9e5fa',19);
      art+=label(398,93,`Approximate water remaining: ${s.water.toFixed(1)} cm³`,'#b5ceda',15);
      observation=dry?'The liquid has gone and the solid looks dull and crumbly. Overheating can damage crystals and some salts may start to decompose.':
        almostDry?'Very little solution remains. The crystals are growing across the dish.':
        ready?'Small crystals are growing at the edge of the dish. Some liquid remains.':'There are no visible crystals yet. As water evaporates, the liquid level falls.';
      break;
    }
    case 9: {
      const cooled=processProgress??(done?1:0);
      const cooling=cooled>0&&cooled<1;
      art=basin(liquid,LabArt.growingCrystals(salt,heated,cooled),waterFraction)+
        label(398,106,cooled===1?'Cooled to room temperature':cooling?'Cooling slowly':'Heating stopped','#a9e5fa',19);
      observation=cooled===1?`${cap(salt.crystal)} crystals have grown in the remaining solution.`:
        cooled>0?'The dish cools and individual crystals gradually grow.':'The concentrated solution is ready to cool slowly.';
      break;
    }
    case 10:
      art=transferScene(11,s.poured[2],availableTargets());
      observation=pourAnimation?'The crystals flow into the funnel with the mother liquor, then stay on the filter paper.':
        E.transferred(s)?'The crystals stay on the paper as the mother liquor drains into the beaker.':'Transfer the cooled mixture in portions to collect the crystals.';
      break;
    case 11: {
      const blotted=processProgress??(done?1:0);
      art=LabArt.collected(salt,blotted);
      observation=blotted===1?'The damp top paper is lifted away. The blotted crystals stay on the lower paper.':
        blotted>=.28?'The top filter paper absorbs the surface liquid. The crystals stay in place.':
        blotted>0?'A second sheet of filter paper is lowered onto the wet crystals.':'The crystals are wet with mother liquor.';
      break;
    }
    case 12:
      art=LabArt.collected(salt,1);
      observation=done?'The surface moisture has dried. The crystals are ready to collect.':'The blotted crystals are left to finish drying.';
      break;
  }
  const scene=$('#scene');
  scene.innerHTML='<defs><pattern id="grid" width="50" height="50" patternUnits="userSpaceOnUse"><path d="M50 0H0V50" fill="none" stroke="#173144"/></pattern></defs><rect width="800" height="450" fill="url(#grid)"/><path d="M0 397H800V450H0" fill="url(#bench)"/><path d="M0 397H800" stroke="#38576a" stroke-width="2"/>'+
    label(95,32,'GOGGLES ON','#a9c7d6',12)+label(677,32,salt.formula,'#81d9fc',19)+art;
  setObservation(observation);
  const bubbles=scene.querySelector('.effervescence');
  if(bubbles){
    const delay=Math.max(0,(s.fizzSince||0)-Date.now());
    if(delay>0)bubbles.animate([{opacity:0},{opacity:0}],{duration:delay});
  }
}
function results(){
  const salt=currentSalt();
  const score=E.score(s);
  const reflection=E.reflection(s,salt);
  const method=E.method(s,salt);
  const {strengths,revision}=E.feedbackSummary(s);
  const full=E.fullMethod(s,salt);
  const route=s.base===salt.carbonate?'carbonate':'oxide';
  const equation=E.equation(s,salt);
  const balanced=equation.slice(0,2).join(' + ')+' → '+equation.slice(2).join(' + ');
  const word=`${salt.metal} ${route} + ${salt.acid} acid → ${salt.name.replace(/^./,c=>c.toLowerCase())} + water${route==='carbonate'?' + carbon dioxide':''}`;
  const overview=score===E.total?'Excellent — every decision correct first time.':score>=20?'A strong preparation. Review the steps that cost marks below.':score>=13?'You completed the method. Revisit the explanations and try to improve your score.':'You have worked through the full method. Use the feedback below to guide another attempt.';
  const level=reflection.level?`Level ${reflection.level} · ${['','1–2','3–4','5–6'][reflection.level]} marks`:'No level · 0 marks';
  const gaps=reflection.gaps.length?`Revisit these stages before writing your answer: ${reflection.gaps.join(', ').toLowerCase()}.`:'';
  const estimate='Estimated from your lab decisions. AQA marks the method you write. The lab reserves 6/6 for scores of at least 90%.';
  $('#results').innerHTML=`
    <div class="resulttop">
      <p class="eyebrow">PRACTICAL COMPLETE</p>
      <h2 id="results-title" tabindex="-1">${salt.name}: your results</h2>
      <div class="resultscore">${score} <span>/ ${E.total}</span></div>
      <p>${overview}</p>
    </div>
    <section class="feedback-summary" aria-label="Your practical feedback">
      <section class="feedback-group feedback-strengths">
        <h3 class="feedback-good">What you know well</h3>
        ${strengths.length?`<ul>${strengths.map(({topic,text})=>`<li><strong class="feedback-good">${topic}.</strong> ${text}</li>`).join('')}</ul>`:'<p>Try another preparation to show what you can do independently.</p>'}
      </section>
      <section class="feedback-group feedback-next">
        <h3 class="feedback-revise">What to revise</h3>
        ${revision.length?`<ul>${revision.map(({topic,text})=>`<li><strong class="feedback-revise">${topic}.</strong> ${text}</li>`).join('')}</ul>`:'<p>For exam practice, write the method from memory and explain what you keep during each filtration.</p>'}
      </section>
    </section>
    <section class="reflection-card" aria-labelledby="reflection-title">
      <p class="eyebrow">Reflection</p>
      <h3 id="reflection-title">AQA GCSE six-mark estimate</h3>
      <p class="exam-score"><strong>${reflection.marks}/6</strong> <span>${level}</span></p>
      <p>${reflection.description} ${gaps}</p>
      <p class="muted">${estimate}</p>
      <p class="mark-scheme-links"><a href="https://filestore.aqa.org.uk/sample-papers-and-mark-schemes/2023/june/AQA-84621H-MS-JUN23.PDF#page=7" target="_blank" rel="noreferrer">AQA June 2023, question 03.1</a> · <a href="https://filestore.aqa.org.uk/content/ase-2019/AQA-ASE-2019-PRACTICAL-ASSESSMENT-BK.PDF#page=23" target="_blank" rel="noreferrer">AQA practical assessment, question 03</a></p>
    </section>
    <section class="method-summary" aria-labelledby="method-title">
      <h3 id="method-title">Your answer in five steps</h3>
      <ol>${method.map(stage=>`<li><strong>${stage.title}.</strong> ${stage.summary}</li>`).join('')}</ol>
    </section>
    <details class="model-answer">
      <summary>Full-mark explanation</summary>
      <p>${full.join(' ')}</p>
      <div class="equation">${word}</div><div class="equation">${balanced}</div>
    </details>
    <details class="model-answer"><summary>Step-by-step feedback and marks</summary><div class="tablewrap"><table>
      <thead><tr><th scope="col">Step</th><th scope="col">Marks</th><th scope="col">Feedback</th></tr></thead>
      <tbody>${s.records.map(record=>`<tr><th scope="row">${record.step+1}. ${record.title}</th><td>${record.points}/2${record.forced?' · answer shown':''}</td><td>${record.feedback}</td></tr>`).join('')}</tbody>
    </table></div></details>
    <div class="resultactions">
      <button id="retry" class="primary">Retry this salt</button><button id="newSalt">Choose another salt</button><button id="export">Download feedback (.docx)</button>
    </div>`;
  $('#retry').onclick=()=>begin(salt.id);
  $('#newSalt').onclick=reset;
  $('#export').onclick=()=>FeedbackDocument.download(`making-salts-${salt.id}-feedback.docx`,[
    {text:'Making Salts Lab',style:'Title'},
    {text:salt.name,style:'Subtitle'},
    {text:`Practical score ${score}/${E.total}`},
    {text:'What you know well',style:'Heading1'},
    ...strengths.map(({topic,text})=>({text:'• '+topic+'. '+text,colour:'237549'})),
    ...(!strengths.length?[{text:'Try another preparation to show what you can do independently.'}]:[]),
    {text:'What to revise',style:'Heading1'},
    ...revision.map(({topic,text})=>({text:'• '+topic+'. '+text,colour:'A44D16'})),
    ...(!revision.length?[{text:'For exam practice, write the method from memory and explain what you keep during each filtration.'}]:[]),
    {text:'AQA GCSE six-mark estimate',style:'Heading1'},
    {text:`${reflection.marks}/6 · ${level}`},
    {text:reflection.description},
    ...(gaps?[{text:gaps}]:[]),
    {text:estimate},
    {text:'Your answer in five steps',style:'Heading1'},
    ...method.map((stage,i)=>({text:`${i+1}. ${stage.title}. ${stage.summary}`})),
    {text:'Full-mark explanation',style:'Heading1'},
    {text:full.join(' ')},{text:word},{text:balanced},
    {text:'Step-by-step feedback',style:'Heading1'},
    ...s.records.flatMap(record=>[
      {text:`${record.step+1}. ${record.title} · ${record.points}/2${record.forced?' · answer shown':''}`,style:'Heading2'},
      {text:record.feedback}
    ])
  ]);
}
function clearMotion(){
  clearTimeout(fizzTimer);
  clearTimeout(fizzStartTimer);
  cancelAnimationFrame(pourFrame);
  cancelAnimationFrame(processFrame);
  cancelHeat();
  pourAnimation=null;
  pourFrame=0;
  pourDrag=null;
  processFrame=0;
  processProgress=null;
}
function focusStage(){
  $('#question').focus({preventScroll:true});
  const stage=$('.stage-card');
  if(window.innerWidth<=760&&stage.getBoundingClientRect().top<0){
    stage.scrollIntoView({block:'start',behavior:reducedMotion.matches?'instant':'smooth'});
  }
}
function begin(salt){
  clearMotion();
  s=E.start(salt);
  save();
  render();
  focusStage();
}
function reset(){
  clearMotion();
  s=null;
  save();
  render();
  const title=$('#chooser h2');
  title.setAttribute('tabindex','-1');
  title.focus();
}
document.querySelectorAll('[data-salt]').forEach(button=>button.onclick=()=>begin(button.dataset.salt));
$('#next').onclick=()=>{
  const next=E.next(s);
  if(next===s||processFrame||pourAnimation)return;
  clearMotion();
  s=next;
  save();
  render();
  if(s.step<E.titles.length)focusStage();
  else{
    $('#results-title').focus({preventScroll:true});
    $('#results').scrollIntoView({block:'start',behavior:reducedMotion.matches?'instant':'smooth'});
  }
};
$('#restart').onclick=()=>{if(s)$('#resetDialog').showModal()};
$('#guide').onclick=()=>$('#help').showModal();
const dialog=document.createElement('dialog');
dialog.id='resetDialog';
dialog.innerHTML='<h2>Start a fresh attempt?</h2><p>This clears the current sample and score.</p><form method="dialog"><button>Keep working</button> <button id="confirmReset" class="primary">Start again</button></form>';
document.body.append(dialog);
$('#confirmReset').onclick=reset;
window.addEventListener('pagehide',()=>{if(heatFrame)save()});
render();
if(s)scheduleFizzEnd();
