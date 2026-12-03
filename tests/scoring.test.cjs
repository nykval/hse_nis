const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const sourceDir = path.join(__dirname, '..', 'src');
const today = '2026-11-24';
const destination = {city:'moscow', region:'moscow_city', country:'russia'};
const presale = (verticals=[], place={}) => ({
  destination:{city:'',region:'',country:'',...place}, verticals,
  tripStart:'',tripEnd:'',searchedAt:'',
});
const profile = changes => ({id:'user-001',stage:'planning',interests:[],presales:[],...changes});
const card = (id, fields={}, changes={}) => ({
  id, width:352, height:624, geographyRole:'destination',
  fields:{
    geography:{city:[],region:[],country:[]},tripStatuses:['planning'],topics:[],
    vertical:['none'],currency:'evergreen',publishedAt:'',validUntil:'',createdAt:'',
    materialType:'review',cardType:'story',...fields,
  },
  ...changes,
});

function load(cards, storage={}) {
  const context = vm.createContext({
    window:{},structuredClone,Date,Intl,
    localStorage:{getItem:key=>storage[key] ?? null,setItem:(key,value)=>{storage[key]=value;}},
  });
  const run = name => vm.runInContext(fs.readFileSync(path.join(sourceDir,name+'.js'),'utf8'),context,{filename:name+'.js'});
  for (const name of ['user-schema','card-schema','card-fields']) run(name);
  if (cards) context.window.feedData={cards};
  else for (const name of ['card-manifest','annotations','annotation-review','profiles','data']) run(name);
  run('scoring');
  return context.window;
}
const ids = items => Array.from(items,item=>item.id);
const factor = (item,label) => item.parts.find(part=>part.label===label).value;
const close = (actual,expected) => assert.ok(Math.abs(actual-expected)<1e-9,`${actual} != ${expected}`);

test('a profile without personalization signals preserves source order and does not apply modifiers', () => {
  const bank=[card(3,{publishedAt:today}),card(1,{currency:'expired'}),card(2,{materialType:'guide'})];
  const {rankedCards}=load(bank).feedScoring;
  for (const empty of [null,{},profile({stage:'none'}),profile({stage:'',presales:[presale()]})]) {
    const ranked=rankedCards(empty,today);
    assert.deepEqual(ids(ranked),[3,1,2]);
    assert.ok(ranked.every(item=>item.personalizationApplied===false && item.score===0 && item.modifiers.length===0));
  }
});

test('the revised demo starts with all 16 presales even when an older demo was saved', () => {
  const oldProfile=profile({stage:'on_trip'});
  const previous=JSON.stringify({[oldProfile.id]:oldProfile});
  const storage={'tutu-lab:profiles:v4':previous};
  const {profiles,validateProfile,updateProfile}=load(undefined,storage).feedData;
  assert.deepEqual(Array.from(profiles,p=>p.presales.length),[3,3,4,3,3]);
  for (const p of profiles) assert.equal(validateProfile(p),'');
  assert.equal(profiles[0].stage,'planning');
  assert.equal(profiles[1].presales[0].tripStart,'');
  assert.equal(profiles[2].presales[2].destination.city,'yaroslavl');
  assert.equal(profiles[2].presales[3].destination.city,'yaroslavl');
  assert.equal(profiles[4].presales[1].destination.country,'vietnam');
  assert.equal(profiles[4].presales[1].destination.city,'');
  assert.equal(profiles[4].presales[2].tripEnd,'');
  assert.ok(updateProfile(profiles[0].id,{stage:'on_trip'}));
  assert.equal(load(undefined,storage).feedData.profiles[0].stage,'on_trip');
  assert.equal(storage['tutu-lab:profiles:v4'],previous);
});

test('an unknown stage can be saved and loaded in the profile editor data model', () => {
  const storage={};
  const w=load(undefined,storage);
  const empty=profile({stage:'none'});
  assert.equal(w.feedData.validateProfile(empty),'');
  assert.equal(w.feedData.updateProfile(empty.id,empty),true);
  const restored=load(undefined,storage).feedData.profiles[0];
  assert.equal(restored.stage,'none');
  assert.equal(restored.interests.length,0);
  assert.equal(restored.presales.length,0);
});

test('geography awards city, region and country matches without counting hierarchy levels twice', () => {
  const bank=[
    card(1,{geography:{city:['moscow'],region:['moscow_city'],country:['russia']}}),
    card(2,{geography:{city:[],region:['moscow_city'],country:['russia']}}),
    card(3,{geography:{city:[],region:[],country:['russia']}}),
    card(4,{geography:{city:[],region:[],country:['turkey']}}),
  ];
  const result=load(bank).feedScoring.rankedCards(profile({presales:[presale([],destination)]}),today);
  const byId=new Map(result.map(item=>[item.id,item]));
  for (const [id,points] of [[1,50],[2,25],[3,10],[4,0]]) close(factor(byId.get(id),'География'),points);
});

