function directed(half,oxidation){
  const sides=half.split(" ⇌ ");
  return (oxidation?sides.reverse():sides).join(" → ");
}
function halfNotation(e){
  return e.she?["Pt(s)","|","H₂(g)","|","H⁺(aq)"]:[e.redProd,"|",e.redReact];
}
function challengeData(){
  const l=sideData("left"),r=sideData("right"),delta=r.E-l.E;
  const halves=delta<0?[r.e,l.e]:[l.e,r.e];
  const describe=(side,d)=>`${side}: ${d.e.name}, E° = ${fmtSign(d.e.e0,2)} V, c = ${d.c.toPrecision(4)} mol dm⁻³${d.e.she?", H₂ pressure = "+d.p.toPrecision(4)+" bar":""}`;
  return {summary:`${describe("Left",l)}. ${describe("Right",r)}. T = ${state.temp.toFixed(2)} K.`,
    delta,left:directed(l.e.half,delta>=0),right:directed(r.e.half,delta<0),
    tokens:[...halfNotation(halves[0]),"||",...halfNotation(halves[1]).reverse()]};
}
function normalEquation(value){
  const sides=value.normalize("NFKC").replace(/−/g,"-").replace(/\^/g,"").replace(/\((aq|s|l|g)\)/gi,"").replace(/\s/g,"").split(/->|=>|→|=/);
  // Separate terms without treating a positive ionic charge as a separator.
  return sides.map(side=>side.split(/\+(?=[A-Za-z0-9])/).sort().join(";")).join("→");
}
let challengeSerial=0;
let activeScenario="";
function openChallenge(){
  const fingerprint=JSON.stringify([state.left,state.right,state.leftConc,state.rightConc,state.leftPressure,state.rightPressure,state.temp]);
  if(fingerprint===activeScenario)return;
  activeScenario=fingerprint;
  if(Math.abs(sideData("right").E-sideData("left").E)<0.0005){
    $("challengeView").innerHTML="<h2>At equilibrium</h2><p>Neither electrode has a net reaction. Choose two different potentials in Explore to start a scored challenge.</p>";
    return;
  }
  const data=challengeData(),view=$("challengeView");
  let score=0,finished=0;
  view.innerHTML=`<h2>Cell challenge</h2><p>${data.summary}</p><p><strong id="score">0 / 15 marks</strong> · Each question earns 3, 2 or 1 marks on successive attempts. After three misses the answer is shown.</p><div class="question-grid"></div>`;
  function question(title,content,read,valid,answer,wide=false){
    const card=document.createElement("article");if(wide)card.className="notation";
    card.innerHTML=`<h3>${title}</h3>${content}<button class="primary">Check answer</button><p class="feedback" aria-live="polite"></p>`;
    view.querySelector(".question-grid").append(card);
    let misses=0;
    card.querySelector(".primary").onclick=()=>{
      const value=read(card),feedback=card.querySelector(".feedback");
      if(!value.length){feedback.textContent="Enter an answer first.";return}
      const correct=valid(value);
      if(!correct && ++misses<3){feedback.textContent=`Try again · ${3-misses} marks available.`;return}
      score+=correct?3-misses:0;finished++;
      feedback.textContent=correct?`Correct · ${3-misses} marks.`:`Answer: ${answer}`;
      card.querySelectorAll("input,select,button").forEach(el=>el.disabled=true);
      card.dataset.locked="true";
      $("score").textContent=`${score} / 15 marks · ${finished}/5 completed`;
    };
    return card;
  }
  const direction=data.delta>0?"Right":"Left";
  question("1. Which way do electrons flow?",'<select aria-label="Electron flow"><option value="">Choose direction</option><option>Left</option><option>Right</option></select> ',c=>c.querySelector("select").value,v=>v===direction,direction);
  for(const [i,side] of ["left","right"].entries()){
    const eq=data[side];
    question(`${i+2}. Write the ${side} half-equation`,`<p>Use the reaction direction and lowest whole-number coefficients. Type → or =. State symbols are optional.</p><input aria-label="${side} half-equation" placeholder="Enter half-equation">`,c=>c.querySelector("input").value.trim(),v=>normalEquation(v)===normalEquation(eq),eq);
  }
  const picked=[];
  const card=question("4. Build the cell notation",'<p>Place the spontaneous anode first. Choose the species and separators for this cell. Some tiles are extra. Drag or tap the tiles in order. Tap an answer tile to return it.</p><div class="token-row bank"></div><div class="token-row answer-tray" aria-label="Your notation"></div>',()=>picked.map(b=>b.textContent),v=>v.join(" ")===data.tokens.join(" "),data.tokens.join(" "),true);
  const bank=card.querySelector(".bank"),tray=card.querySelector(".answer-tray");
  const otherMetals=Object.values(electrodes).filter(e=>
    !e.she && !e.warning && !data.tokens.includes(e.redProd) && !data.tokens.includes(e.redReact)
  ).map(e=>({e,key:Math.random()})).sort((a,b)=>a.key-b.key);
  const extras=[otherMetals[0].e.redProd,otherMetals[1].e.redReact,otherMetals[2].e.redProd,otherMetals[3].e.redReact];
  const tiles=[...data.tokens,...extras].map(label=>({label,key:Math.random()})).sort((a,b)=>a.key-b.key);
  const serial=++challengeSerial;
  for(const [i,tile] of tiles.entries()){
    const b=document.createElement("button");b.textContent=tile.label;b.draggable=true;b.id=`tile-${serial}-${i}`;bank.append(b);
    b.ondragstart=e=>e.dataTransfer.setData("text/plain",b.id);
    b.onclick=()=>{if(card.dataset.locked)return;if(b.parentNode===bank){tray.append(b);picked.push(b)}else{bank.append(b);picked.splice(picked.indexOf(b),1)}};
  }
  tray.ondragover=e=>e.preventDefault();tray.ondrop=e=>{e.preventDefault();const b=$(e.dataTransfer.getData("text/plain"));if(b?.parentNode===bank)b.click()};
  question("5. Calculate the signed EMF",'<p>Use E(right) − E(left) and give your answer in volts to 0.01 V.</p><input aria-label="Signed EMF in volts" inputmode="decimal" placeholder="Volts">',c=>c.querySelector("input").value.trim(),v=>Math.abs(Number(v.replace("−","-").replace(/\s*V$/i,""))-data.delta)<=0.00501,fmtSign(data.delta,3)+" V");
}
function switchMode(challenge){
  if(challenge && document.body.classList.contains("challenge-active"))return;
  document.body.classList.toggle("challenge-active",challenge);
  $("challengeView").hidden=!challenge;
  $("challengeMode").setAttribute("aria-pressed",challenge);$("exploreMode").setAttribute("aria-pressed",!challenge);
  if(challenge)openChallenge();
}
$("challengeMode").onclick=()=>switchMode(true);$("exploreMode").onclick=()=>switchMode(false);
$("resetBtn").addEventListener("click",()=>{activeScenario="";switchMode(false)});

