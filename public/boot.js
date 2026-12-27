import {progress} from '/recovery.mjs';
import {landscapeGate} from '/touch.mjs';
export const turnPhone=landscapeGate();
const titleFull=document.getElementById('titleFull');
const touch=matchMedia('(pointer:coarse)');
const installed=matchMedia('(display-mode: fullscreen)');
let exited=false;
function syncFull(){
  const full=!!document.fullscreenElement;
  titleFull.hidden=!touch.matches||!document.fullscreenEnabled||(!full&&installed.matches);
  titleFull.textContent=full?'Exit full screen':'Full screen';
  document.getElementById('touchFull').textContent=titleFull.textContent;
}
document.addEventListener('fullscreenchange',()=>{
  exited=!document.fullscreenElement;
  syncFull();
});
syncFull();
export async function toggleFull(){
  if(document.fullscreenElement)return document.exitFullscreen();
  await document.documentElement.requestFullscreen({navigationUI:'hide'});
  try{await screen.orientation?.lock?.('landscape');}catch{/* Manual rotation remains available. */}
}
export function launchFull(){
  if(touch.matches&&!exited&&document.fullscreenEnabled&&!document.fullscreenElement&&!installed.matches)
    toggleFull().catch(()=>{}); // A declined request must never prevent play.
}
titleFull.onclick=()=>toggleFull().catch(()=>{titleFull.textContent='Unavailable';});
const nameField=document.getElementById('playerName');
try {
  const name=JSON.parse(progress.getItem('lagos-run:foundation'))?.playerName;
  if(typeof name==='string'&&name.trim()){
    nameField.value=name.slice(0,24);
    document.getElementById('start').textContent='Continue';
  }
} catch {}
nameField.addEventListener('input',()=>nameField.setCustomValidity(''));
document.getElementById('showControls').onclick=()=>document.getElementById('controls').showModal();
document.getElementById('closeControls').onclick=()=>document.getElementById('controls').close();
const loading=document.getElementById('cityLoading');
const display=document.getElementById('display');
const quality=document.getElementById('graphicsQuality');
const exposure=document.getElementById('exposure');
const motionBlur=document.getElementById('motionBlur');
const depthFocus=document.getElementById('depthFocus');
const lens=document.getElementById('speedLens');
let saved={};
try { saved=JSON.parse(progress.getItem('lagos:display'))||{}; } catch {}
const initialHigh=saved.quality==='high';
function assetHint(){
  document.getElementById('assetHint').hidden=!matchMedia('(pointer:coarse)').matches||initialHigh===(quality.value==='high');
}
quality.addEventListener('change',assetHint);
function showSettings() {
  quality.value=saved.quality||'auto';
  assetHint();
  exposure.value=saved.exposure??1;
  document.getElementById('perfToggle').checked=!document.getElementById('perfPanel').hidden;
  lens.checked=saved.lens!==false;
  motionBlur.checked=saved.blur!==false;
  depthFocus.checked=saved.focus!==false;
  const inGame=!document.getElementById('intro').open;
  document.getElementById('deviceStart').hidden=!inGame;
  document.getElementById('deviceLong').hidden=!inGame||document.getElementById('deviceStart').dataset.running==='yes';
  document.getElementById('deviceHelp').textContent=inGame?
    'Test for 10 minutes across different areas or run a quick check. Both apply your settings. Menus pause timing. Changing settings ends the test. Reports stay here until you share them.':
    'Start playing to run the test. Results stay on this device.';
  display.showModal();display.scrollTop=0;
}
document.getElementById('openDisplay').onclick=showSettings;
document.getElementById('worldDisplay').onclick=showSettings;
document.getElementById('closeDisplay').onclick=()=>display.close();
document.getElementById('saveDisplay').onclick=()=>{
  saved={quality:quality.value,exposure:Number(exposure.value),lens:lens.checked,blur:motionBlur.checked,focus:depthFocus.checked};
  try { localStorage.setItem('lagos:display',JSON.stringify(saved)); } catch {}
  window.dispatchEvent(new CustomEvent('displaysettings',{detail:saved}));
  display.close();
};
export const displaySettings=()=>saved;
function showFailure(message) {
  loading.hidden=false;
  loading.textContent=message;
  document.getElementById('welcome').hidden=true;
  const retry=document.createElement('button');
  retry.type='button';
  retry.textContent='Reload game';
  function checkConnection(){
    retry.disabled=!navigator.onLine&&!document.body.dataset.offlineReady;
    retry.textContent=retry.disabled?'Waiting for connection…':'Reload game';
  }
  checkConnection();
  for(const event of ['online','offline','packready'])addEventListener(event,checkConnection);
  retry.onclick=()=>location.reload();
  const gallery=document.createElement('a');
  gallery.href='/characters/tare';
  gallery.textContent='See in-game photos';
  gallery.style.cssText='display:inline-block;margin-top:18px;text-decoration:underline';
  loading.append(retry,gallery);
  document.getElementById('intro').classList.add('loadError');
}
import('/game.js').catch(error=>{
  console.error(error);
  showFailure(error.message==='WebGL unavailable'
    ?'3D graphics are unavailable. Open in a browser with WebGL 2 and hardware acceleration enabled.'
    :'Lagos Island couldn’t load. Check your connection and reload.');
});
