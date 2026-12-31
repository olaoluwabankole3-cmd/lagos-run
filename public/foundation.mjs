import {readRecovery} from './public-works.mjs';
import {readWeather} from './weather.mjs';

const minutesInDay = 1440;
export const timeScale = 18; // 80 real minutes per island day.
export const initialMinute = 16 * 60 + 20;
export const marinaReward = 250;
export const saveKey = 'lagos-run:foundation';
const checkpoints = ['talk', 'papers', 'car', 'bridge', 'done'];
const transition = { talk: 'guide-spoken', papers: 'papers-collected', car: 'job-car-entered', bridge: 'car-parked' };

export function dayMinute(value) {
  // Avoid rounding a same-day wait just below an exact clock-in or payday.
  const offset=value%minutesInDay;
  return offset<0?(offset+minutesInDay)%minutesInDay:offset===0?0:offset;
}

export function clockText(minute) {
  const time = Math.floor(dayMinute(minute));
  return `${String(Math.floor(time / 60)).padStart(2, '0')}:${String(time % 60).padStart(2, '0')}`;
}

function smooth(from, to, value) {
  const t = Math.max(0, Math.min(1, (value - from) / (to - from)));
  return t * t * (3 - 2 * t);
}

export function daylight(minute) {
  const angle = (dayMinute(minute) - 360) / minutesInDay * 2 * Math.PI;
  const elevation = Math.sin(angle) * .88;
  // Keep the island's six-to-six clock. The two sources cross the
  // horizon during separate intervals so the shadow map can change hands.
  const morning=(1+Math.cos(angle))*.5;
  return {
    position: [Math.cos(angle), elevation, -.32],
    morning,
    moon:smooth(.025,.42,-elevation),
    mist:morning*Math.exp(-((elevation-.018)**2)/.022),
    daylight: smooth(-.09, .18, elevation),
    direct: smooth(0, .23, elevation),
    warmth: smooth(-.16, .014, elevation) * (1 - smooth(.12, .48, elevation)),
  };
}

/**
 * Find the clear part of a camera boom before a volume. The solver checks the
 * full 3D segment and refines the first blocked interval.
 */
export function cameraClearance(anchor, camera, isSolid, sampleSize = .16) {
  const x = camera.x - anchor.x, y = camera.y - anchor.y, z = camera.z - anchor.z;
  const steps = Math.max(1, Math.ceil(Math.hypot(x, y, z) / sampleSize));
  const hits = t => isSolid(anchor.x + x * t, anchor.y + y * t, anchor.z + z * t);
  for (let step = 1; step <= steps; step++) {
    const t = step / steps;
    if (!hits(t)) continue;
    let clear = (step - 1) / steps, blocked = t;
    for (let i = 0; i < 7; i++) {
      const mid = (clear + blocked) / 2;
      if (hits(mid)) blocked = mid;
      else clear = mid;
    }
    return clear;
  }
  return 1;
}

export function playerName(value) {
  return typeof value==='string'?value.replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g,'').trim().replace(/\s+/g,' ').slice(0,24):'';
}

// Existing activity saves count towards the same journey, even for returning
// players who finished their jobs in a different order.
export function nextChapter(save,life,hasBike=true){
  if(!save.completed)return 'dispatch';
  if(!life.district.orders)return 'market';
  if(!life.profile(0).fares&&!life.profile(1).fares)return 'cloth';
  if(hasBike&&!save.harbourTime)return 'ride';
  return 'city';
}
function freshSave() {
  return { version: 1, playerName:'',lead:1,quay:false,harbourTime:0,minute: initialMinute, reconstruction:readRecovery(), checkpoint: null, completed: false, weather:readWeather() };
}

export function readFoundationSave(storage) {
  try {
    const item = JSON.parse(storage.getItem(saveKey));
    if (!item || item.version !== 1 || !Number.isFinite(item.minute)) return freshSave();
    const completed = item.completed === true;
    return {
      version: 1,
      playerName:playerName(item.playerName),
      lead:item.lead===0?0:1,
      quay:item.quay===true,
      harbourTime:Number.isFinite(item.harbourTime)&&item.harbourTime>0?item.harbourTime:0,
      minute: dayMinute(item.minute),
      reconstruction:readRecovery(item.reconstruction),
      checkpoint: checkpoints.includes(item.checkpoint) && (item.checkpoint !== 'done' || completed) ? item.checkpoint : null,
      completed,
      weather:readWeather(item.weather),
    };
  } catch {
    return freshSave();
  }
}

/** @typedef {{type: 'guide-spoken'|'papers-collected'|'job-car-entered'|'car-parked'}} MarinaEvent */
export function createMarinaJob(data, persist) {
  let step = null;
  return {
    get step() { return step; },
    get cash() { return data.completed ? marinaReward : 0; },
    start(resume = false) {
      step = resume && data.checkpoint ? data.checkpoint : 'talk';
      data.checkpoint = step;
      persist();
      return step;
    },
    leave() { step = null; },
    /** @param {MarinaEvent} event */
    dispatch(event) {
      if (!transition[step] || transition[step] !== event.type) return false;
      step = checkpoints[checkpoints.indexOf(step) + 1];
      data.checkpoint = step;
      const paid = step === 'done' && !data.completed;
      if (step === 'done') data.completed = true;
      persist();
      return { step, paid };
    },
  };
}

export const postcardSubjects=[
  ['Tare at the ferry','Use Portrait near the marina dispatch office while playing as Tare.'],
  ['Broad Street','Get in a car on Broad Street and take an orbit shot near the map arrival point.'],
  ['On the lagoon','Board the speedboat or jet ski at the marina and photograph the ride.'],
];
export function postcardSubject({travel,portrait,tare,officeDistance,streetDistance}) {
  if(travel==='foot'&&portrait&&tare&&officeDistance<=30) return 0;
  if(travel==='car'&&streetDistance<=65) return 1;
  if(travel==='boat'||travel==='jetski') return 2;
  return -1;
}

export function readAlbum(storage){
  let photos=[];
  try {photos=JSON.parse(storage.getItem('lagos:postcards'))||[];} catch {}
  const cards=postcardSubjects.map((_,i)=>typeof photos[i]==='string'&&photos[i].startsWith('data:image/jpeg;base64,')?photos[i]:null);
  return {
    cards,
    get count(){return cards.filter(Boolean).length;},
    get payout(){return cards.every(Boolean)?500:0;},
    capture(index,preview){
      if(index<0||index>=cards.length||!preview) return null;
      const original=this.payout;
      cards[index]=preview;
      let saved=true;
      try {storage.setItem('lagos:postcards',JSON.stringify(cards));} catch { saved=false; }
      return {earned:this.payout-original,saved};
    },
  };
}
