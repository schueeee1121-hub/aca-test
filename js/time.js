'use strict';
// First systems update. Keep legacy integer-hour simulation and save keys.
const SPEEDS130=[0,1,2,5,10,50];
let speed130=0, elapsed130=0, busy130=false, lastWall130=performance.now(), learningTab130='realm';
const portrait130=()=>matchMedia('(orientation: portrait)').matches;
function pause130(){speed130=0;elapsed130=0;lastWall130=performance.now();updateSpeed130();}
function blocked130(){let c=screen==='play'?char():null;return !c||document.hidden||portrait130()||!!c.battle||!!c.pendingEvents?.length||planEdit70||pwaApplying||storageBlocked;}
function updateSpeed130(){document.querySelectorAll('[data-speed130]').forEach(b=>{b.classList.toggle('primary',Number(b.dataset.speed130)===speed130);b.setAttribute('aria-pressed',String(Number(b.dataset.speed130)===speed130));});let e=document.getElementById('speedStatus130');if(e)e.textContent=speed130?`${speed130}배속 · 1배속 기준 1시간/12초`:'일시정지';}
function setSpeed130(n){if(!SPEEDS130.includes(n))return;if(n&&planEdit70){planEdit70=false;}if(n&&blocked130()){pause130();return;}goalStop138=false;speed130=n;elapsed130=0;lastWall130=performance.now();if(n)render();updateSpeed130();}
const advanceBefore130=advance;
advance=function(...args){return advanceBefore130.apply(this,args);};
const actBefore130=act;act=function(...args){if(!busy130)pause130();return actBefore130.apply(this,args);};
const openSlotBefore130=openSlot;openSlot=function(...args){pause130();return openSlotBefore130.apply(this,args);};
const goHomeBefore130=goHome;goHome=function(...args){pause130();return goHomeBefore130.apply(this,args);};
// Use the SAME scheduledHour/tick path as manual advance. Never call tick twice.
function pulse130(){const now=performance.now(),dt=Math.min(250,Math.max(0,now-lastWall130));lastWall130=now;if(blocked130()){if(speed130)pause130();return;}if(!speed130||busy130||batching)return;elapsed130+=dt*speed130;let n=Math.min(4,Math.floor(elapsed130/12000));if(!n)return;elapsed130-=n*12000;let c=char();busy130=true;batching=true;try{for(let i=0;i<n;i++){if(char()!==c||blocked130()||!speed130||goalStop138)break;let old=c.hour;inScheduledHour=true;try{scheduledHour(c)}finally{inScheduledHour=false;}if(c.hour!==old+1){pause130();if(!goalStop138&&!c.pendingEvents?.length)notice='시간 진행 중단: 행동 시간을 확인하세요.';break;}}}catch(e){pause130();notice='시간 진행 오류: '+e.message;console.error(e);}finally{batching=false;busy130=false;}if(char()===c&&screen==='play')save();if(blocked130())pause130();render();}
setInterval(pulse130,100);
document.addEventListener('visibilitychange',()=>{pause130();});
document.addEventListener('focusin',e=>{if(e.target.matches?.('input,select,textarea')&&!e.target.closest?.('.speed130'))pause130();});
window.addEventListener('pagehide',pause130);
window.addEventListener('resize',()=>{if(portrait130())pause130();});
