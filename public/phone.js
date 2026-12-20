import {controllerLink} from '/recovery.mjs';
import {landscapeGate} from '/touch.mjs';
const gate=landscapeGate();
const code = new URLSearchParams(location.search).get('code') || '';
const status = document.querySelector('#status');
const controls = {type:'input', steer:0, gas:0, brake:0, hand:0};
const wheel = document.querySelector('#wheel');
const steering = document.querySelector('#steering');
let connected = false;
let steeringPointer = null;
let startX = 0;
const pedals = document.querySelectorAll('[data-pedal]');
function send() {
  if (connected) socket.send(JSON.stringify(controls));
}
function steer(value) {
  controls.steer = Math.max(-1,Math.min(1,value));
  wheel.style.transform = 'rotate('+controls.steer*85+'deg)';
  send();
}
steering.addEventListener('pointerdown', e => {
  if (steeringPointer !== null) return;
  startX = e.clientX;
  steeringPointer = e.pointerId;
  steering.setPointerCapture(e.pointerId);
});
steering.addEventListener('pointermove', e => {
  if (e.pointerId === steeringPointer) steer((e.clientX-startX)/(steering.clientWidth*.34));
});
for (const event of ['pointerup','pointercancel','lostpointercapture']) {
  steering.addEventListener(event, e => {
    if (e.pointerId !== steeringPointer) return;
    steeringPointer = null;
    steer(0);
  });
}
const pedalPointers = new Map();
for (const button of pedals) {
  button.addEventListener('pointerdown', e => {
    if (pedalPointers.has(button)) return;
    pedalPointers.set(button,e.pointerId);
    button.setPointerCapture(e.pointerId);
    controls[button.dataset.pedal] = 1;
    button.classList.add('active');
    send();
  });
  for (const event of ['pointerup','pointercancel','lostpointercapture']) {
    button.addEventListener(event, e => {
      if (pedalPointers.get(button) !== e.pointerId) return;
      pedalPointers.delete(button);
      controls[button.dataset.pedal] = 0;
      button.classList.remove('active');
      send();
    });
  }
}
function release() {
  if (steeringPointer !== null && steering.hasPointerCapture(steeringPointer)) steering.releasePointerCapture(steeringPointer);
  steeringPointer = null;
  for (const button of pedals) {
    const id = pedalPointers.get(button);
    if (id !== undefined && button.hasPointerCapture(id)) button.releasePointerCapture(id);
    pedalPointers.delete(button);
    controls[button.dataset.pedal] = 0;
    button.classList.remove('active');
  }
  steer(0);
}
const socket=controllerLink('/input?code='+encodeURIComponent(code),message=>{
  connected=message.type==='ready';
  status.textContent=connected?'Connected':'Scan a fresh code from the game';
},()=>{
  connected=false;
  release();
  status.textContent='Reconnecting…';
});
new MutationObserver(()=>{if(gate.open)release()}).observe(gate,{attributes:true,attributeFilter:['open']});
window.addEventListener('blur', release);
document.addEventListener('visibilitychange', () => { if (document.hidden) release(); });
setInterval(send,100);

for(const button of document.querySelectorAll('[data-action]')) {
  button.addEventListener('pointerdown',()=>{
    if(connected) {
      socket.send(JSON.stringify({type:'action',action:button.dataset.action}));
    }
  });
}
