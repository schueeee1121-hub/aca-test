const renderBefore130=render;render=function(){if(blocked130()&&speed130)pause130();renderBefore130();updateSpeed130();};
const rotate130=document.createElement('div');
rotate130.className='rotate130';
rotate130.innerHTML='<h2>화면을 가로로 회전해 주세요</h2><p>아르카디아 아카데미는 가로 화면에서 플레이할 수 있습니다.</p><p>세로 화면에서는 시간이 정지됩니다.</p>';
document.body.appendChild(rotate130);
render();
if(ACA_TEST){
 const badge=document.createElement('div');badge.className='testBadge157';badge.textContent='TEST · v'+PWA_VERSION;
 badge.setAttribute('aria-label','테스트 버전');document.body.appendChild(badge);
}