// The diagram and the settings panel edit the same half-cell selection.
const picker=document.createElement("dialog");
picker.className="picker";document.body.append(picker);
for(const side of ["left","right"]){
  const el=$(side+"Electrode");el.setAttribute("tabindex","0");el.setAttribute("role","button");el.setAttribute("aria-label","Change "+side+" electrode");
  function choose(){
    picker.innerHTML=`<form method="dialog"><label>Choose ${side} electrode <select></select></label> <button>Done</button></form>`;
    const menu=picker.querySelector("select"),original=$(side+"Select");
    menu.innerHTML=original.innerHTML;menu.value=original.value;
    menu.onchange=()=>{original.value=menu.value;original.dispatchEvent(new Event("change"))};picker.showModal();menu.focus();
  }
  el.onclick=choose;el.onkeydown=e=>{if(["Enter"," "].includes(e.key)){e.preventDefault();choose()}};
}

// A dilute background population drifts independently of external current.
const ambient=[];
for(const [index,side] of ["left","right"].entries()){
  const solution=document.querySelector("."+side+"-solution");
  for(let i=0;i<12;i++){
    const node=document.createElementNS("http://www.w3.org/2000/svg","text");
    node.setAttribute("fill","#fff");node.setAttribute("font-size","14");node.setAttribute("opacity",".33");node.setAttribute("pointer-events","none");
    solution.after(node);
    ambient.push({node,side,cation:i%2===0,x:155+index*600+Math.random()*268,y:355+Math.random()*130,angle:Math.random()*6.28,minX:150+index*600});
  }
}
let previousTime=performance.now();
function drift(now){
  const dt=Math.min(.05,(now-previousTime)/1000);previousTime=now;
  for(const p of ambient){
    if(!state.paused){
      p.angle+=(Math.random()-.5)*3*Math.sqrt(dt);
      p.x+=Math.cos(p.angle)*8*dt;p.y+=Math.sin(p.angle)*8*dt;
      if(p.x<p.minX||p.x>p.minX+278)p.angle=Math.PI-p.angle;
      if(p.y<352||p.y>498)p.angle=-p.angle;
      p.x=Math.max(p.minX,Math.min(p.minX+278,p.x));p.y=Math.max(352,Math.min(498,p.y));
    }
    p.node.textContent=p.cation?electrodes[state[p.side]].ion:"NO₃⁻";
    p.node.setAttribute("transform",`translate(${p.x.toFixed(1)} ${p.y.toFixed(1)})`);
  }
  requestAnimationFrame(drift);
}
requestAnimationFrame(drift);