test('a departure point does not receive destination-match points', () => {
  const bank=[card(1,{geography:{city:['moscow'],region:['moscow_city'],country:['russia']}},{geographyRole:'origin'})];
  const [result]=load(bank).feedScoring.rankedCards(profile({presales:[presale([],destination)]}),today);
  assert.equal(factor(result,'География'),0);
});

test('several card places use their best presale matches and geography is capped at fifty points', () => {
  const bank=[card(1,{geography:{city:['moscow','petersburg'],region:['moscow_city','petersburg_city'],country:['russia']}})];
  const p=profile({presales:[presale([],{city:'moscow'}),presale([],{city:'petersburg'})]});
  const [result]=load(bank).feedScoring.rankedCards(p,today);
  assert.equal(factor(result,'География'),50);
});

test('topic matching averages both overlap shares and ignores repeated topics and interests', () => {
  const bank=[card(1,{topics:['museums','architecture','local_food','museums']})];
  const p=profile({interests:['museums','architecture','hotels','beach','museums']});
  const [result]=load(bank).feedScoring.rankedCards(p,today);
  close(factor(result,'Темы и интересы'),15*((2/3+2/4)/2));
  assert.equal(factor(load(bank).feedScoring.rankedCards(profile(),today)[0],'Темы и интересы'),0);
});

test('verticals use exact, ticket-group and related-transport coefficients', () => {
  for (const [cardVertical,userVertical,coefficient] of [
    ['hotel','hotel',1],['flight','all_tickets',0.6],['train','suburban',0.5],
    ['suburban','train',0.5],['bus','flight',0.25],['hotel','flight',0],['none','hotel',0],
  ]) {
    const [result]=load([card(1,{vertical:[cardVertical]})]).feedScoring.rankedCards(profile({presales:[presale([userVertical])]}),today);
    close(factor(result,'Вертикали'),5*coefficient);
  }
});

test('repeating the same vertical across presales does not inflate its weight', () => {
  const scorer=load([card(1,{vertical:['bus']})]).feedScoring;
  const single=scorer.rankedCards(profile({presales:[presale(['train'])]}),today)[0];
  const repeated=scorer.rankedCards(profile({presales:[presale(['train']),presale(['train']),presale(['train'])]}),today)[0];
  close(factor(single,'Вертикали'),1.25);
  close(factor(repeated,'Вертикали'),1.25);
  const [capped]=load([card(1,{vertical:['train','hotel']})]).feedScoring.rankedCards(profile({presales:[presale(['train','hotel'])]}),today);
  assert.equal(factor(capped,'Вертикали'),5);
});

test('stage matches or missing user stage receive full weight; an unspecified card stage does not match a known stage', () => {
  const bank=[card(1),card(2,{tripStatuses:['none']}),card(3,{tripStatuses:['preparation']})];
  const result=load(bank).feedScoring.rankedCards(profile(),today);
  const byId=new Map(result.map(item=>[item.id,item]));
  assert.equal(factor(byId.get(1),'Стадия путешествия'),30);
  assert.equal(factor(byId.get(2),'Стадия путешествия'),0);
  assert.equal(factor(byId.get(3),'Стадия путешествия'),0);
  const [unknown]=load([card(1,{tripStatuses:['preparation']})]).feedScoring.rankedCards(profile({stage:'none',interests:['museums']}),today);
  assert.equal(factor(unknown,'Стадия путешествия'),30);
});

test('freshness includes publication day and day six, but excludes day seven, future and unknown dates', () => {
  for (const [publishedAt,expected] of [[today,10],['2026-11-18',10],['2026-11-17',0],['2026-11-25',0],['',0]]) {
    const [item]=load([card(1,{publishedAt})]).feedScoring.rankedCards(profile(),today);
    assert.equal(item.modifiers.reduce((sum,part)=>sum+part.value,0),expected);
  }
});

test('expiration applies after the last valid date or on an explicit expired status, and does not remove cards', () => {
  for (const [fields,expected] of [
    [{validUntil:today},0],[{validUntil:'2026-11-23'},-80],[{currency:'expired'},-80],
    [{currency:'unverified'},0],[{validUntil:''},0],
  ]) {
    const result=load([card(1,fields)]).feedScoring.rankedCards(profile(),today);
    assert.equal(result.length,1);
    assert.equal(result[0].modifiers.reduce((sum,part)=>sum+part.value,0),expected);
  }
});

