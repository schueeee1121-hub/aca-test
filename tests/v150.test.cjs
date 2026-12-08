'use strict';
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const html=fs.readFileSync(path.join(root,'index.html'),'utf8');
const scripts=[...html.matchAll(/<script src="\.\/([^\"]+)"/g)].map(x=>x[1]).filter(x=>x!=='js/layout.js');
const data=new Map();
function element(){return {hidden:true,style:{},appendChild(){},setAttribute(){},getAttribute(){return ''},querySelectorAll(){return []},addEventListener(){},remove(){},classList:{add(){},remove(){}},innerHTML:'',textContent:'',value:'',content:'1.51'};}
const nodes=new Map();
const document={title:'Arcadia',hidden:false,head:element(),body:element(),createElement:element,addEventListener(){},querySelector(q){return q==='meta[name="academy-version"]'?{content:'1.51'}:element()},querySelectorAll(){return []},getElementById(id){if(!nodes.has(id))nodes.set(id,element());return nodes.get(id)}};
const ctx=vm.createContext({console,document,performance:{now:()=>0},window:{addEventListener(){}},navigator:{},location:{pathname:'/aca-test/',href:'http://localhost/aca-test/',protocol:'http:',assign(){}},history:{replaceState(){}},localStorage:{getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v)},URL,Request,Response,crypto:require('node:crypto').webcrypto,fetch:async()=>({ok:true,json:async()=>({version:'1.51'})}),setInterval(){},setTimeout(){},clearTimeout(){},matchMedia(){return {matches:false}},confirm(){return true},alert(){}});
for(const file of scripts){try{vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),ctx,{filename:file})}catch(e){console.error('Load failed:',file);throw e}}
function run(code){return vm.runInContext(code,ctx)}
function check(name,fn){fn();console.log('PASS',name)}
check('version and cache',()=>{assert.match(html,/academy-version" content="1\.51"/);assert.match(fs.readFileSync(path.join(root,'sw.js'),'utf8'),/1\.51-r1/);assert.equal(run('PWA_VERSION'),'1.51')});
const c=run('({id:"v149-test",name:"기존 생애",race:"인간",origin:"평민",sex:"남성",age:10,hour:8,stats:Array(9).fill(30),talents:Array(9).fill(5),fields:Array(FIELDS.length).fill(5),traits:[],known:[],log:[],impact:[],capBonus:Array(9).fill(0),life:80,hp:80,fatigue:0})');
ctx.testChar=c;
run('db.slots[0]=testChar;active=0;screen="play"');
check('v1.49 save shape and slot count',()=>{assert.equal(run('validate(db)'),true);assert.equal(run('db.slots.length'),10);assert.equal(run('db.rp'),0)});
check('circle independence and penalty',()=>{run('energy(testChar).m=4;energy(testChar).a=2;state148(testChar).aura="general"');assert.ok(Math.abs(run('circleRate150(testChar,"magic")')-Math.pow(2,-.75))<1e-9);assert.ok(run('circleRate150(testChar,"aura")')>run('circleRate150(testChar,"magic")'));assert.equal(run('divine147(testChar).rank'),0)});
check('aura circle label is separate from composite martial standing',()=>{assert.match(run('realmSlot143(testChar,"a")'),/오러 · 2서클/);assert.equal(run('martialStanding150(testChar)'),'술법 성취 부족')});
check('spirit magic without magic circle',()=>{run('energy(testChar).m=0;sys146(testChar).spirits.push({id:"sp",rank:1,element:"불",aff:40,quality:1,reserve:100})');assert.equal(run('spiritCan150(testChar,0,"fire")'),true);run('sys150(testChar).spiritMagic["magic:fire:ball"]=0;sys150(testChar).spiritMagic["magic:fire:ball"]+=1');assert.equal(run('Object.hasOwn(state148(testChar).tech,"magic:fire:ball")'),false)});
check('divine, assassin and legacy fields persist',()=>{run('divine147(testChar).unlocked=true;divine147(testChar).rank=1;sys150(testChar).divineTech["divine:healing:basic"]=2;sys150(testChar).assassinTech["assassin:stealth:basic"]=3');assert.equal(run('divineCan150(testChar,"divine:healing:basic")'),true);assert.equal(run('assassinRank147(testChar)'),0);assert.equal(run('validate(JSON.parse(JSON.stringify(db)))'),true)});
check('no self parent in technology graph',()=>{assert.equal(run('Object.entries(TECH148).some(([k,v])=>v.parent===k)'),false)});
run('canManual146=()=>true;manualActivity=fn=>fn();tick=(x,h)=>{x.hour+=h;return true};render=()=>{};save=()=>true');
check('spirit acquisition and practice do not grow ordinary magic',()=>{const ordinary=run('state148(testChar).tech["magic:fire:ball"]');run('learnSpirit150(0,"fire")');assert.equal(run('Object.hasOwn(sys150(testChar).spiritMagic,"magic:fire:ball")'),true);run('practiceSpirit150(0,"fire")');assert.ok(run('sys150(testChar).spiritMagic["magic:fire:ball"]')>0);assert.equal(run('state148(testChar).tech["magic:fire:ball"]'),ordinary)});
check('divine healing and blessing consume divine resource',()=>{run('divine147(testChar).current=20');run('learnDivine150("divine:healing:basic");learnDivine150("divine:blessing:strength")');const hp=run('testChar.hp'),current=run('divine147(testChar).current');run('useDivine150("divine:healing:basic")');assert.ok(run('testChar.hp')>hp);assert.equal(run('divine147(testChar).current'),current-3);run('useDivine150("divine:blessing:strength")');assert.ok(run('sys150(testChar).blessingUntil')>run('testChar.hour')-1)});
check('assassin study and practice preserve academic record',()=>{run('academic145(testChar)["암살술"].knowledge=2;learnAssassin150()');assert.equal(run('Object.hasOwn(sys150(testChar).assassinTech,"assassin:stealth:basic")'),true);run('practiceAssassin150()');assert.ok(run('sys150(testChar).assassinTech["assassin:stealth:basic"]')>0)});
check('abandonment keeps mastery, knowledge and dex',()=>{const skill=run('sys150(testChar).assassinTech["assassin:stealth:basic"]');run('abandonCircle150("aura");collectDex104(testChar)');assert.equal(run('energy(testChar).a'),0);assert.equal(run('state148(testChar).aura'),null);assert.equal(run('sys150(testChar).assassinTech["assassin:stealth:basic"]'),skill);assert.ok(run('dexState148().tech148.includes("assassin:stealth:basic")'))});
check('learning panels render from migrated state',()=>{assert.match(run('realmUI(testChar)'),/성선/);assert.match(run('spiritPanel146(testChar)'),/정령마법/);assert.match(run('publicTalents52(testChar)'),/암살/)});
check('old spirit shortcut and martial cross-field options are removed',()=>{run('energy(testChar).skills[8]=1;state148(testChar).entered=true');assert.doesNotMatch(run('spiritPanel146(testChar)'),/practiceSpiritMagic146/);assert.doesNotMatch(run('martialPanel148(testChar)'),/entryGroup148\(\x27divine:|entryGroup148\(\x27assassin:/);const old=run('energy(testChar).skills[8]');run('practiceSpiritMagic146(0,8)');assert.equal(run('energy(testChar).skills[8]'),old)});
check('abandoned magic cannot use circle skills',()=>{run('energy(testChar).m=4;state148(testChar).tech["magic:fire:ball"]=5;academic145(testChar)["마법"].knowledge=10;abandonCircle150("magic")');assert.equal(run('energy(testChar).m'),0);assert.equal(run('state148(testChar).tech["magic:fire:ball"]'),5);assert.equal(run('academic145(testChar)["마법"].knowledge'),10);assert.equal(run('action91(testChar,"skill",8)'),null)});
check('divine rank regression adds recoverable growth burden',()=>{run('event146=()=>{};var d150=divine147(testChar);d150.rank=3;d150.day=200;d150.lastRankDay=0;d150.faith=0;d150.good149=-100;d150.goodTrend149=-100;d150.todayPrayer=0;finalizePrayerDay147(testChar,d150)');assert.equal(run('d150.rank'),2);assert.equal(run('d150.regrowth150'),90);run('d150.faith=10000;d150.goodTrend149=1000');assert.equal(run('divineTarget147(d150)'),2)});
check('PWA asset list and save structure',()=>{const sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');const match=sw.match(/const ASSETS=\[([^\]]+)\]/);assert.ok(match);const assets=JSON.parse('['+match[1]+']');for(const asset of assets)assert.ok(fs.existsSync(path.join(root,asset)),asset);for(const script of scripts)assert.ok(assets.includes(script),script);assert.equal(run('validate(JSON.parse(JSON.stringify(db)))'),true);assert.equal(run('db.slots.length'),10)});
console.log('v1.51 rules and compatibility checks passed');
check('v1.51 repeat circle breakthroughs cannot farm permanent bonuses',()=>{
  run('energy(testChar).m=0;state148(testChar).magicEntered150=false;academic145(testChar)["마법"].realms={0:0};delete sys150(testChar).rewardedCircle151;testChar.pendingEvents=[]');
  run('applyRealm145(testChar,"m",2,realmReq145(testChar,"m",2),0)');
  const before=run('JSON.stringify(energy(testChar).bonus)');
  run('abandonCircle150("magic")');assert.equal(run('realmMastery145(testChar,"m")'),0);
  run('applyRealm145(testChar,"m",2,realmReq145(testChar,"m",2),0)');assert.equal(run('JSON.stringify(energy(testChar).bonus)'),before);
  const b=run('energy(testChar).bonus[3]');run('applyRealm145(testChar,"m",3,realmReq145(testChar,"m",3),0)');assert.equal(run('energy(testChar).bonus[3]'),b+6);
});
check('v1.51 legacy reward migration preserves historical maximum and bonuses',()=>{
  run('delete sys150(testChar).rewardedCircle151;energy(testChar).m=0;academic145(testChar)["마법"].realms={0:100,4:200};state148(testChar).magicEntered150=false');
  const before=run('JSON.stringify(energy(testChar).bonus)');run('applyRealm145(testChar,"m",4,realmReq145(testChar,"m",4),0)');assert.equal(run('JSON.stringify(energy(testChar).bonus)'),before);
});
check('v1.51 compound penalty affects realm mastery independently of academic mastery',()=>{
  run('energy(testChar).m=2;energy(testChar).a=2;state148(testChar).aura="general";state148(testChar).entered=true;academic145(testChar)["마법"].realms[2]=0;insight145=()=>{}');
  const start=run('academic145(testChar)["마법"].mastery');
  run('inAcademic145({subject:"마법",type:"practice",hours:1},()=>fieldGrowth135(testChar,4,1))');
  const delta=run('academic145(testChar)["마법"].mastery')-start;
  assert.ok(delta>0);assert.ok(Math.abs(run('realmMastery145(testChar,"m")')-delta*Math.pow(2,-.75))<1e-7);
});
check('v1.51 martial stages honor insight and high ranks remain provisional',()=>{
  run('energy(testChar).a=7;state148(testChar).aura="general";state148(testChar).tech.weapon=5000;academic145(testChar)["무술"].insight=0');
  assert.equal(run('martialStanding150(testChar)'),'술법 성취 부족');
  assert.equal(run('insightNeed145("a",6)'),0);assert.ok(run('insightNeed145("a",7)')>0);
  run('academic145(testChar)["무술"].insight=1000');assert.equal(run('martialStanding150(testChar)'),'소드 마스터');
  run('energy(testChar).a=12');assert.match(run('martialStanding150(testChar)'),/판정 보류/);assert.match(run('realmLabel145("m",12,false)'),/초월자/);
});
check('v1.51 spirit mode group mastery never updates general magic',()=>{
  run('sys150(testChar).spiritMagic["magic:fire:ball"]=10;state148(testChar).tech["magic:fire:ball"]=55');
  assert.equal(run('groupsMode151(testChar,"spiritMagic")["spirit:magic"]'),5);
  run('gainMode151(testChar,"spiritMagic","magic:fire:ball",10,true)');assert.equal(run('state148(testChar).tech["magic:fire:ball"]'),55);
  assert.ok(run('groupsMode151(testChar,"spiritMagic")["spirit:magic"]')>5);
});
check('v1.51 focus rates and derived parent mastery',()=>{
  run('sys150(testChar).divineTech["divine:healing:basic"]=0;sys150(testChar).focus151={divineTech:{focus:"divine:healing:basic",path:"divine:healing"}}');
  assert.equal(run('gainMode151(testChar,"divineTech","divine:healing:basic",10)'),10);
  assert.equal(run('groupsMode151(testChar,"divineTech")["divine:healing"]'),5);
  assert.match(run('modeFocusUI151(testChar,"divineTech")'),/메인 성장 경로/);
  run('sys150(testChar).divineTech["divine:healing:basic"]=0;sys150(testChar).focus151.divineTech={}')
  assert.equal(run('gainMode151(testChar,"divineTech","divine:healing:basic",10)'),2);
});
check('v1.51 prayer advances acquired divine skill without new scheduled action',()=>{
  run('divine147(testChar).rank=1;divine147(testChar).unlocked=true;testChar.fatigue=0;sys150(testChar).divineTech["divine:healing:basic"]=0');
  run('divinePrayerHour147(testChar)');assert.ok(run('sys150(testChar).divineTech["divine:healing:basic"]')>0);
});
check('v1.51 new skill entry and existing academic ranks advance',()=>{
  run('sys150(testChar).assassinTech["assassin:stealth:basic"]=3;academic145(testChar)["암살술"].mastery=500');
  assert.equal(run('entered146(testChar,"암살술")'),true);assert.ok(run('assassinRank147(testChar)')>0);
});
check('v1.51 recoverable divine penalty and save round trip',()=>{
  run('d150.rank=2;d150.regrowth150=1;d150.todayPrayer=3;d150.good149=100;d150.goodTrend149=100;d150.faith=10000;d150.lastRankDay=d150.day;finalizePrayerDay147(testChar,d150)');
  assert.equal(run('d150.regrowth150'),0);
  assert.ok(run('divineTarget147(d150)')>2);
  assert.equal(run('validate(JSON.parse(JSON.stringify(db)))'),true);
  assert.equal(run('db.slots.length'),10);
});
console.log('v1.51 regression checks passed');
