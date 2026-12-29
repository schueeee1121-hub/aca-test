'use strict';
// v1.57 presentation layer. The existing game functions remain the source of truth.
const NAV157=[['status','상태'],['schedule','생활'],['learning','학문'],['academy','아카데미'],['social','사회'],['world','세계'],['records','설정']];
function activeNav157(key){return tab===key||key==='learning'&&['realm','skills'].includes(tab)||key==='world'&&tab==='other';}
nav108=function(){
 return '<nav class="nav nav130 folioNav157" aria-label="주요 메뉴"><span class="navBrand157">아르카디아'+(ACA_TEST?' <small>TEST</small>':'')+'</span><div class="navLinks157">'+NAV157.slice(0,6).map(([key,label])=>'<button type="button" class="navLink157'+(activeNav157(key)?' current157':'')+(key==='academy'&&char()?.notice120?.academy?' notice157':'')+'" '+(activeNav157(key)?'aria-current="page" ':'')+'onclick="switchTab(\''+key+'\')">'+label+'</button>').join('')+'</div><button type="button" class="navSettings157'+(activeNav157('records')?' current157':'')+'" '+(activeNav157('records')?'aria-current="page" ':'')+'onclick="switchTab(\'records\')" aria-label="설정"><span aria-hidden="true">⚙</span> 설정</button></nav>';
};
const learningBefore157=learningUI130;
learningUI130=function(c){return learningBefore157(c).replace('<div class="panel actionrow">','<div class="subnav157 actionrow" role="navigation" aria-label="학문 메뉴">');};
const dexBefore157=dexUI104;
dexUI104=function(){return dexBefore157().replace('<div class="actionrow">','<div class="subnav157 actionrow" role="navigation" aria-label="도감 분류">');};
const mapBefore157=worldMap107;
worldMap107=function(){return mapBefore157().replace('<div class="actionrow">','<div class="subnav157 actionrow" role="group" aria-label="지도 종류">');};
function settingsUI157(c){
 let mode=system152(c).mode;
 // All original setting storage/handlers retained. Redundant install/version/help/backup actions stay at Home.
 return `<section class="settings157"><div class="panel settingsGroup157"><h2>게임 설정</h2><label class="settingRow157"><span>효과음</span><input class="switch157" type="checkbox" role="switch" ${muted111()?'':'checked'} onchange="setSound111(this.checked)"></label><label class="settingRow157"><span>외부 이벤트 차단<small>필수 진행 이벤트는 유지됩니다.</small></span><input class="switch157" type="checkbox" role="switch" ${state148(c).blockExternal?'checked':''} onchange="toggleEvents148(this.checked)"></label><label class="settingRow157"><span>전투 조작 방식</span><select aria-label="전투 조작 방식" onchange="editLoadout152('mode',0,this.value)"><option value="mixed" ${mode==='mixed'?'selected':''}>혼합형</option><option value="direct" ${mode==='direct'?'selected':''}>직접 선택형</option></select></label></div><div class="panel settingsGroup157"><h2>저장 관리</h2><div class="settingRow157"><span>백업 내보내기<small>현재 저장 데이터를 파일로 보관합니다.</small></span><button onclick="exportSave()">내보내기</button></div><div class="settingRow157"><span>홈으로 나가기</span><button onclick="goHome()">이동</button></div>${notice.includes('저장 실패')?'<div class="settingRow157"><span class="error">저장 실패</span><button onclick="if(save()){notice=\'\';render()}">다시 저장</button></div>':''}<div class="settingRow157 critical157"><span>회차 포기<small>현재 생애가 삭제됩니다. RP는 지급되지 않습니다.</small></span><button class="danger" onclick="deleteSlot()">포기</button></div></div><details class="panel help157"><summary>도움말</summary>${combatHelp()}</details></section>`;
}