test('sequential selection recalculates adjacency penalties instead of sorting final scores once', () => {
  const city={city:['moscow'],region:['moscow_city'],country:['russia']};
  const bank=[
    card(1,{geography:city,vertical:['hotel'],materialType:'guide'}),
    card(2,{geography:city,vertical:['hotel'],materialType:'guide'}),
    card(3,{geography:city,vertical:['flight'],materialType:'review'}),
  ];
  const p=profile({presales:[presale(['hotel','all_tickets'],destination)]});
  const result=load(bank).feedScoring.rankedCards(p,today);
  assert.deepEqual(ids(result),[1,3,2]);
  close(result[0].score,85);
  close(result[1].score,83);
  close(result[2].score,85);
});

test('both adjacency penalties can apply together and never apply to the first position', () => {
  const bank=[card(1,{}, {width:800,height:400}),card(2,{}, {width:800,height:400}),card(3)];
  const result=load(bank).feedScoring.rankedCards(profile(),today);
  assert.deepEqual(ids(result),[1,2,3]);
  assert.equal(result[0].modifiers.length,0);
  assert.deepEqual(Array.from(result,item=>item.score),[30,20,20]);
  const onlyWide=load(bank.slice(0,2)).feedScoring.rankedCards(profile(),today);
  assert.equal(onlyWide[1].score,20);
});

test('equal candidate scores retain source priority', () => {
  const bank=[card(9,{materialType:'guide'}),card(2,{materialType:'review'}),card(7,{materialType:'tip'})];
  assert.deepEqual(ids(load(bank).feedScoring.rankedCards(profile(),today)),[9,2,7]);
});

test('all five real demo profiles produce a deterministic permutation with correct score explanations', () => {
  const w=load();
  const original=JSON.stringify(w.feedData.cards);
  const sourceIds=ids(w.feedData.cards);
  assert.equal(sourceIds.length,100);
  for (const p of w.feedData.profiles) {
    const result=w.feedScoring.rankedCards(p,today);
    assert.equal(result.length,100);
    assert.equal(new Set(ids(result)).size,100);
    assert.deepEqual([...ids(result)].sort((a,b)=>a-b),[...sourceIds].sort((a,b)=>a-b));
    assert.deepEqual(ids(result),ids(w.feedScoring.rankedCards(p,today)));
    for (const item of result) {
      close(item.base,item.parts.reduce((sum,part)=>sum+part.value,0));
      close(item.score,item.base+item.modifiers.reduce((sum,part)=>sum+part.value,0));
    }
  }
  assert.deepEqual(ids(w.feedScoring.rankedCards(profile({stage:'none'}),today)),sourceIds);
  assert.equal(JSON.stringify(w.feedData.cards),original);
});

test('the feed and card explanation distinguish a preserved source feed from personalized scoring', () => {
  const w=load();
  const elements=new Map();
  const element=selector=>{
    if (!elements.has(selector)) elements.set(selector,{
      innerHTML:'',hidden:true,listeners:{},classList:{add(){}},
      addEventListener(name,handler){this.listeners[name]=handler;},
      showModal(){this.open=true;},
    });
    return elements.get(selector);
  };
  w.profileUI={interestPicker:()=>'',bindInterestPicker(){},presaleEditor:()=>'',bindPresales(){}};
  w.appUI={icon:()=>'',enhanceSelects(){}};
  vm.runInNewContext(fs.readFileSync(path.join(sourceDir,'main.js'),'utf8'),{
    window:w,document:{querySelector:element},structuredClone,Intl,requestAnimationFrame(){},
  },{filename:'main.js'});
  assert.equal(element('#feed-ranking-status').hidden,true);
  w.feedApp.applyProfile(profile({stage:'none'}));
  assert.equal(element('#feed-ranking-status').hidden,false);
  assert.match(element('#stage').innerHTML,/value="none" selected/);
  const button={dataset:{card:'1',kind:'personalized'},classList:{add(){}}};
  element('.phones').listeners.click({target:{closest:()=>button}});
  assert.match(element('#dialog-body').innerHTML,/Сохранён исходный порядок/);
  assert.doesNotMatch(element('#dialog-body').innerHTML,/Базовый скор/);
  assert.equal(element('#static-cards').innerHTML.replaceAll('data-kind="static"','data-kind="personalized"'),element('#personalized-cards').innerHTML);
  w.feedApp.applyProfile(w.feedData.profiles[0]);
  assert.equal(element('#feed-ranking-status').hidden,true);
  element('.phones').listeners.click({target:{closest:()=>button}});
  assert.match(element('#dialog-body').innerHTML,/Базовый скор/);
  assert.equal((element('#personalized-cards').innerHTML.match(/feed-card--adapted/g)||[]).length,1);
  const partner=w.feedScoring.rankedCards(w.feedData.profiles[0]).find(item=>item.completesRow);
  button.dataset.card=String(partner.id);
  element('.phones').listeners.click({target:{closest:()=>button}});
  assert.match(element('#dialog-body').innerHTML,/второе место в ряду/);
});

