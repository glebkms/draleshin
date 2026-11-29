(function(root){
const salts=[
{id:'cuso4',name:'Copper(II) sulfate',formula:'CuSO₄',acid:'sulfuric',metal:'copper(II)',oxide:'CuO',mass:79.55,solid:'black',solution:'blue',crystal:'blue',colour:'#38a9ec',hydrate:'CuSO₄·5H₂O'},
{id:'mgso4',name:'Magnesium sulfate',formula:'MgSO₄',acid:'sulfuric',metal:'magnesium',oxide:'MgO',mass:40.3,solid:'white',solution:'colourless',crystal:'colourless',colour:'#c9eafa',hydrate:'MgSO₄·7H₂O'},
{id:'znso4',name:'Zinc sulfate',formula:'ZnSO₄',acid:'sulfuric',metal:'zinc',oxide:'ZnO',mass:81.38,solid:'white',solution:'colourless',crystal:'colourless',colour:'#c9eafa',hydrate:'ZnSO₄·7H₂O'},
{id:'cucl2',name:'Copper(II) chloride',formula:'CuCl₂',acid:'hydrochloric',metal:'copper(II)',oxide:'CuO',mass:79.55,solid:'black',solution:'blue-green',crystal:'green',colour:'#45b6a3',hydrate:'CuCl₂·2H₂O'},
{id:'mgcl2',name:'Magnesium chloride',formula:'MgCl₂',acid:'hydrochloric',metal:'magnesium',oxide:'MgO',mass:40.3,solid:'white',solution:'colourless',crystal:'colourless',colour:'#c9eafa',hydrate:'MgCl₂·6H₂O'},
{id:'znno3',name:'Zinc nitrate',formula:'Zn(NO₃)₂',acid:'nitric',metal:'zinc',oxide:'ZnO',mass:81.38,solid:'white',solution:'colourless',crystal:'colourless',colour:'#c9eafa',hydrate:'Zn(NO₃)₂·6H₂O'}];
salts.forEach(d=>{d.carbonate=d.oxide.replace('O','CO₃');d.carbonateMass=d.mass+44.01;d.carbonateColour=d.oxide==='CuO'?'green':'white'});
const titles=['Choose the acid','Warm the acid','Choose the base','Add the base in excess','Build the chemical equation','Filter the mixture','Keep the right fraction','Transfer the filtrate','Choose gentle heating','Find the crystallisation point','Cool the solution','Collect the crystals','Pat the crystals dry','Finish drying'];
const portions=3;
const heatTime=5600;
const crystalTime=3430;
const transfers={
  5:{index:0,correct:'filter',targets:['filter','basin']},
  7:{index:1,correct:'dish',targets:['cylinder','dish','flask']},
  11:{index:2,correct:'filtercrystals',targets:['filtercrystals']}
};
const start=id=>({version:4,salt:id,step:0,mistakes:0,records:[],resolved:false,spoons:0,stirred:0,temperature:20,water:20,heat:0,notice:'',outcome:'',selected:null,base:null,equation:[[],[]],poured:[0,0,0]});
function transferred(s){
  const transfer=transfers[s.step];
  return !transfer||s.poured[transfer.index]===portions;
}
function setHeat(s,time){
  s.heat=time;
  s.water=20*(1-time/heatTime);
}
function answer(state,id,elapsed=0){let s=JSON.parse(JSON.stringify(state)),d=salts.find(x=>x.id===s.salt);if(!d||s.step>=titles.length)return s;
const transfer=transfers[s.step];
if(transfer&&id.startsWith('pour:')){
  const target=id.slice(5);
  if(!transfer.targets.includes(target)||transferred(s))return s;
  if(target===transfer.correct){
    const amount=++s.poured[transfer.index];
    if(s.resolved)return s;
    if(amount<portions){
      s.notice=s.step===7?'Some filtrate is still in the beaker. Pour another portion.':'Let that portion drain, then pour another portion.';
      s.outcome='info';
      return s;
    }
    id=target;
  }else{
    id=target==='basin'?'evaporate':target;
  }
}
if(s.resolved)return s;
if(transfer&&!transferred(s)&&id===transfer.correct){
  s.notice='Pour the sample in portions to complete this step.';
  s.outcome='info';
  return s;
}
if(id==='restore-heat'&&s.step===9&&s.heat===heatTime){
  setHeat(s,crystalTime);
  s.notice='A fresh sample has been restored to the point where crystals first became visible. Decide what to do with the heat.';
  s.outcome='info';
  return s;
}
if(id==='spoon'&&s.step===3){if(s.spoons>s.stirred){s.notice='Stir this portion before adding another spoonful.';s.outcome='info';return s}if(s.spoons>=6){s.notice='There is already plenty of solid. Decide whether enough base has been added.';s.outcome='info';return s}s.spoons++;s.notice=`Added a small ${((s.base===d.carbonate?d.carbonateMass:d.mass)*.003).toFixed(2)} g portion of ${s.base===d.carbonate?d.carbonateColour:d.solid} ${d.metal} ${s.base===d.carbonate?'carbonate':'oxide'}. Stir to observe whether it dissolves.`;s.outcome='info';return s}
if(id==='stir'&&s.step===3){s.stirred=s.spoons;s.notice=s.spoons===0?'There is no base in the acid yet.':s.spoons<4?`All of this portion dissolves. The solution is ${d.solution}; no solid remains after stirring.${s.base===d.carbonate?' Carbon dioxide is produced as the carbonate reacts.':''}`:`Some ${s.base===d.carbonate?d.carbonateColour:d.solid} solid remains after thorough stirring. The liquid is ${d.solution}.${s.base===d.carbonate?' The fizzing dies away once all the acid has reacted.':''}`;s.outcome='info';return s}
if(s.step===9&&(id==='evaporate'||id==='dryness')){
  if(s.heat===heatTime)return s;
  setHeat(s,id==='dryness'?heatTime:Math.min(heatTime,s.heat+Math.max(0,elapsed)));
  if(s.heat<heatTime)return s;
  id='dryness';
}
const correct=[d.acid,'warm',d.oxide,'enough','equation','filter','liquid','dish','bath','stop','cool','filtercrystals','pat','dry'][s.step];
let valid=id===correct;if(s.step===2)valid=id===d.oxide||id===d.carbonate;if(s.step===4)valid=id==='equation'&&balanced(s.equation,equation(s,d));if(s.step===3)valid=valid&&s.stirred>=4&&s.stirred===s.spoons;if(s.step===9)valid=valid&&s.heat>=crystalTime&&s.heat<heatTime;
let why=explanation(s,d,id,valid);if(valid){resolve(2-s.mistakes,false)}else{s.issue=why;s.mistakes++;if(s.mistakes>=2)resolve(0,true);else{s.notice=why+' You have one more attempt for 1 mark.';s.outcome='wrong'}}
function resolve(points,forced){s.resolved=true;s.records.push({step:s.step,title:titles[s.step],points,mistakes:s.mistakes,forced,feedback:forced?why+' Correct method: '+explanation(s,d,correct,true):why});s.outcome=forced?'revealed':'correct';s.notice=(forced?'Two mistakes: 0/2. Correct answer revealed. ':`Step complete: ${points}/2. `)+why+(forced?' '+explanation({...s,mistakes:0},d,correct,true):'');if(s.step===1)s.temperature=50;if(s.step===2)s.base=valid?id:d.oxide;if(s.step===4)s.equation=equationSides(equation(s,d));if(s.step===3){s.spoons=Math.max(4,s.spoons);s.stirred=s.spoons}if(s.step===9&&s.heat<crystalTime)setHeat(s,crystalTime);if(s.step===10)s.temperature=20;}
return s;
}
function equationSides(terms){
  const expand=side=>side.flatMap(term=>{
    if(!term)return [];
    const match=/^(\d+)(.+)$/.exec(term);
    return match?Array(Number(match[1])).fill(match[2]):[term];
  });
  return [expand(terms.slice(0,2)),expand(terms.slice(2))];
}
function balanced(actual,expected){
  return equationSides(expected).every((side,i)=>
    JSON.stringify([...actual[i]].sort())===JSON.stringify(side.sort()));
}
function restore(state){
  if(!state||!salts.some(d=>d.id===state.salt))return null;
  if(state.version===4)return state;
  if(![2,3].includes(state.version))return null;
  const {evap,filtered,...old}=state;
  const s={...old,version:4,equation:old.version===2?equationSides(old.equation):old.equation,
    poured:[5,7,11].map((step,i)=>{
      if(state.step>step)return portions;
      const complete=step!==7&&filtered?filtered[i===0?0:1]:state.step===step&&state.resolved;
      return complete?portions:0;
    })};
  setHeat(s,[0,1100,2450,crystalTime,4750,heatTime][evap]??0);
  return s;
}
function equation(s,d){return [(s.base||d.oxide)+'(s)',(d.acid==='sulfuric'?'H₂SO₄':d.acid==='nitric'?'2HNO₃':'2HCl')+'(aq)',d.formula+'(aq)','H₂O(l)',...(s.base===d.carbonate?['CO₂(g)']:[])]}
function explanation(s,d,id,valid){if(s.step===4)return valid?'The equation is balanced: '+equation(s,d).slice(0,2).join(' + ')+' → '+equation(s,d).slice(2).join(' + ')+'. '+(s.base===d.carbonate?'Acid + carbonate forms salt, water and carbon dioxide.':'Acid + metal oxide forms salt and water.'):'Check the reactant formulae, the salt formula, coefficients and state symbols. '+(s.base===d.carbonate?'A carbonate reaction also produces CO₂(g).':'An oxide reaction produces water but no gas.');const stage=s.step>4?s.step-1:s.step;const acidname={sulfuric:'sulfuric acid (H₂SO₄)',hydrochloric:'hydrochloric acid (HCl)',nitric:'nitric acid (HNO₃)'};if(valid)return [
`${acidname[d.acid]} supplies the ${d.acid==='sulfuric'?'sulfate':d.acid==='nitric'?'nitrate':'chloride'} ions needed for ${d.name.replace(/^./,c=>c.toLowerCase())}.`,
'Warm the dilute acid gently to about 50 °C, below boiling. Warming increases the rate of reaction; boiling is unnecessary.',
`${d.metal[0].toUpperCase()+d.metal.slice(1)} ${id===d.carbonate?'carbonate':'oxide'} is an insoluble ${id===d.carbonate?'carbonate':'base'}. It supplies the right metal ions, and any excess can be filtered off.`,
`Persistent ${s.base===d.carbonate?d.carbonateColour:d.solid} solid after stirring shows that the base is in excess. All the acid has reacted; the solution contains your dissolved salt.`,
'Pour through filter paper in a funnel, using a glass rod to guide the liquid into a clean beaker. Excess insoluble base is trapped as the residue.',
'Keep the liquid filtrate: your soluble salt is dissolved in it. The residue is unreacted base, not your product.',
'A shallow evaporating dish has a large surface area, so water can escape efficiently. Transfer the clear filtrate into the dish.',
'A hot water bath heats the dish gently and evenly. It gives more control and reduces the risk of spitting or overheating.',
'Stop heating at the crystallisation point, when the first crystals appear at the edge of the dish. Leave some water; do not evaporate to dryness.',
`Leave the concentrated solution to cool slowly and undisturbed. ${d.crystal[0].toUpperCase()+d.crystal.slice(1)} hydrated crystals form as solubility decreases.`,
'Filter the cooled mixture. This time keep the crystals on the filter paper; the remaining solution is the mother liquor.',
'Gently pat the crystals between clean filter papers to remove surface solution. Do not crush them or heat them strongly.',
'Leave the blotted crystals to finish drying at room temperature in a suitable dry place or desiccator. This removes the remaining surface moisture.'
][stage];
switch(stage){case 0:return 'That acid supplies the wrong negative ion. Hydrochloric acid makes chlorides, sulfuric acid makes sulfates and nitric acid makes nitrates.';case 1:return id==='boil'?'Boiling the acid is unnecessary and increases the risk of corrosive splashes and acid mist. It also evaporates solvent. Warm gently instead.':'Cold acid can react with the base, but warming speeds the reaction. This preparation asks for gently warmed acid.';case 2:return id==='alkali'?'A soluble alkali can neutralise an acid, but it is unsuitable for this excess-solid method: dissolved excess alkali cannot be filtered off. An acid–alkali preparation needs titration.':id==='metal'?'A metal is not a base. Some metals react with acids to release hydrogen, but that is a different preparation route; copper also cannot react with dilute hydrochloric or sulfuric acid this way.':'That base supplies the wrong metal ions, so it would make a different salt.';case 3:return s.spoons>s.stirred?'Stir thoroughly before judging whether solid remains. Undissolved powder may simply not have reacted yet.':s.stirred<4?'The added base has all dissolved, so acid is still in excess. Stopping now would leave acid in the salt solution. Add small portions and stir until some solid persists.':'Persistent solid after stirring shows that enough base has been added. More base would only increase the waste to remove.';case 4:return id==='evaporate'?'Pouring straight into the evaporating basin carries the excess insoluble base into it. Filter the mixture first.':'The mixture contains dissolved salt and excess insoluble base. Filtration separates the solid from the solution; evaporation or decanting does not reliably remove fine solid.';case 5:return 'The solid residue is excess unreacted base. Your desired salt is soluble, so it passes through the paper dissolved in the liquid filtrate.';case 6:return id==='flask'?'A conical flask has a narrow neck and is used for mixing. A shallow dish gives a larger area for evaporation.':'This is unsuitable for controlled evaporation. Use a heat-resistant shallow evaporating dish, rather than a measuring cylinder.';case 7:return id==='flame'?'Direct strong heating of the dish can cause spitting, local overheating and loss of product. A water bath is the gentler choice for this practical.':'An oven or an unheated bench does not give the controlled gentle evaporation required at this stage. Choose a hot water bath.';case 8:return id==='dryness'?'Heating to dryness can damage the crystals and cause loss of product. Some salts may begin to decompose if overheated. Stop while some solution remains.':s.heat<crystalTime?'The solution is still too dilute. Evaporate a little more water gently and look for the first crystals in the dish.':'The dish has dried out. Restore the sample before trying again.';case 9:return 'Cool slowly without further heating. Adding lots of water dilutes the solution and may dissolve the crystals; vigorous stirring favours smaller crystals.';case 10:return 'Collect crystals by filtering the cooled mixture and keeping the solid. The liquid mother liquor still contains some dissolved salt; it is not your dry crystalline product.';case 11:return 'An open flame may damage or decompose the salt. Rinsing with plenty of water dissolves your product. Gently blot away surface solution with filter paper.';case 12:return 'Drying to completion means removing the remaining surface moisture. Use a suitable dry place or desiccator, without strong heating.';default:return 'Review the observation and try again.'}}
function next(s){
  if(!s.resolved||!transferred(s))return s;
  const next={...s,step:s.step+1,resolved:false,mistakes:0,notice:'',issue:'',outcome:'',selected:null};
  if(s.step===9&&s.heat===heatTime)setHeat(next,crystalTime);
  return next;
}
const score=s=>s.records.reduce((total,record)=>total+record.points,0);
const total=titles.length*2;
function method(s,d){
  const acid={sulfuric:'sulfuric',hydrochloric:'hydrochloric',nitric:'nitric'}[d.acid];
  const base=d.metal+' '+(s.base===d.carbonate?'carbonate':'oxide');
  return [
    {title:'Choose the reactants',steps:[0,2],summary:`Use dilute ${acid} acid and insoluble ${base}.`},
    {title:'React the base with the acid',steps:[3],summary:'Add the base to the warm dilute acid in small portions and stir until some solid remains.'},
    {title:'Filter',steps:[5,6],summary:'Filter off the excess solid and keep the filtrate.'},
    {title:'Evaporate',steps:[8,9],summary:'Gently evaporate some water in a water bath. Stop when the first crystals appear.'},
    {title:'Crystallise',steps:[10,11,12],summary:'Leave to cool, then filter off the crystals and pat them dry.'}
  ];
}
function reflection(s,d){
  const covered=new Set(s.records.filter(record=>record.points>0).map(record=>record.step));
  const stages=method(s,d);
  const gaps=stages.filter(stage=>!stage.steps.every(step=>covered.has(step)));
  const count=stages.length-gaps.length;
  const partial=stages.some(stage=>stage.steps.some(step=>covered.has(step)));
  const level=count===5?3:count>=3?2:partial?1:0;
  const marks=count===5?(score(s)*100>=90*total?6:5):Math.max(count,Number(partial));
  const descriptions=[
    'The attempt did not yet show a complete method stage.',
    'Some relevant decisions are evident. In a written answer, link the stages so the reader can follow how the crystals are made.',
    'Most of the method is evident. Fill in the missing stages or decisions so the method would reliably produce pure, dry crystals.',
    'Your attempt shows the key stages of a workable method in order. In a written answer, explain how you recognise each endpoint and what you keep after filtering.'
  ];
  return {marks,level,description:descriptions[level],gaps:gaps.map(stage=>stage.title)};
}
function fullMethod(s,d){
  const model=[[0,d.acid],[1,'warm'],[2,s.base||d.oxide],[3,'enough'],[5,'filter'],[6,'liquid'],
    [7,'dish'],[8,'bath'],[9,'stop'],[10,'cool'],[11,'filtercrystals'],[12,'pat'],[13,'dry']];
  return model.map(([step,id])=>explanation({...s,step},d,id,true));
}
const skills=[
  {topic:'Choosing reactants',steps:[0,2],strength:'You matched the acid and insoluble base to the target salt.'},
  {topic:'Reacting an insoluble base',steps:[1,3],strength:'You warmed the acid gently and recognised when the base was in excess.'},
  {topic:'Writing the equation',steps:[4],strength:'You balanced the equation and used the correct state symbols.'},
  {topic:'Filtering and transferring',steps:[5,6,7],strength:'You removed the excess solid and transferred the clear filtrate to the right dish.'},
  {topic:'Evaporating and cooling',steps:[8,9,10],strength:'You used gentle heat, stopped at the crystallisation point and let the solution cool.'},
  {topic:'Collecting and drying crystals',steps:[11,12,13],strength:'You collected the crystals, then blotted and dried them gently.'}
];
const stepFeedback=[
  ['You chose the acid that supplies the right negative ion.','Revise which acids form chlorides, sulfates and nitrates.'],
  ['You warmed the acid gently.','Explain why you warm the acid without boiling it.'],
  ['You chose an insoluble base containing the right metal.','Practise choosing an insoluble oxide or carbonate with the right metal ion.'],
  ['You recognised the excess base.','Look for solid that remains after stirring. Explain what that tells you about the acid.'],
  ['You balanced the equation and used the right state symbols.','Practise balancing with coefficients and checking the products and state symbols for oxides and carbonates.'],
  ['You filtered off the unreacted base.','Draw and label a funnel, filter paper, residue and filtrate.'],
  ['You kept the filtrate containing the dissolved salt.','Explain why the dissolved salt passes through the filter paper.'],
  ['You transferred the filtrate to a shallow dish.','Explain how the evaporating dish’s large surface area helps water escape.'],
  ['You chose a water bath for gentle heating.','Compare a water bath with heating the dish directly over a flame.'],
  ['You stopped heating while some solution remained.','Practise recognising the first crystals and explain why heating to dryness can damage the product.'],
  ['You cooled the solution slowly and undisturbed.','Link cooling, decreasing solubility and crystal growth.'],
  ['You filtered the mixture and kept the crystals.','Compare the solid and liquid you keep in each of the two filtrations.'],
  ['You blotted liquid from the crystals with filter paper.','Explain how filter paper removes surface liquid from crystals.'],
  ['You finished drying at room temperature.','Explain how crystals can finish drying gently at room temperature.']
];
function feedbackSummary(s){
  const marks=new Map(s.records.map(record=>[record.step,record.points]));
  const strengths=[];
  const revision=[];
  for(const {topic,steps,strength} of skills){
    const correct=steps.filter(step=>marks.get(step)===2);
    const missed=steps.filter(step=>marks.has(step)&&marks.get(step)<2);
    if(correct.length===steps.length)strengths.push({topic,text:strength});
    else if(correct.length)strengths.push({topic,text:correct.map(step=>stepFeedback[step][0]).join(' ')});
    if(missed.length)revision.push({topic,text:missed.map(step=>stepFeedback[step][1]).join(' ')});
  }
  return {strengths,revision};
}
const api={salts,titles,start,restore,answer,next,score,equation,equationSides,method,reflection,fullMethod,total,transfers,transferred,portions,heatTime,crystalTime,stepFeedback,feedbackSummary};
if(typeof module!=='undefined')module.exports=api;else root.Salts=api;
})(globalThis);
