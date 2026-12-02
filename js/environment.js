'use strict';
const ACA_TEST=location.pathname.split('/').includes('aca-test');
function acaVersion(v){if(typeof v!=='string')return NaN;let m=v.match(/^(\d+)\.(\d{2})$/);if(m)return Number(m[1])*100+Number(m[2]);m=v.match(/^(\d+)\.(\d)\.(\d)$/);return m?Number(m[1])*100+Number(m[2])*10+Number(m[3]):NaN;}
if(ACA_TEST){document.title+=' TEST';document.querySelector('link[rel="manifest"]').href='./manifest-test.json';}