test('expired materials never receive the freshness bonus and can still outrank eligible alternatives', () => {
  const city={city:['moscow'],region:[],country:[]};
  const bank=[
    card(1,{geography:city,topics:['museums'],currency:'expired',publishedAt:today}),
    card(2,{tripStatuses:['preparation'],vertical:['hotel'],materialType:'guide'}),
  ];
  const p=profile({presales:[presale(['hotel'],destination)],interests:['museums','architecture','hotels']});
  const [first,second]=load(bank).feedScoring.rankedCards(p,today);
  assert.deepEqual([first.id,first.base,first.score,second.score],[1,90,10,5]);
  assert.deepEqual(Array.from(first.modifiers,m=>m.value),[-80]);
});

test('a vertical partner takes precedence over a higher scoring wide card', () => {
  const geo={city:['moscow'],region:[],country:[]};
  const bank=[
    card(1,{geography:geo,topics:['museums'],vertical:['hotel']}),
    card(2,{geography:geo,topics:['museums','hotels'],materialType:'guide'},{width:800,height:400}),
    card(3,{tripStatuses:['preparation'],materialType:'tip'}),
  ];
  const p=profile({presales:[presale(['hotel'],destination)],interests:['museums']});
  const r=load(bank).feedScoring.rankedCards(p,today);
  assert.deepEqual(ids(r),[1,3,2]);
  assert.deepEqual(Array.from(r,item=>item.fullWidth),[false,false,true]);
  assert.ok(r[2].score>r[1].score);
  assert.equal(r[1].completesRow,true);
});

test('an unpaired vertical is evaluated as full width even before it is chosen', () => {
  const bank=[card(1,{}, {width:800,height:400}),card(2,{materialType:'guide'})];
  const r=load(bank).feedScoring.rankedCards(profile(),today);
  assert.deepEqual(ids(r),[1,2]);
  assert.ok(r.every(item=>item.fullWidth));
  assert.deepEqual(Array.from(r[1].modifiers,m=>m.value),[-5]);
});

test('original rows adapt isolated verticals without reordering the source', () => {
  const wide={width:800,height:400};
  const bank=[card(1),card(2,{},wide),card(3),card(4),card(5)];
  const scoring=load(bank).feedScoring;
  const r=scoring.rankedCards(null,today);
  assert.deepEqual(ids(r),[1,2,3,4,5]);
  assert.deepEqual(Array.from(r,item=>item.fullWidth),[true,true,false,false,true]);
  assert.deepEqual(Array.from(scoring.sourceLayout(bank),item=>item.fullWidth),Array.from(r,item=>item.fullWidth));
});

test('each personalized demo feed fills 55 rows with one adapted portrait', () => {
  const w=load();
  for (const p of w.feedData.profiles) {
    const r=w.feedScoring.rankedCards(p,today);
    let slots=0;
    for (const item of r) {
      if (item.fullWidth) assert.equal(slots%2,0);
      slots+=item.fullWidth ? 2 : 1;
    }
    assert.equal(slots,110);
    assert.equal(r.filter(item=>item.fullWidth && !w.feedScoring.isLargeCard(item)).length,1);
  }
});

test('all presales participate regardless of search and travel dates; the city dictionary supplies missing levels', () => {
  const service=load([card(1,{geography:{city:['petersburg'],region:[],country:[]}})]).feedScoring;
  for (const searchedAt of ['', '2025-01-01', '2027-01-01']) {
    const entry={...presale([],{city:'petersburg'}),searchedAt,tripStart:'2025-01-02'};
    const [result]=service.rankedCards(profile({stage:'none',presales:[entry]}),today);
    assert.equal(result.score,80);
  }
});

test('the Rybinsk train card scores 100 and the city overview 80 for the same synthetic trip', () => {
  const w=load();
  const p=profile({interests:['getting_there'],presales:[presale(['train'],{city:'rybinsk'})]});
  const ranked=w.feedScoring.rankedCards(p,today);
  const train=ranked.find(item=>item.id===49),city=ranked.find(item=>item.id===8);
  assert.deepEqual(Array.from(train.parts,x=>x.value),[50,30,15,5]);
  assert.equal(train.base,100);
  assert.deepEqual(Array.from(city.parts,x=>x.value),[50,30,0,0]);
  assert.equal(city.base,80);
});
