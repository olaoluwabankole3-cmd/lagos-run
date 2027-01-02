import {updateFabric} from '/body-motion.js';
import {advanceFabric} from './fabric.mjs';
import {holdProp,grip as gripFingers} from '/hands.js';
import {officeTrim} from '/roofline.js';
import {cityLight,loadIslandLight} from '/realism.js';
import {employer,careerLine,absenceRisk} from './careers.mjs';
import {alertText,atRisk} from './banking.mjs';
import {quote,listed,portfolio} from './property.mjs';
import {growthScene} from './growth-scene.js';
import {projects,status as growthStatus} from './city-growth.mjs';
import {publicWorks} from './public-works-scene.js';
import {advanceWorks,stage as workStage,pending as workPending,bulletin as worksBulletin,programmes} from './public-works.mjs';
import {floodService} from './flood-service.js';
import {wade,resistance as waterDrag} from './flood.mjs';
import {fireService} from '/fire-service.js';
import {hospital,trolley,recline} from '/hospital.js';
import {severity,dispatch as dispatchAid,advance as advanceAid,diversion,roadsideFix} from '/incident.mjs';
import {responseVehicle} from '/response.js';
import {registration,screening} from '/inspection.mjs';
import {inspectVehicle,roadside} from '/inspection-view.js';
import {setRegistration} from '/city.js';
import {compound} from '/compound.js';
import {uniform} from '/uniform.js';
import {divisionScene} from '/division.js';
import {initiative,contactLoad,evasive,styles,recoilStep,fighter,begin,impact,tickFight,pose,facing} from './combat.mjs';
import {condition,exert,reactToBlow,changeShirt,advanceBody,mobility,strike,clearCondition} from '/condition.mjs';
import {cameraRig,overhead} from '/camera-rig.mjs';
import {setBreeze} from '/breeze.mjs';
import {lagoonDrift} from '/flotsam.js';
import {citySound} from '/city-sound.js';
import {roadAudio} from '/road-audio.js';
import {transmission} from '/drivetrain.mjs';
import {createCockpit} from '/cockpit.js';
import {rideStep} from '/motoring.mjs';
import {friendships} from '/friendships.mjs';
import {setTask} from '/daily.js';
import {marketLayout,streetMarket} from '/market.js';
import {exchange} from '/face.mjs';
import {progress,controllerLink} from '/recovery.mjs';
import {createMonitor,deviceTest} from './monitor.mjs';
import {hallZ,hallName,ticketCode,nextService,arrival,turnaround} from './terminal.mjs';
import {aviation} from './flight.js';
import {target as flightTarget} from './flight.mjs';
import {addresses,inIkeja,ikejaLand,runs,curb,stopped,airportPose,airportLap} from './ikeja.mjs';
import {mainlandLand,mainlandDeck,mainlandSites,towns,markets,flats,stopsML,railPose,rideDuration} from './mainland.mjs';
import {viLand,viDeck,viSites,viPose,viLap,viGap} from './victoria.mjs';
import {ikoyiLand,ikoyiSites,ikoyiDeck,marinaAccess,ikoyiTrafficPose,ikoyiLap} from './lekki.mjs';
import {venueAt} from './lekki.mjs';
import {panelLookup,scheduledStep,trafficStride,crossroads,ahead,bayOffset,movePace,signalGap,blockedExit} from '/traffic.mjs';
import {trafficLaw,controlledRoads,offences} from '/traffic-law.mjs';
import {buildLights,buildStop} from '/signals.js';
import {streetMemory,recollection,smallTalk,giveRoutine,resetMind,witness,greeting,onDuty,streetLine} from '/neighbours.mjs';
import {crewClient} from '/crew.js';
import {pursuitState,stars,incidentDesk,localCaller,description,identified,sector,canDetain,checkpoint} from '/pursuit.mjs';
import {makeQuay,buildLink} from '/quay.js';
import {districtPhone} from '/district.js';
import {lekkiTrafficPose,linkX,linkHeight,linkDeck,linkProgress,lekkiDrop,deckAt as quayDeck,centerX,deck as quayHeight,shoreZ,stops,docks,secondsToDock,mart,records,venues,openAt} from '/quay.mjs';
import {finishes,repairQuote,islandLife,islandRadio} from '/island.mjs';
import {propContact,propWear,corners,damagedGrip,suspensionStep,boxContact,closest,massOf,resolveImpact,clamp,surfaces} from '/impacts.mjs';
import {createCrashEffects} from '/crash-effects.js';
import {bindStreetProps,buildPartitions,loadPanel,resistance,pedestrianPhysics} from '/crash-world.js';
import {dressWaterfront,lagoonBirds} from '/waterfront.js';
import {displaySettings,turnPhone,launchFull,toggleFull} from "/boot.js";
import {bindStick,mobileScale,graphicsProfile} from '/touch.mjs';
import {assetURL,buildingRuns,actorIndices,actorDetail,tileHarbour} from '/render-budget.js';
import {streetLens,createPortraitLens} from '/portrait.js';
import * as T from '/three.module.js';
import {curbsideCars,makeCar,makeContactShadow,crowdShade} from '/city.js';
import {loadBlenderCity} from '/blender-city.js';
import {characterClimate,loadCharacter,boardingSpot,riderPose,releaseRider,reachFor} from '/lead-character.js';
import {loadFleet,fleetReady,configureFleet,vehicleDetail,restoreVehicles} from '/fleet.js';
import {engineAcceleration,garage,hullTouchesMarina,joinBridgeDeck,makeBridge,makeCrowd,makeHelicopter,makeMarinaTrial,makePerson,makeShot,makeVessel,marina,onBridge,paintBridge,updateCrowd,updateShots,vessels} from '/playground.js';
import {circleTouches,footprint,footprintProbes,footprintsOverlap,moveWithCollision,pedestrianRadius,vehicleFootprint} from '/collision.js';
import {createLagoonMirror,waterClock} from '/water.js';
import {clone as cloneRig} from '/utils/SkeletonUtils.js';
import {loadCycling,makeBicycle,makeMotorbike} from '/cycle-world.js';
import {createRide,stepRide,deckAt,grade,gravity,fixedStep} from '/harbour/ride.mjs';
import {createRideAudio} from '/harbour/audio.js';
import {playerName,nextChapter,postcardSubjects,postcardSubject,readAlbum,cameraClearance,clockText,createMarinaJob,dayMinute,readFoundationSave,saveKey,timeScale} from '/foundation.mjs';
import {coast,createDaylight,broadPoint,broadShops,fillingStation,motorWorks} from '/daylight.js';
import {footPace,groundMotion,jumpImpulse,landDuration,proneDuration,rollDistanceAt,rollDuration} from '/locomotion.mjs';
import {advanceWeather,boatMotion,showerAt,roadResponse,stepCarSpeed,weatherLabel} from '/weather.mjs';
import {createWeatherEffects} from '/weather-effects.js';
import {createMarinaOffice} from '/marina-office.mjs';
import {HDRLoader} from '/HDRLoader.js';
import {indexOutline,registerPanel,streetContact,gapAt,registerPlanter,registerPumpIsland,blocked as cityBlocked,cameraSolid,bounds,indexCityCollision,inWater,makeCity,nearestNode,nodes,overviewLabels,pathBetween,roads,routeChoices,safeHouse,spaces,spawn,trafficPose,trafficRoute} from '/streets.js';

const get = id => document.getElementById(id);
const stage = get('stage');
const intro = get('intro');
const pairing = get('pairing');
const streetMap = get('streetMap');
const garageDialog=get('garage');
const speech=get('speech'),waterSale=get('waterSale');
let talkingTo=null;
const clockDialog=get('clockDialog');
const clockButton=get('clockButton');
const controls=get('controls');
const save=readFoundationSave(progress);
const orders=save.reconstruction;
const jobOpen=k=>workPending(orders,k);
const jobStatus=k=>worksBulletin(orders,k,save.minute,repairs.hold(k)||k==='quay'&&!!brigade.active);
function recordShopClosed(){
  const shop=quay.commerce.stores.get(records);
  return !!(shop.outage||shop.evacuating||shop.duration||shop.history?.until>Date.now());
}
function elapse(minutes){
  const quayPhase=workStage(orders,'quay'),roadPhase=workStage(orders,'road');
  const midnight=save.minute+minutes>=1440;
  const career=life.district.career,shift=career.job?.shift;
  const latest=career.history[0];
  const hour=Math.floor((save.minute+minutes)/60)!==Math.floor(save.minute/60);
  if(minutes<1&&career.job?.next===orders.day&&!shift){
    const e=employer(career.job.id);
    const until=e.start-save.minute;
    if(until>60&&until-minutes<=60)dispatchNotice(e.manager+' · See you in an hour at '+e.name+'.',5);
    if(until>0&&until<=minutes)dispatchNotice(e.name+' · Shift starting. Clock in by '+clockText(e.start+15)+'.',5);
  }
  const store=hour&&career.job&&[...quay.commerce.stores.values()].find(s=>s.site.id===career.job.id);
  const changed=life.develop(save.minute,minutes,jobOpen('quay'),!!(store&&(store.outage||store.evacuating||store.duration||store.history?.until>Date.now())),hour&&recordShopClosed());
  if(shift&&!career.job?.shift)district.endShift();
  save.minute=advanceWorks(orders,save.minute,minutes,repairs.hold('quay')||!!brigade.active,repairs.hold('road'));
  const q=workStage(orders,'quay'),r=workStage(orders,'road');
  if(changed&&minutes<1){
    const p=projects.find(p=>changed.has(p)&&Math.hypot(player.position.x-p.x,player.position.z-p.z)<90);
    if(p)dispatchNotice(p.title+' · '+branchStatus(p),3.5);
  }
  if(q!==quayPhase)flood.restoreSite();
  if(q!==quayPhase||r!==roadPhase){
    if(minutes<1)dispatchNotice(q!==quayPhase?'Àjàlá Quay · '+programmes.quay[q][1]:'Broad Street · '+programmes.road[r][1],3.2);
  }
  if(midnight)quay.setSuite(life.district.suite,life.district.bank.holds.suite);
  if(midnight&&minutes<1){
    const due=portfolio(life.district).collect,bank=alertText(life.district);
    const late=Object.values(life.district.property.accounts).some(a=>a.business?.staff.some(e=>e.overdue));
    if(late)dispatchNotice('My businesses · Unpaid wages. Open Payroll to settle.',6);
    else if(bank)dispatchNotice('Quay Bank · '+bank,6);
    else if(due)dispatchNotice('Island phone · ₦'+due.toLocaleString('en-NG')+' income available',4);
  }
  if(latest!==career.history[0]&&minutes<1)dispatchNotice(career.history[0].text,6);
  if(midnight||changed||latest!==career.history[0]||q!==quayPhase||r!==roadPhase)persist();
}
const album=readAlbum({getItem:key=>localStorage.getItem(key),setItem:(key,value)=>localStorage.setItem(key,value)});
const weather=save.weather;
const airAtPlayer={},atRest={shelter:1,far:true};
const chapter=()=>nextChapter(save,life,!!cycling);
let afterRain=false;
let completion=null;
let atLookout=false;
const marinaJob=createMarinaJob(save,persist);
const life=islandLife(progress,()=>marinaJob.cash+album.payout);
const development=life.district.development;
life.district.property.day=orders.day;
const branchStatus=p=>growthStatus(p,development[p.id],save.minute);
const radio=islandRadio(()=>life.district.records.vinyl);
let storageReady=true;
let saveInterval=0;
let graphicsLost=false,fatal=false;
function sessionStatus(){
  const banner=get('sessionStatus');
  banner.textContent=[!storageReady?'Progress could not be saved':'',!navigator.onLine&&!document.body.dataset.offlineReady?'Offline · city detail paused':''].filter(Boolean).join(' · ');
  banner.hidden=!banner.textContent;
  get('recoverReload').disabled=!navigator.onLine&&!document.body.dataset.offlineReady;
}
for(const event of ['online','offline','packready'])addEventListener(event,sessionStatus);
sessionStatus();
function persist(){
  if(fatal)return;
  saveInterval=0;
  let ok=true;
  try{progress.setItem(saveKey,JSON.stringify(save));}catch{ok=false;}
  storageReady=life.save()!==false&&ok;
  sessionStatus();
}
function refreshClock() {
  const time=clockText(save.minute);
  if(clockButton.textContent!==time) clockButton.textContent=time;
  if(clockDialog.open) {
    get('profilePlayer').textContent=save.playerName+' · '+life.district.orders+' fish runs · '+(life.profile(0).fares+life.profile(1).fares)+' fares';
    document.querySelector('[data-outfit="4"]').hidden=!life.district.prints;
    const p=life.profile(driverId());
    get('profileName').textContent=leads[driverId()].name+'   ·   Profile & clothing';
    get('swapLead').disabled=!canSwitchLead();
    get('swapLead').textContent='Switch to '+leads[1-driverId()].name+(canSwitchLead()?'':' · Free roam on foot');
    get('stats').textContent='Reputation '+Math.round(p.reputation)+'/100  ·  '+(p.driven/1000).toFixed(2)+' km driven  ·  '+p.fares+' deliveries  ·  '+Math.floor(p.run)+' m sprinted  ·  '+Math.round(p.energy*100)+'% stamina';
    for(const button of document.querySelectorAll('[data-outfit]'))button.setAttribute('aria-pressed',String(Number(button.dataset.outfit)===p.outfit));
    get('rest').disabled=!!(mode!=='free'||life.duty||boarding||v.length()>1);
    get('weatherReadout').textContent=weatherLabel(weather);
    get('clockReadout').textContent='Day '+orders.day+' · '+time;
    const works=[jobOpen('quay')?'Àjàlá Quay · '+jobStatus('quay'):'',jobOpen('road')?'Broad Street · '+jobStatus('road'):''];
    const c=life.district.career,last=c.history[0];
    get('careerNotice').hidden=!c.job&&!c.application&&(!last||last.day<orders.day-1);
    if(!get('careerNotice').hidden)write(get('careerNotice'),'Careers · '+(c.job||c.application?careerLine(life.district,save.minute):last.text)+'  ›');
    const notice=alertText(life.district);
    get('bankNotice').hidden=!notice;
    if(notice)write(get('bankNotice'),'Quay Bank · '+notice+'  ›');
    write(get('workHours'),works.filter(Boolean).concat(projects.map(p=>p.town+' · '+branchStatus(p))).join('\n'));
    const risk=atRisk(life.district);
    const warning=risk.length?' · Risk losing '+risk.join(' and '):'';
    const absent=absenceRisk(life.district,save.minute,1440-save.minute+570);
    write(get('waitWorld'),'Wait 6 hours'+absenceRisk(life.district,save.minute,360));
    write(get('nextWorkday'),'Wait until tomorrow · 09:30'+absent+warning);
    write(get('rest'),'Sleep 8 hours'+absenceRisk(life.district,save.minute,480)+(save.minute>=960?warning:''));
    get('nextWorkday').classList.toggle('risk',!!(warning||absent));
    get('nextWorkday').disabled=!canRespond()||!!flood.active||!!brigade.active||v.length()>1;
    const due=portfolio(life.district).collect;
    get('walletReadout').textContent='₦'+life.cash.toLocaleString('en-NG')+(due?' · ₦'+due.toLocaleString('en-NG')+' to collect on phone':'');
    get('saveReadout').textContent=storageReady?'Saved on this browser':'Saving unavailable in this browser';
  }
}
clockButton.onclick=()=>{
  if(!active || crossing || photoMode || intro.open || pairing.open || streetMap.open || garageDialog.open) return;
  keys.clear();
  touchKeys.clear();
  clockDialog.showModal();
  refreshClock();
};
get('closeClock').onclick=()=>clockDialog.close();
get('careerNotice').onclick=()=>{clockDialog.close();district.careers()};
get('bankNotice').onclick=()=>{clockDialog.close();district.bank()};
const weatherButtons=[...clockDialog.querySelectorAll('[data-weather]')];
function refreshWeatherButtons() {
  for(const button of weatherButtons)
    button.setAttribute('aria-pressed',String(button.dataset.weather===weather.mode));
}
for(const button of weatherButtons) button.onclick=()=>{
  weather.mode=button.dataset.weather;
  refreshWeatherButtons();
  persist();
  refreshClock();
};
refreshWeatherButtons();
get('rest').onclick=()=>{
  if(mode!=='free'||life.duty||boarding||v.length()>1)return;
  life.rest(driverId());
  elapse(480);
  advanceWeather(weather,480,.065,player.position.x,player.position.z,save.minute);
  persist();refreshClock();
};
get('nextWorkday').onclick=()=>{
  if(!canRespond()||flood.active||brigade.active||v.length()>1)return;
  elapse(1440-save.minute+570);
  persist();refreshClock();
};
get('waitWorld').onclick=()=>{
  elapse(360);
  persist();
  refreshClock();
};
addEventListener('pagehide',()=>{if(active) persist();});
const loading=get('cityLoading');
T.DefaultLoadingManager.setURLModifier(assetURL);
const scene = new T.Scene();
scene.background = new T.Color(0x9bb4c6);
scene.fog = new T.FogExp2(0xb7b6ad,.0036);
const probeCanvas=document.createElement('canvas');
const powerPreference='high-performance';
const probe=probeCanvas.getContext('webgl2',{antialias:false,powerPreference});
if (!probe) {
  stage.textContent='This browser needs WebGL to run Lagos Run.';
  throw new Error('WebGL unavailable');
}
const gpu=probe.getExtension('WEBGL_debug_renderer_info');
const software=Boolean(gpu && /swiftshader|llvmpipe|softpipe/i.test(probe.getParameter(gpu.UNMASKED_RENDERER_WEBGL)));
const touchDevice=matchMedia('(pointer:coarse)');
const mobile=touchDevice.matches;
const profile=graphicsProfile({mobile,software,cores:navigator.hardwareConcurrency,
  memory:navigator.deviceMemory,textureSize:probe.getParameter(probe.MAX_TEXTURE_SIZE),
  floatColor:!!probe.getExtension('EXT_color_buffer_float')});
const autoResolution=()=>mobileScale(profile.scale,!mobile,profile);
let resolution=autoResolution();
const renderer=software||mobile
  ? new T.WebGLRenderer({canvas:probeCanvas,context:probe})
  : new T.WebGLRenderer({antialias:true,powerPreference});
if (!software&&!mobile) probe.getExtension('WEBGL_lose_context')?.loseContext();
let photoMode=false, closePortrait=false;
let graphics=displaySettings();
const automatic=()=>!graphics.quality||graphics.quality==='auto';
const pressure=()=>photoMode?0:automatic()?resolution.tier:graphics.quality==='low'?3:0;
const compactView=()=>!photoMode&&graphics.quality!=='high'&&(mobile||pressure()>=2);
function applyGraphics() {
  const high=graphics.quality==='high';
  cityLight.fineFinish.value=compactView()?0:1;
  const low=graphics.quality==='low';
  const pixels=innerWidth*innerHeight;
  const base=software?Math.min(1,Math.sqrt(595000/pixels)):Math.min(1.6,devicePixelRatio,Math.sqrt(3200000/pixels));
  const ratio=high?Math.min(2,Math.max(1.25,devicePixelRatio)):
    low?Math.min(devicePixelRatio,mobile?.56:software?.54:.82,Math.sqrt((mobile?180000:1250000)/pixels)):
    mobile?Math.min(devicePixelRatio,resolution.value,Math.sqrt(profile.pixels*[1,.785,.618,.471][pressure()]/pixels)):
    Math.min(base,Math.sqrt(profile.pixels/pixels))*resolution.value;
  const next=photoMode?Math.max(ratio,1.2):ratio;
  if(renderer.getPixelRatio()!==next)renderer.setPixelRatio(next);
  renderer.shadowMap.enabled=photoMode||high||(!compactView()&&!software&&pressure()<2);
}
addEventListener('displaysettings',event=>{
  if(graphics.quality!==event.detail.quality)resolution=autoResolution();
  graphics=event.detail;resolution.reset();
  applyGraphics();
});
applyGraphics();
renderer.setSize(innerWidth,innerHeight);

renderer.shadowMap.type = T.PCFShadowMap;
renderer.toneMapping = T.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
stage.append(renderer.domElement);
const camera = new T.PerspectiveCamera(59,innerWidth/innerHeight,.14,software ? 240 : 475);
if (software) scene.fog.density=.0085;
addEventListener('resize',()=>{
  applyGraphics();
  camera.aspect=innerWidth/innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth,innerHeight);
});
const renderView=createPortraitLens(renderer,camera,scene);
const tracking=cameraRig();
const film=streetLens(renderer,camera,scene);
const fullEffects=()=>graphics.quality==='high'||(!mobile&&!software&&pressure()<2);
const hemi=new T.HemisphereLight(0xfff3df,0x777e82,1.52);
scene.add(hemi);
const sun = new T.DirectionalLight(0xffebca,2.23);
const lighting=createDaylight(scene,renderer,sun,hemi,software);
new HDRLoader().load('/lagos-sky.hdr',texture=>{
  texture.mapping=T.EquirectangularReflectionMapping;
  lighting.setPanorama(texture);
},undefined,error=>console.warn('Sky panorama could not be loaded',error));
sun.castShadow = true;
const shadowSize=software?1024:2048;
sun.shadow.mapSize.set(shadowSize,shadowSize);
sun.shadow.camera.left = sun.shadow.camera.bottom = -26;
sun.shadow.camera.right = sun.shadow.camera.top = 26;
sun.shadow.camera.near = .5;
sun.shadow.camera.far = 160;
sun.shadow.normalBias=.024;
sun.shadow.bias=-.00012;
scene.add(sun,sun.target);
if(!intro.open) intro.showModal();
const leads=[{name:'Tomi Adebayo',file:'/models/tomi.glb'},{name:'Tare Briggs',file:'/models/tare.glb'},{name:'Resident',file:'/models/resident.glb'}];
const compactAssets=mobile&&graphics.quality!=='high';
configureFleet(compactAssets);
loadIslandLight(compactAssets);
const citizens=Array.from({length:10},(_,id)=>({name:'Citizen '+id,file:'/models/'+(compactAssets?'lite-':'citizen-')+id+'.glb'}));
let readyGroups=0,totalGroups=0;
function trackLoad(task){
  totalGroups++;
  return task.finally(()=>{
    readyGroups++;
    loading.textContent=readyGroups===totalGroups?'Preparing the streets…':
      'Loading Lagos Island · '+readyGroups+' of '+totalGroups;
  });
}
const [blenderCity,[tomi,tare,resident,...cast],cycling,indices,officeLayout]=await Promise.all([
  trackLoad(loadBlenderCity({software,mobile,compactAssets})).catch(error=>{
    console.warn('Blender city could not be loaded',error);
    return null;
  }),
  Promise.all([...leads,...citizens].map(lead=>trackLoad(loadCharacter(lead,compactAssets)).catch(error=>{
    console.warn(lead.name+' could not be loaded',error);
    return null;
  }))),
  trackLoad(loadCycling()).catch(error=>{ console.error('Harbour Drop could not be loaded',error); return null; }),
  trackLoad(actorIndices()).catch(e=>{console.warn(e);return null;}),
  trackLoad(fetch('/marina-office.json').then(response=>response.ok?response.json():null)).catch(()=>null),
  ...['car','bus','boat'].map(style=>trackLoad(loadFleet(style)).catch(e=>console.warn('Using fallback vehicle',style,e))),
]);
// Reserve the kerb at the eastern end of the Broad Street service.
const curbSpaces=curbsideCars(blenderCity?.city,blenderCity?.obstacles).filter(p=>Math.hypot(p.x+232.46,p.z+96.69)>8);
const facadeRuns=blenderCity&&compactAssets?buildingRuns(blenderCity.city):null;
const streetProps=bindStreetProps(blenderCity?.city,blenderCity?.obstacles);
indexCityCollision(blenderCity?.obstacles,cycling?.obstacles);
for(const prop of streetProps)registerPanel(prop);
if(blenderCity) {
  scene.add(blenderCity.city);
  lighting.connectFixtures(blenderCity.landing);
} else {
  makeCity(scene);
  makeBridge(scene);
}
loading.hidden=Boolean(blenderCity&&tare);
loading.textContent='Some city details are unavailable. You can still play.';
const bridgeDeckHeight=blenderCity ? .51 : .20;
const dispatchPapers=blenderCity?.landing?.getObjectByName('DispatchPapers');
const office=dispatchPapers&&officeLayout?createMarinaOffice(officeLayout,bridgeDeckHeight+.026):null;
joinBridgeDeck(scene,bridgeDeckHeight,blenderCity?.bridgeMaterial);
const updatePalms=blenderCity&&dressWaterfront(scene,office,spawn,gapAt,registerPlanter);
const illuminateShops=blenderCity&&broadShops(scene,spawn);
if(illuminateShops)lighting.addShopLights(spawn);
const updateBirds=lagoonBirds(scene);
const forecourt=blenderCity&&fillingStation(scene,spawn,registerPumpIsland);
const works=blenderCity&&motorWorks(scene,spawn,registerPumpIsland,(cast[6]??resident??tomi)?.userData.civilian?.({index:61})??makePerson({}));
const reflectLagoon=createLagoonMirror(renderer,scene,camera);
const impactTrial=false;
const trafficTrial=false;
const wallType=new URLSearchParams(location.search).get('wall');
const trialWalls=['masonry','concrete','wood','metal','plaster','glass'];
const panels=buildPartitions(scene,impactTrial?(trialWalls.includes(wallType)?wallType:'masonry'):null);
panels.push(...streetProps);

const weatherFx=createWeatherEffects(scene,{software,office:office?officeLayout:null});
// Preserve the story contacts' existing headgear and keep each shopkeeper distinct.
const quayCast={32:2,33:9,34:5,35:3,36:7,40:1,41:0,42:6,43:4,44:8,45:7,54:1,57:1,58:0,59:4,60:6,61:8,62:2,63:4,64:8,65:0,66:2,67:4,68:5};
const quay=makeQuay(scene,index=>(cast[quayCast[index]]??(index%3?tomi??resident:resident??tomi))?.userData.civilian?.({index})??makePerson({}),life.district);
panels.push(...quay.shops.props);
const panelNearby=panelLookup(panels);
let ferrySeconds=0,crossing=null;
quay.moveFerry(0);
const link=buildLink(scene,indexOutline,index=>(cast[index]??resident??tomi)?.userData.civilian?.({index:70+index})??makePerson({}));
let linkStage=0;
const groundHeight=(x,z)=>linkDeck(x,z)?linkHeight(z):quayDeck(x,z)?quayHeight:onBridge(x,z)?bridgeDeckHeight:0;
const player=new T.Group();
scene.add(player);
const growth=growthScene({scene,city:development,district:life.district,indexOutline,player,clock:()=>save.minute,
  person:(i,area)=>(cast[(i+area*5)%10]??resident??tomi)?.userData.civilian?.({index:126+area*5+i})??makePerson({})});
const blocked=(x,z,radius=pedestrianRadius)=>linkDeck(x,z,radius)?(link.blocked(x,z,radius)||cityBlocked(x,z,radius,true)):office?.blocks(x,z,radius)||
  (!onBridge(x,z,-radius)&&(inWater(x,z)||cityBlocked(x,z,radius)));
// Place the traders against actual collision outlines, even when districts are streamed.
const workplaces=[];
const bySpawn=(a,b)=>Math.hypot(a.x-spawn.x,a.z-spawn.z)-Math.hypot(b.x-spawn.x,b.z-spawn.z);
const freeWork=(x,z)=>!blocked(x,z,.41)&&!curbSpaces.some(o=>circleTouches(vehicleFootprint(o.x,o.z,o.yaw,o.style),x,z,.46));
for(const stall of streetProps.filter(p=>p.scope==='stall').sort(bySpawn)){
  const {x,z,c,s}=stall;
  const side=[1,-1].find(sign=>[0,.5,1,1.5,2,2.5,3,3.5,4].every(d=>freeWork(x+sign*s*1.84+c*d,z+sign*c*1.84-s*d)));
  if(!side)continue;
  const spot=d=>({x:x+side*s*1.84+c*d,z:z+side*c*1.84-s*d});
  workplaces.push({...spot(0),yaw:Math.atan2(-side*s,-side*c),stall,name:'Iya Bola',role:'vendor'},
    {...spot(4),yaw:Math.atan2(c,-s),counter:spot(1.15),name:'Nneka',line:'I’m picking up a few things for my shop.',role:'customer'});
  break;
}
for(const space of curbSpaces.filter(p=>p.style==='bus').sort(bySpawn)){
  const {x,z,yaw}=space,c=Math.cos(yaw),s=Math.sin(yaw);
  const side=[1,-1].find(k=>freeWork(x+c*k*1.86,z-s*k*1.86));
  if(!side)continue;
  workplaces.push({x:x+c*side*1.86,z:z-s*side*1.86,yaw:yaw-side*Math.PI/2,space,name:'Kunle',role:'conductor'});
  break;
}
const waterfrontLocals=[
  ['Ife',252-88,569,'Arc Motors brings your Supra right up to the gold bay.'],
  ['Seyi',252-32,591,'Pulse opens at eight. Hit nine beats and the first prize is yours.'],
  ['Uju',252+25,569,'The Exchange needs someone to carry contracts across the road.'],
  ['Dayo',252+52,591,'Try the prawns at Tide Kitchen after a long run.'],
  ['Tola',66,423,'Both hotels include the boat club. The launch is down the western pier.'],
  ['Emeka',102,445,'Iroko House and Cove Residence both overlook the lagoon.'],
  ['Yemi',139,462,'The jet ski is here. Take the channel east to leave the marina.'],
  ['Boma',-43,584,'Ember Grill needs riders. Ask at the counter across the boulevard.'],
  ['Femi',43,584,'Palm Grove is the compound with the green sign.'],
  ['Chioma',-31,591,'I just bought some indigo cloth at Palm Exchange.'],
  ['Kike',31,591,'The suya here is worth the walk.'],
  ['Dara',-11,602,'Palm Exchange is just here. The other side of the bridge gets busy at sunset.'],
  ['Chuka',11,621,'I came down for a walk after work. The waterfront is just past the crossing.'],
  ['Zainab',-11,543,'Take the next turn for Adire House.'],
  ['Lola',11,567,'The water looks different every time I cross that bridge.'],
  ['Tunde',-74,606,'I take the danfo along the west side.'],
  ['Ese',74,555,'There’s a good view from the end of the boulevard.'],
  ['Morayo',-225,565,'I send adire from Tejuosho to Stadium Sports in Surulere.'],
  ['Kola',-179,565,'The train is behind the awnings. Ten naira each way.'],
  ['Akin',-237,594,'Sabo Court has a flat available. Go into the middle building.'],
  ['Rita',-195,549,'Buy your bread here. Keep it in your bag until you get hungry.'],
  ['Chidi',-343,565,'Jerseys sell fast over at Tejuosho Textiles.'],
  ['Bose',-298,565,'Mama T sells moi moi in the blue and red row.'],
  ['Ejiro',-354,593,'There’s a room at Bode Thomas Court.'],
  ['Niyi',-331,549,'I take the M1 back to Yaba after the match.'],
  ['Titi',-430,384,'I take the shuttle to the international terminal.'],
  ['Segun',-431,454,'The southbound pickup is across the road.'],
  ['Eno',-432,516,'Amaka needs a lift to Domestic. Stop facing north by Palm Lodge.'],
  ['Dami',-470,526,'Computer Village sells a pass that pays extra on airport trips.']
];
for(const [name,x,z,line] of waterfrontLocals)workplaces.push({name,x:linkX+x,z,yaw:x<0?Math.PI:0,line});
const layout=marketLayout(workplaces,freeWork);
// Give walkers on two quieter routes a crossing path without moving existing contacts.
for(const [local,name,castId,line] of [
  ['Ife','Yemiola',4,'I’m going down to the water before work.'],
  ['Titi','Chuka',1,'My brother’s flying in. I hope I’m at the right terminal.']
]){
  const base=workplaces.find(w=>w.name===local);
  if(!base)continue;
  for(let i=0;i<12;i++){
    const yaw=i*Math.PI/6,dx=Math.sin(yaw),dz=Math.cos(yaw);
    if(![.6,1.2,1.8,2.4,3].every(d=>freeWork(base.x+dx*d,base.z+dz*d)))continue;
    workplaces.push({x:base.x+dx*3,z:base.z+dz*3,yaw,name,castId,line,socialId:'neighbour-'+name});
    break;
  }
}
let spar=false;
const partners=[];
const crowd=makeCrowd(scene,spawn,blocked,options=>{
  const streetCast=[1,0,6,4,5,null,7,9,8,1,null,4,5,0,6];
  const template=options.index>=19?cast[workplaces[options.index-16]?.castId??(options.index-19)%6]??resident??tomi:options.young?tomi??resident:cast[streetCast[options.index]??[2,5,3][options.index-16]]??resident??tomi;
  return template?.userData.civilian?.(options);
},workplaces);
const social=friendships({getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v)});
const market=streetMarket(layout,social);
const customer=workplaces.find(w=>w.role==='customer')?.person;
if(customer){
  customer.vendor=workplaces.find(w=>w.role==='vendor').person;
  customer.vendor.buyer=customer;
}
for(const {avatar:person} of crowd) person.position.y=groundHeight(person.position.x,person.position.z);
if(cycling){
  if(mobile)tileHarbour(cycling.route);
  scene.add(cycling.route);
}
weatherFx.addSurfaces(scene);
const cycles=[];
let cycle=null, courseRide=null, cycleHop=false, courseResult=null;
const rideYaw=cycling?.yaw ?? 0;
const jumpDuration=2*jumpImpulse/gravity;
const onCycle=()=>travel==='bicycle'||travel==='motorbike';
const originalAvatar=tomi ?? makePerson({shirt:0x37635b,skin:0x825139,trousers:0x363b44});
let avatar=originalAvatar;
for(const lead of [tomi,tare]){
  const suit=lead?.userData.muscles?.fabric;
  if(suit)suit.external=true;
}
const driverId=()=>Number(avatar===tare);
const wardrobe=new WeakMap();
function changeOutfit(index){
  changeShirt(condition(avatar),index);
  const tones=[null,0xffa735,0x29cba6,0x768cff,0x507ddd];
  avatar.traverse(o=>{
    const mat=o.material;
    if(mat?.userData.briggs){
      const {tone,print}=mat.userData.briggs;
      tone.value.setScalar(1);
      if(index)tone.value.lerp(new T.Color(tones[index]).multiplyScalar(3.5),.95);
      print.value=Number(index===4);
      return;
    }
    if(!o.isMesh||!mat?.color||!/shirt|cotton/i.test(mat.name))return;
    if(!wardrobe.has(mat))wardrobe.set(mat,mat.color.clone());
    mat.userData.quayPrint??={value:0};
    mat.userData.quayPrint.value=index===4?1:0;
    mat.color.copy(wardrobe.get(mat));
    if(index)mat.color.lerp(new T.Color(tones[index]).multiplyScalar(1.65),.94);
  });
}
for(const button of document.querySelectorAll('[data-outfit]'))button.onclick=()=>{
  life.dress(driverId(),Number(button.dataset.outfit));
  changeOutfit(life.profile(driverId()).outfit);
  refreshClock();
};
const trial=makeMarinaTrial(bridgeDeckHeight,Boolean(blenderCity?.landing),(cast[5]??tomi??tare)?.userData.civilian?.({index:12,clerk:true}),office,officeLayout);
scene.add(trial.group);
const footShadow=makeContactShadow(1.12,1.42,software?.86:.48);
const guideShadow=makeContactShadow(.94,1.22,software?.75:.4);
guideShadow.position.copy(trial.guide.avatar.position).y+=.018;
trial.group.add(guideShadow);
if(office) {
  scene.add(trial.guide.avatar,guideShadow);
  officeTrim(scene,office,officeLayout,trial.yaw);
  const officeLamp=new T.PointLight(0xffe4c3,10,7,1.65);
  officeLamp.position.copy(office.point(25.14,-5.71)).y=2.47;
  scene.add(officeLamp);
}
scene.add(footShadow);
const shadePedestrians=crowdShade(scene);

let carIndex=0;
let travel='car';
// The imported city road mesh sits above the simulation plane. Decks already have a surface height.
function placeCoupe(model,height){
  model.position.y=blenderCity&&height===0?.094:0;
}
const originalPaint=new WeakMap();
function finishBody(model,index,baseColor){
  const color=finishes[index]?.[1];
  model.traverse(({material:m})=>{
    if(m?.name!=='Automotive paint')return;
    if(!originalPaint.has(m)){
      originalPaint.set(m,m.color.clone());
      if(m.map){
        const compile=m.onBeforeCompile,key=m.customProgramCacheKey();
        m.customProgramCacheKey=()=>key+'-respray-'+!!m.userData.respray;
        m.onBeforeCompile=shader=>{
          compile(shader);
          if(m.userData.respray)shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`
            vec3 basePaint=texture2D(map,vMapUv).rgb;
            float level=max(max(basePaint.r,basePaint.g),basePaint.b);
            diffuseColor.rgb=mix(basePaint,diffuseColor.rgb*(.3+.94*level),smoothstep(.018,.14,level));
          `);
        };
      }
    }
    if(baseColor!=null&&!m.map)originalPaint.get(m).setHex(baseColor);
    m.userData.respray=!!color;
    if(color)m.color.set(color);else m.color.copy(originalPaint.get(m));
    m.needsUpdate=true;
  });
}
let carModel=makeCar(garage[0].color,garage[0].style);
finishBody(carModel,life.car(0).finish);
if(garage[0].style==='supra')placeCoupe(carModel,0);
const parked=new T.Group();
scene.add(parked);
player.add(carModel);
vessels.push({...vessels[0],x:-187.9,z:481,yaw:Math.PI,private:true,name:'Ikoyi launch'},
  {...vessels[1],x:-107.6,z:481,yaw:Math.PI,private:true,name:'Ikoyi jet ski'});
for(const record of vessels) {
  record.model=makeVessel(record);
  scene.add(record.model);
}
let vessel=null;
const cycleSpecs={
  bicycle:{name:'BMX bicycle',accel:4.6,braking:11,drag:.27,top:12.8,turn:1.92},
  motorbike:{name:'Marina 250 motorbike',accel:7.4,braking:16,drag:.18,top:30.5,turn:1.64},
};
const parkLocations=[
  {style:'bicycle',near:spawn,side:2.15,front:4.2},
  {style:'motorbike',near:spawn,side:-2.3,front:5.5},
  {style:'bicycle',near:marina,side:2.2,front:5.8},
  {style:'motorbike',near:marina,side:-2.5,front:-4.1},
];
if(cycling) {
  for(const {style,near,side,front} of parkLocations) {
    const model=style==='bicycle'?makeBicycle(cycling.bicycle,cloneRig):makeMotorbike();
    const {x,z,yaw:heading}=near;
    const targetX=x+Math.cos(heading)*side-Math.sin(heading)*front;
    const targetZ=z-Math.sin(heading)*side-Math.cos(heading)*front;
    let position=null;
    const hullIsClear=(px,pz)=>footprintProbes(vehicleFootprint(px,pz,heading,style),(qx,qz)=>!blocked(qx,qz,.08));
    for(let i=0;i<24&&!position;i++) {
      const angle=i*2.39996,radius=i*.22;
      const px=targetX+Math.cos(angle)*radius,pz=targetZ+Math.sin(angle)*radius;
      if(hullIsClear(px,pz)&&cycles.every(record=>Math.hypot(record.base.x-px,record.base.z-pz)>1.6))
        position=new T.Vector3(px,groundHeight(px,pz),pz);
    }
    if(position) cycles.push({style,model,base:position,yaw:heading,initialYaw:heading,course:false});
  }
  cycles.push({
    style:'bicycle',model:makeBicycle(cycling.bicycle,cloneRig),
    base:cycling.world(cycling.course.start_x,cycling.course.sections[0].start_z,0),yaw:rideYaw,initialYaw:rideYaw,course:true,
  });
  for(const record of cycles) scene.add(record.model);
}
let lift=0,speedUp=0,handWasDown=false;
let walkSpeed=0,walkTurn=0, jumpTime=0, landTime=landDuration, rollTime=rollDuration, rollLength=0;
let crouching=false, lastStep=null, soleNoise=null;
const kneelDuration=.23,downDuration=kneelDuration+proneDuration;
let prone=false,downTime=0,queuedMove='',clearanceHint=0,loadTime=0,loadDuration=0,leaping=false;
const onFloor=()=>prone||downTime>0;
const leadFall={avatar:player,reacting:false};
const changingPose=()=>leadFall.reacting||lift>0||loadTime>0||rollTime<rollDuration||landTime<landDuration;
function setCrouch(low) {
  prone=false;
  queuedMove='';
  get('touchCrawl').textContent='Crawl';
  crouching=low;
  get('touchLow').textContent=low?'Stand':'Crouch';
}
function switchStance() {
  if(travel==='foot'&&!changingPose()) setCrouch(onFloor()||!crouching);
}
get('touchCrawl').onclick=toggleProne;
function toggleProne() {
  if(travel!=='foot'||changingPose()) return;
  if(prone) return setCrouch(false);
  const pos=player.position;
  if(!crawlClear(pos.x,pos.z,pos.y,yaw)) {
    clearanceHint=worldTime+1.6;
    return;
  }
  if(crouching) downTime=Math.max(downTime,kneelDuration);
  setCrouch(false);
  prone=true;
  clearanceHint=0;
  get('touchCrawl').textContent='Stand';
  speech.hidden=true;
}
get('touchLow').onclick=switchStance;
let requestedJump=false, requestedRoll=false, rollWasDown=false, footMode='walk';
const touchGas=get('touchGas');
const touchFootActions=get('touchFootActions');
const touchJump=get('touchJump');
const touchBack=get('touchBack');
const shots=[];
let worldTime=0,heat=0;
const police=Array.from({length:4},(_,i)=>{
  const car=makeCar(i%2===0?0xc4c8bc:0x5e7786,'police');
  scene.add(car);
  car.visible=false;
  return {car,yaw:0,route:[],wait:0,delay:i*.11,disabled:0};
});
const helicopter=makeHelicopter();
helicopter.visible=false;
scene.add(helicopter);
function shadow(model) {
  model.traverse(part=>{
    if(!part.isMesh || part.userData.isContactShadow) return;
    part.castShadow=true;
    part.receiveShadow=true;
  });
}
shadow(originalAvatar);
if(tare) shadow(tare);
shadow(trial.guide.avatar);
shadow(carModel);
for(const {car} of police) shadow(car);
const traffic = routeChoices.map(([from,to],index)=>{
  const bus=index%3===0;
  const car=makeCar(bus?0xe6af31:[0xaa5840,0x477a79,0xb0a49a,0xc8c5b9][index%4],bus?'bus':'car');
  const route=trafficRoute(from,to);
  if(route.distance) scene.add(car);
  return {car,route,style:bus?'bus':'car',speed:bus?7.5:9.8,offset:23+index*46,travel:0};
}).filter(record=>record.route.distance);

const busStops=[103,157];
let lastHorn=-10;
function routePose(record,travel){
  if(record.route.airport)return airportPose(travel);
  if(record.route.mainland){
    const pose=viPose(travel);pose.x-=496;return pose;
  }
  if(record.route.vi)return viPose(travel);
  if(record.route.ikoyi)return ikoyiTrafficPose(travel);
  if(record.route.lekki)return lekkiTrafficPose(record.route.lekki,travel);
  const pose=trafficPose(record.route,travel);
  const shift=record.service?bayOffset(travel%(2*record.route.distance),busStops):record.shift||0;
  pose.x+=Math.cos(pose.yaw)*shift;pose.z-=Math.sin(pose.yaw)*shift;
  return pose;
}
function stopPoint(record,at){
  const {x,z,yaw}=routePose(record,at);
  return new T.Vector3(x+Math.cos(yaw)*1.61-Math.sin(yaw)*1.36,0,z-Math.sin(yaw)*1.61-Math.cos(yaw)*1.36);
}
function setDown(record,point){
  const p=record.passenger;
  scene.add(p.avatar);releaseRider(p.avatar);
  p.avatar.position.copy(point);p.avatar.position.y=groundHeight(point.x,point.z);
  p.x=point.x;p.z=point.z;p.riding=false;p.yaw=record.car.rotation.y-Math.PI/2;
  giveRoutine(p,blocked);record.onboard=false;
}
function passengerStep(record,u){
  const door=ease(u,.02,.22)*(1-ease(u,.76,1));
  record.car.userData.door(1,door);
  riderPose(record.passenger.avatar,'bus',ease(u,.22,.78),1,record.car,0,door,true);
}
function serviceStop(record,dt){
  const p=record.passenger;
  if(!record.dwell){
    const landing=record.car.localToWorld(boardingSpot('bus',1));
    const pickup=!record.onboard&&!p.reacting&&!p.riding&&p.avatar.position.distanceTo(landing)<.62;
    const drop=record.onboard&&footSpaceIsFree(landing.x,landing.z,landing.y);
    record.dwell={time:0,pickup,drop,landing};
    if(pickup){
      p.riding=true;record.car.add(p.avatar);p.avatar.visible=true;
      if(talkingTo===p)speech.hidden=true;
    }
  }
  const d=record.dwell;
  d.time+=dt;
  if(d.pickup||d.drop){
    const u=clamp((d.time-.25)/2.05);
    passengerStep(record,d.pickup?u:1-u);
    if(u===1){
      if(d.drop)setDown(record,d.landing);
      else record.onboard=true;
      d.drop=d.pickup=false;
    }
  }
  if(d.time>=3.5){
    // Finish boarding before merging. Let an overtaking car finish its pass.
    if(traffic.some(r=>r.route===record.route&&r.shift<-.1&&carNear(r.car,record.car.position.x,record.car.position.z,4)))return;
    record.dwell=null;record.nextStop=record.nextStop===busStops[0]?busStops[1]:busStops[0];
    record.stopTravel+=record.nextStop===busStops[1]?busStops[1]-busStops[0]:record.route.distance*2-busStops[1]+busStops[0];
  }
}
function honk(record){
  if(!audioContext||audioContext.state!=='running'||worldTime-lastHorn<1.8)return;
  const distance=record.car.position.distanceTo(player.position);
  if(distance>32)return;
  lastHorn=worldTime;
  reactToHorn(record.car);
  const end=audioRoad?.horn(record.style,.78/(1+distance*.16));
  end?.(audioContext.currentTime+.19);
}
function reactToHorn(source){
  for(const p of crowd){
    if(p.mind&&!p.reacting&&!p.riding&&p.avatar.position.distanceToSquared(source.position)<100){
      p.mind.horn={x:source.position.x,z:source.position.z,until:worldTime+.65+p.phase% .54};
    }
  }
}
function driverView(record,dt){
  const box=carAt(record.car,record.style),bus=record.style==='bus';
  const light=record.route.vi?viGap(record.travel,worldTime,record.actualSpeed,box.l):
    signalGap(record.route,record.travel,worldTime,record.actualSpeed,box.l);
  let gap=Math.min(light,(record.stopAt??Infinity)-record.travel,(record.stopTravel??Infinity)-record.travel);
  let reason=gap===light?'signal':'stop';
  // Within the wide section of Broad Street, pass a bus pulled into its bay.
  // Check lateral clearance on each step of the manoeuvre.
  if(!bus&&record.route===localRoute){
    const service=traffic.find(r=>r.service);
    const loop=2*record.route.distance;
    const delta=((service?.travel-record.travel)%loop+1.5*loop)%loop-loop*.5;
    const bay=service&&service.route===record.route&&bayOffset(service.travel%(2*record.route.distance),busStops)>1.59;
    const clear=bay&&delta>=-6&&delta<15&&light>6&&service.actualSpeed<2.2;
    // Ease towards the kerb around a stationary player straddling the centre.
    const centre=trafficPose(record.route,record.travel);
    const dx=player.position.x-centre.x,dz=player.position.z-centre.z;
    const along=-dx*box.s-dz*box.c,side=dx*box.c-dz*box.s;
    const bypass=travel==='car'&&v.length()<.3&&along>-6&&along<14&&side<-.85&&side>-2.15;
    const detour=incidents.size?diversionFor(record,centre):0;
    const narrowing=repairs.zone(centre.x,centre.z);
    const desired=detour||(narrowing?-.18*narrowing:clear?-.8:bypass?1.55:0);
    const next=record.shift+T.MathUtils.clamp(desired-record.shift,-dt*1.3,dt*1.3);
    if(next!==record.shift){
      const test=routePose(record,record.travel);
      const shift=next-record.shift;
      const lane={...box,x:test.x+box.c*shift,z:test.z-box.s*shift};
      if(carSpaceIsFree(lane,record.car)&&!streetContact(lane,{x:0,z:0}))record.shift=next;
    }
  }
  function observe(other,buffer,type){
    const d=ahead(box,other);
    if(d-buffer<gap){gap=Math.max(0,d-buffer);reason=type}
  }
  let stationaryGap=Infinity;
  function watch(body,style,speed=0){
    if(body===record.car||!body.visible||!carNear(body,box.x,box.z,35)||Math.abs(body.position.y-record.car.position.y)>1.45)return;
    const extra=Math.max(0,(record.actualSpeed||0)-2)*(.24+weather.wetness*.18);
    const other=carAt(body,style);
    if(speed<.5)stationaryGap=Math.min(stationaryGap,ahead(box,other));
    observe(other,1.24+extra,'queue');
  }
  if(brigade.engine?.visible)watch(brigade.engine,'gtd');
  if(truck?.root.visible)watch(truck.root,"gtd");
  for(const r of traffic)watch(r.car,r.style,r.actualSpeed);
  for(const unit of police)watch(unit.car,'police',unit.actualSpeed);
  if(travel==='car')watch(player,currentSpec().style,v.length());
  if(parked.visible)watch(parked,garage[carIndex].style);
  function pedestrian(p){
    if(Math.abs(p.y-record.car.position.y)>1.4)return;
    observe({x:p.x,z:p.z,w:.34,l:.34,c:box.c,s:box.s},1.05,'pedestrian');
  }
  if(responder?.visible)pedestrian(responder.position);
  if(brigade.active)for(const a of brigade.crew)if(a.visible)pedestrian(a.position);
  if(travel==='foot')pedestrian(player.position);
  for(const p of crowd)if(!p.riding&&Math.abs(p.avatar.position.x-box.x)<35)pedestrian(p.avatar.position);
  for(const r of cycles)watch(r===cycle?player:r.model,r.style);
  if(reason==='queue'&&Number.isFinite(stationaryGap)){
    const stop=blockedExit(record.route,record.travel,box.l,stationaryGap);
    if(stop<gap){gap=stop;reason='signal'}
  }
  // A stopped driver takes a moment to react when the way clears.
  if(record.held==='signal'&&gap>1&&record.actualSpeed<.1)record.releaseAt=worldTime+(bus?.59:.36);
  record.held=gap<.5?reason:null;
  if(record.releaseAt>worldTime&&gap>1)return 0;
  record.delay=record.held==='pedestrian'||record.held==='queue'&&light>16?record.delay+dt:0;
  if(record.delay>2.5&&worldTime>record.hornAfter){honk(record);record.hornAfter=worldTime+9}
  return Math.max(0,gap);
}

const localRoute=trafficRoute([-78,-54],[-239,-92]);
if(localRoute.distance>60){
  for(const [offset,style,color] of [[93,'bus',0xe6a512],[87,'car',0xb0a49a],[151,'car',0xc1c3c7],[localRoute.distance*2-36,'car',0x315978]]){
    const car=makeCar(color,style);
    scene.add(car);
    traffic.push({car,route:localRoute,style,speed:style==='bus'?6.1:offset===87?8.4:5.2,offset,travel:0});
  }
}
// Cross traffic on both streets through Broad Street.
for(const [from,to] of [[[-114,-156],[-203,70]],[[-279,24],[-194,-187]]]){
  const route=trafficRoute(from,to);
  for(const offset of [route.distance*.53,route.distance*1.48]){
    const car=makeCar(0xc1c3c7,'car');scene.add(car);
    traffic.push({car,style:'car',route,speed:8.2,offset,travel:0});
  }
}
// Use the ordinary signal and braking rules while a unit is on its beat.
// Keep this traffic cursor separate from its pursuit path.
const beats=[localRoute,traffic.at(-1)?.route].filter(r=>r?.distance);
const junctions=crossroads(nodes,roads,[...new Set(traffic.map(r=>r.route))]);
const changeLights=buildLights(scene,junctions);
changeLights(0);
const serviceBus=traffic.find(r=>r.route===localRoute&&r.style==='bus');
const regulated=controlledRoads(junctions);
const busBays=serviceBus?busStops.map((at,i)=>({...routePose(serviceBus,at),name:i?'Broad Street':'Davies Street'})):[];
const laws=trafficLaw(regulated,busBays);
let parkingCar=null,roadInfo=null;
if(serviceBus){
  const avatar=(cast[7]??resident??tomi)?.userData.civilian({index:29})??makePerson({});
  const p={socialId:'nuru',name:'Nuru',line:'I’m waiting for the next danfo.',avatar,phase:.46,speed:1.12,poseTime:0,waiting:true};
  serviceBus.service=true;serviceBus.passenger=p;
  busStops.forEach((at,i)=>buildStop(scene,routePose(serviceBus,at),i?"BROAD ST":"DAVIES ST"));
  setDown(serviceBus,stopPoint(serviceBus,busStops[0]));
  crowd.push(p);
}
for(const side of [-1,1]){
  const route={lekki:linkX+side*86,lights:[]};
  const style=side<0?'bus':'car',car=makeCar(0xe7ad22,style);
  scene.add(car);traffic.push({car,route,style,speed:7.5,offset:side<0?37:156,travel:0});
  curbSpaces.push({style:'car',color:0xc1c3c7,x:linkX+side*5.8,z:side<0?555:618,yaw:side<0?Math.PI:0});
}
for(const [offset,color] of [[23,0x254354],[151,0xe4dac3]]){
  const car=makeCar(color,'car');scene.add(car);
  traffic.push({car,route:{ikoyi:true,distance:ikoyiLap/2,lights:[]},style:'car',speed:8,offset,travel:0});
}
for(const [offset,color] of [[18,0xa64234],[89,0xe9a922],[158,0xacc1ca],[221,0x325456],[305,0x272d3c]]){
  const style=offset===89?'bus':'car',car=makeCar(color,style);scene.add(car);
  traffic.push({car,route:{vi:true,distance:viLap/2,lights:[]},style,speed:style==='bus'?7:9,offset,travel:0});
}
for(const [offset,style,color] of [[13,'bus',0xffb91e],[106,'car',0x12755e],[202,'bus',0xffb91e],[292,'car',0xb6afad]]){
  const car=makeCar(color,style);scene.add(car);
  traffic.push({car,route:{mainland:true,distance:viLap/2,lights:[]},style,speed:style==='bus'?6:7.5,offset,travel:0});
}
for(const [offset,style,color] of [[24,'car',0xd1c5b4],[178,'bus',0xf2ac13],[308,'car',0x46596c],[480,'car',0xa03828]]){
  const car=makeCar(color,style);scene.add(car);
  traffic.push({car,route:{airport:true,distance:airportLap/2,lights:[]},style,speed:style==='bus'?7:9,offset,travel:0});
}
const neighbours=streetMemory({getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v)});
function recogniseLead(){
  social.connect(crowd,market?.group,driverId());
  for(const p of crowd)if(p.socialId!=null&&p.socialId!==0){
    neighbours.connect(p,driverId());
    p.mind.waryUntil=p.mind.visits=p.mind.helloUntil=0;
    p.mind.recognised=false;
  }
}
recogniseLead();
for(const space of curbSpaces){
  const car=makeCar(space.color,space.style);
  scene.add(car);
  traffic.push({car,style:space.style,space,stationary:true,actualSpeed:0});
}
const baseTraffic=[...traffic],basePolice=[...police],initialCrowdSize=crowd.length;
const fleetSpecs={
  car:garage[5],
  bus:garage[6],
  police:{style:'police',name:'Patrol saloon',sixty:6.8,top:142,steer:1.55}
};
let homeCar=carModel,borrowed=null,boarding=null,accessHint='',hintExpiry=0;
// Garage and registered slots share one personal model per style. Traffic
// has separate instances. Loaded models can supersede a fallback once.
const personalCars=new Map([['supra',homeCar]]);
const currentSpec=()=>borrowed?fleetSpecs[borrowed.style]:garage[carIndex];
const isRoadCar=style=>!['bicycle','motorbike','jetski','boat'].includes(style);
function equipDriver(record,index){
  if(record.space)return;
  const driver=record.style==='police'?tomi:cast[[0,6,4,1,8,7,5][index%7]];
  const actor=(driver??tomi??tare)?.userData.civilian({index:index+23})??makePerson({shirt:0x557066,skin:0x805433});
  record.driver=actor;
  if(record.style==='police')uniform(actor,2+index%4);
  record.occupied=true;
  record.car.add(actor);
  riderPose(actor,record.style,1,-1,record.car);
  actor.visible=false;
}
for(const [i,unit] of police.entries()){unit.style='police';equipDriver(unit,22+i);}
traffic.forEach(equipDriver);
const checks=screening();
setRegistration(homeCar,registration('personal',0),'supra');
for(const [i,r] of baseTraffic.entries())setRegistration(r.car,registration('traffic',i),r.style);
for(const [i,r] of basePolice.entries())setRegistration(r.car,registration('patrol',i),'police');
// A fare stays with the current car until the passenger is safely out.
let fare=null;
const airportGuests=runs.map((job,i)=>{
  const actor=(cast[i+1]??resident??tomi)?.userData.civilian?.({index:90+i})??makePerson({});
  scene.add(actor);actor.visible=false;
  return actor;
});
const airportRing=new T.Mesh(new T.RingGeometry(2.56,2.78,64),new T.MeshBasicMaterial({color:0xffce42,side:T.DoubleSide}));
airportRing.rotation.x=-Math.PI/2;airportRing.visible=false;scene.add(airportRing);
const atCurb=job=>stopped(job,false,player.position,yaw,v.length());
function nearestFare(){
  if(fare||boarding||travel!=='car'||borrowed||mode!=='free'||life.duty||marinaJob.step||desk.pending)return;
  return runs.find(atCurb);
}
function passengerStand(){
  const spot=player.localToWorld(boardingSpot(currentSpec().style,1));
  if(footSpaceIsFree(spot.x,spot.z,spot.y))return spot;
}
function cancelFare(){
  if(!fare)return;
  const actor=fare.actor;
  scene.add(actor);releaseRider(actor);actor.visible=false;
  homeCar.userData.door?.(1,0);fare=null;
}
function takeFare(job){
  const spot=passengerStand();
  if(!spot)return boardingHint('Leave room at the passenger door');
  const actor=airportGuests[runs.indexOf(job)];
  const start=new T.Vector3(job.x-job.dir*5,.55,job.from.z);
  actor.visible=true;actor.position.copy(start);
  fare={job,actor,start,spot,time:0,phase:'approach',clean:true,damage:crashes.state(homeCar)?.damage??0};
  v.set(0,0,0);completion=null;district.clearAddress();
}
function airportStep(dt,poseDT){
  const p=player.position;
  if(poseDT)for(const [i,actor] of airportGuests.entries()){
    if(actor===fare?.actor)continue;
    const job=runs[i];
    actor.visible=Math.hypot(p.x-job.x,p.z-job.from.z)<45;
    if(actor.visible){
      actor.position.set(job.x-job.dir*5,.55,job.from.z);
      actor.rotation.set(0,-job.dir*Math.PI/2,0);
      actor.userData.animate?.(worldTime,0,poseDT,'Idle');
    }
  }
  const f=fare;
  if(!f)return;
  if(mode!=='free'||travel!=='car'||borrowed){cancelFare();return;}
  const {job,actor}=f;
  const style=currentSpec().style;
  if((crashes.state(homeCar)?.damage??0)>f.damage+.001)f.clean=false;
  f.time+=dt;
  if(f.phase==='drive'){
    riderPose(actor,style,1,1,homeCar,steer,0,true,inertia);
    if(!stopped(job,true,p,yaw,v.length()))return;
    const spot=passengerStand();
    if(!spot)return boardingHint('Leave space for '+job.name);
    f.spot=spot;f.time=0;f.phase='exit';v.set(0,0,0);
  }
  if(f.phase==='approach'||f.phase==='leave'){
    const end=f.phase==='approach'?f.spot:f.end,start=f.phase==='approach'?f.start:f.spot;
    const u=Math.min(1,f.time*2.1/Math.max(.1,start.distanceTo(end)));
    actor.position.lerpVectors(start,end,u);actor.rotation.set(0,Math.atan2(start.x-end.x,start.z-end.z),0);
    actor.userData.animate?.(worldTime,2.1,dt,'Walk');
    if(u<1)return;
    if(f.phase==='leave'){
      f.phase='complete';
      const amount=life.settleAirport(f);
      completedJob(job.to.title,'₦'+amount+' received'+(f.clean?' · Clean trip':''));
      cancelFare();return;
    }
    player.attach(actor);f.phase='enter';f.time=0;
  }
  const u=Math.min(1,f.time/1.85),phase=f.phase==='enter'?u:1-u;
  const door=ease(phase,.018,.22)*(1-ease(phase,.76,1));
  homeCar.userData.door?.(1,door);
  riderPose(actor,style,ease(phase,.22,.78),1,homeCar,0,door,true);
  if(u<1)return;
  if(f.phase==='enter'){f.phase='drive';f.time=0;return;}
  scene.add(actor);releaseRider(actor);actor.position.copy(f.spot);
  f.end=new T.Vector3(job.x-job.dir*5,.55,job.to.z);f.phase='leave';f.time=0;
}
function airportGoal(){
  if(fare)return curb(fare.job,true);
  if(!inIkeja(player.position.x,player.position.z))return;
  const route=district.lekkiGuide();
  if(travel==="foot"&&life.passenger.stage)return nextService(life.passenger);
  if(route&&addresses.some(a=>a.id===route.id))return route;
  const job=nearestFare()||route?.job||runs.reduce((a,b)=>Math.abs(player.position.z-a.from.z)<Math.abs(player.position.z-b.from.z)?a:b);
  return {...curb(job),job};
}

const actors=new Set([tomi,tare].filter(Boolean));
scene.traverse(obj=>{if(obj.name==='Civilian')actors.add(obj);});
const detailActors=actorDetail(mobile?actors:[...actors].filter(a=>a.userData.citizen!=null),indices);
function resetFleet(){
  checks.reset();laws.reset();parkingCar=roadInfo=null;
  for(const u of police)recallOfficer(u);
  if(boarding){
    boarding.model.userData.door?.(boarding.side,0);
    boarding.frame.removeFromParent();
    boarding=null;
  }
  hintExpiry=0;
  traffic.splice(0,traffic.length,...baseTraffic);
  police.splice(0,police.length,...basePolice);
  borrowed=null;
  carModel=homeCar;
  crowd.splice(initialCrowdSize);
  for(const record of [...traffic,...police]){
    const {car,driver,space}=record;
    scene.add(car);
    car.visible=false;
    record.recoverAt=0;record.releaseAt=0;record.taken=false;record.stationary=!!space;record.actualSpeed=0;record.stopAt=null;
    record.shift=record.delay=record.hornAfter=0;record.dwell=record.held=null;
    if(record.service){
      record.nextStop=record.stopTravel=busStops[0];car.userData.door(1,0);
      setDown(record,stopPoint(record,busStops[0]));
    }
    if(space){
      car.position.set(space.x,groundHeight(space.x,space.z),space.z);
      car.rotation.set(0,space.yaw,0);
    }
    if(driver){
      car.add(driver);record.occupied=true;
      driver.visible=false;
      riderPose(driver,record.style,1,-1,car);
    }
  }
  releaseRider(avatar);
}
function leaveCar(){
  settleCar();
  if(borrowed){
    const r=borrowed;
    r.stationary=true;r.actualSpeed=0;
    scene.add(r.car);
    r.car.position.copy(player.position);
    r.car.rotation.set(0,yaw,0);
    traffic.push(r);
    borrowed=null;carModel=homeCar;
  }else{
    parked.position.copy(player.position);
    parked.rotation.set(0,yaw,0);
    parked.visible=true;
    parked.add(homeCar);
  }
}
function sitInCar(record){
  if(record){
    const list=police.includes(record)?police:traffic;
    list.splice(list.indexOf(record),1);
    borrowed=record;
    record.car.userData.distant?.(false);
    carModel=record.car;
    coasting.delete(carModel);
    if(record.style==='police')carModel.userData.blue.visible=carModel.userData.red.visible=false;
    carModel.position.set(0,0,0);carModel.rotation.set(0,0,0);
  }else{
    carModel=homeCar;
    parked.visible=false;
  }
  player.add(carModel,avatar);
  travel='car';
  riderPose(avatar,currentSpec().style,1,-1,carModel);
}

function advanceTraffic(dt){
  const tick=Math.round(worldTime/dt);
  for(let i=0;i<traffic.length;i++){
    const record=traffic[i];
    // Return a recovered traffic slot only when its route is out of view.
    if(record.recoverAt&&worldTime>=record.recoverAt){
      record.recoverAt=worldTime+5;
      const pose=routePose(record,record.travel);
      if(Math.hypot(pose.x-player.position.x,pose.z-player.position.z)>110){
        record.stationary=false;
        if(moveTraffic(record,0)){
          record.recoverAt=0;crashes.repair(record.car);record.releaseAt=worldTime+1;
        }else record.stationary=true;
      }
    }
    if(incidents.has(record)||record.stationary||record===boarding?.record||coasting.has(record.car)){
      record.pendingTime=0;
      continue;
    }
    const p=record.car.position;
    const d2=(p.x-player.position.x)**2+(p.z-player.position.z)**2;
    const step=scheduledStep(record,dt,trafficStride(d2),i,tick);
    if(step)moveTraffic(record,step);
  }
}
function moveTraffic(record,dt) {
  if(!dt)record.pendingTime=0;
  if(boarding?.record===record||record.stationary)return false;
  if(dt&&record.route.airport&&Math.hypot(player.position.x+700,player.position.z-490)>275)return false;
  if(dt&&record.route.mainland&&Math.hypot(player.position.x+514,player.position.z-580)>225)return false;
  if(dt&&record.route.vi&&Math.hypot(player.position.x+18,player.position.z-580)>215)return false;
  if(dt&&record.route.ikoyi&&Math.hypot(player.position.x+148,player.position.z-434)>240)return false;
  if(dt&&record.route.lekki&&player.position.z<310)return false;
  if(coasting.has(record.car))return false;
  const old=record.actualSpeed||0;
  const halt=()=>{record.actualSpeed=0;record.car.userData.driveArt(dt,0,0,1);return false};
  const wear=crashes.state(record.car);
  if(dt&&engineFailed(wear))return halt();
  const cruise=Math.min(record.speed,(record.route.vi?40:60)/3.6)*roadPower(wear)*(1-weather.wetness*.12);
  if(dt&&record.service&&record.travel>=record.stopTravel-.001){
    serviceStop(record,dt);return halt();
  }
  if(dt&&record.route.ikoyi&&record.travel>=record.stopTravel-.001){
    record.hotelWait+=dt;
    if(record.hotelWait<3.5)return halt();
    record.hotelWait=0;
    record.stopTravel+=record.stopTravel%ikoyiLap<ikoyiLap/2+60?94:ikoyiLap-94;
  }
  const remaining=dt?driverView(record,dt):Infinity;
  const worksZone=repairs.zone(record.car.position.x,record.car.position.z);
  let limit=cruise*(1-.54*worksZone);
  if(dt&&flood.street.level>.025){
    const p=record.car.position,a=record.car.rotation.y;
    const ahead={x:p.x-6*Math.sin(a),y:p.y,z:p.z-6*Math.cos(a)};
    const depth=Math.max(flood.streetDepth(p),flood.streetDepth(ahead));
    if(depth>.025)limit*=Math.max(.22,1-depth*3.15);
  }
  const pace=dt?movePace(old,limit,remaining,dt,record.style==='bus'):0;
  const next=record.travel+Math.min(remaining,pace*dt);
  const pose=routePose(record,next);
  let rejoining=false;
  // Rejoin the route progressively after a shunt.
  if(dt){
    const pos=record.car.position,distance=Math.hypot(pose.x-pos.x,pose.z-pos.z);
    if(distance>cruise*dt*1.5){
      rejoining=true;
      const f=cruise*dt/distance;
      pose.x=pos.x+(pose.x-pos.x)*f;pose.z=pos.z+(pose.z-pos.z)*f;
    }
  }
  const box=vehicleFootprint(pose.x,pose.z,pose.yaw,record.style);
  const velocity={x:-box.s*pace,z:-box.c*pace};
  const roadY=groundHeight(box.x,box.z);
  if(!carSpaceIsFree(box,record.car,roadY,!!dt,!!dt&&pace>.45))return halt();
  if(dt){
    if(panelNearby(box.x,box.z)&&streetContact(box,velocity)?.panel)return halt();
    strikePeople(box,velocity,record.style,roadY,record.car);
    record.actualSpeed=Math.hypot(velocity.x,velocity.z);
  }
  if(!rejoining)record.travel=next;
  record.car.position.set(pose.x,roadY,pose.z);
  record.car.rotation.y=pose.yaw;
  record.car.visible=true;
  record.car.userData.driveArt(dt,pace,0,pace<old||pace<.1?1:0);
  return true;
}
const people=()=>{
  const walkers=crowd.some(p=>p.riding)?crowd.filter(p=>!p.riding):crowd;
  if(spar)return [...walkers,...partners];
  return office||trial.group.visible?[...walkers,trial.guide]:walkers;
};
function carAt(model,style) {
  return vehicleFootprint(model.position.x,model.position.z,model.rotation.y,style);
}
// Largest road vehicle has a corner radius under three metres. Reject
// distant pairs before allocating oriented boxes or doing trigonometry.
function carNear(model,x,z,margin){
  return Math.abs(model.position.x-x)<3+margin&&Math.abs(model.position.z-z)<3+margin;
}
function touchesCycle(x,z,radius,height=0) {
  return cycles.some(record=>{
    const target=record===cycle?player:record.model;
    return carNear(target,x,z,radius)&&Math.abs(target.position.y-height)<1.4&&circleTouches(carAt(target,record.style),x,z,radius);
  });
}
function touchesCar(x,z,radius) {
  if(brigade.engine?.visible&&circleTouches(carAt(brigade.engine,'gtd'),x,z,radius))return true;
  if(truck?.root.visible&&circleTouches(carAt(truck.root,"gtd"),x,z,radius))return true;
  if(parked.visible&&circleTouches(carAt(parked,garage[carIndex].style),x,z,radius)) return true;
  if(travel==='car'&&circleTouches(carAt(player,currentSpec().style),x,z,radius)) return true;
  return traffic.some(record=>record.car.visible&&carNear(record.car,x,z,radius)&&circleTouches(carAt(record.car,record.style),x,z,radius))||
    police.some(unit=>unit.car.visible&&carNear(unit.car,x,z,radius)&&circleTouches(carAt(unit.car,'police'),x,z,radius));
}
function touchesPeople(box,height=0) {
  return people().some(({avatar:person,reacting})=>!reacting&&Math.abs(person.position.y-height)<1.5&&circleTouches(box,person.position.x,person.position.z,person.scale.x*pedestrianRadius));
}
function carSpaceIsFree(box,model,height=0,ignorePeople=false,live=false) {
  if(height<1.4&&repairs.contact(box))return false;
  const fireEngine=brigade.engine;
  if(fireEngine?.visible&&fireEngine!==model&&Math.abs(fireEngine.position.y-height)<1.5&&footprintsOverlap(box,carAt(fireEngine,'gtd')))return false;
  if(truck?.root.visible&&truck.root!==model&&Math.abs(truck.root.position.y-height)<1.5&&footprintsOverlap(box,carAt(truck.root,'gtd')))return false;
  if(!ignorePeople&&touchesPeople(box,height)) return false;
  if(cycles.some(record=>{
    const target=record===cycle?player:record.model;
    return target!==model&&carNear(target,box.x,box.z,box.w+box.l)&&Math.abs(target.position.y-height)<1.5&&footprintsOverlap(box,carAt(target,record.style));
  })) return false;
  if((!live||boarding||crossing)&&travel==='foot'&&Math.abs(player.position.y-height)<1.5&&touchesPlayer((px,pz)=>circleTouches(box,px,pz,pedestrianRadius))) return false;
  if(model!==player&&travel==='car'&&Math.abs(player.position.y-height)<1.5&&footprintsOverlap(box,carAt(player,currentSpec().style))) return false;
  if(parked.visible&&footprintsOverlap(box,carAt(parked,garage[carIndex].style))) return false;
  return !traffic.some(record=>record.car!==model&&record.car.visible&&carNear(record.car,box.x,box.z,box.w+box.l)&&footprintsOverlap(box,carAt(record.car,record.style)))&&
    !police.some(unit=>unit.car!==model&&unit.car.visible&&carNear(unit.car,box.x,box.z,box.w+box.l)&&footprintsOverlap(box,carAt(unit.car,'police')));
}
function supportedHeight(x,z,height) {
  const deck=cycling?.surface(x,z,.16);
  if(deck!=null&&Math.abs(deck-height)<1.45) return deck;
  if(Math.abs(height-office?.floor)<1.25&&office.supports(x,z)) return office.floor;
  return groundHeight(x,z);
}
function groundPassable(x,z,height,radius=.22,useLanding=false) {
  if(useLanding&&quayDeck(x,z))return quay.stands(x,z,radius)||onBridge(x,z,-radius);
  if(height<1.9&&office?.blocks(x,z,radius)) return false;
  if(useLanding&&Math.abs(height-office?.floor)<.85&&office.supports(x,z,radius)) return true;
  const deck=cycling?.surface(x,z,radius);
  if(deck!=null&&Math.abs(deck-height)<.85) return true;
  if(height>1.45) return false;
  return !blocked(x,z,radius)&&!cycling?.nearPier(x,z,radius);
}
const footSpaceIsFree=(x,z,height=0,allowOwnBike=false)=>{
  if(z>390&&x< -115&&growth.blocks(x,z))return false;
  if(link.terminal.blocks(x,z)||!groundPassable(x,z,height,pedestrianRadius,true)) return false;
  if(police.some(u=>u.detail&&u.driver.parent===scene&&Math.hypot(x-u.driver.position.x,z-u.driver.position.z)<.62))return false;
  if(brigade.active&&brigade.crew.some(a=>a.visible&&Math.abs(a.position.y-height)<1.5&&Math.hypot(a.position.x-x,a.position.z-z)<.61))return false;
  if(height<1.8&&repairs.blocks(x,z,pedestrianRadius))return false;
  if(flood.crew?.visible&&Math.hypot(x-flood.crew.position.x,z-flood.crew.position.z)<.58)return false;
  if(quayOfficer?.visible&&Math.hypot(x-quayOfficer.position.x,z-quayOfficer.position.z)<.66)return false;
  if(quay.locals.some(({avatar:a})=>a.visible&&Math.hypot(x-a.position.x,z-a.position.z)<.67))return false;
  if(!allowOwnBike&&touchesCycle(x,z,pedestrianRadius,height)) return false;
  if(height<1.45&&touchesCar(x,z,pedestrianRadius)) return false;
  return !people().some(({avatar:person})=>Math.abs(person.position.y-height)<1.5&&
    Math.hypot(person.position.x-x,person.position.z-z)<(1+person.scale.x)*pedestrianRadius);
};
// Reserve space from boots to fingertips during entry, rotation and recovery.
const proneSamples=[-.83,-.415,0,.415,.83];
function bodyClear(x,z,heading,clear) {
  const dx=Math.sin(heading),dz=Math.cos(heading);
  return proneSamples.every(d=>clear(x-d*dx,z-d*dz));
}
function crawlClear(x,z,height,heading) {
  return bodyClear(x,z,heading,(px,pz)=>footSpaceIsFree(px,pz,height)&&
    Math.abs(supportedHeight(px,pz,height)-height)<.24);
}
function touchesPlayer(overlap) {
  const {x,z}=player.position;
  return onFloor()?!bodyClear(x,z,yaw,(px,pz)=>!overlap(px,pz)):overlap(x,z);
}
function hullCanMove(record,x,z,heading) {
  const hull=footprint(x,z,heading,record.halfWidth,record.halfLength);
  return !link.hitHull(hull)&&!quay.hitHull(hull)&&!hullTouchesMarina(hull,Boolean(blenderCity))&&!cycling?.pierContact(hull)&&footprintProbes(hull,inWater)&&
    !vessels.some(other=>other!==record&&footprintsOverlap(hull,
      footprint(other.model.position.x,other.model.position.z,other.model.rotation.y,other.halfWidth,other.halfLength)));
}
function carCanMove(model,style,x,z,heading,ignorePeople=false) {
  const body=vehicleFootprint(x,z,heading,style);
  return !streetContact(body,{x:0,z:0})&&!crashes.propContact(body,{x:0,z:0})&&!cycling?.pierContact(body)&&footprintProbes(body,(px,pz)=>!blocked(px,pz,.08))&&carSpaceIsFree(body,model,0,ignorePeople,ignorePeople&&style==='police');
}
let nextScan=0;
const movingVehicles=[];
function scanStreet(){
  if(worldTime<nextScan)return movingVehicles;
  nextScan=worldTime+.08;
  movingVehicles.length=0;
  function track(body,style,speed,own=false){
    if(!body.visible||Math.abs(speed)<.65)return;
    movingVehicles.push({...carAt(body,style),y:body.position.y,speed,player:own});
  }
  if(travel==='car'||onCycle())track(player,onCycle()?cycle.style:currentSpec().style,-Math.sin(yaw)*v.x-Math.cos(yaw)*v.z,true);
  for(const r of traffic)if(!r.stationary)track(r.car,r.style,r.actualSpeed||0);
  for(const unit of police)if(!unit.disabled)track(unit.car,'police',unit.actualSpeed||0);
  for(const worker of workplaces)if(worker.space){
    const bus=traffic.find(r=>r.space===worker.space);
    worker.person.atStop=!!bus&&Math.hypot(bus.car.position.x-worker.space.x,bus.car.position.z-worker.space.z)<3;
  }
  return movingVehicles;
}
const marker = new T.Group();
const markerMaterial = new T.MeshBasicMaterial({color:0xffe087,side:T.DoubleSide,transparent:true,opacity:.77});
const ring = new T.Mesh(new T.RingGeometry(4.6,4.88,48),markerMaterial);
ring.rotation.x = -Math.PI/2;
ring.position.y = .07;
const beacon = new T.Mesh(new T.CylinderGeometry(.17,.5,6,12,1,true),new T.MeshBasicMaterial({color:0xffe087,transparent:true,opacity:.34,side:T.DoubleSide,depthWrite:false}));
beacon.position.y = 3;
marker.add(ring,beacon);
marker.position.copy(safeHouse);
scene.add(marker);

const v = new T.Vector3();
const forward = new T.Vector3();
const right = new T.Vector3();
const cameraPosition = new T.Vector3();
const aim = new T.Vector3();
const cameraAim = new T.Vector3();
const cameraOffset = new T.Vector3();
const cameraAnchor = new T.Vector3();
const xAxis = new T.Vector3(1,0,0);
let driverCamera=false,cockpit=null;
const canDriveView=()=>travel==='car'&&!boarding&&!passengerExit&&!crossing&&!photoMode;
function changeView(){
  lookYaw=lookPitch=0;zoom=1;
  if(canDriveView())driverCamera=!driverCamera;
}
let lookYaw=0, lookPitch=0, zoom=1, orbitDrag=null;
const isCameraSolid=(x,y,z)=>{
  const deck=cycling?.surface(x,z);
  return (y>4.55&&!!venueAt(x-linkX,z))||link.blocked(x,z,.17)||quay.camera(x,y,z)||office?.blocksCamera(x,y,z,.22)||cameraSolid(x,y,z)||(deck!=null&&Math.abs(y-deck+.24)<.50)||(
    y<1.8&&cycling?.nearPier(x,z,.24));
};
const yAxis = new T.Vector3(0,1,0);
const keys = new Set();
const touchKeys=new Map();
function heldKey(code){
  if(keys.has(code))return true;
  for(const key of touchKeys.values())if(key===code)return true;
  return false;
}
const blank = {steer:0,gas:0,brake:0,hand:0};
let phone = blank;
let lastPhone = 0;
let room = '';
let active = false;
let mode = 'free';
const desk=incidentDesk(),notice=get('dispatchNotice');
let noticeUntil=0,resumePatrol=0;
const wanted=pursuitState(),lastSeen=new T.Vector3(),patrolGoal=new T.Vector3();
let sightTimer=0,inSight=false;
let backupAt=0,sectorAt=0,blockAt=0,blockade=null,bulletin=null;
let yaw = 0;
let steer = 0;
const bikeAudio=createRideAudio();
let audioContext;
let engine;
let soundscape,engineGain,audioRoad,hornHeld=false,hornTap=false;
const gearbox=transmission(),earAxis=new T.Vector3();
const reducedVibration=matchMedia('(prefers-reduced-motion: reduce)');
const openWater=(a,b)=>!linkDeck(a,b)&&!quayDeck(a,b)&&!onBridge(a,b)&&inWater(a,b);
const drift=lagoonDrift(scene,openWater);
let shoreTime=-1,probeX=0,probeZ=0,shoreFactor=0;
function shoreNear({x,z},time){
  if(time>=shoreTime&&time-shoreTime<.18&&Math.hypot(x-probeX,z-probeZ)<5)return shoreFactor;
  probeX=x;probeZ=z;shoreTime=time;shoreFactor=0;
  for(const d of [3,10,21,35]){
    if(openWater(x+d,z)||openWater(x-d,z)||openWater(x,z+d)||openWater(x,z-d)){shoreFactor=1-d/40;break}
  }
  return shoreFactor;
}
const crashes=createCrashEffects(scene,blenderCity?.city,cycling?.route,()=>audioContext,()=>audioRoad?.exterior,drift.splash);
const reactions=pedestrianPhysics(scene,blocked,supportedHeight,touchesCar,separateBody);
function separateBody(pos,s){
  function push(model,style){
    if(!model.visible||Math.abs(pos.x-model.position.x)>5||Math.abs(pos.z-model.position.z)>5)return;
    const box=carAt(model,style);
    if(!circleTouches(box,pos.x,pos.z,.36))return;
    const dx=pos.x-box.x,dz=pos.z-box.z;
    const across=dx*box.c-dz*box.s,along=dx*box.s+dz*box.c;
    const w=box.w+.37-Math.abs(across),l=box.l+.37-Math.abs(along);
    const lateral=Math.sign(across)||s.side;
    const longitudinal=Math.sign(along)||1;
    const offsets=w<l?[[lateral*w,0],[0,longitudinal*l]]:[[0,longitudinal*l],[lateral*w,0]];
    for(const [side,end] of offsets){
      const x=pos.x+side*box.c+end*box.s,z=pos.z-side*box.s+end*box.c;
      if(blocked(x,z,.25))continue;
      pos.x=x;pos.z=z;
      break;
    }
  }
  if(travel==='car')push(player,currentSpec().style);
  else if(parked.visible)push(parked,garage[carIndex].style);
  for(const r of traffic)push(r.car,r.style);
  for(const r of police)push(r.car,'police');
}
const coasting=new Map();
let roadsideBed;
const wards=[null,null];
const incidents=new Map(),fleetAid=new Map();
let attending=null,truck=null,responder=null,disabledTime=0;
function reportImpact(body,delta){
  const record=traffic.find(r=>r.car===body);
  if(!record?.occupied||record===boarding?.record||record.service||record.stationary||impactTrial)return;
  const kind=severity(delta,engineFailed(crashes.state(body)));
  if(!kind)return;
  const existing=incidents.get(record);
  if(existing&&(!existing.waiting||existing.delta>=delta))return;
  incidents.set(record,{record,delta,waiting:true,...dispatchAid(kind,weather.wetness)});
  record.actualSpeed=0;body.userData.driveArt(0,0,0,1);
}
function clearAid(){
  if(roadsideBed)roadsideBed.visible=false;
  if(truck)truck.root.visible=false;
  if(responder)responder.visible=false;
  truck=attending=null;
}
function resetAid(){
  wards.fill(null);
  for(const r of incidents.keys()){
    r.car.rotation.x=0;r.car.position.y=groundHeight(r.car.position.x,r.car.position.z);
    r.car.userData.door?.(-1,0);
  }
  clearAid();incidents.clear();disabledTime=0;
}
function diversionFor(r,centre){
  for(const other of incidents.keys()){
    if(other.route!==r.route||other===r)continue;
    const p=other.car.position,c=Math.cos(centre.yaw),s=Math.sin(centre.yaw);
    const along=q=>(centre.x-q.x)*s+(centre.z-q.z)*c;
    const side=q=>(q.x-centre.x)*c-(q.z-centre.z)*s;
    const d=along(p);
    if(d< -6||d>24)continue;
    const conflict=q=>along(q)>-4&&along(q)<40&&Math.abs(side(q)+2.7)<2.2;
    const busy=traffic.some(a=>a!==r&&a.car.visible&&conflict(a.car.position))||
      police.some(a=>a.car.visible&&conflict(a.car.position))||conflict(player.position);
    return diversion(d,side(p),busy,r.shift);
  }
  return 0;
}
function alertAid(text){
  if(attending.origin.distanceToSquared(player.position)<85**2)dispatchNotice(text,3);
}
function emergencyTone(position=truck.root.position){
  if(audioContext?.state!=='running'||!audioRoad)return;
  const c=audioContext,t=c.currentTime,o=c.createOscillator(),g=c.createGain();
  const level=.085/(1+player.position.distanceTo(position)*.09);
  o.frequency.setValueAtTime(620,t);o.frequency.exponentialRampToValueAtTime(1040,t+.43);
  o.frequency.exponentialRampToValueAtTime(620,t+.9);
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(level,t+.06);
  g.gain.linearRampToValueAtTime(0,t+.9);o.connect(g).connect(audioRoad.exterior);o.start(t);o.stop(t+.91);
}
const brigade=fireService({scene,quay,notice:dispatchNotice,siren:emergencyTone,sound:soundHit,shadow:makeContactShadow,
  worker:i=>(cast[i?4:0]??tomi??resident)?.userData.civilian?.({index:114+i})??makePerson({shirt:0xd58a24}),
  free(p,angle,model,inside){
    const box=vehicleFootprint(p.x,p.z,angle,'gtd');
    if(inside)return footprintProbes(box,(x,z)=>quay.stands(x,z,.15));
    return Math.abs(groundHeight(p.x,p.z)-p.y)<.65&&carSpaceIsFree(box,model,p.y)&&
      !streetContact(box,{x:0,z:0})&&footprintProbes(box,(x,z)=>!blocked(x,z,.13));
  }});
const flood=floodService({scene,quay,orders,saveOrders:persist,pose:trafficPose(localRoute,52),shadow:makeContactShadow,
  worker:()=>(cast[7]??tomi??resident)?.userData.civilian?.({index:116})??makePerson({shirt:0xe68a24}),
  notice:dispatchNotice,sound:soundHit,stumble:()=>strike(condition(avatar),5.6,1)});
const repairs=publicWorks({scene,orders,flood,shadow:makeContactShadow,sound:soundHit,
  occupied(box){
    if(parked.visible&&footprintsOverlap(box,carAt(parked,garage[carIndex].style)))return true;
    if(player.position.y>1.8)return false;
    if(travel==='car'||cycle)return footprintsOverlap(box,carAt(player,cycle?.style??currentSpec().style));
    return circleTouches(box,player.position.x,player.position.z,pedestrianRadius+.05);
  },
  worker:i=>(cast[i?4:0]??tomi??resident)?.userData.civilian?.({index:120+i})??makePerson({shirt:0xe68a24})});
const repairedHeight=(x,z)=>groundHeight(x,z)+repairs.dip(x,z);
let nextFire=95+Math.random()*85,fireClock=0;
function canRespond(){
  return mode==='free'&&!robbery&&!life.duty&&!boarding&&!crossing&&!desk.pending&&!fare&&!courseRide&&
    !spar&&!clinch&&!marinaJob.step&&!life.run&&!impactTrial&&!life.district.order;
}
function fireStep(dt){
  if(!flood.active&&!brigade.active&&Math.abs(player.position.z-shoreZ-20)<20&&Math.abs(player.position.x-centerX)<26&&
    canRespond()&&speech.hidden&&(nextFire-=dt)<=0){
    const site=player.position.x>centerX+8?venues[1]:venues[0];
    if(openAt(site,save.minute)&&life.shopHistory(site.id).until<=Date.now())brigade.alertShop(site);
    nextFire=320+Math.random()*210;
  }
  if(!brigade.active){fireClock=0;return}
  // Solve the crew, hose and particles at 30 Hz, independent of the 120 Hz vehicle loop.
  fireClock+=dt;
  if(fireClock<1/30)return;
  const injury=brigade.update(fireClock,avatar,player.position,weather.rain,crouching||onFloor(),travel==='car');
  fireClock=0;
  if(injury){
    const id=driverId(),before=life.profile(id).health.injury;
    life.expose(id,condition(avatar),injury);
    if(before<.4&&life.profile(id).health.injury>=.4)dispatchNotice('Injured · Map → Call ambulance',4);
  }
}
function updateAid(dt){
  const disabled=travel==='car'&&!boarding&&!impactTrial&&engineFailed(crashes.state(carModel))&&v.length()<.35;
  disabledTime=disabled?disabledTime+dt:0;
  if(attending?.personal&&(!disabled||attending.model!==carModel||player.position.distanceTo(attending.origin)>1)){
    clearAid();disabledTime=0;
  }
  if(!attending){
    if(!incidents.size&&disabledTime<=3)return;
    const next=[...incidents.values()].find(j=>!coasting.has(j.record.car));
    if(next&&disabledTime<=3)attending=next;
    else if(disabledTime>3)attending={personal:true,model:carModel,...dispatchAid('assist',weather.wetness)};
    else return;
    const j=attending,car=j.personal?player:j.record.car;
    j.waiting=false;j.origin=car.position.clone();j.yaw=car.rotation.y;
    j.offset=(d,side=0)=>new T.Vector3(side,0,-d).applyAxisAngle(new T.Vector3(0,1,0),j.yaw).add(j.origin);
    const door=j.offset(0,-1.55);
    j.side=blocked(door.x,door.z,.32)?1:-1;
    if(j.personal||j.delta<12)alertAid(j.kind==='medical'?'Driver injured · Ambulance dispatched':j.kind==='tow'?'Lane blocked · Recovery dispatched':'Roadside assistance dispatched');
  }
  const j=attending,r=j.record,car=r?.car??player,driver=r?.driver;
  if(coasting.has(car)){
    j.origin.copy(car.position);return;
  }
  // The ambulance needs a clear approach before paramedics enter a hot scene.
  if(r&&j.delta>=12&&!j.checkedFire){
    if(brigade.active)return;
    j.checkedFire=true;brigade.vehicle(r,j.side);
  }
  if(r&&brigade.active?.record===r){
    // Dispatch medics on the all-clear. Keep the approach open for the engine.
    if(brigade.active.packing)j.t=Math.min(j.phases[0][2],j.t+dt);
    return;
  }
  if(j.checkedFire&&!j.handoff){
    j.handoff=true;
    alertAid('Driver located · Ambulance moving in');
  }
  const step=advanceAid(j,dt);
  if(!step){
    if(j.kind==='assist'){
      const wear=crashes.state(j.model??car);
      if(wear)roadsideFix(wear);
      if(r)r.releaseAt=worldTime+.8;
      alertAid('Roadside repair complete · Drive carefully');
    }else{
      car.visible=false;car.rotation.x=0;r.stationary=true;r.recoverAt=worldTime+90;
      if(driver.parent!==car){car.add(driver);riderPose(driver,r.style,1,-1,car)}
      alertAid('Wreck removed · Lane open');
    }
    incidents.delete(r);clearAid();return;
  }
  const {unit,phase,ease,u}=step,med=unit==='medical',tow=unit==='tow';
  const start=j.last!==phase;
  j.last=phase;
  if(driver&&j.kind==='medical'&&driver.parent===car){
    driver.rotation.x=-.31+.02*Math.sin(worldTime*3);
    driver.rotation.z=.16;
  }
  if(phase==='dispatch'){
    if(truck)truck.root.visible=false;
    truck=null;return;
  }
  if(!truck){
    if(!fleetAid.has(med))fleetAid.set(med,responseVehicle(scene,med));
    truck=fleetAid.get(med);truck.fork.visible=tow;
    truck.root.rotation.y=j.yaw+(med?Math.PI:0);
    j.range=0;j.distance=6.2;j.siren=0;
    // Reserve the unobstructed stretch in front of the wreck. In a tight alley
    // the crew finishes the last metres on foot.
    for(let d=6.2;d<=31;d+=.75){
      if(!clearPath(d))break;
      j.range=d-6.2;j.distance=d;
    }
    truck.root.visible=j.distance>6.2;
  }
  function clearPath(d){
    const p=j.offset(d),b=vehicleFootprint(p.x,p.z,j.yaw,'gtd');
    return Math.abs(groundHeight(p.x,p.z)-p.y)<.75&&carSpaceIsFree(b,truck.root,p.y)&&
      !streetContact(b,{x:0,z:0})&&footprintProbes(b,(x,z)=>!blocked(x,z,.1));
  }
  const dist=6.2+j.range*(phase==='arrive'?(1-u)**2:phase==='depart'?ease:0);
  const old=j.distance;
  if(truck.root.visible&&Math.abs(dist-old)>.00001&&!clearPath(dist)){
    j.wait=(j.wait||0)+dt;
    if(j.wait<6){j.t=Math.max(0,j.t-dt);truck.update(worldTime,0);return}
    truck.root.visible=false;
  }else j.wait=0;
  j.distance=dist;truck.root.position.copy(j.offset(dist));
  truck.update(worldTime,(dist-old)*(med?-1:1));
  if(med&&phase==='arrive'&&truck.root.visible&&(j.siren-=dt)<=0){emergencyTone();j.siren=.95}
  const side=j.side;
  if(!truck.crew){
    truck.crew=(tomi??resident)?.userData.civilian?.({index:med?77:78})??makePerson({shirt:0x249889});
    uniform(truck.crew,med?6:7);
    scene.add(truck.crew);
  }
  responder=truck.crew;
  responder.visible=['approach','work','return'].includes(phase);
  if(responder.visible){
    const end=med?.15:2.45;
    const d=end+(6.2-end)*(phase==='approach'?1-ease:phase==='return'?ease:0);
    responder.position.copy(j.offset(d,side*(med?1.95:1.45)));
    responder.rotation.set(phase==='work'?-.24+.05*Math.sin(worldTime*5):0,
      j.yaw+(phase==='work'?side*Math.PI/2:phase==='approach'?Math.PI:0),0);
    responder.userData.animate?.(worldTime,phase==='work'?0:1.65,dt,phase==='work'?'Idle':'Walk');
  }
  if(phase==='work'){
    const target=j.offset(med?.08:2.53,side*(med?1.35:1.02));
    target.y+=med?1.32:.89;
    const grip=Math.min(1,u*6,(1-u)*6);
    for(const sign of [-1,1]){
      const point=target.clone();point.z+=sign*.13;point.y+=.055*Math.sin(worldTime*4+sign);
      reachFor(responder,sign,point,grip);
    }
  }
  if(phase==='work'&&start)alertAid(med?'Paramedic treating driver':tow?'Securing vehicle for recovery':'Mechanic checking engine');
  if(med){
    truck.open(phase==='return'?Math.min(1,u*4):phase==='depart'?Math.max(0,1-u*6):0);
    if(phase==='work'){
      car.userData.door?.(side,Math.min(1,u*5));
      if(u>.25){
        if(driver.parent===car){
          riderPose(driver,r.style,Math.max(0,1-(u-.25)*5),side,car,0,1);
          if(u<.45)return;
          releaseRider(driver);scene.add(driver);
        }
        driver.visible=true;driver.position.copy(j.offset(0,side*1.38));
        driver.rotation.set(-.25,j.yaw,.13);
        driver.userData.animate?.(worldTime,0,dt,'Idle');
      }
    }
    if(phase==='return'){
      car.userData.door?.(side,Math.max(0,1-u*5));
      roadsideBed??=trolley(scene);roadsideBed.visible=true;
      roadsideBed.position.copy(j.offset(1.1+5.1*ease,side*1.57));
      roadsideBed.rotation.y=j.yaw;
      recline(driver,roadsideBed,worldTime);
      responder.position.copy(j.offset(5.1*ease,side*1.57));
      for(const hand of [-1,1]){
        const grip=j.offset(.13+5.1*ease,side*1.57+hand*.28);grip.y+=.97;
        reachFor(responder,hand,grip,1);
      }
    }
    if(phase==='depart'){
      driver.visible=false;if(roadsideBed)roadsideBed.visible=false;
      if(start){
        const site=viDeck(car.position.x,car.position.z)?1:0;
        wards[site]={driver,until:worldTime+75};
        alertAid('Driver transferred to '+hospitalNames[site]);
      }
    }
  }
  if(tow){
    const lift=phase==='work'?ease:phase==='return'||phase==='depart'?1:0;
    truck.fork.rotation.x=-.21*lift;
    car.rotation.x=.105*lift;
    car.position.copy(j.offset(truck.root.visible?dist-6.2:0));car.position.y+=.2*lift;
    car.userData.driveArt(dt,phase==='depart'?(dist-old)/dt:0,0,0);
  }
}

let spin=0,lastCrash=-10;
function resetCrashes(){
  flood.reset();
  brigade.reset();
  resetAid();
  drift.reset();shoreTime=-1;
  settleCar();
  for(const rig of [tomi,tare,avatar,...people().map(p=>p.avatar)])if(rig)clearCondition(rig);
  crashes.reset();reactions.reset();coasting.clear();streetProps.restore?.();
  for(const panel of panels){
    if(panel.work||panel.wear)panel.deform?.(null,0);
    panel.group.visible=true;panel.broken=false;panel.work=panel.wear=0;
  }
  quay.shops.reset();quay.commerce.reset();
  social.reset();market?.reset();
  nextScan=0;talkingTo=null;currentCall=null;nextCall=0;
  for(const person of crowd){
    resetMind(person);
    person.avatar.position.set(person.x,groundHeight(person.x,person.z),person.z);
    person.avatar.rotation.set(0,person.yaw,0);
  }
  lastCrash=-10;spin=0;
}

function strikePeople(box,velocity,style,floor,model) {
  if(Math.hypot(velocity.x,velocity.z)<.06)return;
  const targets=people();
  const exposed=travel==='foot'&&!boarding&&!crossing&&Math.abs(player.position.x-box.x)<6&&Math.abs(player.position.z-box.z)<6;
  for(const person of exposed?[leadFall,...targets]:targets){
    const a=person.avatar,p=a.position;
    const radius=pedestrianRadius*a.scale.x,extent=box.l+box.w+radius;
    if(person.reacting||Math.abs(p.y-floor)>1.44||Math.abs(p.x-box.x)>extent||Math.abs(p.z-box.z)>extent)continue;
    if(!circleTouches(box,p.x,p.z,radius))continue;
    const contact=closest(box,p.x,p.z);
    const length=Math.hypot(contact.x-p.x,contact.z-p.z);
    const speed=Math.hypot(velocity.x,velocity.z);
    const nx=length>.001?(contact.x-p.x)/length:-velocity.x/speed;
    const nz=length>.001?(contact.z-p.z)/length:-velocity.z/speed;
    const hit={...contact,nx,nz,kind:'person',mass:74*a.scale.x**2};
    const result=resolveImpact(velocity,massOf(style),hit,person===leadFall?v:undefined);
    if(result.closing<.05)continue;
    if(model===carModel&&travel==='car'&&result.closing>2)life.reputation(driverId(),-Math.min(12,Math.ceil(result.closing/2)));
    if(result.closing>2){
      if(model===carModel)streetIncident(p,'crash',result.closing>10?2:1,false,person);
      else witness(crowd,p,worldTime,'crash');
    }
    if(person===leadFall){
      if(result.closing<.45)continue;
      leadFall.rig=avatar;
      leadFall.air=lift;leadFall.vertical=speedUp;
      resetFootMotion();lift=speedUp=0;v.set(0,0,0);
      speech.hidden=true;
      tracking.contact(0,true);
      const stamina=life.profile(driverId());
      stamina.energy=Math.max(0,stamina.energy-Math.min(.38,result.closing*.021));
    }
    reactions.launch(person,box,velocity,result.closing);
    velocity.x+=result.dx;velocity.z+=result.dz;
    if(model===carModel)crashes.react(model,box,hit,result,floor,true);
    if(!speech.hidden&&get('speaker').textContent===person.name)speech.hidden=true;
  }
}
function sceneryHit(box,velocity){
  const edge=repairs.contact(box)??streetContact(box,velocity)??crashes.propContact(box,velocity);
  if(edge)return edge;
  let hit;
  footprintProbes(box,(x,z)=>{
    if(!blocked(x,z,.08))return true;
    hit=office?.contact(x,z,.08);
    if(!hit) {
      const sample=(a,b)=>Number(blocked(a,b,.08));
      const xSlope=sample(x-.18,z)-sample(x+.18,z),zSlope=sample(x,z-.18)-sample(x,z+.18);
      const d=Math.hypot(xSlope,zSlope);
      const speed=Math.hypot(velocity.x,velocity.z)||1;
      hit={x,z,nx:d?xSlope/d:-velocity.x/speed,nz:d?zSlope/d:-velocity.z/speed,
        kind:onBridge(box.x,box.z)?'metal':inWater(x,z)?'water':'concrete'};
    }
    return false;
  });
  if(!hit&&cycling?.pierContact(box)){
    const length=Math.hypot(velocity.x,velocity.z)||1;
    const nx=-velocity.x/length,nz=-velocity.z/length;
    hit={...closest(box,box.x-nx*5,box.z-nz*5),nx,nz,kind:'concrete'};
  }
  return hit;
}
function otherBody(box,who,height){
  function inspect(body,mesh,style,speed=0){
    if(!body.visible||body===who||Math.abs(body.position.y-height)>1.5||
      Math.abs(body.position.x-box.x)>6.5||Math.abs(body.position.z-box.z)>6.5)return;
    const shape=carAt(body,style),contact=boxContact(box,shape);
    if(contact){
      const velocity=coasting.get(body)?.v??{x:-shape.s*speed,z:-shape.c*speed};
      return {...contact,body,mesh,shape,style,velocity,mass:massOf(style),kind:'vehicle'};
    }
  }
  let hit;
  if(brigade.engine?.visible&&Math.abs(brigade.engine.position.y-height)<1.5){
    const contact=boxContact(box,carAt(brigade.engine,'gtd'));
    if(contact)return {...contact,kind:'metal'};
  }
  if(truck?.root.visible&&Math.abs(truck.root.position.y-height)<1.5){
    const contact=boxContact(box,carAt(truck.root,'gtd'));
    if(contact)return {...contact,kind:'metal'};
  }
  if(travel==='car')hit=inspect(player,carModel,currentSpec().style);
  if(hit){hit.velocity=v;return hit;}
  if(parked.visible&&(hit=inspect(parked,homeCar,garage[carIndex].style)))return hit;
  for(const r of traffic)if((hit=inspect(r.car,r.car,r.style,r.actualSpeed)))return hit;
  for(const r of police)if((hit=inspect(r.car,r.car,'police',r.actualSpeed)))return hit;
  for(const r of cycles)if(r!==cycle&&(hit=inspect(r.model,null,r.style)))return hit;
}
function impulseOther(hit,result,sourceMass){
  const {body,mesh,shape,style,velocity,mass}=hit;
  const otherVelocity={x:velocity.x-result.ix/mass,z:velocity.z-result.iz/mass};
  if(body===player){v.x=otherVelocity.x;v.z=otherVelocity.z;}
  else coasting.set(body,{v:otherVelocity,style,mesh,rest:0});
  crashes.damage(mesh,shape,{...hit,nx:-hit.nx,nz:-hit.nz},result.damageKJ*sourceMass/mass);
  reportImpact(body,Math.hypot(result.ix,result.iz)/mass);
}
function tickCoasting(dt){
  for(const [body,s] of coasting){
    const pos=body.position;
    const speed=Math.hypot(s.v.x,s.v.z);
    if(speed<.2){
      s.rest+=dt;
      if(s.rest>.72)coasting.delete(body);
      continue;
    }
    // An impacted car can hit another car, a wall or a pedestrian
    // before the driver regains control. Sweep it just like the player.
    const steps=Math.max(1,Math.ceil(speed*dt/.095));
    for(let i=0;i<steps;i++){
      const x=pos.x+s.v.x*dt/steps,z=pos.z+s.v.z*dt/steps;
      const hull=vehicleFootprint(x,z,body.rotation.y,s.style);
      if((boarding||crossing)&&travel==='foot'&&touchesPlayer((px,pz)=>circleTouches(hull,px,pz,pedestrianRadius))){
        s.v.x=s.v.z=0;break;
      }
      const hit=sceneryHit(hull,s.v)??otherBody(hull,body,pos.y);
      if(hit){
        if(hit.panel)hit.resistance=resistance(hit.panel);
        if(speed>1.35)crashes.refine(hit,pos.y);
        const mass=massOf(s.style),event=resolveImpact(s.v,mass,hit,hit.velocity);
        s.v.x+=event.dx;s.v.z+=event.dz;
        if(hit.body&&event.closing>.05)impulseOther(hit,event,mass);
        if(hit.panel)loadPanel(hit.panel,event,hit);
        if(event.closing>.55)crashes.react(s.mesh,hull,hit,event,pos.y,hit.body===player);
        if(!event.fractured)break;
      }
      pos.x=x;pos.z=z;
      strikePeople(hull,s.v,s.style,pos.y,body);
    }
    const factor=clamp(1-dt*(5.8/speed+.67));
    s.v.x*=factor;s.v.z*=factor;
    pos.y=groundHeight(pos.x,pos.z);
    const hull=carAt(body,s.style);
    body.userData.driveArt?.(dt,-s.v.x*hull.s-s.v.z*hull.c);
  }
}
function driveSweep(dt,style,isBoat){
  const pos=player.position,mass=massOf(style);
  const parts=Math.max(1,Math.ceil(v.length()*dt/.095));
  for(let i=0;i<parts;i++){
    const x=pos.x+v.x*dt/parts,z=pos.z+v.z*dt/parts;
    const box=isBoat?footprint(x,z,yaw,vessel.halfWidth,vessel.halfLength):vehicleFootprint(x,z,yaw,style);
    let hit;
    if(isBoat){
      if(!hullCanMove(vessel,x,z,yaw)){
        const speed=v.length()||1,nx=-v.x/speed,nz=-v.z/speed;
        hit={...closest(box,x-6*nx,z-6*nz),nx,nz,kind:cycling?.pierContact(box)?'concrete':'wood'};
      }
    }else hit=sceneryHit(box,v)??otherBody(box,player,pos.y);
    if(hit){
      if(hit.panel)hit.resistance=resistance(hit.panel);
      const fresh=worldTime-lastCrash>.115;
      if(fresh&&v.length()>1.35)crashes.refine(hit,isBoat?0:pos.y);
      const event=resolveImpact(v,mass,hit,hit.velocity);
      v.x+=event.dx;v.z+=event.dz;
      if(hit.body&&event.closing>.05)impulseOther(hit,event,mass);
      if(hit.panel)loadPanel(hit.panel,event,hit);
      if((fresh||event.fractured)&&event.closing>.55){
        if(impactTrial&&hit.panel===panels[0]&&mode==='free'&&!marinaJob.step){
          get('objective').textContent=event.fractured?'Barrier broken':'Barrier held';
          get('detail').textContent=Math.round(event.closing*3.6)+' km/h impact · R retry · N next';
          get('progress').style.width=(event.fractured?100:100*hit.panel.work/surfaces[hit.panel.kind].breakKJ)+'%';
        }
        lastCrash=worldTime;
        const deltaSpeed=Math.hypot(event.dx,event.dz);
        if(deltaSpeed>7)strike(condition(avatar),deltaSpeed*.62,hit.nx*box.c-hit.nz*box.s,false);
        if(event.closing>3.5){
          // A deliberate strike on the isolated material test wall isn't a street incident.
          const trialStrike=impactTrial&&hit.panel===panels[0];
          const reportable=!trialStrike&&(event.closing>9||hit.style==='police');
          streetIncident(pos,'crash',reportable?1:0,hit.style==='police');
        }
        crashes.react(isBoat?(vessel.model.userData.fleet?vessel.model:null):carModel,box,hit,event,isBoat?0:pos.y,true);
        if(!isBoat){
          const torque=(hit.z-pos.z)*event.dx-(hit.x-pos.x)*event.dz;
          spin=clamp(spin+torque*.093,-2.3,2.3);
        }
      }
      if(!event.fractured){
        // Slide along the face, with a small separation bias to prevent
        // repeated zero-time hits while the accelerator is held.
        const slide=v.x*hit.nz-v.z*hit.nx;
        const dx=hit.nz*slide*dt/parts,dz=-hit.nx*slide*dt/parts;
        if(Math.abs(slide)>.01&&!isBoat&&carCanMove(player,style,pos.x+dx,pos.z+dz,yaw)){
          pos.x+=dx;pos.z+=dz;
        }
        break;
      }
    }
    if(!isBoat)strikePeople(box,v,style,pos.y,carModel);
    pos.x=x;pos.z=z;
  }
}


if(!document.body.hasAttribute('data-solo'))controllerLink('/input?role=game',message=>{
  if(custodyView||divisionView)return;
  if(message.type==='input'&&controlsPaused())return;
  if (message.type==='input') {
    phone=message;
    lastPhone=performance.now();
  }
  if(message.type==='action' && !controlsPaused() && !crossing && !controls.open && !district.dialog.open && !photoMode && active && !intro.open && !pairing.open && !streetMap.open && !garageDialog.open) {
    if(message.action==='vehicle') exchangeVehicle();
    if(message.action==='talk') talk();
    if(message.action==='fire') fire();
  }
  if (message.type==='room') {
    room=message.code;
    get('pairStatus').textContent='Waiting for controller';
    if (pairing.open) updatePairing();
  }
  if (message.type==='paired') {
    if(!message.connected){phone=blank;lastPhone=0;}
    get('connection').classList.toggle('connected',message.connected);
    get('pairStatus').textContent=message.connected?'Controller connected':'Waiting for controller';
    if (message.connected && pairing.open) pairing.close();
  }
},()=>{
  phone=blank;lastPhone=0;
  get('controllerLink').removeAttribute('href');
  get('qr').removeAttribute('src');
  get('connection').classList.remove('connected');
  get('pairStatus').textContent='Reconnecting… Scan the new code when it appears.';
  room='';
});
function updatePairing() {
  if (!room) return;
  const url=new URL('/controller?code='+room,location.href).href;
  get('controllerLink').href=url;
  get('qr').src='/qr?url='+encodeURIComponent(url);
}
function openPairing() {
  const link = get('controllerLink');
  link.removeAttribute('href');
  updatePairing();
  pairing.showModal();
}
get('pair').onclick=openPairing;

get('closePair').onclick=()=>pairing.close();
function audioOn() {
  if (!window.AudioContext) return;
  if (!audioContext) {
    audioContext = new AudioContext();
    audioRoad=roadAudio(audioContext);
    soundscape=citySound(audioContext,audioRoad,assetURL);
    engine = audioContext.createOscillator();
    engineGain = audioContext.createGain();
    const filter = audioContext.createBiquadFilter();
    filter.type='lowpass';
    filter.frequency.value=140;
    engine.type='sawtooth';
    engineGain.gain.value=0;
    engine.connect(filter).connect(engineGain).connect(audioRoad.exterior);
    engine.start();
  }
  try { bikeAudio.start(audioContext); weatherFx.startAudio(audioContext,audioRoad?.exterior); } catch { /* Audio is optional for movement. */ }
  audioContext.resume().catch(()=>{});
}
function resetVessels() {
  for(const record of vessels) {
    scene.add(record.model);
    record.model.position.set(record.x,0,record.z);
    record.model.rotation.set(0,record.yaw,0);
    record.model.userData.label.visible=true;
    record.model.userData.animateWake(0,0);
    record.model.userData.turnControls(0);
    
  }
  vessel=null;
}
function resetCycles() {
  cycle=null;
  courseRide=null;
  courseResult=null;
  cycleHop=false;
  for(const record of cycles) {
    scene.add(record.model);
    record.model.position.copy(record.base);
    record.model.rotation.set(0,record.initialYaw,0);
    record.yaw=record.initialYaw;
    record.isCourseEntry=record.course;
    record.model.userData.rider(false);
  }
}
function parkCurrentVehicle() {
  if(life.duty)reset();
  if(onCycle()) dismountCycle(true);
  if(travel==='car')leaveCar();
  if(vessel) {
    scene.add(vessel.model);
    vessel.model.position.copy(player.position);
    vessel.model.rotation.set(0,yaw,0);
    vessel.model.userData.label.visible=true;
    vessel.model.userData.animateWake(0,0);
    vessel=null;
  }
  mountAvatarOnFoot();
  lift=0;
  speedUp=0;
  resetFootMotion();
  v.set(0,0,0);
  speech.hidden=true;
}
function visitMotorbikeParking() {
  const bike=cycles.find(record=>record.style==='motorbike');
  if(!bike) return;
  parkCurrentVehicle();
  const pos=bike.model.position;
  const dx=Math.cos(bike.yaw)*1.14,dz=-Math.sin(bike.yaw)*1.14;
  const side=[1,-1].find(side=>footSpaceIsFree(pos.x+dx*side,pos.z+dz*side,pos.y))??1;
  player.position.set(pos.x+dx*side,pos.y,pos.z+dz*side);
  yaw=bike.yaw;
  player.rotation.set(0,yaw,0);
  followTargets();
  cameraPosition.copy(cameraOffset);
  cameraAim.copy(aim);
}
function openLookout() {
  if(!cycling) return;
  parkCurrentVehicle();
  atLookout=true;completion=null;
  const bike=cycles.find(record=>record.course);
  bike.model.position.copy(bike.base);
  bike.model.rotation.set(0,rideYaw,0);
  bike.yaw=rideYaw;
  bike.isCourseEntry=true;
  courseResult=null;
  trial.group.visible=false;
  marinaJob.leave();
  stopChase();
  player.position.copy(cycling.world(1.2,cycling.course.sections[0].start_z,-1.10));
  yaw=rideYaw;
  player.rotation.set(0,yaw,0);
  v.set(0,0,0);
  walkSpeed=0;
  lift=0;
  speedUp=0;
  get('phase').textContent='HARBOUR DROP';
  get('objective').textContent='Mount the BMX';
  get('detail').textContent='Press F by the bike. Hold W on the descent.';
  speech.hidden=true;
  followTargets();
  cameraPosition.copy(cameraOffset);
  cameraAim.copy(aim);
}
function mountAvatarOnFoot() {
  player.add(avatar);
  releaseRider(avatar);
  travel='foot';
}
const leadLocations=[null,null];
function canSwitchLead(){
  return Boolean(!desk.pending&&!crossing&&tomi&&tare&&travel==='foot'&&!lift&&!onFloor()&&!boarding&&!life.duty&&!marinaJob.step&&mode==='free'&&!courseRide&&!changingPose());
}
get('swapLead').onclick=()=>{
  if(!canSwitchLead())return;
  const id=driverId();
  const other=leadLocations[1-id]??{point:broadPoint(spawn,11,-5),yaw:spawn.yaw};
  const p=other.point;
  const destination=footSpaceIsFree(p.x,p.z,p.y)?p:nearestLanding(p);
  if(!destination)return;
  leadLocations[id]={point:player.position.clone(),yaw};
  avatar.removeFromParent();
  lowerHands();
  avatar=id===0?tare:tomi;
  recogniseLead();
  save.lead=driverId();persist();
  mountAvatarOnFoot();
  changeOutfit(life.profile(driverId()).outfit);
  resetFootMotion();speech.hidden=true;v.set(0,0,0);
  yaw=other.yaw;lookYaw=lookPitch=0;player.rotation.set(0,yaw,0);
  player.position.copy(destination);
  followTargets();cameraPosition.copy(cameraOffset);cameraAim.copy(aim);
  clockDialog.close();
  boardingHint(leads[driverId()].name);
};
function nearbyCycle() {
  return cycles.filter(record=>record!==cycle&&record.model.position.distanceToSquared(player.position)<9)
    .sort((a,b)=>a.model.position.distanceToSquared(player.position)-b.model.position.distanceToSquared(player.position))[0];
}
function mountCycle(record) {
  cycle=record;
  steer=0;
  player.position.copy(record.model.position);
  yaw=record.yaw;
  travel=record.style;
  player.add(record.model);
  record.model.position.set(0,0,0);
  record.model.rotation.set(0,0,0);
  record.model.add(avatar);
  riderPose(avatar,travel,1,-1,record.model);
  if(record.isCourseEntry&&cycling.surface(player.position.x,player.position.z)!=null) {
    const point=cycling.local(player.position.x,player.position.z);
    courseRide=createRide(cycling.course);
    Object.assign(courseRide,{x:point.x,y:point.y,z:player.position.y});
    courseResult=null;
    get('phase').textContent='HARBOUR DROP';
    get('objective').textContent='Clear the waterfront gap';
    get('detail').textContent='Build speed and stay centred';
  }
  player.rotation.set(0,yaw,0);
}
function dismountCycle(force=false) {
  const pos=player.position,dx=Math.cos(yaw)*1.06,dz=-Math.sin(yaw)*1.06;
  const side=[1,-1].find(side=>footSpaceIsFree(pos.x+dx*side,pos.z+dz*side,pos.y-lift,true));
  if(side===undefined&&!force) return false;
  const floor=pos.y-lift;
  scene.add(cycle.model);
  cycle.model.position.copy(pos).y=floor;
  cycle.model.rotation.set(0,yaw,0);
  cycle.model.userData.rider(false);
  cycle.yaw=yaw;
  const step=side??0;
  pos.x+=dx*step;
  pos.z+=dz*step;
  pos.y=supportedHeight(pos.x,pos.z,floor);
  cycle=null;
  courseRide=null;
  courseResult=null;
  mountAvatarOnFoot();
  return true;
}

function stopChase() {
  desk.clear();notice.hidden=true;noticeUntil=0;
  resumePatrol=worldTime+(mode==='chase'?5:0);
  for(const unit of police){
    unit.beat=null;unit.disabled=0;unit.actualSpeed=0;unit.braking=0;
  }
  mode='free';
  heat=0;
  blockade=bulletin=null;
  for(const u of police){recallOfficer(u);u.sight=false;u.sector=null;}
  wanted.reset();inSight=false;sightTimer=0;
  for(const unit of police) if(boarding?.record!==unit)unit.car.visible=false;
  helicopter.visible=false;
  marker.visible=false;
  showFreeRoam();
}
function showFreeRoam(){
  get('phase').textContent='FREE ROAM';
  get('objective').textContent='Explore Lagos Island';
  get('detail').textContent='F to enter or exit a nearby vehicle';
  get('progress').style.width='0%';
}
function showMarinaObjective(result) {
  const copy={
    talk:['Talk to Kemi',office?'Use the open doorway marked Dispatch and speak to Kemi at the counter.':'Approach the railing and press E to speak.',0],
    papers:['Collect the dispatch papers',office?'Step up to the counter and press E to take the papers.':'Press E near Kemi to take the papers.',25],
    car:['Collect the marina car',office?'Head back through the doorway, then press F by the car on the bridge.':'Walk to the marked car and press F to get in.',50],
    bridge:['Deliver the car to the boat landing','Follow the bridge and stop inside the marked bay.',75],
    done:['Marina delivery complete',result?.paid?'₦250 added to your wallet.':'Delivery complete. Your first reward is already saved.',100],
  };
  const [objective,detail,progress]=copy[marinaJob.step];
  get('phase').textContent='MARINA DELIVERY';
  get('objective').textContent=objective;
  get('detail').textContent=detail;
  get('progress').style.width=progress+'%';
  trial.bay.visible=marinaJob.step==='bridge';
  syncDispatchPapers();
}
function syncDispatchPapers() {
  if(dispatchPapers) dispatchPapers.visible=!['car','bridge','done'].includes(marinaJob.step??save.checkpoint);
}
function marinaDestination() {
  switch(marinaJob.step) {
    case 'talk': return office?.containsRoom(player.position.x,player.position.z)?trial.guide.avatar.position:trial.entry??trial.guide.avatar.position;
    case 'papers': return office&&!office.containsRoom(player.position.x,player.position.z)?trial.entry:trial.paper;
    case 'car': return trial.car;
    case 'bridge': return trial.finish;
    default: return null;
  }
}
function dispatchLocksCar() {
  return marinaJob.step==='talk'||marinaJob.step==='papers';
}
function canTakePapers() {
  if(travel!=='foot'||lift>.25||mode!=='free'||marinaJob.step!=='papers') return false;
  const {x,z}=player.position;
  return office?office.canCollect(x,z)||office.canTalk(x,z):trial.paper.distanceTo(player.position)<2.8;
}
function marinaEvent(type) {
  if(mode!=='free') return;
  const result=marinaJob.dispatch({type});
  if(result)showMarinaObjective(result);
  if(result?.step==='done'){
    completedJob('Marina delivery',result.paid?'₦250 received':'Car delivered');
    marinaJob.leave();trial.group.visible=false;
  }
}
function setCar(index) {
  if(homeCar) {crashes.repair(homeCar);homeCar.removeFromParent();}
  const {color,style}=garage[index];
  carIndex=index;
  const key=fleetReady(style)?'fleet/'+style:style;
  if(!personalCars.has(key))personalCars.set(key,makeCar(color,style));
  homeCar=carModel=personalCars.get(key);
  setRegistration(carModel,registration("personal",index),style);
  carModel.visible=true;
  carModel.userData.distant?.(false);
  carModel.userData.door?.(-1,0);
  carModel.userData.door?.(1,0);
  carModel.userData.driveArt?.(0,0,0,0);
  finishBody(carModel,life.car(index).finish,color);
  if(style==='supra')placeCoupe(carModel,(travel==='car'?player:parked).position.y);
  shadow(carModel);
  if(travel==='car') player.add(carModel);
  else if(parked.visible) parked.add(carModel);
}
const bisi=crowd[0]?.name==='Bisi'?crowd[0]:null;
const bay=new T.Mesh(new T.RingGeometry(4.02,4.23,80),new T.MeshBasicMaterial({color:0xffcf51,transparent:true,opacity:.87,depthWrite:false}));
bay.rotation.x=-Math.PI/2;
bay.position.copy(broadPoint(spawn,72,-1.3,.085));
bay.visible=false;scene.add(bay);
const offer=get('offer');
let partnership=false,passengerExit=0,pristine=0,inertia=0;
function readyBisi(){
  if(!bisi)return;
  if(bisi.riding){
    scene.add(bisi.avatar);releaseRider(bisi.avatar);
    bisi.riding=false;homeCar.userData.door?.(1,0);
  }
  life.cancel();bay.visible=false;passengerExit=0;inertia=0;offer.hidden=true;
  partnership=!impactTrial&&!trafficTrial;
  if(!bisi.reacting)bisi.avatar.position.set(bisi.x,groundHeight(bisi.x,bisi.z),bisi.z);
  bisi.waiting=partnership;
}
function propose(plan){
  if(offer.hidden||speech.hidden||travel!=='foot'||mode!=='free'||nearbyPerson()!==bisi||boarding||!parked.visible||
    parked.position.distanceTo(bisi.avatar.position)>7||!life.start(plan))return;
  bisi.waiting=plan==='ride';offer.hidden=true;speech.hidden=true;
  pristine=crashes.state(homeCar)?.damage??0;
  bay.visible=true;partnership=false;
  get('phase').textContent='BROAD STREET   /   ÀDÙKÉ';
}
get('withBisi').onclick=()=>propose('ride');
get('express').onclick=()=>propose('express');
function finishTrip(){
  const reward=life.settle(driverId());
  if(!reward)return;
  completedJob('After the Rain','₦'+reward+' received');
  bay.visible=false;
  get('phase').textContent='DELIVERED    +₦'+reward;
  get('objective').textContent='Àdùké Textiles';
  get('detail').textContent='Bisi’s trust '+life.trust+'/3  ·  G for the garage';
  get('progress').style.width='100%';
  boardingHint('₦'+life.cash.toLocaleString('en-NG')+' in wallet');
}
function passengerPose(type,phase){
  const door=ease(phase,.018,.22)*(1-ease(phase,.76,1));
  homeCar.userData.door(1,door);
  riderPose(bisi.avatar,type,ease(phase,.22,.78),1,homeCar,0,door,true);
}
function tripStep(dt){
  const duty=life.duty;
  if(!duty)return;
  if(boarding||travel!=='car'||borrowed){
    life.step(dt,true,0,false,false);return;
  }
  const distance=player.position.distanceTo(bay.position);
  const damage=(crashes.state(homeCar)?.damage??0)-pristine;
  if(!life.step(dt,mode!=='free',damage,distance<4.3,v.length()<1))return;
  if(duty.plan==='express')return finishTrip();
  if(!passengerExit){
    const spot=player.localToWorld(boardingSpot(currentSpec().style,1));
    if(!footSpaceIsFree(spot.x,spot.z,spot.y)){duty.ready=false;boardingHint('Leave space on the right for Bisi');return;}
    passengerExit=1.85;v.set(0,0,0);
  }
  passengerExit=Math.max(0,passengerExit-dt);
  passengerPose(currentSpec().style,passengerExit/1.85);
  if(!passengerExit){
    const point=player.localToWorld(boardingSpot(currentSpec().style,1));
    scene.add(bisi.avatar);releaseRider(bisi.avatar);
    bisi.avatar.position.copy(point);bisi.avatar.rotation.y=bisi.yaw=yaw+Math.PI*.5;
    bisi.riding=bisi.waiting=false;
    finishTrip();
  }
}
function tripHud(){
  if(mode!=='free'||courseRide||marinaJob.step||!bisi)return;
  const duty=life.duty;
  if(!duty){
    if(partnership&&player.position.distanceTo(bisi.avatar.position)<9){
      get('phase').textContent='BROAD STREET   /   AFTER THE RAIN';
      get('objective').textContent='Meet Bisi';
      get('detail').textContent=travel==='foot'?'E to talk by Marina Sound':'F to get out  ·  E to talk to Bisi';
    }else if(get('objective').textContent==='Meet Bisi')showFreeRoam();
    return;
  }
  const distance=player.position.distanceTo(bay.position);
  const driving=travel==='car'&&!borrowed;
  const time=duty.plan==='express'?(duty.time>0?'  ·  '+Math.ceil(duty.time)+' s':'  ·  Late fare'):'';
  get('objective').textContent=passengerExit?'Bisi is getting out':boarding?.entering?'Getting in':!driving?'Return to your car':distance<4.3?'Brake inside the ring':'Reach Àdùké Textiles';
  get('detail').textContent=(driving?Math.round(distance)+' m  ·  '+(duty.clean?'Clean bonus +₦100':'Base fare'):boarding?.entering?(boarding.guestStart?'Bisi is joining you':'Express delivery'):'F to get in')+time;
  get('progress').style.width=100*clamp(1-distance/72)+'%';
  dot(bay.position.x,bay.position.z,'#ffe087',4);
}
function updateSlot(){
  const reg=life.registration;
  if(reg)garage[2]={...fleetSpecs[reg.style],color:reg.color};
  else garage[2]=null;
  get('registeredCar').hidden=!reg;
  get('registeredCar').textContent=reg?'Drive registered '+garage[2].name:'';
}
updateSlot();
get('registerCar').onclick=()=>{
  if(!borrowed||life.duty||mode!=='free'||v.length()>.5)return;
  let tint=0x51636d;
  borrowed.car.traverse(o=>{if(o.material?.name==='Automotive paint')tint=o.material.color.getHex();});
  if(life.register(borrowed.style,tint))updateSlot();
  refreshWorkshop();
};
get('sellCar').onclick=()=>{
  if(carIndex!==2&&!life.duty&&life.sell())updateSlot();
  refreshWorkshop();
};
function wearSummary(wear,full=false){
  if(!wear)return '';
  const items=[];
  if(engineFailed(wear))items.push('Engine out');
  else if(wear.engine>.44)items.push('Engine damaged');
  if(wear.tyres)for(const [i,value] of wear.tyres.entries()){
    if(value>=.75)items.push(corners[i]+' flat');
    else if(value>=.23)items.push(corners[i]+' alignment');
  }
  if(wear.shattered)items.push('Glass broken');
  return 'Damage '+Math.max(1,Math.round(wear.damage*100))+'%'+
    (items.length?' · '+(full?items.join(' · '):items[0]):'');
}
function atWorks(){
  if(!works||travel!=='car'||boarding)return false;
  const dx=player.position.x-works.origin.x,dz=player.position.z-works.origin.z;
  const c=Math.cos(spawn.yaw),s=Math.sin(spawn.yaw);
  return Math.abs(dx*c-dz*s)<1.9&&Math.abs(dx*s+dz*c)<3.25;
}
const atBay=()=>atWorks()&&v.length()<=.45;
const besidePump=()=>atPumps()&&v.length()<=.45;
function localServices(car,wear){
  const bayOpen=atBay(),pump=besidePump(),price=repairQuote(wear?.damage);
  garageDialog.querySelector('h2').textContent=bayOpen?'Eko Motor Works':pump?'Lagoon Energy':'Garage';
  get('topup').hidden=!pump;
  get('topup').disabled=life.cash<7||car.fuel>75;
  if(pump){
    get('fill').disabled=car.fuel>=100||(life.cash<25&&car.fuel>=5);
    get('fill').textContent=life.cash<25&&car.fuel<5?'Reserve · Free':'Fill tank · ₦25';
  }
  get('paintBay').hidden=!bayOpen||!!borrowed;
  get('motorNote').textContent=bayOpen?
    borrowed?'Repairs only for street vehicles. Register this vehicle to customise it.':
    wear?'Repair body and running gear before repainting.':'Paint · ₦90 per change. Factory finish is free.':
    pump?'Drive straight through to Eko Motor Works for repairs and paint.':'Use Map → Motor row to visit the pumps and paint shop.';
  if(!bayOpen)return;
  get('repair').disabled=!price||life.cash<price;
  get('repair').textContent=price?'Full repair · ₦'+price:'No damage';
  if(borrowed){
    get('serviceInfo').textContent=currentSpec().name+' · '+(wearSummary(wear,true)||'No damage');
    get('fill').disabled=get('tune').disabled=true;
  }
  for(const btn of get('paintBay').children){
    const i=Number(btn.dataset.finish);
    btn.disabled=!!wear||i===car.finish||!!i&&life.cash<90;
    btn.setAttribute('aria-pressed',String(i===car.finish));
  }
}
for(const [i,[name,color]] of finishes.entries()){
  const btn=document.createElement('button');
  btn.dataset.finish=i;btn.textContent=name;btn.style.setProperty('--finish',color||'#81888a');
  btn.onclick=()=>{
    if(!atBay()||borrowed||crashes.state(carModel)||!life.service(carIndex,'paint',i))return;
    finishBody(carModel,i);refreshWorkshop();
    get('motorNote').textContent=name+' finish applied · '+(i?'₦90 paid':'Free');
  };
  get('paintBay').append(btn);
}
get('topup').onclick=()=>{if(besidePump())life.service(carIndex,'topup');refreshWorkshop();};
function refreshWorkshop(){
  const car=life.car(carIndex),cost=life.cash;
  get('account').textContent='₦'+cost.toLocaleString('en-NG')+'   ·   Bisi’s trust '+life.trust+'/3';
  get('serviceInfo').textContent=garage[carIndex].name+'  ·  '+Math.ceil(car.fuel)+'% fuel';
  get('fill').textContent=car.fuel<5&&cost<50?'Reserve · Free':'Refuel · ₦50';
  get('fill').disabled=car.fuel>=100||(cost<50&&car.fuel>=5);
  get('tune').textContent=car.tuned?'Sport tune fitted':'Sport tune · ₦300';
  get('tune').disabled=car.tuned||life.trust===0||cost<300;
  const wear=crashes.state(carModel);
  get('repair').disabled=!wear||cost<75;
  get('repair').textContent=borrowed?'Repair street vehicle · ₦75':'Repair · ₦75';
  if(wear)get('serviceInfo').textContent+=' · '+(borrowed?currentSpec().name+' · ':'')+wearSummary(wear,true);
  get('workshopHint').textContent=life.trust?'Sport tune adds 16% acceleration and uses 10% more fuel.':'Earn Bisi’s trust with a clean delivery to unlock the sport tune.';
  get('station').textContent='J  ·  '+radio.name;
  const reg=life.registration,canRegister=borrowed&&['car','bus'].includes(borrowed.style);
  get('registerCar').hidden=!!reg||!canRegister;
  get('registerCar').disabled=life.cash<200||mode!=='free'||!!life.duty||v.length()>.5;
  get('sellCar').hidden=!reg;
  get('sellCar').disabled=!!life.duty||carIndex===2||!!life.heldCar(2);
  get('slotInfo').textContent=reg?(carIndex===2?'Select another car before selling':garage[2].name+' · 1/1 bay used'):
    canRegister?(v.length()>.5?'Stop to register':mode!=='free'?'Return to free roam':currentSpec().name+' · 0/1 bay used'):
    '1 open bay · Bring a street saloon or danfo to register it.';
  localServices(car,wear);
  for(const button of garageDialog.querySelectorAll('[data-car]')){
    const hold=life.heldCar(Number(button.dataset.car));
    button.disabled=!!life.duty||!!hold;
    if(hold)button.dataset.hold=divisions[hold.station]+' · Impounded';
    else delete button.dataset.hold;
  }
}
for(const action of ['repair','fill','tune'])get(action).onclick=()=>{
  if(action==='repair'&&!crashes.state(carModel))return;
  const pump=besidePump();
  const key=action==='fill'?(life.cash<(pump?25:50)?'reserve':pump?'pump':'fill'):
    action==='repair'&&atBay()?'bayRepair':action;
  if(life.service(carIndex,key,crashes.state(carModel)?.damage)&&action==='repair'){
    crashes.repair(carModel);settleCar();
  }
  refreshWorkshop();
};
function switchRadio(){
  audioOn();boardingHint(radio.cycle());
  if(garageDialog.open)refreshWorkshop();
}
get('station').onclick=switchRadio;

function reset(atMarina=false,atTrial=false,resume=false) {
  if(crossing?.shuttle)endShuttle(false);
  if(crossing?.flight)endFlight();
  cancelFare();
  if(crossing?.rail)link.rail(stopsML[railEnd].x,0);
  linkStage=0;crossing=null;life.cancelRun();district.clear();completion=null;atLookout=false;
  readyBisi();
  resetCrashes();
  resetFleet();
  if(life.heldCar(carIndex)){
    const spare=garage.findIndex((spec,i)=>spec&&i!==2&&!life.heldCar(i));
    travel='foot';parked.visible=false;setCar(spare);
  }
  shots.forEach(({pulse})=>scene.remove(pulse));
  shots.length=0;
  lowerHands();endRound();hands=fighter();fightPad=false;
  speech.hidden=true;
  resetVessels();
  resetCycles();
  avatar.removeFromParent();
  avatar.position.set(0,0,0);
  avatar.rotation.set(0,0,0);
  carModel.removeFromParent();
  v.set(0,0,0);
  steer=0;
  lift=0;
  speedUp=0;
  resetFootMotion();
  lookYaw=lookPitch=0;
  const start=atTrial?trial.start:atMarina?marina:spawn;
  yaw=atTrial?trial.startYaw:start.yaw;
  travel=atTrial||atMarina?'foot':'car';
  parked.visible=false;
  if(travel==='foot') player.add(avatar);
  else player.add(carModel);
  trial.group.visible=atTrial;
  trial.bay.visible=false;
  marinaJob.leave();
  player.position.set(start.x,onBridge(start.x,start.z)?bridgeDeckHeight:0,start.z);
  player.rotation.set(0,yaw,0);
  stopChase();
  if(atTrial) {
    parked.position.copy(trial.car);
    parked.rotation.y=trial.yaw;
    parked.visible=true;
    parked.add(carModel);
    const checkpoint=marinaJob.start(resume);
    if(checkpoint==='papers') player.position.copy(trial.inside);
    if(checkpoint==='car') player.position.copy(trial.pickup);
    if(checkpoint==='bridge') {
      player.position.copy(trial.car);
      avatar.removeFromParent();
      player.add(carModel);
      parked.visible=false;
      travel='car';
    }
    if(checkpoint!=='talk') yaw=trial.yaw;
    if(checkpoint==='papers'&&office)yaw=Math.atan2(trial.entry.x-player.position.x,trial.entry.z-player.position.z);
    player.rotation.set(0,yaw,0);
    showMarinaObjective();
  } else if(atMarina) get('detail').textContent='Follow the bridge to the speedboat and jet ski';
  if(impactTrial&&!atMarina&&!atTrial){
    get('phase').textContent='COLLISION TEST  /  '+panels[0].kind.toUpperCase();
    get('objective').textContent='Drive straight ahead';
    get('detail').textContent='W accelerate · R retry · N next material';
  }
  syncDispatchPapers();
  followTargets();
  cameraPosition.copy(cameraOffset);
  cameraAim.copy(aim);
  if(trafficTrial&&!atTrial&&!atMarina){
    const r=traffic.find(o=>o.route===localRoute&&o.style==='car'&&o.offset>localRoute.distance);
    if(r){
      parkCurrentVehicle();
      r.stopAt=localRoute.distance*2-28;
      const stop=trafficPose(localRoute,r.stopAt);
      player.position.set(stop.x-Math.cos(stop.yaw)*1.87,0,stop.z+Math.sin(stop.yaw)*1.87);
      yaw=spawn.yaw+.33;player.rotation.set(0,yaw,0);
      get('phase').textContent='BROAD STREET';
      get('objective').textContent='Take the silver Camry';
      get('detail').textContent='Press F as it pulls up beside you';
      followTargets();cameraPosition.copy(cameraOffset);cameraAim.copy(aim);
    }
  }
  if(travel==='car')sitInCar(null);
  for(const {car,space} of traffic)car.visible=!!space;
  for(const record of traffic) if(!record.space)for(let attempt=0;attempt<12;attempt++) {
    record.travel=record.offset+attempt*5;
    if(record.route.ikoyi){
      record.stopTravel=ikoyiLap/2+(record.travel>ikoyiLap/2+12?106:12);
      record.hotelWait=0;
    }
    if(moveTraffic(record,0)) break;
  }
}
function patrolStreets(dt){
  if(worldTime<resumePatrol||crossing||mode==='caught')return;
  for(let i=0;i<beats.length&&i<police.length;i++){
    const unit=police[i],car=unit.car;
    if(boarding?.record===unit||coasting.has(car)||unit.stationary)continue;
    if(unit.disabled>0){unit.disabled-=dt;continue}
    if(!unit.beat){
      const route=beats[i],start=i?route.distance*.3:route.distance*2-96;
      const cursor={car,route,travel:start,speed:7.8,style:'police',shift:0,actualSpeed:0,delay:0,hornAfter:0};
      for(let n=0;n<10;n++){
        cursor.travel=start+n*8;
        const pos=routePose(cursor,cursor.travel);
        if(Math.hypot(pos.x-player.position.x,pos.z-player.position.z)<22||
           !carCanMove(car,'police',pos.x,pos.z,pos.yaw))continue;
        if(moveTraffic(cursor,0)){unit.beat=cursor;break}
      }
      if(!unit.beat){unit.disabled=1;continue}
    }
    moveTraffic(unit.beat,dt);
    unit.actualSpeed=unit.beat.actualSpeed;
    unit.yaw=car.rotation.y;
  }
}
function dispatchNotice(copy,seconds){
  notice.textContent=copy;notice.hidden=false;noticeUntil=worldTime+seconds;
}
// Àjàlá Quay: one incident owns the register, alarm and responding foot patrol.
let robbery=null,demandTime=0,quayOfficer=null,alarmLamp=null;
for(const s of quay.commerce.stores.values())s.history=life.shopHistory(s.site.id);
function shopAtPlayer(){
  const x=player.position.x-centerX,z=player.position.z-shoreZ;
  if(z<20||z>52||Math.abs(x)>34)return;
  for(const s of quay.commerce.stores.values()){
    if(Math.abs(x-s.site.x)<(s.till<30?6.8:4.44)&&z>(s.till<30?20:40)&&z<s.till+4.3)return s;
  }
}
function registerTarget(){
  if(travel!=='foot'||lift||onFloor()||changingPose()||boarding||crossing||spar||clinch||
    hands.move||life.duty||marinaJob.step||Math.cos(yaw)>-.5||v.length()>1.1)return;
  const s=shopAtPlayer();
  if(!s||s.outage||s.evacuating||!openAt(s.site,save.minute)||Math.abs(player.position.x-centerX-s.site.x)>1.15)return;
  const gap=shoreZ+s.till-player.position.z;
  if(gap<.55||gap>2.05||life.shopHistory(s.site.id).until>Date.now())return;
  if(robbery)return robbery.store===s&&!robbery.abort&&!robbery.paid?s:null;
  if(mode==='free'&&!desk.pending&&!s.duration&&speech.hidden&&!district.dialog.open&&
      !(s.site===records&&life.district.records.owned))return s;
}
function quaySight(a,b){
  const d=Math.hypot(a.x-b.x,a.z-b.z);
  if(d>19||Math.abs(b.y-a.y)>3)return false;
  for(let i=.12;i<d;i+=.14){
    if(quay.blocked(a.x+(b.x-a.x)*i/d,a.z+(b.z-a.z)*i/d,.075,quayHeight+1.44))return false;
  }
  return true;
}
function startReport(s,resume=false){
  const source=player.position.clone(),room=quay.shops.rooms.find(r=>r.v===s.site);
  const witness=quay.commerce.customers.find(p=>p.shop===s.site&&p.avatar.visible&&
    p.state!=='sit'&&quaySight(p.avatar.position,source));
  const workingHere=life.district.career.job?.id===s.site.id;
  if(!resume&&!life.reportShop(s.site.id,driverId(),!!witness))return;
  if(workingHere)district.endShift();
  const a=life.incident;
  robbery=s.incident={source,store:s,room,witness,time:resume?4.6:0,paid:a.paid,abort:resume&&!a.paid,
    pulse:0,sight:0,seen:false,goal:source.clone(),deployed:false};
  s.duration=3;s.alarm=0;
  if(!alarmLamp){
    alarmLamp=new T.Mesh(new T.BoxGeometry(.23,.105,.1),new T.MeshBasicMaterial({color:0xff3422}));
    scene.add(alarmLamp);
  }
  alarmLamp.position.set(centerX+s.site.x,quayHeight+1.14,shoreZ+s.till+.17);
  const level=a.witness?2:1;
  if(resume){
    chase(level,source);dispatchNotice('Outstanding report · '+s.site.name,3);
  }else{
    const call=desk.notify('robbery',source,worldTime,{caller:witness?.name||'Security desk',amount:level});
    if(call)call.report=suspect();
    dispatchNotice(s.clerk.name+(life.shopHistory(s.site.id).count>1?' · “You again? Please, leave us alone!”':' · “Easy! Let me get the cash.”'),2.2);
  }
}
function alarmTone(e){
  if(audioContext?.state!=='running')return;
  const d=player.position.distanceTo(e.source);
  if(d>33)return;
  const c=audioContext,t=c.currentTime,osc=c.createOscillator(),gain=c.createGain();
  osc.frequency.setValueAtTime(720,t);osc.frequency.linearRampToValueAtTime(1250,t+.19);
  gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(.044/(1+d*.36),t+.025);
  gain.gain.exponentialRampToValueAtTime(.0001,t+.32);
  osc.connect(gain).connect(audioRoad.exterior);osc.start(t);osc.stop(t+.34);
}
function updateRegister(dt){
  const down=heldKey('Digit6');
  if(!robbery){
    const s=down&&registerTarget();
    demandTime=s?demandTime+dt:0;
    if(demandTime>=.9){startReport(s);demandTime=0;}
    return;
  }
  const e=robbery;
  e.time+=dt;
  if(e.time<12&&e.time>=e.pulse){alarmTone(e);e.pulse=e.time+.72;}
  alarmLamp.visible=e.time<12&&e.pulse-e.time>.38;
  if(!e.abort&&!e.paid){
    if(!down||registerTarget()!==e.store){
      e.abort=true;dispatchNotice('Left empty-handed · Alarm active',2);
    }else if(e.time>=4.2){
      const amount=life.handover();
      e.paid=true;
      dispatchNotice('₦'+amount+' taken · Security alarm active',2);
    }
  }
}
function makeQuayOfficer(variant=0){
  const a=((variant===1?tomi:cast[variant===5?0:variant===4?7:4])??tomi??resident)?.userData.civilian?.({index:43+variant})??makePerson({shirt:0x132541});
  const shadow=makeContactShadow(.94,1.22,.53);shadow.position.y=.026;a.add(shadow);
  if(variant!==4)uniform(a,variant);
  scene.add(a);return a;
}
function footResponse(dt,pos){
  const e=robbery;
  if(!e||e.time<(life.incident.witness?4.1:4.8))return Infinity;
  const room=e.room,x=centerX+room.x,z=shoreZ+room.z;
  const a=quayOfficer??=makeQuayOfficer(),p=a.position;
  if(!e.deployed){
    a.visible=false;
    for(const offset of (life.incident.witness?[-7,7,-4,4,0]:[-4,4,0])){
      if(!quay.stands(x+offset,z-2,.3))continue;
      p.set(x+offset,quayHeight,z-2);a.visible=e.deployed=true;break;
    }
    if(!e.deployed)return Infinity;
    dispatchNotice('Quay patrol · “Stop! Stay where you are!”',2);
  }
  room.response=Math.hypot(p.x-x,p.z-z)<2.45;
  if((e.sight-=dt)<=0){
    e.sight=.1;e.seen=quaySight(p,pos)&&identified(bulletin,suspect(),wanted.s.unseen,p.distanceTo(pos));
    if(e.seen)e.goal.copy(pos);
  }
  // Align with the opening on either side before crossing the sliding doors.
  let gx=e.goal.x,gz=e.goal.z;
  if((p.z-z)*(gz-z)<0){
    gx=x;
    if(Math.abs(p.x-x)>.26)gz=z+Math.sign(p.z-z)*1.45;
    else gz=z-Math.sign(p.z-z)*.95;
  }
  const dx=gx-p.x,dz=gz-p.z,d=Math.hypot(dx,dz),gap=p.distanceTo(pos);
  const turn=Math.atan2(-dx,-dz)-a.rotation.y;
  a.rotation.y+=Math.atan2(Math.sin(turn),Math.cos(turn))*(1-Math.exp(-11*dt));
  let speed=0;
  if(d>.09&&(!e.seen||gap>1.16)){
    for(const off of [0,.54,-.54,1.12,-1.12]){
      const angle=Math.atan2(dx,dz)+off,step=Math.min(d,3.85*dt);
      const nx=p.x+Math.sin(angle)*step,nz=p.z+Math.cos(angle)*step;
      if(!quay.stands(nx,nz,.28)||quay.commerce.customers.some(c=>c.avatar.visible&&
         Math.hypot(c.avatar.position.x-nx,c.avatar.position.z-nz)<.59))continue;
      p.set(nx,quayHeight,nz);speed=step/dt;break;
    }
  }
  a.userData.animate(worldTime,speed,dt,speed?'Run':'Idle');
  return e.seen?gap:Infinity;
}
function closeReport(caught){
  if(!robbery)return 0;
  const {store,room}=robbery;
  room.response=false;
  store.incident=null;store.alarm=0;store.duration=2.6;
  if(quayOfficer)quayOfficer.visible=false;
  alarmLamp.visible=false;robbery=null;
  return life.settleShop(caught);
}

const reportNames={robbery:'Shop alarm',crash:'Collision',takeover:'Vehicle taken',alarm:'Disturbance'};
function streetIncident(point,kind,amount=1,direct=false,injured=null){
  if(quayDeck(point.x,point.z))quay.commerce.alert(point,amount);
  witness(crowd,point,worldTime,kind,true);
  if(mode==='caught'||crossing||!amount)return;
  const officer=direct||police.some(u=>u.car.visible&&u.disabled<=0&&u.occupied&&
    u.car.position.distanceToSquared(point)<36**2&&clearLine(u.car.position,point));
  const caller=officer?null:localCaller(crowd,point,kind,worldTime,injured);
  const call=desk.notify(kind,point,worldTime,{officer,caller:caller?.name,amount});
  if(call)call.report=suspect();
  if(call&&caller){
    caller.mind.reporting=call.at;
    dispatchNotice(call.from+' is calling the police',call.at-worldTime);
  }
  return call;
}
function processCalls(){
  if(!notice.hidden&&worldTime>=noticeUntil)notice.hidden=true;
  if(crossing||mode==='caught')return;
  const call=desk.take(worldTime);
  if(!call)return;
  if(call.plate)checks.report(call.plate,worldTime);
  chase(call.amount,call.point,call.report);
  dispatchNotice(reportNames[call.kind]+' · '+call.from+' · '+bulletin.label,3);
}
function suspect(){
  const model=travel==='car'?currentSpec().name:onCycle()?cycleSpecs[cycle.style].name:vessel?.name;
  const finish=travel==='car'&&!borrowed?finishes[life.car(carIndex).finish]?.[0]:null;
  const report=description(travel,finish&&finish!=='Factory'?finish+' '+model:model,
    life.profile(driverId()).outfit,v);
  if(travel==="car")report.plate=carModel.userData.registration;
  return report;
}
function chase(amount=1,point=player.position,report=suspect()){
  if(mode==='caught'||crossing)return;
  if(mode!=='chase'){
    backupAt=worldTime+2.7;
    sectorAt=blockAt=0;blockade=null;
  }
  mode='chase';marker.visible=false;
  wanted.report(amount);
  bulletin=report;
  lastSeen.copy(point);
  inSight=false;sightTimer=0;
  dispatchPatrol();
  dispatchNotice('Dispatch · '+report.label,2.4);
}
function fitPatrol(unit,x,z,angle){
  return carCanMove(unit.car,'police',x,z,angle);
}
function deploy(unit,x,z,angle){
  unit.car.position.set(x,groundHeight(x,z),z);
  unit.yaw=unit.car.rotation.y=angle;
  unit.route=[];unit.wait=0;unit.actualSpeed=0;
  unit.disabled=0;unit.car.visible=true;unit.sight=false;
}
function available(unit){
  return unit.occupied&&!unit.stationary&&unit!==boarding?.record&&unit.disabled<=0&&
    !coasting.has(unit.car)&&!engineFailed(crashes.state(unit.car));
}
// Prefer an unobstructed approach to the reported street, out of the driver's
// current view. A nearby node across a wall may be several junctions away.
function sendLocalUnit(unit,report){
  const view=camera.getWorldDirection(new T.Vector3());
  const candidates=[];
  for(const [x,z] of nodes){
    const dx=x-report.x,dz=z-report.z,r2=dx*dx+dz*dz;
    if(r2<38**2||r2>82**2)continue;
    const a=x-player.position.x,b=z-player.position.z,d=Math.hypot(a,b);
    if(d<35||(a*view.x+b*view.z)>.38*d)continue;
    candidates.push({x,z,r2});
  }
  for(const {x,z} of candidates.sort((a,b)=>a.r2-b.r2).slice(0,30)){
    const point=new T.Vector3(x,groundHeight(x,z),z);
    const angle=Math.atan2(x-report.x,z-report.z);
    if(Math.abs(point.y-report.y)>1.5||!clearLine(point,report)||!fitPatrol(unit,x,z,angle))continue;
    deploy(unit,x,z,angle);return true;
  }
  return false;
}
function dispatchPatrol(reinforce=false){
  heat=wanted.s.level;
  let count=0;
  for(const unit of police){
    if(unit.beat){
      unit.beat=null;unit.route=[];unit.wait=0;unit.yaw=unit.car.rotation.y;
    }
    if(unit.car.visible&&available(unit))count++;
  }
  const target=reinforce?Math.min(4,heat+1):1;
  const heading=Math.atan2(bulletin.vx,bulletin.vz);
  if(count<target){
    const unit=police.find(u=>!u.car.visible&&available(u));
    if(unit&&(reinforce||!sendLocalUnit(unit,lastSeen))){
      for(let i=0;i<8;i++){
        const a=heading+Math.PI+(i+count)*2.4,r=reinforce?61:37;
        const [x,z]=nodes[nearestNode(lastSeen.x+Math.sin(a)*r,lastSeen.z+Math.cos(a)*r)];
        const angle=Math.atan2(x-lastSeen.x,z-lastSeen.z);
        if(Math.hypot(x-player.position.x,z-player.position.z)<29||
           Math.hypot(x-lastSeen.x,z-lastSeen.z)>110||!fitPatrol(unit,x,z,angle))continue;
        deploy(unit,x,z,angle);
        if(reinforce)dispatchNotice('Backup arriving · Unit '+(police.indexOf(unit)+1),2);
        break;
      }
    }
  }
  if(heat>=3&&!helicopter.visible){
    helicopter.position.copy(lastSeen).add(new T.Vector3(-Math.sin(heading)*45,28,-Math.cos(heading)*45));
    helicopter.visible=true;
    dispatchNotice('Air support dispatched',2);
  }
  get('phase').textContent='PURSUIT  '+stars(heat);
  get('objective').textContent='Lose the patrol';
}
function planBlock(){
  blockAt=worldTime+2;
  const b=checkpoint(nodes,roads,lastSeen,bulletin);
  if(!b)return;
  // Reserve a spare patrol or redirect a responding car already ahead.
  const unit=police.find(u=>available(u)&&!u.car.visible)||
    police.find(u=>available(u)&&Math.hypot(u.car.position.x-b.x,u.car.position.z-b.z)<32);
  if(!unit||!fitPatrol(unit,b.x,b.z,b.yaw))return;
  if(!unit.car.visible){
    const x=b.x+12*b.dx,z=b.z+12*b.dz,yaw=Math.atan2(b.dx,b.dz);
    if(!fitPatrol(unit,x,z,yaw))return;
    deploy(unit,x,z,yaw);
  }
  unit.route=[];unit.wait=0;
  blockade={...b,unit,until:worldTime+13,ready:false};
  dispatchNotice('Roadblock requested · '+b.name,2.1);
}
function holdBlock(unit,dt){
  const b=blockade,at=unit.car.position;
  if(Math.hypot(at.x-b.x,at.z-b.z)>1.82)return false;
  const delta=normalize(b.yaw-unit.yaw);
  const angle=unit.yaw+T.MathUtils.clamp(delta,-dt*1.65,dt*1.65);
  if(!fitPatrol(unit,at.x,at.z,angle)){
    b.ready=false;
    return false;
  }
  unit.actualSpeed=0;unit.car.userData.driveArt(dt,0,0,1);
  unit.car.rotation.y=unit.yaw=angle;
  if(!b.ready&&Math.abs(delta)<.12){
    b.ready=true;dispatchNotice('Roadblock in position · '+b.name,2);
  }
  return true;
}
let hands=fighter(),fightPad=false;
const defenders=new Map();
const pistol=new T.Group();
function gunPart(x,y,z,w,h,d,color){
  const part=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color,metalness:.54,roughness:.39}));
  part.position.set(x,y,z);pistol.add(part);return part;
}
const slide=gunPart(0,.058,-.073,.047,.049,.233,0x414751);
gunPart(0,.022,-.069,.041,.028,.175,0x222327);
gunPart(0,-.041,0,.043,.122,.058,0x121519).rotation.x=-.21;
gunPart(0,.088,-.165,.009,.012,.014,0x16181a);
const magazine=gunPart(0,-.101,0,.041,.025,.054,0x252326);
const flash=new T.Mesh(new T.OctahedronGeometry(.047),new T.MeshBasicMaterial({color:0xffdf96}));
flash.position.set(0,.059,-.234);flash.scale.z=2.3;pistol.add(flash);
pistol.visible=false;player.add(pistol);
function weaponArt(){
  pistol.visible=hands.armed>.32&&travel==='foot'&&!boarding&&!leadFall.reacting;
  if(!pistol.visible)return;
  const wrist=avatar.getObjectByName('wristR');
  if(!wrist){pistol.visible=false;return;}
  const p=pose(hands);
  pistol.rotation.set(.26*p.kick-.51*p.reload-1.14*(1-p.armed),0,.35*p.reload);
  holdProp(avatar,pistol,'pistol');
  slide.position.z=-.073+.032*p.kick;
  magazine.position.y=-.101-.12*p.reload;
  flash.visible=p.kick>.62;
}
function soundHit(freq,level,duration){
  if(audioContext?.state!=='running')return;
  ensureNoise(audioContext);
  const c=audioContext,n=c.createBufferSource(),g=c.createGain(),filter=c.createBiquadFilter();
  n.buffer=soleNoise;n.loop=true;filter.type='lowpass';
  filter.frequency.setValueAtTime(freq,c.currentTime);
  filter.frequency.exponentialRampToValueAtTime(freq*.19,c.currentTime+duration);
  g.gain.setValueAtTime(level,c.currentTime);
  g.gain.exponentialRampToValueAtTime(.0001,c.currentTime+duration);
  n.connect(filter).connect(g).connect(audioRoad.exterior);n.start();n.stop(c.currentTime+duration);
}
let leadAttacker=null,teamRest=0,roundEnds=0,batonOwner=null,drop=null;

const baton=new T.Group();
for(const [radius,length,y,color] of [[.029,.38,.18,0x38414b],[.023,.145,-.072,0x171c24],[.03,.046,.328,0xe8a34e]]){
  const part=new T.Mesh(new T.CylinderGeometry(radius,radius,length,12),new T.MeshStandardMaterial({color}));
  part.position.y=y;baton.add(part);
}
baton.visible=false;scene.add(baton);
function batonStep(dt){
  if(batonOwner){
    const a=batonOwner.avatar,w=a.getObjectByName('wristR');
    if(!w)return;
    const f=defenders.get(batonOwner),swing=f?.move==='swing'?pose(f).reach:0;
    baton.rotation.set(-.47-1.12*swing,batonOwner.yaw,.29,'YXZ');
    holdProp(a,baton,'baton');
    baton.translateY(.062);
    gripFingers(a,1,'baton');
    baton.visible=true;
  }else if(drop){
    drop.t+=dt;
    const b=baton.position;
    if(drop.t>5){drop=null;baton.visible=false;return;}
    const x=b.x+drop.dx*dt,z=b.z+drop.dz*dt;
    if((quayDeck(x,z)?quay.blocked(x,z,.1):blocked(x,z,.1))||touchesCar(x,z,.1)){drop.dx*=-.24;drop.dz*=-.24;}
    else {b.x=x;b.z=z;}
    drop.up-=9.81*dt;b.y+=drop.up*dt;baton.rotation.x+=drop.spin*dt;
    if(b.y<drop.floor){
      b.y=drop.floor;drop.up=Math.abs(drop.up)*.23;drop.spin=0;
      drop.dx*=.64;drop.dz*=.64;baton.rotation.x=-Math.PI/2;baton.rotation.z=0;
    }
  }
}
function dropBaton(){
  if(!batonOwner)return;
  batonStep(0);
  drop={t:0,dx:Math.cos(yaw)*1.3,dz:-Math.sin(yaw)*1.3,up:.72,spin:8,floor:batonOwner.avatar.position.y+.036};
  batonOwner=null;
}
function teamMember(p,f,index,seconds){
  Object.assign(f,{team:true,reported:true,retreat:false,slot:index,ready:seconds,
    next:worldTime+.46+index*.17,last:worldTime-3+index*.22,exposed:0,style:index%3});
  p.defending=true;
  setTask(p.avatar,null,worldTime);
  defenders.set(p,f);
}
function backup(p,f){
  if(spar||f.retreat||f.team||defenders.size>1)return;
  const allies=crowd.filter(q=>q!==p&&eligible(q)&&q.role==='resident'&&q.trait!=='reserved'&&
    !q.waiting&&!q.mind?.reporting&&q.avatar.position.distanceTo(player.position)<5.5&&
    (social.relation(p,q)>=2||q.trait==='direct')&&clearLine(q.avatar.position,p.avatar.position)).slice(0,2);
  if(!allies.length)return;
  teamMember(p,f,0,8);
  allies.forEach((q,i)=>teamMember(q,fighter(),i+1,8));
  // Only one weapon in the encounter. A disarmed partner stays unarmed.
  const armed=allies.find(q=>q.trait==='direct'&&q.socialId!==0);
  if(armed&&!drop&&!batonOwner)batonOwner=armed;
}
function endRound(){
  spar=false;
  for(const p of partners){
    disengage(p);reactions.cancel(p);p.avatar.removeFromParent();
  }
  batonOwner=drop=leadAttacker=null;baton.visible=false;teamRest=0;
}
function practice(){
  if(spar){endRound();lowerHands();return;}
  if(defenders.size||hands.move||mode!=='free'||life.duty||!speech.hidden)return boardingHint('Finish the current activity first');
  const a=player.position,spots=[];
  for(const offset of [0,-1,1,-1.68,1.68,-2.35,2.35]){
    const angle=yaw+offset,d=spots.length?2.35:1.66;
    const b=a.clone();b.x-=Math.sin(angle)*d;b.z-=Math.cos(angle)*d;
    if(!footSpaceIsFree(b.x,b.z,b.y)||!clearLine(a,b)||spots.some(s=>s.distanceTo(b)<1.1))continue;
    spots.push(b);if(spots.length===3)break;
  }
  if(spots.length<3)return boardingHint('Find more open ground for sparring');
  for(let i=0;i<3;i++){
    if(!partners[i]){
      const actor=(cast[[0,4,7][i]]??resident??tomi).userData.civilian({index:36+i,street:true});
      partners.push({avatar:actor,role:'resident',training:true,trait:'direct'});
    }
    const p=partners[i],b=spots[i];
    clearCondition(p.avatar);scene.add(p.avatar);p.avatar.visible=true;
    p.avatar.position.copy(b);p.yaw=p.avatar.rotation.y=Math.atan2(b.x-a.x,b.z-a.z);
    p.avatar.userData.react(worldTime,0,0,'Idle',0,true);
    teamMember(p,fighter(),i,31);
  }
  drop=null;spar=true;roundEnds=worldTime+30;teamRest=0;batonOwner=partners[0];
  hands.gun=false;hands.ready=1;
  boardingHint(touchDevice.matches?'Block the baton, then tap Disarm':'Hold U against the baton, then press N');
}
function coordinate(){
  const fighters=[];
  for(const [p,f] of defenders){
    if(!f.team)continue;
    f.held=p===clinch;f.distanceToLead=p.avatar.position.distanceTo(player.position);
    fighters.push(f);
  }
  leadAttacker=teamRest>worldTime||clinch?null:initiative(fighters,worldTime);
}
function footwork(p,f,dt){
  const a=player.position,b=p.avatar.position,r=f.distanceToLead;
  const pressing=leadAttacker===f;
  const desired=pressing?.9:1.88+.15*f.slot;
  const step=T.MathUtils.clamp((r-desired)*3,-1.27,1.98)*(1-.4*condition(p.avatar).hurt);
  const flank=pressing?0:(f.slot%2?1:-1)*.58;
  const theta=Math.atan2(a.x-b.x,a.z-b.z);
  for(const offset of [0,.67,-.67]){
    const s=Math.sin(theta+offset),c=Math.cos(theta+offset);
    const x=b.x+dt*(s*step+c*flank),z=b.z+dt*(c*step-s*flank);
    if(obstacle(p,x,z))continue;
    b.set(x,supportedHeight(x,z,b.y),z);return step;
  }
  f.blockedUntil=worldTime+.5;
  return 0;
}
function disengage(person){
  if(person===batonOwner)dropBaton();
  if(person===clinch)releaseGrip();
  person.defending=false;delete person.avatar.userData.fight;defenders.delete(person);
  if(person.mind)person.mind.think=0;
}
function lowerHands(){
  if(spar)endRound();
  hands={...fighter(hands.ammo),style:hands.style};delete avatar.userData.fight;pistol.visible=false;
  for(const person of defenders.keys())disengage(person);
}
function combatAllowed(){
  return travel==='foot'&&!boarding&&!crossing&&!onFloor()&&!changingPose()&&!crouching&&
    mode!=='caught'&&condition(avatar).trip<=0;
}
// Only the active clinch owns a pair. Break contact on interruption, a
// change of level, lost visibility, or an obstruction between the actors.
let clinch=null;
function releaseGrip(){
  if(!clinch)return;
  const f=defenders.get(clinch);
  if(f){f.answer=.25;if(!f.team)f.ready=1;f.guard=0;f.stun=.16;}
  clinch=null;
  if(hands.move==='hold')hands.move='';
}
// Resolve only actual contact, never AI probes, path checks or practice moves.
function strikeProp(hit,force){
  if(!hit||spar)return false;
  const p=hit.panel,{load,wear,fractured}=propWear(hit,force);
  if(load<.045)return false;
  p.wear=wear;
  if(p.bench&&hit.y>.55){
    // The seat projects beyond the backrest. Put dents on the actual slats.
    const along=(hit.x-p.x)*p.c-(hit.z-p.z)*p.s;
    const depth=-.166+.034*Math.sign(hit.nx*p.s+hit.nz*p.c);
    hit.x=p.x+p.c*along+p.s*depth;hit.z=p.z-p.s*along+p.c*depth;
  }
  hit.point=new T.Vector3(hit.x,hit.y,hit.z);
  if(fractured)loadPanel(p,{fractured:true},hit);
  else p.deform?.(hit,Math.min(.9,load));
  crashes.contactEffect(hit,load,fractured);
  if(fractured)streetIncident(hit.point,'alarm');
  else if(p.indoor&&load>.36)quay.commerce.alert(hit.point);
  return fractured;
}
function shotBlocked(x,z,r,shot){
  if(quayDeck(x,z)){
    const height=shot.pulse.position.y;
    if(!quay.blocked(x,z,r,height))return false;
    const prop=propContact(quay.shops.props,x,z,r+.001,height-quayHeight,shot.dx,shot.dz);
    if(prop){prop.y=height;strikeProp(prop,1.32);}
    return true;
  }
  if(!blocked(x,z,r))return false;
  if(!panelNearby(x,z))return true;
  const height=shot.pulse.position.y;
  const prop=propContact(panels,x,z,r+.001,height,shot.dx,shot.dz);
  if(prop){strikeProp(prop,1.32);return true;}
  // Clear low objects without bypassing walls or the waterfront behind them.
  return cameraSolid(x,height,z,r)||!panels.some(p=>!p.broken&&height>p.height&&
    Math.abs((x-p.x)*p.c-(z-p.z)*p.s)<p.w+r&&Math.abs((x-p.x)*p.s+(z-p.z)*p.c)<p.d+r);
}
function reachProp(){
  const a=player.position,dx=-Math.sin(yaw),dz=-Math.cos(yaw);
  if(spar||!panelNearby(a.x,a.z))return;
  for(let d=.1;d<.94;d+=.065){
    const x=a.x+d*dx,z=a.z+d*dz;
    if(touchesCar(x,z,.09)||touchesCycle(x,z,.09))return;
    const hit=propContact(panels,x,z,.093,quayDeck(x,z)?.48:a.y+.48,dx,dz);
    if(hit){
      hit.y=Math.min((hit.panel.level||0)+hit.panel.height-.08,a.y+(hands.move==='body'?1.06:1.37));
      hit.distance=d+.13+(hit.panel.bench?.166:0);
      return hit;
    }
    if(quayDeck(x,z)?quay.blocked(x,z,.08):blocked(x,z,.08))return;
  }
}
function catchGrip(){
  const p=closestOpponent(.99);
  if(!p){
    const hit=reachProp();
    if(hit?.panel.chair){quay.shops.push(hit.panel,player.position);soundHit(490,.14,.32);}
    else strikeProp(hit,.81);
    return;
  }
  const f=defenders.get(p)??fighter();
  if(f.push||f.move==='counter'&&f.t>.22)return;
  if(!f.reported){
    f.style=p.trait==='outgoing'?1:p.trait==='caring'?2:0;
    streetIncident(player.position,'alarm',1,false,p);
    f.reported=true;
  }
  f.retreat=p.trait==='reserved'||p.role!=='resident';
  f.move='';f.guard=f.stun=0;if(!f.team)f.ready=2.4;
  p.defending=true;setTask(p.avatar,null,worldTime);
  defenders.set(p,f);
  clinch=p;hands.move='hold';hands.t=0;hands.ready=2.2;
  walkSpeed=0;soundHit(850,.15,.13);
}
function obstacle(person,x,z){
  const h=person.avatar.position.y;
  if(touchesCar(x,z,.34)||touchesCycle(x,z,.34,h))return 'metal';
  if(link.terminal.blocks(x,z)||!groundPassable(x,z,h,.34,true)||
     Math.abs(supportedHeight(x,z,h)-h)>.26)return 'wall';
  const near=a=>a.visible&&Math.abs(a.position.y-h)<1.3&&Math.hypot(x-a.position.x,z-a.position.z)<.68;
  if(near(player)||spar&&partners.some(q=>q!==person&&near(q.avatar))||crowd.some(p=>p!==person&&!p.riding&&near(p.avatar))||quay.locals.some(p=>near(p.avatar)))return 'crowd';
}
function throwGrip(trip){
  exert(condition(avatar),trip?.29:.21);
  const p=clinch,f=defenders.get(p),b=p.avatar.position;
  const dir=b.clone().sub(player.position).setY(0).normalize();
  if(trip)dir.applyAxisAngle(new T.Vector3(0,1,0),-hands.side*1.13);
  reactToBlow(condition(p.avatar),'torso',hands.side,trip?.74:.42,spar);
  releaseGrip();
  soundHit(550,.34,.17);
  if(trip){
    // Give the falling body room. A cramped throw becomes a short shove.
    let clear=true;
    for(let d=.08;d<1.18;d+=.08)if(obstacle(p,b.x+dir.x*d,b.z+dir.z*d)){clear=false;break;}
    if(clear){
      disengage(p);
      reactions.launch(p,{x:b.x-dir.x,z:b.z-dir.z,w:1},dir.multiplyScalar(2.65),2.65);
      return;
    }
  }
  f.push={x:b.x,z:b.z,dx:dir.x,dz:dir.z,speed:trip?2.1:3.55,drag:5.1-weather.wetness*1.2};
  impact(f,false,hands.side);
  if(!f.team)f.ready=1.47;f.stun=.83;f.answer=Infinity;
}
function stagger(p,f,dt){
  const push=f.push,b=p.avatar.position;
  let through=false;
  const hit=recoilStep(push,dt,(x,z)=>{
    const stop=obstacle(p,x,z);
    if(stop==='wall'&&!spar&&!through){
      const prop=propContact(panels,x,z,.341,quayDeck(x,z)?.47:b.y+.47,push.dx,push.dz);
      if(prop){
        prop.y=Math.min((prop.panel.level||0)+prop.panel.height-.12,b.y+.95);
        through=strikeProp(prop,.135*push.speed**2);
        if(through)return obstacle(p,x,z);
      }
    }
    return stop;
  });
  if(through){push.speed*=.47;f.stun=Math.max(f.stun,.42);}
  b.set(push.x,supportedHeight(push.x,push.z,b.y),push.z);
  if(hit&&hit.contact!=='crowd'){
    const metal=hit.contact==='metal';
    f.shock=Math.min(1,hit.speed*.36);f.hitSide=-f.hitSide;
    f.stun=.24+hit.speed*.13;
    if(hit.speed>1){
      reactToBlow(condition(p.avatar),'torso',f.hitSide,hit.speed*.23,spar);
      strike(condition(p.avatar),hit.speed+2.4,f.hitSide,false);
    }
    soundHit(metal?2240:450,hit.speed*.12,metal?.26:.16);
    if(metal)soundHit(310,.19,.2);
  }
  if(!push.speed)delete f.push;
}
function gripPose(p,f){
  const a=player.position,b=p.avatar.position;
  const heading=Math.atan2(b.x-a.x,b.z-a.z);
  const t=pose(hands);
  const other=pose(f);
  const gap=Math.hypot(b.x-a.x,b.z-a.z);
  // Both actors use the same contact distance and shoulder height.
  const strain=Math.sin(worldTime*8.7)*.017;
  t.distance=gap+strain;t.height=1.38*p.avatar.scale.y+b.y-a.y+strain;
  hands.distance=t.distance;hands.height=t.height;
  other.distance=gap/p.avatar.scale.y;other.height=(1.19+a.y-b.y-strain)/p.avatar.scale.y;
  other.grip=t.grip;other.held=true;other.turn=-t.turn;other.push=-t.push;
  other.grip*=Math.max(0,Math.cos(heading-p.yaw));
  p.avatar.userData.fight=other;
  return t;
}
function command(move){
  if(!active||!combatAllowed()||photoMode||document.querySelector('dialog[open]'))return;
  if(move==='spar')return practice();
  if(spar&&['reload','fire'].includes(move))return;
  if(move==='grab'&&!clinch&&batonOwner&&defenders.get(batonOwner)?.exposed>worldTime){
    if(inReach(player.position,yaw,batonOwner.avatar.position,1.43)){
      if(begin(hands,'strip',life.profile(driverId())))aimPunch(hands,player,batonOwner.avatar);
      return;
    }
  }
  const side=heldKey('KeyA')||heldKey('ArrowLeft')||stick.steer<-.2?-1:1;
  if(clinch){
    if(hands.move!=='hold')return;
    if(move==='grab'){releaseGrip();hands.move='grab';hands.t=.26;return;}
    if(move!=='jab'&&move!=='dodge')return;
    hands.move='';
    if(!begin(hands,move==='jab'?'shove':'trip',life.profile(driverId()),side))hands.move='hold';
    return;
  }
  if(move==='style'){
    if(!hands.move&&!hands.stun){
      hands.style=(hands.style+1)%styles.length;
      hands.ready=1.45;hands.gun=false;hands.chain=hands.parry=0;
    }
    return;
  }
  // Allow one late input while the jabbing hand is coming back.
  if(move==='jab'&&['jab','body'].includes(hands.move)&&hands.t>.26){hands.queued=true;return;}
  if(begin(hands,move,life.profile(driverId()),side)){
    if(move==='jab'||move==='grab'||move==='dodge')
      exert(condition(avatar),hands.move==='hook'||hands.move==='cross'?.23:.15);
    speech.hidden=true;
    if(move==='dodge')hands.back=heldKey('KeyS')||heldKey('ArrowDown')||stick.amount>.2&&Math.cos(stick.bearing)<-.55;
    if(move==='jab'||move==='grab'){
      const target=closestOpponent(1.28);
      if(target)aimPunch(hands,player,target.avatar);
      if(hands.move==='body')hands.height-=.36;
      if(!target){
        const hit=reachProp();
        if(hit){hands.height=hit.y-player.position.y;hands.distance=hit.distance;}
      }
    }
    if(move==='jab'||move==='dodge')soundHit(940,.075,.18);
    if(hands.move==='reload')soundHit(5400,.12,.09);
  }
}
function fire(){command('fire')}
function inReach(a,angle,b,range){
  if(!facing(a,angle,b,range,.825))return false;
  for(let i=1;i<5;i++){
    const x=a.x+(b.x-a.x)*i/5,z=a.z+(b.z-a.z)*i/5;
    if((quayDeck(x,z)?quay.blocked(x,z,.1):blocked(x,z,.1))||touchesCar(x,z,.1)||touchesCycle(x,z,.1))return false;
  }
  return true;
}
function eligible(p){
  return !p.young&&!p.reacting&&!p.riding&&p.avatar.visible&&!p.avatar.userData.daily?.seated;
}
function launchAway(person,speed){
  const a=player.position,b=person.avatar.position;
  const dir=b.clone().sub(a).setY(0).normalize().multiplyScalar(speed);
  disengage(person);
  reactions.launch(person,{x:a.x,z:a.z,w:1},dir,speed);
}
function closestOpponent(range){
  const a=player.position;
  let target;
  for(const p of spar?partners:crowd){
    const b=p.avatar.position;
    if(eligible(p)&&inReach(a,yaw,b,range)){target=p;range=Math.hypot(a.x-b.x,a.z-b.z);}
  }
  return target;
}
function aimPunch(f,from,to){
  const a=from.position,b=to.position;
  f.distance=Math.hypot(a.x-b.x,a.z-b.z)/from.scale.y;
  f.height=T.MathUtils.clamp((1.46*to.scale.y+b.y-a.y)/from.scale.y,1.21,1.62);
}
function punch(move){
  const a=player.position,heavy=move==='cross'||move==='hook';
  const target=closestOpponent(move==='hook'?.94:heavy?1.05:.985);
  if(!target){
    const prop=reachProp();
    if(prop){
      strikeProp(prop,heavy?.94:move==='body'?.68:.47);
      return;
    }
    // A near miss can put a bystander on guard, without inflicting an injury.
    const near=closestOpponent(1.48);
    if(near&&!defenders.has(near)&&facing(near.avatar.position,near.yaw,a,1.5,.32)){
      const f=fighter();
      f.retreat=true;f.ready=.75;f.answer=Infinity;
      setTask(near.avatar,null,worldTime);
      near.defending=true;defenders.set(near,f);
      witness([near],a,worldTime,'alarm',true);
    }
    return;
  }
  const p=target,b=p.avatar.position;
  const f=defenders.get(p)??fighter();
  const guarded=!(f.exposed>worldTime)&&f.guard>.59&&move!=='body'&&facing(b,p.yaw,a,1.25,.58);
  if(!f.reported){
    f.reported=true;
    setTask(p.avatar,null,worldTime);
    f.style=p.trait==='outgoing'?1:p.trait==='caring'?2:0;
    f.retreat=p.trait==='reserved'||p.role!=='resident';
    p.defending=true;defenders.set(p,f);
    streetIncident(a,'alarm',1,false,p);
    backup(p,f);
  }
  if(!f.team)f.ready=f.retreat?.6:2.1;
  f.answer=guarded?(f.style===2?.025:.08):.18;
  reactToBlow(condition(p.avatar),guarded?'guard':move==='body'?'torso':'face',heavy?1:-1,heavy?.94:.65,spar);
  impact(f,guarded,heavy?1:-1);
  soundHit(guarded?680:370,guarded?.24:.45,.16);
  if(!guarded){
    const body=condition(p.avatar);
    if(f.team){
      f.next=worldTime+.72;f.stun+=body.hurt*.19;
      f.strain=(f.strain||0)+(heavy?.62:move==='body'?.41:.32);
      if(f.strain>=1){f.strain=0;f.stun=.94;f.next=worldTime+1.35;}
    }
    if(heavy&&body.hurt>.18){launchAway(p,3.45);return;}
    strike(body,heavy?6.6:move==='body'?4.75:5.3,heavy?1:-1,false);
  }
}
function fightStep(dt,poseDT){
  const rollingAway=defenders.size&&travel==='foot'&&!boarding&&!crossing&&!leadFall.reacting&&rollTime<rollDuration;
  if(!combatAllowed()&&!rollingAway){
    if(hands.ready||hands.armed||avatar.userData.fight||defenders.size)lowerHands();
    return;
  }
  const profile=life.profile(driverId()),a=player.position;
  if(spar&&(worldTime>=roundEnds||!defenders.size||mode!=='free')){
    lowerHands();boardingHint('Sparring finished');return;
  }
  hands.strain=Math.max(0,(hands.strain||0)-dt*.078);
  const holding=!rollingAway&&heldKey('KeyU')&&profile.energy>.025;
  if(!hands.ready&&!hands.move&&!hands.stun&&!holding&&!defenders.size&&!avatar.userData.fight&&!hands.armed&&!hands.chain)return;
  if(holding&&!hands.move)profile.energy=Math.max(0,profile.energy-.058*dt);
  const event=tickFight(hands,dt,holding);
  if(hands.queued&&!hands.move){
    hands.queued=false;
    if(hands.chain&&!holding)command('jab');
  }
  if(hands.armed<.001&&!hands.ready)hands.armed=0;
  if(event==='strip'&&batonOwner){
    const f=defenders.get(batonOwner);
    if(f?.exposed>worldTime-.19&&inReach(a,yaw,batonOwner.avatar.position,1.44)){
      dropBaton();impact(f,false,-1);f.stun=.82;f.next=worldTime+1.3;
      soundHit(1560,.21,.15);boardingHint('Disarmed');
    }
  }
  if(event==='grab')catchGrip();
  if(clinch){
    const b=clinch.avatar.position;
    if(!eligible(clinch)||!inReach(a,yaw,b,1.06)||!['hold','trip','shove'].includes(hands.move)){
      releaseGrip();
    }else if(event==='hold'||profile.energy<=.008){
      releaseGrip();impact(hands,false,1);hands.ready=.62;
    }else if(event==='shove'||event==='trip')throwGrip(event==='trip');
    else{
      profile.energy=Math.max(0,profile.energy-.052*dt);
      const angle=Math.atan2(a.x-b.x,a.z-b.z);
      yaw+=T.MathUtils.clamp(normalize(angle-yaw),-dt*6,dt*6);
    }
  }
  if(event&&['jab','cross','body','hook','riposte'].includes(event))punch(event);
  if(event==='reload')soundHit(4100,.16,.12);
  if(event==='fire'){
    for(const p of defenders.keys())disengage(p);
    streetIncident(a,'alarm');
    if(quayDeck(a.x,a.z))quay.commerce.alert(a,2);
    makeShot(scene,a,yaw+(Math.random()-.5)*(.006+.012*v.length()+.12*(hands.kick-1)),shots);
    soundHit(4600,.57,.28);
  }
  if(defenders.size)coordinate();
  for(const [p,f] of defenders){
    const b=p.avatar.position;
    let steps=0;
    if(!eligible(p)||(!f.push&&b.distanceToSquared(a)>(f.team?36:5))||(!f.ready&&!f.move)){
      disengage(p);continue;
    }
    // Defending walkers skip walkNeighbour. Advance their clock exactly once.
    const defendingBody=condition(p.avatar);
    defendingBody.controlled=true;
    advanceBody(defendingBody,dt,f.push?.speed??0);
    if(clinch===p){
      p.yaw+=T.MathUtils.clamp(normalize(Math.atan2(b.x-a.x,b.z-a.z)-p.yaw),-dt*11,dt*11);
      p.avatar.rotation.y=p.yaw;
      avatar.userData.fight=gripPose(p,f);
      if(poseDT)p.avatar.userData.react?.(worldTime,0,poseDT,'Idle');
      continue;
    }
    if(f.push)stagger(p,f,dt);
    if(!f.move&&!f.stun&&!f.push){
      const turn=normalize(Math.atan2(b.x-a.x,b.z-a.z)-p.yaw);
      p.yaw+=T.MathUtils.clamp(turn,-dt*7,dt*7);
      p.avatar.rotation.y=p.yaw;
      if(f.team){
        f.strain=Math.max(0,(f.strain||0)-dt*.061);
        if(!(f.exposed>worldTime))steps=footwork(p,f,dt);
        if(leadAttacker===f&&teamRest<=worldTime&&inReach(b,p.yaw,a,p===batonOwner?1.26:.98)){
          begin(f,p===batonOwner?'swing':'counter',f);aimPunch(f,p.avatar,player);
          f.last=worldTime;f.next=worldTime+1.96;teamRest=worldTime+1.04;
        }
      }else if(!f.retreat&&(f.answer-=dt)<=0&&teamRest<=worldTime&&inReach(b,p.yaw,a,1.02)){
        begin(f,'counter',f);aimPunch(f,p.avatar,player);f.answer=Infinity;teamRest=worldTime+.72;
      }
    }
    const attack=tickFight(f,dt,!(f.exposed>worldTime),false);
    if(attack==='counter'||attack==='swing')exert(defendingBody,.19);
    if(attack==='counter'||attack==='swing'){
      const weapon=attack==='swing';
      if(inReach(b,p.yaw,a,weapon?1.38:1.02)){
        const guard=hands.guard>.59&&facing(a,yaw,b,1.42,.58);
        const body=condition(avatar);
        const closing=((b.x-a.x)*v.x+(b.z-a.z)*v.z)/Math.max(.2,b.distanceTo(a));
        const load=contactLoad(weapon,guard,profile.energy,closing,body.hurt);
        impact(hands,load.blocked,Math.sign((b.x-a.x)*Math.cos(yaw)-(b.z-a.z)*Math.sin(yaw))||1);
        reactToBlow(body,load.blocked?'guard':weapon||f.style===1?'torso':'face',
          hands.hitSide,load.blocked?.56:(load.speed-2.4)/5,spar);
        profile.energy=Math.max(0,profile.energy-load.loss);
        hands.strain+=load.strain;
        if(!load.blocked){
          hands.ready=.88;
          if(!spar)strike(body,load.speed,hands.hitSide,false);
          else body.effort=Math.max(body.effort,.55);
          hands.stun+=Math.min(.23,hands.strain*.12);
        }else if(weapon)f.exposed=worldTime+.78;
        if(hands.strain>=1){
          hands.stun=.82;hands.guard=0;hands.ready=1;hands.strain=0;
          if(!spar)strike(body,4.8,hands.hitSide);
          boardingHint('Off balance');
        }
        soundHit(load.blocked?740:310,.36,.17);
      }else if(evasive(hands)&&a.distanceTo(b)<2.4){
        f.exposed=worldTime+.68;hands.parry=.66;
      }
    }
    const stance=pose(f);
    if(f.move==='swing'||f.move==='counter'&&f.style===1)stance.height-=.25;
    p.avatar.userData.fight=stance;
    if(poseDT)p.avatar.userData.react?.(worldTime,f.push?-f.push.speed:steps,poseDT,f.push||Math.abs(steps)>.18?'Walk':'Idle');
  }
  if(clinch&&hands.stun)releaseGrip();
  if(clinch)return;
  if(rollingAway){delete avatar.userData.fight;return;}
  if(hands.ready||hands.shock>.01)avatar.userData.fight=pose(hands);
  else delete avatar.userData.fight;
}
function nearbyVessel() {
  return vessels.map(record=>({record,dist:record.model.position.distanceTo(player.position)}))
    .filter(entry=>entry.dist<7.4).sort((a,b)=>a.dist-b.dist)[0]?.record;
}
function vehicleAtHand(){
  const here=player.position,options=[];
  function add(type,model,body,radius,record=null){
    if(record?.detail)return;
    const d=here.distanceTo(body.position);
    if(d<radius&&Math.abs(here.y-body.position.y)<1.58)
      options.push({type,model,body,d,record});
  }
  const bike=nearbyCycle(),boat=nearbyVessel();
  if(bike)add(bike.style,bike.model,bike.model,3,bike);
  if(boat)add(boat.style,boat.model,boat.model,7.4,boat);
  if(parked.visible)add(garage[carIndex].style,homeCar,parked,4.4);
  for(const collection of [traffic,police])for(const r of collection){
    if(r.car.visible)add(r.style,r.car,r.car,r.stationary?4.4:5.6,r);
  }
  return options.sort((a,b)=>a.d-b.d)[0];
}
function boardingHint(text){
  accessHint=touchDevice.matches?text.replace(/R to (retry|cancel)/,'Pause → Return to checkpoint'):text;
  hintExpiry=worldTime+2;
}
function nearestLanding(pos){
  for(const d of [1.65,2.1,2.6,3.2,3.9,4.7,5.6,6.6,7.4]){
    for(let i=0;i<24;i++){
      const x=pos.x+Math.cos(i*Math.PI/12)*d,z=pos.z+Math.sin(i*Math.PI/12)*d;
      const y=groundHeight(x,z);
      if(footSpaceIsFree(x,z,y))return new T.Vector3(x,y,z);
    }
  }
}
function exchangeVehicle(){
  if(fare)return boardingHint('Finish the airport trip or reset to cancel');
  if(crossing||district.dialog.open)return;
  if(hands.move||hands.stun||passengerExit||boarding||!active||mode==='caught'||(travel==='foot'&&(onFloor()||changingPose())))return;
  const entering=travel==='foot';
  if(!entering&&courseResult==='missed'){openLookout();return;}
  if(lift>.1||courseRide&&!courseRide.grounded)return;
  if(!entering&&v.length()>2.65)return boardingHint('Slow down to get out');
  const target=entering?vehicleAtHand():{model:cycle?.model??vessel?.model??carModel,body:player,
    type:travel==='car'?currentSpec().style:travel,record:cycle??vessel??borrowed};
  if(!target)return;
  if(entering&&target.record?.private&&!marinaAccess(life.district.ikoyi))return boardingHint('Check in at an Ikoyi hotel or buy a waterfront home first');
  const {model,body,type,record}=target,car=isRoadCar(type),boat=type==='boat'||type==='jetski';
  const together=life.duty?.plan==='ride';
  if(life.duty&&entering&&(!car||record))return boardingHint('Use your car for this delivery · R to cancel');
  if(together&&!entering)return boardingHint('Take Bisi to Àdùké · R to cancel');
  if(together&&(bisi.reacting||bisi.avatar.position.distanceTo(body.position)>8))return boardingHint('Bisi is too far away · R to retry');
  if(entering&&car&&!record&&dispatchLocksCar())return boardingHint('Collect the dispatch papers first');
  if(!entering&&car&&!linkDeck(player.position.x,player.position.z)&&!onBridge(player.position.x,player.position.z)&&inWater(player.position.x,player.position.z))return;
  if(entering&&incidents.has(record))return boardingHint('Emergency crews need access');
  if(entering&&record?.dwell)return boardingHint('Let the passenger finish boarding');
  const occupied=entering&&car&&record?.occupied;
  const frame=new T.Group();
  frame.position.copy(body.position);frame.rotation.y=entering?body.rotation.y:yaw;
  // Reserve a clear stopping point without letting the car coast through
  // someone or an obstacle while the player reaches for the handle.
  const speed=occupied?Math.min(13,record.actualSpeed||0):0;
  const origin=body.position.clone();
  const forwardStep=new T.Vector3(-Math.sin(frame.rotation.y),0,-Math.cos(frame.rotation.y));
  const stopDistance=Math.min(3.6,speed*speed/19);
  for(let d=.08;d<=stopDistance;d+=.08){
    const probe=origin.clone().addScaledVector(forwardStep,d);
    if(!carCanMove(body,type,probe.x,probe.z,frame.rotation.y))break;
    frame.position.copy(probe);
  }
  const braking=speed>.01?2*origin.distanceTo(frame.position)/speed:0;
  frame.updateMatrixWorld(true);
  const local=frame.worldToLocal(player.position.clone());
  const prefer=entering&&!occupied&&!together&&local.x>0?1:-1;
  let side=prefer,land;
  if(boat){
    land=entering?player.position.clone():nearestLanding(frame.position);
    if(!land)return boardingHint('Move closer to the landing');
    side=frame.worldToLocal(land.clone()).x<0?-1:1;
  }else{
    side=[prefer,-prefer].find(k=>{
      const q=frame.localToWorld(boardingSpot(type,k));
      return footSpaceIsFree(q.x,q.z,q.y,!entering&&onCycle());
    });
    if(!side||together&&side!==-1)return boardingHint('Make room beside the vehicle');
  }
  const stand=boardingSpot(type,side);
  const path=[boat?frame.worldToLocal(land.clone()):local];
  if(entering&&!boat){
    // Route around the bumper instead of interpolating through the bonnet
    // when F is pressed in front of, or across from, the driver's door.
    const width=car?1.61:.86,extent=car?(type==='bus'?3.13:2.87):1.72;
    if(side*local.x<width-.18){
      const far=(local.z>=0?1:-1)*extent;
      if(Math.abs(local.z)<extent&&side*local.x<0)path.push(new T.Vector3(-side*width,0,far));
      if(Math.abs(local.z)>extent-.48||side*local.x<0)path.push(new T.Vector3(side*width,0,far));
    }
  }
  path.push(stand.clone());
  let length=0;
  const distances=path.map((q,i)=>i?(length+=q.distanceTo(path[i-1])):0);
  let approach=entering||boat?length/(boat?2.96:2.62):0;
  if(together){
    bisi.riding=true;
    frame.attach(bisi.avatar);
    approach=Math.max(.35,approach,bisi.avatar.position.distanceTo(boardingSpot(type,1))/2.55);
  }
  scene.add(frame);
  frame.add(avatar);
  if(entering){
    releaseRider(avatar);
    avatar.position.copy(local);avatar.rotation.y=yaw-frame.rotation.y;
  }else riderPose(avatar,type,1,side,model,steer);
  const driver=occupied?record.driver:null;
  let clearance;
  if(driver){
    clearance=[[2.54,-.42],[2.56,.46],[1.72,1.14],[1.56,-1.34]].map(([x,z])=>
      new T.Vector3(side*x,0,stand.z+z)).find(offset=>{
        const q=frame.localToWorld(offset.clone());
        return footSpaceIsFree(q.x,q.z,q.y);
      })??stand.clone();
    driver.visible=true;
    if(!braking){
      frame.add(driver);
      riderPose(driver,type,1,side,model);
    }
  }
  coasting.delete(body);
  v.set(0,0,0);steer=spin=0;
  resetFootMotion();speech.hidden=true;hintExpiry=0;
  if(touchDevice.matches){releaseControls();lookYaw=lookPitch=0;zoom=1;}
  boarding={...target,frame,car,boat,driver,clearance,stand,side,land,path,distances,length,approach,entering,
    guestStart:together?bisi.avatar.position.clone():null,
    startYaw:yaw-frame.rotation.y,origin,braking,speed,clock:-braking,duration:car?1.85:boat?1.44:1.38,transfer:driver?1.32:0};
}
const ease=T.MathUtils.smoothstep;
function boardingApproach(b,w,dt){
  const {path,distances,length,boat,entering,frame}=b;
  const distance=w*length;
  let i=1;
  while(i<path.length-1&&distance>distances[i])i++;
  const a=path[i-1],end=path[i];
  const f=clamp((distance-distances[i-1])/Math.max(.001,distances[i]-distances[i-1]));
  const pos=a.clone().lerp(end,f);
  if(boat)pos.y+=Math.sin(w*Math.PI)*Math.min(.84,.22+.125*length);
  const turning=Math.atan2(a.x-end.x,a.z-end.z)+(entering?0:Math.PI);
  const turn=(x,y,t)=>x+Math.atan2(Math.sin(y-x),Math.cos(y-x))*t;
  const approachYaw=b.car?b.side*1.37:0;
  const heading=turn(turn(b.startYaw,turning,ease(w,0,.19)),approachYaw,ease(w,.72,1));
  avatar.position.copy(pos);avatar.rotation.set(0,heading,0);
  avatar.userData.animate(worldTime,boat?0:2.55,dt,boat?(length>1.46?'Jump':'Walk'):'Run',0,false,boat?entering?w:1-w:undefined);
  if(entering)player.position.copy(frame.localToWorld(pos.clone()));
}
function pullDriver(b,t,dt){
  const {driver,side,frame,stand,record,type,model}=b;
  const out=ease(t,.11,.78),part=ease(t,.55,1);
  const reach=Math.sin(Math.PI*ease(t,0,.57));
  const retreat=Math.sin(Math.PI*ease(t,.24,1));
  avatar.position.copy(stand);
  avatar.position.z+=.62*retreat-.13*reach;
  avatar.position.x+=side*(.14*retreat-.26*reach);
  avatar.rotation.set(-.13-.32*reach,side*(1.37-1.14*retreat),0,'YXZ');
  avatar.userData.animate(worldTime,-1.12,dt,'Walk');
  riderPose(driver,type,1-out,side,model,0,1);
  driver.position.addScaledVector(b.clearance.clone().sub(stand),part);
  driver.rotation.z+=side*.23*Math.sin(Math.PI*part);
  const near=side<0?'L':'R';
  const grip=ease(t,.03,.18)*(1-ease(t,.57,.81));
  const shoulder=driver.getObjectByName('upperarm01'+near);
  if(shoulder){
    const point=shoulder.getWorldPosition(new T.Vector3());
    const elbow=driver.getObjectByName('lowerarm01'+near).getWorldPosition(new T.Vector3());
    reachFor(avatar,-side,point,grip);
    reachFor(avatar,side,elbow,grip);
  }
  if(t>=1){
    const location=frame.localToWorld(b.clearance.clone());
    releaseRider(driver);
    scene.add(driver);
    driver.position.copy(location);
    const heading=frame.rotation.y-side*.92;
    driver.rotation.y=heading;
    const citizen={avatar:driver,x:location.x,z:location.z,yaw:heading,speed:1.38,phase:0,poseTime:0,
      name:'Driver',line:'Ah! My car! Wetin happen?'};
    giveRoutine(citizen,blocked);crowd.push(citizen);
    record.taken=true;
    const theft=streetIncident(location,'takeover',type==='police'?2:1,type==='police');
    if(theft){
      theft.plate=record.car.userData.registration;
      theft.report={...suspect(),mode:'car',label:fleetSpecs[type]?.name||type,plate:theft.plate};
    }
    record.occupied=false;record.actualSpeed=0;record.stationary=true;
    b.driver=null;
  }
}
function updateBoarding(dt){
  const b=boarding;
  const {frame,stand,type,side,entering,car,boat,model,record,approach,transfer,duration}=b;
  b.clock+=dt;
  if(b.braking>0){
    const u=clamp(1+b.clock/b.braking);
    b.body.position.lerpVectors(b.origin,frame.position,u*(2-u));
    record.actualSpeed=b.speed*(1-u);
    model.userData.driveArt(dt,record.actualSpeed,0,1);
    if(u<1)return;
    b.braking=0;
    frame.add(b.driver);
    riderPose(b.driver,type,1,side,model);
  }
  if(entering&&record?.onboard){
    passengerStep(record,1-clamp(b.clock/1.7));
    if(b.clock>=1.7)setDown(record,model.localToWorld(boardingSpot('bus',1)));
  }
  const time=entering?b.clock:b.clock-approach;
  const localTime=entering?time-approach:duration-b.clock;
  if(b.guestStart){
    if(localTime<0){
      const dest=boardingSpot(type,1),delta=dest.clone().sub(b.guestStart);
      bisi.avatar.position.lerpVectors(b.guestStart,dest,clamp(b.clock/approach));
      bisi.avatar.rotation.y=Math.atan2(-delta.x,-delta.z);
      bisi.avatar.userData.animate(worldTime,delta.length()/approach,dt);
    }else passengerPose(type,clamp(localTime/duration));
  }
  if(localTime<0){
    if(!entering&&!b.leftSeat){releaseRider(avatar);b.leftSeat=true;}
    boardingApproach(b,clamp(1+localTime/Math.max(.001,approach)),dt);
  }else{
    const openTime=.41;
    const pulling=transfer&&localTime>=openTime&&localTime<openTime+transfer;
    const phase=clamp((localTime-(localTime>openTime?Math.min(transfer,localTime-openTime):0))/duration);
    const door=ease(phase,.018,.22)*(1-ease(phase,.76,1));
    model.userData.door?.(side,door);
    if(b.driver&&localTime>=openTime)pullDriver(b,clamp((localTime-openTime)/transfer),dt);
    if(!pulling){
      const progress=car?ease(phase,.22,.78):ease(phase,.04,.97);
      if(car&&phase<.22){
        avatar.position.copy(stand);
        avatar.rotation.set(-.16*door,side*1.37,0,'YXZ');
        avatar.userData.animate(worldTime,0,dt,'Idle');
        const hinge=model.userData.doorPivot(side);
        const grip=model.userData.seat?.handle;
        const point=hinge.localToWorld(grip?new T.Vector3(side*grip[0],grip[1],grip[2]):new T.Vector3(side*.03,type==='supra'?.763:.89,type==='bus'?.96:type==='supra'?1.34:1.14));
        reachFor(avatar,side,point,ease(phase,0,.085));
      }else riderPose(avatar,type,progress,side,model,0,door);
    }
  }
  if(b.clock+1e-7<approach+duration+transfer)return;
  model.userData.door?.(side,0);
  yaw=frame.rotation.y;player.rotation.set(0,yaw,0);
  if(entering){
    player.position.copy(frame.position);
    if(car){

      sitInCar(record);
      if(b.guestStart)player.add(bisi.avatar);
      if(!record)marinaEvent('job-car-entered');
      if(trafficTrial&&record?.stopAt!=null){
        record.stopAt=null;
        get('phase').textContent='FREE ROAM';
        get('objective').textContent='Drive around Lagos';
        get('detail').textContent='W accelerate · S brake · F get out';
      }
    }else if(boat){
      vessel=record;travel=type;player.add(model);
      model.position.set(0,0,0);model.rotation.set(0,0,0);
      model.userData.label.visible=false;
      model.add(avatar);riderPose(avatar,type,1,side,model);
    }else mountCycle(record);
  }else{
    if(car){
      const parkedModel=borrowed?.car??parked,plate=carModel.userData.registration;
      leaveCar();
      if(!marinaJob.step&&!life.duty&&laws.park(parkedModel.position,plate)){
        parkingCar=parkedModel;
        dispatchNotice('No parking · Move your vehicle within 20 seconds',3);
      }
    }
    else if(boat){
      scene.add(model);model.position.copy(frame.position);model.rotation.set(0,yaw,0);
      model.userData.label.visible=true;model.userData.animateWake(0,0);model.userData.turnControls(0);
      vessel=null;
    }else{
      scene.add(model);model.position.copy(frame.position);model.rotation.set(0,yaw,0);
      cycle.yaw=yaw;cycle=null;courseRide=courseResult=null;
    }
    const end=b.land??frame.localToWorld(stand.clone());
    player.position.copy(end);
    player.position.y=supportedHeight(end.x,end.z,end.y);
    mountAvatarOnFoot();
  }
  frame.removeFromParent();boarding=null;
  if(entering&&transfer){
    life.reputation(driverId(),-5);life.save();
  }
  v.set(0,0,0);lift=speedUp=0;resetFootMotion();
}
function nearbyPerson() {
  const {x,z}=player.position;
  if(!trial.guide.reacting&&(office ? office.canTalk(x,z) : marinaJob.step&&trial.guide.avatar.position.distanceTo(player.position)<5.4))return trial.guide;
  return crowd.filter(person=>!person.reacting&&!person.riding).map(person=>({person,dist:person.avatar.position.distanceTo(player.position)}))
    .filter(entry=>entry.dist<5.4).sort((a,b)=>a.dist-b.dist)[0]?.person;
}
function atPumps(){
  return forecourt&&travel==='car'&&!borrowed&&!boarding&&player.position.distanceTo(forecourt)<4.6;
}
function marketContact(){
  if(crossing||boarding||travel!=='foot'||lift||onFloor()||changingPose()||mode!=='free'||life.duty||marinaJob.step)return;
  return district.nearby();
}
const callout=get('streetCall'),voicePoint=new T.Vector3();
let currentCall=null,nextCall=0;
function streetChatter(muted){
  callout.hidden=true;
  if(muted||!speech.hidden||boarding||!active){currentCall=null;return}
  if(!currentCall&&worldTime<nextCall)return;
  camera.updateMatrixWorld();
  function inView(person){
    const p=person.avatar.position;
    if(!person.avatar.visible||p.distanceToSquared(player.position)>15**2)return false;
    voicePoint.copy(p);voicePoint.y+=person.young?1.67:2.05;
    voicePoint.project(camera);
    return Math.abs(voicePoint.x)<.66&&Math.abs(voicePoint.y)<.72&&Math.abs(voicePoint.z)<1;
  }
  if(!currentCall){
    nextCall=worldTime+.28;
    let best=Infinity;
    for(const person of crowd){
      const line=streetLine(person);
      if(!line||(!person.mind.line&&person.mind.quietUntil>worldTime)||!inView(person))continue;
      const score=person.avatar.position.distanceToSquared(player.position)-
        (['flee','watch','dodge'].includes(person.mind.activity)?500:person.mind.line?235:0);
      if(score>=best)continue;
      best=score;currentCall={person,line,until:worldTime+(person.mind.line?5:2.35)};
    }
    if(!currentCall)return;
    const {person,line}=currentCall;
    person.mind.quietUntil=worldTime+14;
    callout.firstElementChild.textContent=person.name;
    callout.lastElementChild.textContent=line;
    nextCall=worldTime+(person.mind.line?.25:4.7);
  }
  const {person,line,until}=currentCall;
  if(worldTime>until||line!==streetLine(person)||!inView(person)){currentCall=null;return}
  callout.style.left=(50+voicePoint.x*50)+'%';callout.style.top=(50-voicePoint.y*50)+'%';
  callout.hidden=false;
}
function waterAvailable(person){
  return person&&person.bond?.status!=='Wary'&&['vendor','hawker'].includes(person.role)&&onDuty(person,save.minute)&&
    person.mind.waryUntil<=worldTime&&!person.reacting&&person.avatar.position.distanceTo(player.position)<5.4&&
    !(person.mind.incident?.until+8>worldTime)&&life.profile(driverId()).reputation>=30;
}
const standing=get('standing'),chatChoices=get('chatChoices'),checkIn=get('checkIn'),askAround=get('askAround');
function updateChoices(p){
  const status=p.bond.status;
  standing.hidden=chatChoices.hidden=false;
  standing.textContent=status;
  standing.dataset.status=status;
  checkIn.textContent=status==='Wary'?'2 · Apologise':social.canHelp(p)?'2 · Talk it out':p.bond.state.hurt?'2 · Are we okay?':'2 · How’s your day?';
  waterSale.textContent='1 · Buy cold water · ₦'+(status==='Trusted'?5:10);
}
function chatReady(){
  const p=talkingTo;
  return p?.bond&&!speech.hidden&&!chatChoices.hidden&&travel==='foot'&&!boarding&&!p.reacting&&!p.riding&&
    p.avatar.position.distanceTo(player.position)<5.4&&!['flee','dodge'].includes(p.mind.activity);
}
checkIn.onclick=()=>{
  if(!chatReady()||checkIn.hidden)return;
  const p=talkingTo;
  let line;
  if(p.bond.apologise()){
    p.mind.waryUntil=0;
    line=p.trait==='reserved'?'I hear you. Give me a little time, abeg.':p.trait==='direct'?'I accept. Show me you mean it.':'I hear you. Just take it easy next time, abeg.';
    waterSale.hidden=!waterAvailable(p);
  }else if(social.canHelp(p)){
    line=social.help(p);
  }else if(p.bond.state.hurt){
    line=p.bond.reassure(save.minute);
  }else{
    const prior=p.bond.status;
    line=(save.minute<360||save.minute>=1200||p.bond.checkIn(save.minute))?smallTalk(p,save.minute):'We just caught up! Come find me later and we’ll talk some more.';
    if(prior!=='Trusted'&&p.bond.status==='Trusted'&&!waterSale.hidden)line+=' For you, water is ₦5 now.';
  }
  checkIn.hidden=true;updateChoices(p);get('dialogue').textContent=line;
  if(p.bond.status==='Trusted'||p.bond.status==='Familiar')updateConversation(0,'greeting');
};
askAround.onclick=()=>{
  if(!chatReady()||askAround.hidden)return;
  const p=talkingTo;
  askAround.hidden=true;
  const event=p.mind.incident;
  get('dialogue').textContent=p.bond.status==='Wary'?'Let’s talk about what happened first.':
    event?.until+50>worldTime?(event.kind==='crash'?'There was a crash here just now. Watch the road.':'People were running through here a moment ago.'):
    weather.rain>.4?'The road is wet. Give yourself more room to stop.':
    p.role==='customer'?'Look for Iya Bola at the stall. Get to know her and she’ll give you a better price.':
    p.role==='conductor'||p.name==='Nuru'?'Look for the yellow DANFO signs on Broad Street. The bus stops near Davies Street.':
    p.role==='vendor'||p.role==='hawker'?'Find Bisi beside her car on Broad Street. She sometimes needs a driver for a fabric delivery.':p.line;
};
waterSale.onclick=()=>{
  if(speech.hidden||waterSale.hidden||travel!=='foot'||!waterAvailable(talkingTo))return;
  waterSale.hidden=true;
  const bond=talkingTo.bond,regular=bond?.status==='Trusted';
  const paid=life.drink(driverId(),regular);
  if(paid&&bond){bond.buy();updateChoices(talkingTo)}
  get('dialogue').textContent=paid?'Here you go. Stamina restored · ₦'+life.cash+' left'+
    (!regular&&bond?.status==='Trusted'?' · Next bottle ₦5':''):
    life.profile(driverId()).energy>=.99?'You’re already rested. Keep your money.':'It’s ₦'+(regular?5:10)+'. Come back when you have the change.';
  if(paid)updateConversation(0,'water');
};
function shopSwitch(){
  if(travel==='foot'&&!boarding&&!crossing&&speech.hidden&&!onFloor()&&!lift)return quay.shops.control(player.position);
}
function talk() {
  if(boarding||crossing||district.dialog.open)return;
  if(flood.active&&travel==='foot'&&flood.help(player.position))return;
  if(shopAtPlayer()?.outage)return boardingHint('Power cut · Service suspended');
  if(flood.active&&flood.near(player.position)&&player.position.z<shoreZ+20)
    return boardingHint('Flood warning · Move to the green shelter');
  if(brigade.active&&brigade.help(player.position))return;
  const job=travel==='foot'&&speech.hidden&&repairs.nearby(player.position);
  if(job&&!brigade.active)return dispatchNotice(programmes[job][workStage(orders,job)][2]+' · '+jobStatus(job),5);
  if(shopAtPlayer()?.evacuating)return boardingHint('Shop closed · Evacuate through the front doors');
  if(canInspect())return beginInspection();
  const point=stationEntrance();
  if(point!==-1)return visitDivision(point,false,true);
  if(fare)return;
  const circuit=shopSwitch();
  if(circuit){
    circuit.light=!circuit.light;
    soundHit(2900,.16,.072);
    return;
  }
  const pickup=nearestFare();
  if(pickup)return takeFare(pickup);
  const place=marketContact();
  const shop=shopAtPlayer();
  if(shop&&(robbery||life.shopHistory(shop.site.id).until>Date.now()))return boardingHint('Service suspended · Police investigation');
  if(place)return district.interact(place);
  if(atWorks())return atBay()?openGarage():boardingHint('Stop in the service bay');
  if(atPumps()){
    if(v.length()>.45)return boardingHint('Stop beside the pump');
    const fuel=life.car(carIndex).fuel;
    if(fuel>=100)return boardingHint('Tank full');
    if(life.service(carIndex,'pump'))return boardingHint('Tank filled · ₦25 paid');
    if(life.service(carIndex,'reserve'))return boardingHint('Emergency reserve added');
    return boardingHint('You need ₦25 for a full tank');
  }
  if(hands.ready||travel!=='foot' || mode==='caught'||onFloor()||changingPose()) return;
  offer.hidden=true;
  if(canTakePapers()) {
    marinaEvent('papers-collected');
    speech.hidden=true;boardingHint('Papers collected');
    return;
  }
  if(!speech.hidden) {speech.hidden=true;return;}
  const person=nearbyPerson();
  if(!person) return;
  talkingTo=person;
  standing.hidden=chatChoices.hidden=true;
  checkIn.hidden=askAround.hidden=false;
  waterSale.hidden=!waterAvailable(person);
  get('speaker').textContent=person.name;
  get('dialogue').textContent=greeting(person,worldTime,save.minute,save.playerName);
  if(person.bond){
    const line=person.bond.status==='Wary'||person.bond.state.hurt?recollection(person,save.playerName):
      social.recall(person)??recollection(person,save.playerName);
    const shop=['vendor','hawker'].includes(person.role);
    if(line&&(person.bond.status==='Wary'||(!person.stall?.broken&&
      (!shop||onDuty(person,save.minute))&&person.mind.waryUntil<=worldTime&&!(person.mind.incident?.until+8>worldTime)))){
      get('dialogue').textContent=line;
    }
    person.bond.meet();updateChoices(person);
  }
  if(person===trial.guide){
    if(!marinaJob.step&&!save.completed&&!life.duty){
      startDispatchHere();
    }
    if(marinaJob.step)get('dialogue').textContent=save.playerName+', I need this car at the ferry landing. Take the papers here and park in the gold bay. I’ll pay ₦250.';
    else get('dialogue').textContent=save.completed?'Sade needs someone at the market. Follow the bridge to the ferry.':'Come back when you finish your delivery.';
  }
  speech.hidden=false;
  if(person!==trial.guide&&life.profile(driverId()).reputation<30){
    get('dialogue').textContent='I saw the way you drove through here. Give me some space.';
    if(person!==bisi){
      if(person.bond?.status==='Wary')get('dialogue').textContent=recollection(person,save.playerName);
      else chatChoices.hidden=true;
      return;
    }
  }
  if(person===bisi&&mode==='free'&&!marinaJob.step&&!life.duty&&parked.visible&&bisi.avatar.position.distanceTo(parked.position)<7){
    offer.hidden=false;
    get('dialogue').textContent=save.playerName+', Auntie needs this cloth at Àdùké. Let me ride with you, or take it solo in 25 seconds. Late deliveries pay ₦175.';
  }
  if(person===trial.guide) marinaEvent('guide-spoken');
}
function openGarage(){
  if(fare)return boardingHint('Finish the airport trip or reset to cancel');
  if(desk.pending||mode==='chase')return boardingHint('Garage unavailable during police response');
  if(crossing)return;
  if(boarding)return;
  if(pairing.open || streetMap.open || intro.open) return;
  if(garageDialog.open) garageDialog.close();
  else {keys.clear();refreshWorkshop();garageDialog.showModal();}
}
get('garageButton').onclick=openGarage;
get('closeGarage').onclick=()=>garageDialog.close();
for(const button of garageDialog.querySelectorAll('[data-car]')) {
  button.onclick=async()=>{
    const index=Number(button.dataset.car),spec=garage[index];
    if(!spec||life.heldCar(index))return;
    if(!fleetReady(spec.style)&&['range','g63','car','bus'].includes(spec.style)){
      const label=button.innerHTML;
      button.disabled=true;button.textContent='Loading '+spec.name+'…';
      try{await loadFleet(spec.style)}
      catch{get('serviceInfo').textContent='Could not load '+spec.name+'. Select it to retry.';return}
      finally{button.disabled=false;button.innerHTML=label}
      if(!garageDialog.open||garage[index]!==spec)return;
    }
    setCar(index);
    garageDialog.close();
    reset(false,Boolean(marinaJob.step),marinaJob.step!=='done');
  };
}
get('visitMarina').onclick=()=>{streetMap.close();if(!save.completed)reset(false,true,true);else reset(true);};
function visitWaterfront(ikoyi,vi=false,mainland=false,airport=false){
  if(fare)return;
  if(life.duty||boarding||crossing||desk.pending||mode==='chase')return;
  streetMap.close();
  if(travel!=='car'||marinaJob.step||mode!=='free'||(airport&&borrowed))reset();
  const [x,z,heading]=airport?[-690,557,0]:mainland?[-384,580,Math.PI/2]:vi?[-121,580,-Math.PI/2]:ikoyi?[-232,434,-Math.PI/2]:[linkX-3,228,Math.PI];
  if(!carCanMove(player,currentSpec().style,x,z,heading))return boardingHint('Bridge approach occupied');
  player.position.set(x,groundHeight(x,z),z);
  yaw=heading;v.set(0,0,0);lookYaw=lookPitch=steer=0;settleCar();
  followTargets();cameraPosition.copy(cameraOffset);cameraAim.copy(aim);
  linkStage=airport||mainland||vi||ikoyi||life.linkPaid?0:1;completion=null;
};
get('visitFlight').onclick=()=>{
  if(fare||life.duty||boarding||crossing||desk.pending||mode==='chase')return;
  streetMap.close();visitStop(true);
  const deskSpot=addresses[nextService(life.passenger)?.i??0];
  player.position.set(deskSpot.x,.55,deskSpot.z);
  yaw=-Math.PI/2;player.rotation.set(0,yaw,0);
  followTargets();cameraPosition.copy(cameraOffset);cameraAim.copy(aim);
  district.interact(deskSpot);
};
get('visitIkeja').onclick=()=>visitWaterfront(false,false,false,true);
get('visitMainland').onclick=()=>visitWaterfront(false,false,true);
get('visitVI').onclick=()=>visitWaterfront(false,true);
get('visitLink').onclick=()=>visitWaterfront(false);
get('visitIkoyi').onclick=()=>visitWaterfront(true);
get('visitMotor').hidden=!works;
get('visitMotor').onclick=()=>{
  streetMap.close();
  if(mode==='chase'||desk.pending||life.duty||boarding||crossing||borrowed)return boardingHint('Finish your current drive first');
  const start=broadPoint(spawn,2,-11.3);
  if(travel!=='car'||marinaJob.step)broadStreet();
  if(!carCanMove(player,currentSpec().style,start.x,start.z,spawn.yaw))return boardingHint('Approach blocked · Try again shortly');
  player.position.copy(start);v.set(0,0,0);yaw=spawn.yaw;lookYaw=lookPitch=steer=0;
  settleCar();followTargets();cameraPosition.copy(cameraOffset);cameraAim.copy(aim);
  boardingHint('Lagoon Energy ahead · Workshop beyond the pumps');
};
for(const p of projects)get(p.id).onclick=()=>{
  if(!canRespond()||flood.active||brigade.active)return;
  streetMap.close();reset(true);district.clearAddress();
  player.position.set(p.x,.55,p.z-1.96);yaw=Math.PI;
  player.rotation.y=yaw;
  growth.update(0,worldTime,compactView());
  followTargets();cameraPosition.copy(cameraOffset);cameraAim.copy(aim);
};
get('visitBroad').onclick=()=>{streetMap.close();broadStreet();};
get('visitHarbour').onclick=()=>{streetMap.close();reset(true);openLookout();};
get('visitMotorbike').onclick=()=>{streetMap.close();reset(true);visitMotorbikeParking();};
let lastViewTap=null;
stage.addEventListener('contextmenu',event=>event.preventDefault());
stage.addEventListener('pointerdown',event=>{
  if(divisionView||!active||orbitDrag||clockDialog.open||controlsPaused())return;
  if(photoMode||event.button===2||event.pointerType==='touch') {
    orbitDrag={pointer:event.pointerId,x:event.clientX,y:event.clientY,distance:0,start:event.timeStamp};
    stage.setPointerCapture(event.pointerId);
    event.preventDefault();
  } else if(event.button===0) fire();
});
stage.addEventListener('pointermove',event=>{
  if(!orbitDrag||event.pointerId!==orbitDrag.pointer) return;
  orbitDrag.distance+=Math.hypot(orbitDrag.x-event.clientX,orbitDrag.y-event.clientY);
  lookYaw=normalize(lookYaw+(orbitDrag.x-event.clientX)*(event.pointerType==='touch'?.008:.0054));
  lookPitch=T.MathUtils.clamp(lookPitch+(orbitDrag.y-event.clientY)*.005,-.77,.32);
  if(driverCamera&&canDriveView()){
    lookYaw=T.MathUtils.clamp(lookYaw,-1.17,1.17);lookPitch=T.MathUtils.clamp(lookPitch,-.44,.45);
  }
  orbitDrag.x=event.clientX;
  orbitDrag.y=event.clientY;
});
for(const type of ['pointerup','pointercancel','lostpointercapture']) stage.addEventListener(type,event=>{
  if(orbitDrag?.pointer!==event.pointerId)return;
  // Touch browsers do not consistently synthesize dblclick after pointer capture.
  if(type==='pointerup'&&event.pointerType==='touch'&&orbitDrag.distance<10&&event.timeStamp-orbitDrag.start<300){
    const {clientX:x,clientY:y,timeStamp:time}=event;
    if(lastViewTap&&time-lastViewTap.time<350&&Math.hypot(x-lastViewTap.x,y-lastViewTap.y)<40){
      lookYaw=lookPitch=0;zoom=1;lastViewTap=null;
    }else lastViewTap={x,y,time};
  }else lastViewTap=null;
  orbitDrag=null;
});
stage.addEventListener('wheel',event=>{
  if(!active) return;
  event.preventDefault();
  zoom=T.MathUtils.clamp(zoom+Math.sign(event.deltaY)*.095,photoMode?.55:.75,photoMode?2.3:1.55);
},{passive:false});
stage.addEventListener('dblclick',()=>{lookYaw=lookPitch=0;zoom=1;});
function completedJob(name,result){
  completion={name,result,until:worldTime+4.5};
  speech.hidden=true;offer.hidden=true;
}
function startDispatchHere(){
  if(!parked.visible||parked.position.distanceTo(trial.car)>8){
    parked.position.copy(trial.car);parked.rotation.y=trial.yaw;
    parked.add(homeCar);parked.visible=true;
  }
  trial.group.visible=true;
  marinaJob.start(true);showMarinaObjective();
}
function broadStreet(){
  afterRain=true;
  applyGraphics();
  if(!life.profile(0).fares&&!life.profile(1).fares){
    Object.assign(weather,{mode:'dry',rain:0,wetness:1});
    refreshWeatherButtons();
  }
  reset();
}
function resumeJourney(){
  if(save.completed&&(life.air.active||life.story.active&&life.district.orders))return visitStop(true);
  switch(chapter()){
    case 'dispatch':reset(false,true,true);break;
    case 'market':visitStop(save.quay||!!life.district.order);break;
    case 'cloth':broadStreet();break;
    case 'ride':reset(true);openLookout();break;
    default:if(life.district.order)visitStop(true);else reset();
  }
}
function enterCity(){
  const field=get('playerName'),name=playerName(field.value);
  if(!name){
    field.setCustomValidity('Enter your name to play.');
    field.reportValidity();return;
  }
  if(active||turnPhone.open)return;
  field.blur();
  launchFull();
  save.playerName=name;
  quay.decorate(life.story,name);quay.setFlat(life.air);
  avatar.removeFromParent();
  avatar=save.lead===1?tare??originalAvatar:originalAvatar;
  recogniseLead();
  changeOutfit(life.profile(driverId()).outfit);
  applyGraphics();
  quay.setSuite(life.district.suite,life.district.bank.holds.suite);
  if(life.custody)reset(true);
  else if(life.incident){
    visitStop(true);
    const s=[...quay.commerce.stores.values()].find(s=>s.site.id===life.incident.id);
    player.position.set(centerX+s.site.x,quayHeight,shoreZ+(s.till<30?18.5:38.5));
    quay.update(0,worldTime,save.minute,player.position);
    startReport(s,true);
    followTargets();cameraPosition.copy(cameraOffset);cameraAim.copy(aim);
  }else if(life.district.suite.spawn&&!life.district.order&&save.completed)visitStop(true,'suite');
  else if(life.air.spawn&&!life.district.order&&save.completed)visitStop(true,true);
  else resumeJourney();
  if(life.district.career.job?.shift)district.resumeShift();
  persist();
  intro.close();active=true;
  hud();audioOn();
  if(life.custody)showCustody(true);
}
get('welcome').onsubmit=e=>{e.preventDefault();enterCity();};
function visitStop(market,home=false){
  const pin=district.pin;
  reset(true);
  if(pin)district.restorePin(pin);
  const spot=home==='suite'?stops.suiteBed:home?stops.inside:market?stops.market:stops.marina;
  player.position.set(spot.x,quayHeight,spot.z);
  yaw=Math.PI;player.rotation.set(0,yaw,0);
  quay.update(0,worldTime,save.minute,player.position);
  followTargets();cameraPosition.copy(cameraOffset);cameraAim.copy(aim);
}
for(const [id,k] of [['workQuay','quay'],['workRoad','road']])get(id).onclick=()=>{
  if(!canRespond()||brigade.active||flood.active||orders[k]<0)return;
  streetMap.close();
  if(k==='quay'){
    visitStop(true);
    player.position.set(centerX+6.42,quayHeight,shoreZ+14.05);
    yaw=-1.39;
  }else{
    reset(true);
    const road=repairs.road;
    const point=[6.4,7,7.6,8.1,8.7].map(x=>road.point(x,4.4)).find(p=>footSpaceIsFree(p.x,p.z,0));
    if(!point)return broadStreet();
    player.position.set(point.x,0,point.z);yaw=road.yaw+.59;
  }
  player.rotation.y=yaw;followTargets();cameraPosition.copy(cameraOffset);cameraAim.copy(aim);
  dispatchNotice(jobStatus(k),3.5);
};
get('respondFlood').onclick=()=>{
  if(jobOpen('quay'))return;
  if(!canRespond()||brigade.active||flood.active)return;
  streetMap.close();visitStop(true);
  nextFire=390;
  flood.begin(true);
};
get('respondFire').onclick=()=>{
  if(!canRespond()||brigade.active||flood.active)return;
  streetMap.close();visitStop(true);
  nextFire=390;
  brigade.alertShop(venues[0]);
};
get('visitQuay').onclick=()=>{streetMap.close();visitStop(false);};
intro.addEventListener('cancel',e=>e.preventDefault());
let savedView;
let noticeTimer,lastPhoto='';
function photoNotice(message) {
  const notice=get('photoNotice');
  clearTimeout(noticeTimer);
  notice.textContent=message;
  notice.hidden=!message;
  if(message) noticeTimer=setTimeout(()=>notice.hidden=true,3200);
}
function subjectIndex(){
  return postcardSubject({travel,portrait:closePortrait,tare:avatar===tare,
    officeDistance:player.position.distanceTo(trial.start),
    streetDistance:Math.hypot(player.position.x-spawn.x,player.position.z-spawn.z)});
}
get('openAlbum').onclick=()=>{
  get('assignment').textContent=album.payout?'Assignment complete. You earned ₦500.':"Save all three shots to earn ₦500. Drag to move the camera. Your album stays in this browser.";
  const grid=get('postcards');
  grid.replaceChildren();
  postcardSubjects.forEach(([title,hint],i)=>{
    const card=document.createElement('figure');
    const cover=document.createElement(album.cards[i]?'img':'i');
    if(album.cards[i]) {cover.src=album.cards[i]; cover.alt=title;}
    else cover.textContent='0'+(i+1);
    const caption=document.createElement('figcaption');
    const label=document.createElement('b');
    label.textContent=title;
    caption.append(label,album.cards[i]?'Collected':hint);
    card.append(cover,caption);
    grid.append(card);
  });
  get('album').showModal();
};
get('closeAlbum').onclick=()=>get('album').close();
function setPhotoView(portrait) {
  lastPhoto='';
  closePortrait=portrait&&travel==='foot';
  const afloat=travel==='boat'||travel==='jetski';
  lookYaw=closePortrait?Math.PI-.39:afloat?-1.32:.68;
  lookPitch=closePortrait?-.025:afloat?-.255:-.12;
  zoom=1;
  get('portraitView').hidden=travel!=='foot';
  const index=subjectIndex();
  photoNotice(index>=0&&!album.cards[index]?'Save for your album · '+postcardSubjects[index][0]:'');
}
function togglePhoto() {
  if(boarding)return;
  if(!active||document.querySelector('dialog[open]')) return;
  photoMode=!photoMode;
  document.body.classList.toggle('photograph',photoMode);
  get('photoTools').hidden=!photoMode;
  keys.clear();
  touchKeys.clear();
  requestedJump=requestedRoll=false;
  orbitDrag=null;
  if(photoMode) {
    savedView={lookYaw,lookPitch,zoom};
    setPhotoView(true);
  } else {
    photoNotice('');
    ({lookYaw,lookPitch,zoom}=savedView);
    closePortrait=false;
    renderView.release();
  }
  applyGraphics();
}
get('photoButton').onclick=togglePhoto;
get('endPhoto').onclick=togglePhoto;
get('portraitView').onclick=()=>setPhotoView(true);
get('cycleView').onclick=()=>setPhotoView(false);
get('savePhoto').onclick=()=>{
  renderView(closePortrait,cameraAim);
  const index=subjectIndex();
  if(index>=0) {
    const thumb=document.createElement('canvas');
    thumb.width=360;
    thumb.height=Math.min(640,Math.round(thumb.width/camera.aspect));
    thumb.getContext('2d').drawImage(renderer.domElement,0,0,thumb.width,thumb.height);
    const {earned,saved}=album.capture(index,thumb.toDataURL('image/jpeg',.86));
    const status=earned?'Assignment complete · +₦500':'Postcard saved · '+album.count+' / 3';
    photoNotice(saved?status:status+' · This session only');
  } else photoNotice('Photo captured');
  renderer.domElement.toBlob(blob=>{
    if(!blob) return;
    const download=document.createElement('a');
    download.href=URL.createObjectURL(blob);
    download.download='Lagos Run - '+clockText(save.minute).replace(':','-')+'.png';
    download.click();
    setTimeout(()=>URL.revokeObjectURL(download.href),30000);
  });
};
const movesByKey={Digit5:'spar',KeyN:'grab',Digit4:'style',KeyK:'jab',KeyO:'dodge',KeyY:'reload',KeyQ:'fire'};
const driveKeys = new Set(['Digit6','KeyU',...Object.keys(movesByKey),'KeyH','KeyJ','KeyM','KeyG','KeyF','KeyE','KeyP','KeyT','KeyV','ShiftLeft','ShiftRight','KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space','KeyR','KeyX','KeyZ','KeyC','KeyL']);
if(impactTrial)driveKeys.add('KeyN');
addEventListener('keydown',e=>{
  if(divisionView){
    if(controlsPaused())return;
    e.preventDefault();
    if(!e.repeat&&e.code==='KeyE')stationAction();
    else if(e.code==='Escape')leaveDivision();
    else keys.add(e.code);
    return;
  }
  if(custodyView){
    if(e.code==='KeyB'&&!e.repeat)discharge(true);
    return;
  }
  if(intro.open||!active||controls.open||controlsPaused())return;
  if(crossing?.flight){
    e.preventDefault();
    if(!e.repeat)pilot.action(e.code,true,e.code);
    return;
  }
  if((e.key==='?'||(e.code==='KeyH'&&travel!=='car'))&&!photoMode&&!document.querySelector('dialog[open]')){
    keys.clear();touchKeys.clear();controls.showModal();return;
  }
  if(district.dialog.open){
    if(!e.repeat){
      if(['KeyI','KeyE','Escape'].includes(e.code))district.dialog.close();
      if(!district.dialog.classList.contains('banking')&&!district.dialog.classList.contains('career')&&/^Digit[1-9]$/.test(e.code))get('islandContent').querySelectorAll('button')[Number(e.code.slice(-1))-1]?.click();
    }
    if(e.code==='Escape')e.preventDefault();
    return;
  }
  if(crossing&&e.code!=='KeyR')return;
  if(e.code==='KeyI'&&!e.repeat){get('islandButton').click();return;}
  if((e.code==='KeyB'||(photoMode&&e.code==='Escape'))&&!e.repeat) {
    togglePhoto();
    return;
  }
  if(photoMode||get('display').open||boarding&&e.code!=='KeyR') return;
  if(!e.repeat&&!speech.hidden&&!chatChoices.hidden&&!document.querySelector('dialog[open]')){
    if(e.code==='Digit2')return checkIn.click();
    if(e.code==='Digit3')return askAround.click();
  }
  if(!e.repeat&&e.code==='Digit1'&&!speech.hidden&&!waterSale.hidden&&!document.querySelector('dialog[open]'))return waterSale.click();
  if(!e.repeat&&!speech.hidden&&!offer.hidden&&!clockDialog.open&&!pairing.open&&!streetMap.open&&!garageDialog.open){
    if(e.code==='Digit1')return propose('ride');
    if(e.code==='Digit2')return propose('express');
  }
  if (!driveKeys.has(e.code) || intro.open || pairing.open || clockDialog.open) return;
  if(e.code==='KeyJ'&&!e.repeat){switchRadio();return;}
  if(e.code==='KeyT'&&!e.repeat) { clockButton.click(); return; }
  if(e.code==='KeyV'){if(!e.repeat)changeView();return;}
  if(e.code==='KeyG' && !e.repeat) {
    openGarage();
    return;
  }
  if(garageDialog.open) return;
  if(e.code==='KeyM' && !e.repeat) {
    e.preventDefault();
    if(streetMap.open) streetMap.close();
    else openStreetMap();
    return;
  }
  if(streetMap.open) return;
  e.preventDefault();
  keys.add(e.code);
  if(!e.repeat&&e.code==='KeyH')hornTap=true;
  if(e.repeat) return;
  if(impactTrial&&e.code==='KeyN'&&!marinaJob.step&&!courseRide){
    const panel=panels[0];
    panel.setSurface(trialWalls[(trialWalls.indexOf(panel.kind)+1)%trialWalls.length]);
    reset();
    return;
  }
  if(e.code==='KeyR')retryCheckpoint();
  if(e.code==='KeyF') exchangeVehicle();
  if(e.code==='KeyE') talk();
  if(movesByKey[e.code])command(movesByKey[e.code]);
  if(e.code==='KeyP' && mode!=='caught') chase();
  if(travel==='foot') {
    if(e.code==='Space') requestedJump=true;
    if(e.code==='KeyC') requestedRoll=true;
    if(e.code==='KeyZ') switchStance();
    if(e.code==='KeyL') toggleProne();
    if(e.code==='KeyX') {
      setCrouch(false);
      footMode=footMode==='walk'?'run':'walk';
    }
  }
});
addEventListener('keyup',e=>{keys.delete(e.code);if(crossing?.flight)pilot.action(e.code,false,e.code);});
const touchMenu=get('touchMenu'),pad=get('cityTouch');
const displayDialog=get('display');
const controlsPaused=()=>graphicsLost||fatal||turnPhone.open||touchMenu.open||displayDialog.open||document.hidden;
get('touchFight').onclick=()=>{
  if(!canTouch()||travel!=='foot')return;
  if(!fightPad&&(onFloor()||crouching)){setCrouch(false);return;}
  fightPad=!fightPad;
  hud();
};
const canTouch=()=>active&&!photoMode&&!boarding&&!crossing&&!document.hidden&&!document.querySelector('dialog[open]');
const stick=bindStick(get('moveStick'),canTouch,()=>travel!=='foot');
function releaseControls(){
  if(crossing?.flight)pilot.clear();
  hornTap=false;keys.clear();stick.reset();orbitDrag=lastViewTap=null;
  requestedJump=requestedRoll=false;
  touchKeys.clear();
  for(const button of pad.querySelectorAll('[data-key]'))button.setAttribute('aria-pressed','false');
  phone=blank;lastPhone=0;
}
function onInterruption(){
  releaseControls();
  if(controlsPaused())audioContext?.suspend().catch(()=>{});
  else if(active)audioContext?.resume().catch(()=>{});
}
addEventListener('blur',releaseControls);
addEventListener('pagehide',releaseControls);
document.addEventListener('visibilitychange',()=>{
  if(document.hidden&&active)persist();
  onInterruption();
});
const modalWatch=new MutationObserver(changes=>{
  if(changes.some(c=>c.target===turnPhone||c.target===touchMenu||c.target===displayDialog))onInterruption();
  else if(changes.some(c=>c.target.open))releaseControls();
});
for(const dialog of document.querySelectorAll('dialog'))modalWatch.observe(dialog,{attributes:true,attributeFilter:['open']});

function retryCheckpoint(){
  if(custodyView)return;
  if(desk.pending&&mode!=='chase')return boardingHint('Police report in progress');
  if(mode==='chase')return endPursuit(true);
  if(!boarding&&(courseRide||courseResult==='missed'||player.position.y>5&&cycling?.surface(player.position.x,player.position.z)!=null))openLookout();
  else if(impactTrial||trafficTrial||life.duty)reset();
  else resumeJourney();
}
get('touchPause').onclick=()=>{
  if(!active||photoMode)return;
  for(const button of touchMenu.querySelectorAll('[data-open]')){
    button.disabled=(crossing||boarding)&&['clockButton','garageButton','mapButton','photoButton'].includes(button.dataset.open);
  }
  get('touchRetry').textContent=mode==='chase'?'Surrender · ₦'+Math.min(life.cash,25*heat):'Return to checkpoint';
  get('touchFull').textContent=document.fullscreenElement?'Exit full screen':'Full screen';
  get('touchCockpit').hidden=!canDriveView();
  get('touchCockpit').textContent=driverCamera?'Chase view':'Driver view';
  touchMenu.showModal();
};
get('closePause').onclick=()=>touchMenu.close();
for(const button of touchMenu.querySelectorAll('[data-open]')){
  button.onclick=()=>{touchMenu.close();get(button.dataset.open).click();};
}
get('touchCockpit').onclick=()=>{changeView();touchMenu.close()};
get('touchCenter').onclick=()=>{lookYaw=lookPitch=0;zoom=1;touchMenu.close();};
get('touchRadio').onclick=()=>{touchMenu.close();switchRadio();};
get('touchRetry').onclick=()=>{touchMenu.close();retryCheckpoint();};
get('touchFull').hidden=!document.fullscreenEnabled;
get('touchFull').onclick=async()=>{
  touchMenu.close();
  try{
    await toggleFull();
  }catch{boardingHint('Full screen unavailable in this browser');}
};
for(const button of get('cityTouch').querySelectorAll('[data-key]')) {
  button.addEventListener('pointerdown',event=>{
    event.preventDefault();
    if(!canTouch())return;
    button.setPointerCapture(event.pointerId);
    touchKeys.set(event.pointerId,button.dataset.key);
    if(movesByKey[button.dataset.key])command(movesByKey[button.dataset.key]);
    if(button.dataset.key==='KeyH')hornTap=true;
    if(travel==='foot') {
      if(button.dataset.key==='Space') requestedJump=true;
      if(button.dataset.key==='KeyC') requestedRoll=true;
    }
    button.setAttribute('aria-pressed','true');
  });
  const release=event=>{
    touchKeys.delete(event.pointerId);
    if(![...touchKeys.values()].includes(button.dataset.key)) button.setAttribute('aria-pressed','false');
  };
  for(const type of ['pointerup','pointercancel','lostpointercapture']) button.addEventListener(type,release);
}
get('touchUse').onclick=()=>exchangeVehicle();
get('touchTalk').onclick=()=>talk();
const normalize = angle => Math.atan2(Math.sin(angle),Math.cos(angle));
function clearLine(a,b) {
  const distance=a.distanceTo(b);
  const stepCount=Math.ceil(distance/1.15);
  for(let step=1;step<=stepCount;step++) {
    const t=step/stepCount;
    if(blocked(T.MathUtils.lerp(a.x,b.x,t),T.MathUtils.lerp(a.z,b.z,t),.72)) return false;
  }
  return true;
}
function advancePatrol(unit,dt,goal) {
  const wear=crashes.state(unit.car);
  if(engineFailed(wear)){unit.actualSpeed=0;unit.car.userData.driveArt(dt,0,0,1);return}
  const pos=unit.car.position;
  const distance=pos.distanceTo(goal);
  unit.wait-=dt;
  if(unit.wait<=0) {
    const direct=distance<105 && clearLine(pos,goal);
    if(direct) unit.route=[];
    else {
      const target=nearestNode(goal.x,goal.z),current=nearestNode(pos.x,pos.z);
      unit.route=pathBetween(current,target);
      if(unit.route.length>1) {
        const next=nodes[unit.route[1]],dx=next[0]-pos.x,dz=next[1]-pos.z;
        const facing=(-Math.sin(unit.yaw)*dx-Math.cos(unit.yaw)*dz);
        if(facing>=0 && Math.hypot(dx,dz)<17 && clearLine(pos,new T.Vector3(next[0],0,next[1]))) unit.route.shift();
      }
    }
    unit.wait=.47;
  }
  while(unit.route.length && Math.hypot(nodes[unit.route[0]][0]-pos.x,nodes[unit.route[0]][1]-pos.z)<2.35) unit.route.shift();
  const target=unit.route.length?nodes[unit.route[0]]:[goal.x,goal.z];
  const desired=Math.atan2(pos.x-target[0],pos.z-target[1]);
  const difference=normalize(desired-unit.yaw);
  const heading=unit.yaw+difference*Math.min(1,dt*5.9);
  const canMove=(x,z)=>carCanMove(unit.car,'police',x,z,unit.yaw,true);
  if(carCanMove(unit.car,'police',pos.x,pos.z,heading)) unit.yaw=heading;
  const cruising=Math.min(18+heat*2,10+distance*.29)*roadPower(wear);
  const cornerSpeed=1-.80*Math.min(1,Math.abs(difference)/1.7);
  const stopping=unit===blockade?.unit?1.2:2.55;
  const desiredSpeed=cruising*cornerSpeed*(unit.route.length?1:T.MathUtils.clamp((distance-stopping)*.37,0,1));
  const speed=unit.braking?Math.min(desiredSpeed,Math.max(0,(unit.actualSpeed||0)-13*dt)):desiredSpeed;
  const old=pos.clone();
  moveWithCollision(pos,-Math.sin(unit.yaw)*speed*dt,-Math.cos(unit.yaw)*speed*dt,canMove);
  const velocity={x:(pos.x-old.x)/dt,z:(pos.z-old.z)/dt};
  strikePeople(vehicleFootprint(pos.x,pos.z,unit.yaw,'police'),velocity,'police',pos.y,unit.car);
  unit.actualSpeed=Math.hypot(velocity.x,velocity.z);
  pos.y=groundHeight(pos.x,pos.z);
  unit.car.rotation.y=unit.yaw;
  unit.car.userData.driveArt(dt,unit.actualSpeed);
}
const engineFailed=wear=>wear?.engine>=1||wear?.damage>=1;
function roadPower(wear){
  return wear?Math.max(.1,1-.72*wear.engine-.18*(wear.drag??0)):1;
}
const springs={pitch:0,roll:0,dp:0,dr:0,lift:0,dy:0,grade:0,bank:0};
function settleCar(){
  if(travel==='car')player.position.y=groundHeight(player.position.x,player.position.z);
  springs.lift=springs.dy=springs.grade=springs.bank=0;
  springs.pitch=springs.roll=springs.dp=springs.dr=0;
  crashes.poseHubs(carModel,crashes.state(carModel));
  if(travel==='car')player.rotation.set(0,yaw,0,'YXZ');
}
function drive(dt,gas,brake,input,hand,poseDT=dt) {
  const pos=player.position;
  const isBoat=travel==='boat'||travel==='jetski';
  const spec=currentSpec();
  const damage=crashes.state(isBoat?vessel.model:carModel);
  const own=!isBoat&&!borrowed?life.car(carIndex):null;
  if(own)life.consume(carIndex,v.length()*dt,gas);
  const motor=1-.86*(damage?.engine??0);
  const limit=isBoat?vessel.top/3.6:spec.top*.44704;
  if(damage){
    input=clamp(input+damage.pull,-1,1);
    if(longitudinalSpeed()>limit*motor)gas=0;
  }
  function longitudinalSpeed(){return -Math.sin(yaw)*v.x-Math.cos(yaw)*v.z;}
  forward.set(-Math.sin(yaw),0,-Math.cos(yaw));
  right.set(Math.cos(yaw),0,-Math.sin(yaw));
  let longitudinal=v.dot(forward);
  const lateral=v.dot(right);
  const initial=longitudinal,initialYaw=yaw;
  const grip=isBoat?null:damagedGrip(roadResponse(weather.wetness),damage);
  const roughness=isBoat?0:Math.max(0,-repairs.dip(pos.x,pos.z));
  if(roughness){
    longitudinal/=1+dt*roughness*6;
    grip.traction*=1-roughness*3;
    grip.lateralGrip*=1-roughness*4;
  }
  const depth=isBoat?0:flood.streetDepth(pos);
  if(depth>0){
    longitudinal=waterDrag(longitudinal,depth,dt);
    grip.traction*=1-depth*1.8;
    grip.lateralGrip*=1-depth*2;
    grip.braking*=1-depth*1.7;
  }
  if(!isBoat&&damage?.tyres){
    input=clamp(input+damage.bias*(1+.5*brake),-1,1);
    const loss=damage.drag*(1+.07*Math.abs(longitudinal))*dt;
    longitudinal=Math.sign(longitudinal)*Math.max(0,Math.abs(longitudinal)-loss);
  }
  if(isBoat) {
    if(engineFailed(damage)){gas=0;brake=0}
    const accel=(travel==='jetski'?7.1:4.2)*gas*motor;
    const braking=brake*(longitudinal>1?5.2:6);
    const coast=(travel==='jetski'?.37:.50)*(1-gas)*longitudinal;
    longitudinal=T.MathUtils.clamp(longitudinal+(accel-braking-coast-hand*1.20*longitudinal)*dt,-7,limit);
  } else if(engineFailed(damage)||own?.fuel===0){
    // Coasting and braking remain possible but neither forward nor
    // reverse input can create thrust after the powertrain fails.
    const loss=(.54+Math.abs(longitudinal)*.3+brake*10.2*grip.braking+hand*8)*dt;
    longitudinal=Math.sign(longitudinal)*Math.max(0,Math.abs(longitudinal)-loss);
  } else {
    longitudinal=stepCarSpeed(longitudinal,dt,gas,brake,hand,engineAcceleration(spec,longitudinal)*motor*(own?.tuned?1.16:1),limit,grip);
  }
  if(!gas&&!brake&&Math.abs(longitudinal)<.075) longitudinal=0;
  steer=T.MathUtils.damp(steer,input,19,dt);
  const turn=isBoat?(travel==='jetski'?1.62:1.02):spec.steer*grip.cornering;
  spin*=Math.exp(-3.85*dt);
  const heading=yaw+(isBoat?0:spin*dt)-steer*Math.sign(longitudinal)*Math.min(Math.abs(longitudinal)/4.5,1)*turn/(1+Math.abs(longitudinal)*.026)*dt;
  const clear=(x,z,angle)=>isBoat?hullCanMove(vessel,x,z,angle):carCanMove(player,spec.style,x,z,angle,true);
  if(heading!==yaw&&clear(pos.x,pos.z,heading)) yaw=heading;
  forward.set(-Math.sin(yaw),0,-Math.cos(yaw));
  right.set(Math.cos(yaw),0,-Math.sin(yaw));
  const lateralGrip=(hand?1.65:7.5)*(grip?.lateralGrip??1);
  const slip=(hand?1.02:.15)*(grip?.slip??1);
  v.copy(forward).multiplyScalar(longitudinal)
    .addScaledVector(right,lateral*Math.exp(-lateralGrip*dt)+steer*longitudinal*slip*dt);
  driveSweep(dt,isBoat?vessel.style:spec.style,isBoat);
  let swell=null;
  if(isBoat){
    if(!vessel.shore||vessel.shore.distanceToSquared(pos)>25){
      vessel.shore=pos.clone();vessel.cover=0;
      for(const r of [8,20,40]){
        const dx=pos.x+r*.82,dz=pos.z+r*.57;
        if(!inWater(dx,dz)||onBridge(dx,dz))vessel.cover+=1/3;
      }
    }
    vessel.shelter=T.MathUtils.damp(vessel.shelter??vessel.cover,vessel.cover,2,dt);
    swell=boatMotion(pos.x,pos.z,yaw,worldTime,weather.rain,longitudinal,vessel.shelter);
  }
  pos.y=isBoat?.064+swell.heave:groundHeight(pos.x,pos.z);
  if(!isBoat&&spec.style==='supra')placeCoupe(carModel,pos.y);
  if(!isBoat) carModel.userData.driveArt(dt,v.dot(forward),steer,brake,hand);
  if(isBoat) {
    vessel.model.userData.animateWake(worldTime,Math.max(0,v.dot(forward)),.048-pos.y);
    vessel.model.userData.turnControls(steer);
    if(poseDT)riderPose(avatar,travel,1,-1,vessel.model,steer);
  }else{
    inertia=T.MathUtils.damp(inertia,clamp((v.dot(forward)-longitudinal)*.07+brake*.42-gas*.12,-.6,1),9,dt);
    if(poseDT)riderPose(avatar,spec.style,1,-1,carModel,steer,0,false,inertia);
    if(poseDT&&bisi?.riding)riderPose(bisi.avatar,spec.style,1,1,carModel,steer,0,true,inertia);
  }
  if(isBoat){
    player.rotation.set(swell.pitch,yaw,swell.roll-steer*Math.min(Math.abs(longitudinal)*.003,.11),'YXZ');
  }else{
    const speed=v.dot(forward);
    const tall=['range','g63','bus'].includes(spec.style);
    if(dt>0)suspensionStep(springs,dt,(speed-initial)/dt,-initial*normalize(yaw-initialYaw)/dt,tall);
    rideStep(springs,dt,carModel.userData.axles,pos,yaw,repairedHeight,tall);
    pos.y+=springs.lift;
    const pitch=springs.pitch+springs.grade,roll=springs.roll+springs.bank;
    player.rotation.set(pitch,yaw,roll,'YXZ');
    crashes.poseHubs(carModel,damage,pitch,roll,springs.lift);
    crashes.trails(carModel,pos,yaw,speed,lateral,hand,weather.wetness,dt);
  }
}
let lastBreath=0;
function breathing(body){
  const previous=lastBreath;
  lastBreath=body.phase;
  const inhale=previous>body.phase;
  if(!inhale&&!(previous<.39&&body.phase>=.39))return;
  if(body.effort<.39||!audioContext||audioContext.state!=='running'||!soleNoise)return;
  const ctx=audioContext,at=ctx.currentTime;
  const length=(inhale?.32:.49)/(.24+.52*body.effort);
  const noise=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
  noise.buffer=soleNoise;noise.loop=true;noise.playbackRate.value=.86+body.effort*.25;
  filter.type='bandpass';filter.Q.value=.82;
  filter.frequency.setValueAtTime(inhale?1080:760,at);
  filter.frequency.exponentialRampToValueAtTime(inhale?1560:410,at+length);
  gain.gain.setValueAtTime(.00001,at);
  gain.gain.linearRampToValueAtTime((body.effort-.38)*(inhale?.066:.097),at+length*.23);
  gain.gain.exponentialRampToValueAtTime(.00001,at+length);
  noise.connect(filter).connect(gain).connect(ctx.destination);noise.start(at);noise.stop(at+length);
}
function ensureNoise(ctx){
  if(!soleNoise) {
    soleNoise=ctx.createBuffer(1,Math.ceil(ctx.sampleRate*.22),ctx.sampleRate);
    const samples=soleNoise.getChannelData(0);
    for(let i=0;i<samples.length;i++) samples[i]=Math.random()*2-1;
  }
}

// Use foot plants from the baked gait.
function footContact(speed,landing=false) {
  tracking.contact(speed,landing);
  if(!audioContext||audioContext.state!=='running') return;
  const ctx=audioContext;
  const {x,z}=player.position;
  const room=quay.indoor(x,z);
  const rug=room&&quay.shops.rooms.some(q=>Math.abs(x-centerX-q.x)<.82&&Math.abs(z-shoreZ-q.z-2.67)<1.64);
  const wood=office?.supports(x,z)||room&&!quay.inMart(x,z);
  ensureNoise(ctx);
  const at=ctx.currentTime;
  const strength=landing?.37:crouching?.041:.083+.024*speed;
  for(const [cutoff,level,duration] of [[wood?188:117,rug?.56:1,.14],[room?(rug?670:wood?1530:2210):weather.wetness>.4?2850:1420,rug?.048:.135,.072]]) {
    const noise=ctx.createBufferSource(),filter=ctx.createBiquadFilter(),gain=ctx.createGain();
    noise.buffer=soleNoise;
    filter.type='bandpass';
    filter.frequency.value=cutoff*(.91+.18*Math.random());
    filter.Q.value=wood?1.55:.68;
    gain.gain.setValueAtTime(.0001,at);
    gain.gain.exponentialRampToValueAtTime(strength*level,at+.006);
    gain.gain.exponentialRampToValueAtTime(.0001,at+duration);
    noise.connect(filter).connect(gain).connect(ctx.destination);
    noise.start(at);
    noise.stop(at+duration);
  }
}
function resetFootMotion() {
  if(leadFall.reacting)reactions.cancel(leadFall);
  setCrouch(false);
  downTime=clearanceHint=loadTime=loadDuration=0;
  leaping=false;
  lastStep=null;
  walkTurn=0;
  walkSpeed=0;
  jumpTime=0;
  landTime=landDuration;
  rollTime=rollDuration;
  rollLength=0;
  requestedJump=requestedRoll=handWasDown=rollWasDown=false;
}
function walk(dt,gas,brake,input,hand,poseDT=dt) {
  const pos=player.position;
  if(leadFall.reacting){requestedJump=requestedRoll=false;return}
  const health=condition(avatar);
  const lastSpeed=v.length();
  const analog=stick.amount;
  const sprint=(heldKey('ShiftLeft')||heldKey('ShiftRight')||analog>.83&&!crouching&&!onFloor())&&!winded&&health.trip<=0;
  const rollDown=heldKey('KeyC');
  let jump=requestedJump||(hand&&!handWasDown);
  let roll=requestedRoll||(rollDown&&!rollWasDown);
  requestedJump=requestedRoll=false;
  handWasDown=Boolean(hand);
  rollWasDown=rollDown;
  if(hands.move||hands.stun)jump=roll=false;
  const depth=flood.depth(pos);
  if(health.trip>0||depth>.19)jump=roll=false;
  if(onFloor()&&(jump||roll||sprint)) {
    if(prone) setCrouch(false);
    if(jump||roll) queuedMove=roll?'Roll':'Jump';
    jump=roll=false;
  }
  downTime=T.MathUtils.clamp(downTime+(prone?dt:-dt),0,downDuration);
  const crawling=downTime===downDuration;
  const changing=onFloor()&&!crawling;
  if(!onFloor()&&queuedMove) {
    roll=queuedMove==='Roll';
    jump=queuedMove==='Jump';
    queuedMove='';
  }
  if(crouching&&(jump||roll||sprint)) setCrouch(false);
  if(roll&&!loadTime&&lift===0&&rollTime>=rollDuration&&landTime>.10) {
    rollTime=0;
    rollLength=2.0+Math.min(v.length(),footPace.sprint)*.19;
    walkSpeed=0;
    speech.hidden=true;
  }

  let socialTurn=0;
  const rolling=rollTime<rollDuration;
  if(!speech.hidden&&talkingTo){
    if(analog||gas||brake||input||jump||roll||crouching||onFloor()){
      speech.hidden=true;
      updateConversation(0);
    }else if(!rolling&&!lift&&!loadTime&&Math.abs(walkSpeed)<.19){
      const q=talkingTo.avatar.position;
      const delta=normalize(Math.atan2(pos.x-q.x,pos.z-q.z)-yaw);
      const turn=T.MathUtils.clamp(delta*(1-Math.exp(-10*dt)),-4.7*dt,4.7*dt);
      yaw+=turn;
      socialTurn=-turn/Math.max(.001,dt*4.7);
    }
  }
  // The stick points relative to the view. Turn the body under a steady
  // camera, including when the other thumb is dragging the view.
  const bearing=normalize(lookYaw-stick.bearing);
  if(analog)input=T.MathUtils.clamp(-bearing*2,-1,1);
  // Ease into an arc and release steering quickly enough for the narrow pier.
  walkTurn=T.MathUtils.damp(walkTurn,rolling||changing?0:input,input===0?32:16,dt);
  if(Math.abs(walkTurn)<.001) walkTurn=0;
  const floor=pos.y-lift;
  if(!rolling&&!changing&&!clinch&&hands.move!=='dodge') {
    const rate=crawling?1.36:lift>0?.67:crouching?2.14:T.MathUtils.lerp(3,1.92,Math.min(1,Math.abs(walkSpeed)/6.1));
    const limit=rate*dt*(crawling?1:2.9);
    const turn=analog?T.MathUtils.clamp(bearing,-limit,limit):-walkTurn*rate*dt;
    const heading=yaw+turn;
    if(!crawling||crawlClear(pos.x,pos.z,floor,heading)){
      yaw=heading;
      if(analog)lookYaw=normalize(lookYaw-turn);
    }
  }
  const oldX=pos.x,oldZ=pos.z;
  let travelDistance;
  if(rolling) {
    const nextTime=Math.min(rollDuration,rollTime+dt);
    travelDistance=(rollDistanceAt(nextTime)-rollDistanceAt(rollTime))*rollLength;
    rollTime=nextTime;
  } else {
    const pace=footPace[crawling?'crawl':crouching?'sneak':sprint?'sprint':footMode];
    const stickPace=crouching||crawling?pace*Math.min(1,analog*2):
      analog<.45?footPace.walk*analog/.45:analog<.83?T.MathUtils.lerp(footPace.walk,footPace.run,(analog-.45)/.38):
      T.MathUtils.lerp(footPace.run,winded?footPace.run:footPace.sprint,(analog-.83)/.17);
    const desired=changing?0:analog?stickPace*Math.max(0,Math.cos(bearing)):gas*pace-brake*(crouching||crawling?pace:footPace.walk);
    const cap=clinch||hands.stun||hands.move==='dodge'?0:hands.move||hands.guard>.25?1.05:hands.armed>.2?2.25:Infinity;
    const target=T.MathUtils.clamp(desired,-cap,cap)*mobility(health)*wade(depth);
    if(!lift&&!changing&&!crawling&&walkSpeed>3.7&&desired<0&&weather.wetness>.55&&health.energy<.35&&health.lock<=0)
      strike(health,2.1,walkTurn);
    const walking=Math.abs(walkSpeed)<=footPace.walk+.01&&Math.abs(target)<=footPace.walk;
    // Retain launch momentum in the air. Pulling back can trim the landing.
    const response=changing?24:lift>0?(brake?1.85:.48):target===0?(walking?11:16):9;
    walkSpeed=T.MathUtils.damp(walkSpeed,target,response,dt);
    if(Math.abs(walkSpeed)<.018&&target===0) walkSpeed=0;
    travelDistance=walkSpeed*dt;
  }
  const evade=hands.move==='dodge'?Math.sin(Math.PI*hands.t/.39)*4.65*dt*mobility(health):0;
  if(hands.back)travelDistance-=evade;
  const lateral=hands.back?0:hands.side*evade;
  const hit=moveWithCollision(pos,-Math.sin(yaw)*travelDistance+Math.cos(yaw)*lateral,
    -Math.cos(yaw)*travelDistance-Math.sin(yaw)*lateral,
    (x,z)=>onFloor()?crawlClear(x,z,floor,yaw):footSpaceIsFree(x,z,floor),!rolling&&!onFloor());
  v.set((pos.x-oldX)/dt,0,(pos.z-oldZ)/dt);
  if(!spar&&!lift&&lastSpeed>2.8&&(hit.hitX||hit.hitZ)&&panelNearby(pos.x,pos.z)){
    const dir=Math.sign(travelDistance);
    const prop=propContact(panels,pos.x,pos.z,pedestrianRadius+.095,quayDeck(pos.x,pos.z)?.47:pos.y+.47,-dir*Math.sin(yaw),-dir*Math.cos(yaw));
    if(prop){
      prop.y=Math.min((prop.panel.level||0)+prop.panel.height-.12,pos.y+1.05);
      strikeProp(prop,.042*lastSpeed**2);
      walkSpeed*=1-.78*prop.incidence;
      if(prop.incidence>.55)reactToBlow(health,'torso',hit.hitX?1:-1,lastSpeed*.085);
    }
  }
  if(rolling&&(hit.hitX||hit.hitZ)) rollLength=0;
  if(!rolling&&!onFloor()&&!lift&&health.lock<=0&&(hit.hitX||hit.hitZ)){
    const stopped=lastSpeed-v.length();
    if(stopped>3.9&&hands.move!=='dodge'){
      strike(health,stopped*.81,hit.hitX?Math.sin(yaw):Math.cos(yaw));
      walkSpeed*=.12;tracking.contact(0,true);
    }
  }

  if(jump&&!rolling&&!loadTime&&lift===0&&landTime>.1) {
    leaping=v.length()>2.25;
    loadTime=loadDuration=leaping?.067:.10;
  }
  if(loadTime>0) loadTime=Math.max(0,loadTime-dt);
  if(loadDuration&&loadTime===0) {
    loadDuration=0;
    speedUp=jumpImpulse;
    jumpTime=0;
    landTime=landDuration;
  }
  if(lift>0||speedUp>0) {
    jumpTime+=dt;
    lift=Math.max(0,lift+speedUp*dt-.5*gravity*dt**2);
    if(lift>0) speedUp-=gravity*dt;
    else {
      if(speedUp<-5.6)strike(health,(-speedUp-4)*1.45,walkTurn);
      speedUp=0;
      landTime=0;
      footContact(0,true);
    }
  }
  const support=supportedHeight(pos.x,pos.z,floor);
  if(floor-support>.34&&!onFloor()&&!rolling){
    lift+=floor-support;
    landTime=landDuration;
  }
  pos.y=lift+support;
  player.rotation.set(0,yaw,0);
  const speed=v.length();
  const landing=!rolling&&!loadTime&&lift===0&&landTime<landDuration;
  if(landing)landTime=Math.min(landDuration,landTime+dt*(speed>2.3?1.95:1));
  if(!poseDT)return;
  avatar.userData.supportHeight=supportedHeight;
  if(rolling) avatar.userData.animate(worldTime,speed,poseDT,'Roll',0,false,rollTime/rollDuration);
  else if(loadTime>0) avatar.userData.animate(worldTime,speed,poseDT,'Takeoff',0,false,1-loadTime/loadDuration);
  else if(lift>0) avatar.userData.animate(worldTime,speed,poseDT,leaping?'Leap':'Jump',0,false,jumpTime/jumpDuration);
  else if(landing) {
    avatar.userData.animate(worldTime,speed,poseDT,'Land',0,false,landTime/landDuration);
  } else if(downTime>kneelDuration&&!crawling) {
    avatar.userData.animate(worldTime,0,poseDT,'GoProne',0,false,(downTime-kneelDuration)/proneDuration);
  } else {
    const motion=crawling?(speed>.035?'Crawl':'Prone'):
      changing?'Crouch':crouching?(speed>.11?'Sneak':'Crouch'):
      speed<.19&&Math.abs(walkTurn+socialTurn)>.1?'Pivot':groundMotion(speed);
    avatar.userData.animate(worldTime,walkSpeed<0?-speed:speed,poseDT,motion,walkTurn+socialTurn);
  }
  const phase=onFloor()?null:avatar.userData.stride;
  const foot=phase==null?null:Math.floor(phase*2);
  if(foot!=null&&lastStep!=null&&foot!==lastStep&&speed>.36) footContact(speed);
  lastStep=foot;
  if(!speech.hidden&&!nearbyPerson()) speech.hidden=true;
}
function rideCycle(dt,gas,brake,input,hand,poseDT=dt) {
  const pos=player.position;
  let tilt=0, pitch=0;
  const hop=Boolean(hand)&&!cycleHop;
  cycleHop=Boolean(hand);
  if(courseResult==='missed') return;
  if(courseRide) {
    const ride=courseRide,previousX=ride.x,previousY=ride.y,previousZ=ride.z;
    stepRide(cycling.course,ride,{throttle:gas,brake,steer:-input,hop});
    const projected=cycling.world(ride.x,ride.z,ride.y);
    const heading=rideYaw+Math.atan2(ride.sideSpeed,Math.max(3,ride.speed));
    if(ride.grounded&&ride.z<1.45&&!carSpaceIsFree(vehicleFootprint(projected.x,projected.z,heading,'bicycle'),player,ride.z)) {
      Object.assign(ride,{x:previousX,y:previousY,z:previousZ,speed:0,sideSpeed:0,state:'riding'});
      projected.copy(cycling.world(ride.x,ride.z,ride.y));
    }
    v.copy(projected).sub(pos).multiplyScalar(1/dt);
    pos.copy(projected);
    yaw=heading;
    const deck=deckAt(cycling.course,ride.x);
    pitch=ride.grounded&&deck?Math.atan(grade(deck)):T.MathUtils.clamp(ride.vertical*.046,-.30,.24);
    tilt=T.MathUtils.clamp(ride.sideSpeed*.085,-.24,.24);
    get('detail').textContent=ride.grounded?(ride.landedGap?'Ride through the finish':'Keep straight for the gap'):'Line up the landing';
    get('progress').style.width=T.MathUtils.clamp(ride.x/cycling.course.finish_x*100,0,100)+'%';
    if(ride.state==='finished') {
      courseRide=null;
      cycle.isCourseEntry=false;
      courseResult='finished';atLookout=false;
      save.harbourTime=Math.min(save.harbourTime||Infinity,ride.time);persist();
      completedJob('Harbour Drop',ride.time.toFixed(2)+' s · Personal best '+save.harbourTime.toFixed(2)+' s');
      get('objective').textContent='Harbour Drop complete';
      get('detail').textContent=ride.time.toFixed(2)+' s · Keep riding into the city';
    } else if(ride.state==='missed') {
      v.set(0,0,0);
      courseResult='missed';
      get('objective').textContent='Ride ended';
      get('detail').textContent=touchDevice.matches?'Tap Retry to return to the lookout':'Press F or R to return to the lookout';
    }
  } else {
    const spec=cycleSpecs[cycle.style];
    const floor=pos.y-lift;
    const force=gas*spec.accel-brake*spec.braking;
    const powered=T.MathUtils.clamp(v.length()+(force-spec.drag*v.length())*dt,0,spec.top);
    const speed=lift?powered:waterDrag(powered,flood.streetDepth(pos),dt)/(1+dt*9*Math.max(0,-repairs.dip(pos.x,pos.z)));
    steer=T.MathUtils.damp(steer,input,15,dt);
    const candidate=yaw-steer*spec.turn*Math.min(speed/2.3,1)/(1+speed*.043)*dt;
    const clear=(x,z,heading)=>{
      const hull=vehicleFootprint(x,z,heading,cycle.style);
      return footprintProbes(hull,(px,pz)=>groundPassable(px,pz,floor,.13))&&carSpaceIsFree(hull,player,floor,true);
    };
    if(clear(pos.x,pos.z,candidate)) yaw=candidate;
    forward.set(-Math.sin(yaw),0,-Math.cos(yaw));
    const beforeX=pos.x,beforeZ=pos.z;
    moveWithCollision(pos,forward.x*speed*dt,forward.z*speed*dt,(x,z)=>clear(x,z,yaw));
    v.set((pos.x-beforeX)/dt,0,(pos.z-beforeZ)/dt);
    if(lift<1.15)strikePeople(vehicleFootprint(pos.x,pos.z,yaw,cycle.style),v,cycle.style,floor,cycle.model);
    if(hop&&cycle.style==='bicycle'&&lift===0) speedUp=2.9;
    if(lift>0||speedUp>0) {
      lift=Math.max(0,lift+speedUp*dt-.5*gravity*dt**2);
      speedUp=lift>0?speedUp-gravity*dt:0;
    }
    const landing=supportedHeight(pos.x,pos.z,floor);
    if(lift===0&&cycling?.surface(pos.x,pos.z,.20)!=null&&Math.abs(landing-floor)>.0004)
      pitch=Math.atan2(landing-floor,Math.max(.004,Math.hypot(pos.x-beforeX,pos.z-beforeZ)));
    pos.y=landing+lift;
    tilt=-steer*Math.min(speed*.025,.27);
  }
  player.rotation.set(-pitch,yaw,tilt,'YXZ');
  if(!poseDT)return;
  cycle.model.userData.update(poseDT,v.length(),gas>0&&brake===0&&(!courseRide||courseRide.grounded));
  riderPose(avatar,cycle.style,1,-1,cycle.model,steer);
}
// An officer is the original driver. Only one actor owns the seat at a time.
function recallOfficer(u){
  if(!u.detail)return;
  const a=u.driver;
  u.car.userData.door?.(-1,0);
  u.car.add(a);releaseRider(a);
  riderPose(a,'police',1,-1,u.car);
  a.visible=false;u.occupied=true;u.detail=null;u.sight=false;
}
function stepOfficer(u,dt,pos,scan,actual){
  const d=u.detail,a=u.driver,car=u.car;
  d.time+=dt;
  if(d.time<1.36){
    const door=ease(d.time,0,.38)*(1-ease(d.time,.97,1.36));
    car.userData.door?.(-1,door);
    riderPose(a,'police',1-ease(d.time,.27,1.08),-1,car,0,door);
    return Infinity;
  }
  if(a.parent===car){
    car.userData.door?.(-1,0);
    scene.add(a);releaseRider(a);
    a.position.copy(d.exit);a.rotation.y=u.yaw-1.37;
    soundHit(280,.17,.16);
  }
  const p=a.position,gap=p.distanceTo(pos);
  if(scan){
    d.seen=gap<34&&Math.abs(p.y-pos.y)<2&&identified(bulletin,actual,wanted.s.unseen,gap)&&clearLine(p,pos);
  }
  let goal=d.seen?pos:lastSeen;
  // If the driver dismounts on the far side, commit to one end of the
  // parked cruiser instead of alternating steering corrections at the door.
  const hull=carAt(car,'police');
  const lateral=q=>(q.x-hull.x)*hull.c-(q.z-hull.z)*hull.s;
  const along=q=>(q.x-hull.x)*hull.s+(q.z-hull.z)*hull.c;
  if(!d.detour&&lateral(p)<-hull.w&&Math.abs(along(p))<hull.l+.27&&lateral(goal)>hull.w){
    const end=Math.sign(along(p)+along(goal))||1;
    for(const side of [end,-end]){
      const points=[-1,1].map(k=>broadPoint({x:hull.x,z:hull.z,yaw:car.rotation.y},
        -side*(hull.l+.57),k*(hull.w+.49),p.y));
      if(points.every(q=>groundPassable(q.x,q.z,q.y,.28,true)&&!touchesCar(q.x,q.z,.28))){
        d.detour=points;break;
      }
    }
  }
  if(d.detour?.length&&d.detour[0].distanceTo(p)<.27)d.detour.shift();
  const routing=!!d.detour?.length;
  if(routing)goal=d.detour[0];
  const dx=goal.x-p.x,dz=goal.z-p.z,dist=Math.hypot(dx,dz);
  const angle=Math.atan2(-dx,-dz);
  const facing=normalize(angle-a.rotation.y);
  a.rotation.y+=facing*(1-Math.exp(-10*dt));
  const stop=routing?0:travel==='car'?2.25:1.02;
  const target=Math.min(5.15,Math.max(0,(dist-stop)*3.6))*(Math.abs(facing)>1.5?.23:1);
  d.speed=T.MathUtils.damp(d.speed,target,7,dt);
  let speed=0;
  if(target>0){
    for(const side of [0,.65,-.65,1.32,-1.32,1.67,-1.67]){
      const turn=angle+side*d.side;
      const x=p.x-Math.sin(turn)*dt*d.speed,z=p.z-Math.cos(turn)*dt*d.speed;
      const y=groundHeight(x,z);
      if(Math.abs(y-p.y)>.44||!groundPassable(x,z,y,.27,true)||touchesCar(x,z,.28)||
         police.some(o=>o!==u&&o.detail&&Math.hypot(o.driver.position.x-x,o.driver.position.z-z)<.61))continue;
      p.set(x,y,z);speed=d.speed;
      if(side)a.rotation.y+=normalize(turn-a.rotation.y)*dt*5;
      break;
    }
  }
  d.pose+=dt;
  if(d.pose>=1/45){
    a.userData.animate(worldTime,speed,d.pose,speed>2.35?'Run':speed>.12?'Walk':'Idle');
    d.pose=0;
  }
  return d.seen?gap:Infinity;
}
function dismount(u){
  const exit=u.car.localToWorld(boardingSpot('police',-1));
  exit.y=groundHeight(exit.x,exit.z);
  if(!footSpaceIsFree(exit.x,exit.z,exit.y)||exit.distanceTo(player.position)<.8)return false;
  const swing=u.car.localToWorld(boardingSpot('police',-1));
  swing.z-=Math.cos(u.yaw)*.77;swing.x-=Math.sin(u.yaw)*.77;
  if(!footSpaceIsFree(swing.x,swing.z,exit.y))return false;
  u.detail={time:0,exit,seen:false,speed:0,pose:0,side:police.indexOf(u)%2?1:-1};
  u.actualSpeed=0;u.sight=false;u.occupied=false;
  u.driver.visible=true;
  u.car.userData.driveArt(0,0,0,1);
  soundHit(610,.09,.19);
  dispatchNotice('Officer on foot · “Stop there!”',1.5);
  return true;
}
const compounds=[];
const layouts=[];
let divisionView=null,stationSet=null;
const clinics=[],hospitalNames=['Island General','Victoria Medical'];
function medicalAccess(){
  return !divisionView&&!custodyView&&!life.duty&&!boarding&&!crossing&&!desk.pending&&!fare&&!courseRide&&
    mode==='free'&&(travel==='car'||travel==='foot')&&!spar&&!clinch&&!marinaJob.step;
}
function visitHospital(index,ride=false){
  if(!medicalAccess())return;
  const id=driverId(),c=life.profile(id).health;
  if(ride&&(!c.injury||c.treated))return;
  streetMap.close();releaseControls();v.set(0,0,0);spin=0;
  if(travel==='foot'){resetFootMotion();lowerHands()}
  setTask(avatar,null,0);releaseRider(avatar);
  divisionView={hospital:true,id:index};
  stationSet=clinics[index]??=hospital({second:index===1,life,click:soundHit,
    staff:i=>(cast[[4,5,7,0][i]]??tomi??resident)?.userData.civilian?.({index:80+i})??makePerson({}),
    shadow:()=>makeContactShadow(.87,1.1,.54)});
  const patient=wards[index];
  stationSet.enter(avatar,id,ride,patient?.until>worldTime?patient.driver:null);
  get('stationHud').hidden=false;document.body.classList.add('insideDivision');
  write(get('stationTitle'),hospitalNames[index]+' · Lagos');
  write(get('stationExit'),'Return to city');get('stationExit').hidden=ride;
  pad.classList.remove('driving');write(get('stickLabel'),'Move');
  radio.play(audioContext,false);audioRoad?.update(null,false,false);
  if(engineGain)engineGain.gain.setTargetAtTime(0,audioContext.currentTime,.05);
}
function leaveHospital(){
  if(stationSet.busy())return;
  stationSet.quiet();divisionView=stationSet=null;
  get('stationHud').hidden=true;document.body.classList.remove('insideDivision');
  write(get('stationExit'),'Leave station');releaseControls();
  player.add(avatar);releaseRider(avatar);
  if(travel==='car'){
    riderPose(avatar,currentSpec().style,1,-1,carModel);
    pad.classList.add('driving');
  }
  followTargets();cameraPosition.copy(cameraOffset);cameraAim.copy(aim);
  persist();
}
for(const [i,key] of ['islandCare','viCare'].entries())get(key).onclick=()=>visitHospital(i);
get('callEMS').onclick=()=>visitHospital(viDeck(player.position.x,player.position.z)?1:0,true);

function stationEntrance(){
  if(travel!=='foot'||mode!=='free'||boarding||crossing||marinaJob.step||life.duty||fare||courseRide||
    desk.pending||changingPose()||onFloor()||spar||clinch||hands.move||!speech.hidden)return -1;
  return stationDoors.findIndex(p=>p.distanceToSquared(player.position)<2.1**2);
}
const yardModels=new Map();
function visitDivision(id,released=false,walkIn=false){
  if(divisionView||custodyView||(!released&&(mode!=='free'||life.duty||desk.pending||boarding||crossing||fare||courseRide)))return;
  streetMap.close();releaseControls();
  if(walkIn){
    v.set(0,0,0);resetFootMotion();lowerHands();setTask(avatar,null,0);
  }else reset(true);
  divisionView={id,walkIn};
  showStation(released,released);
  get('stationHud').hidden=false;document.body.classList.add('insideDivision');
  pad.classList.remove('driving');write(get('stickLabel'),'Move');
  radio.play(audioContext,false);audioRoad?.update(null,false,false);
  if(engineGain)engineGain.gain.setTargetAtTime(0,audioContext.currentTime,.05);
}
function stationCompound(id){
  return compounds[id]??=compound({central:id===0,officer:makeQuayOfficer,
      car:makeCar(0xd7d8d1,'police'),shadow:makeContactShadow,click:soundHit,world:scene,
      daylight:()=>coast.sunlight.value});
}
function showStation(inside,released=false){
  const {id}=divisionView;
  const returning=divisionView.inside===true;
  if(divisionView.inside!=null)stationSet.quiet();
  divisionView.inside=inside;
  releaseControls();
  get('stationTitle').textContent=divisions[id]+(inside?' Division':' · Checkpoint');
  if(!inside){
    stationSet=stationCompound(id);
    stationSet.enter(avatar,returning);
    return;
  }
  stationSet=layouts[id]??=divisionScene({central:id===0,officer:makeQuayOfficer,
    visitor:i=>(cast[i===2?2:5]??tomi??resident)?.userData.civilian?.({index:29+i})??makePerson({}),
    shadow:(w=1,d=1.14)=>makeContactShadow(w,d,.54),life,garage,click:soundHit,
    vehicle:i=>{
      const {style,color}=garage[i];
      if(!yardModels.has(style))yardModels.set(style,makeCar(color,style));
      const model=yardModels.get(style);finishBody(model,life.car(i).finish,color);
      return model;
    }});
  stationSet.enter(id,divisions[id],avatar,released);
}
function leaveDivision(car){
  if(!divisionView)return;
  if(divisionView.hospital)return leaveHospital();
  if(divisionView.inspection)return endInspection(false);
  const {id:index,walkIn}=divisionView;stationSet.quiet();divisionView=null;
  releaseControls();get('stationHud').hidden=true;document.body.classList.remove('insideDivision');
  avatar.removeFromParent();setTask(avatar,null,0);
  if(walkIn&&car==null){
    mountAvatarOnFoot();resetFootMotion();lookYaw=lookPitch=0;
    followTargets();cameraPosition.copy(cameraOffset);cameraAim.copy(aim);
    persist();return;
  }
  reset(true);
  if(car!=null){
    setCar(car);reset();dispatchNotice(garage[car].name+' · Released to you',3);
  }else{
    const base=index?marina:spawn;
    const outside=footSpaceIsFree(stationDoors[index].x,stationDoors[index].z,stationDoors[index].y)?stationDoors[index]:nearestLanding(stationDoors[index]);
    if(outside)player.position.copy(outside);
    yaw=base.yaw;player.rotation.y=yaw;
    followTargets();cameraPosition.copy(cameraOffset);cameraAim.copy(aim);
    dispatchNotice(divisions[index]+' · Lagos Island',2);
  }
  persist();
}
function stationAction(){
  if(!divisionView)return;
  const result=stationSet.interact();
  if(divisionView.inspection){if(result?.leave)endInspection(result.surrender);return}
  if(result?.inside)return showStation(true);
  if(result?.leave&&divisionView.inside&&result.car==null)return showStation(false);
  if(result?.leave)leaveDivision(result.car);
}
// These scenes render on their own clock while the city is suspended.
function roomFabric(dt,shelter){
  if(!avatar.userData.muscles?.fabric.external)return;
  const motion=avatar.userData.motion;
  const speed=motion==='Walk'?1.65:motion==='Run'?3.55:0;
  airAtPlayer.shelter=shelter;
  airAtPlayer.airSpeed=airAtPlayer.splash=0;
  airAtPlayer.yaw=avatar.rotation.y;
  airAtPlayer.rain=weather.rain;
  updateFabric(avatar,dt,speed,0,condition(avatar),avatar.userData.stride,motion,avatar.userData.daily,airAtPlayer);
}
function stationFrame(dt){
  const x=Number(heldKey('KeyD')||heldKey('ArrowRight'))-Number(heldKey('KeyA')||heldKey('ArrowLeft'));
  const z=Number(heldKey('KeyS')||heldKey('ArrowDown'))-Number(heldKey('KeyW')||heldKey('ArrowUp'));
  const info=stationSet.frame(dt,x+stick.amount*Math.sin(stick.bearing),z-stick.amount*Math.cos(stick.bearing),
    stick.amount>.85||heldKey('ShiftLeft')||heldKey('ShiftRight'));
  roomFabric(dt,divisionView.hospital||(divisionView.inside&&avatar.position.z< -1.54));
  if(divisionView.hospital)get('stationExit').hidden=stationSet.busy();
  const button=get('stationAction');button.hidden=!info.action;
  write(button,(mobile?'':'E · ')+info.action);write(get('stationLine'),info.line);
  renderer.setRenderTarget(null);renderer.clear();renderer.render(stationSet.room,stationSet.lens);
}
get('stationExit').onclick=()=>leaveDivision();
get('stationAction').onclick=stationAction;
for(const [id,key] of ['visitCentral','visitPort'].entries())get(key).onclick=()=>visitDivision(id);

const divisions=['Broad Street','Old Marina'];
// Cameras face both approaches. Look down the carriageway, not through a wall.
const readers=[spawn,marina].map((base,id)=>{
  const point=broadPoint(base,id?16:32,id?3.32:3.65);
  point.y=groundHeight(point.x,point.z);
  return roadside(scene,point,base.yaw,divisions[id]);
});
function canInspect(){
  const s=checks.current;
  return s&&mode==='free'&&travel==='car'&&!crossing&&!boarding&&!fare&&!courseRide&&
    !life.duty&&!marinaJob.step&&!desk.pending&&!divisionView&&!custodyView&&
    s.id===carModel.userData.registration&&v.length()<.72&&readers[s.site].point.distanceTo(player.position)<30;
}
function scanRegistration(dt){
  if(divisionView||custodyView)return;
  if(travel!=='car'||crossing||boarding||mode!=='free'||fare||courseRide||marinaJob.step||life.duty){
    if(checks.current){readers[checks.current.site].flash(false);checks.clear()}
    return;
  }
  const p=player.position;
  const site=checks.current?.site??readers.findIndex(r=>r.point.distanceToSquared(p)<28*28);
  if(site<0)return;
  const r=readers[site],dx=p.x-r.point.x,dz=p.z-r.point.z,range=Math.hypot(dx,dz);
  const speed=v.length(),id=carModel.userData.registration;
  const visible=range<29&&clearLine(r.point,p);
  const s=checks.scan({id,site,now:worldTime,range,height:Math.abs(p.y-r.point.y),
    alignment:Math.abs(dx*Math.sin(yaw)+dz*Math.cos(yaw))/Math.max(range,.1),
    visible,speed,departing:dx*v.x+dz*v.z>0,damage:crashes.state(carModel)?.damage||0},dt);
  r.flash(!!s);
  if(!s)return;
  if(visible)s.lastPoint={x:p.x,y:p.y,z:p.z};
  if(s.dispatch)return alertPatrol(s);
  if(s.announced!==s.reason){
    s.announced=s.reason;
    dispatchNotice(divisions[site]+' · '+id+' · '+(s.reason||'Plate read'),2);
  }
}
function alertPatrol(s){
  const level=s.reason==='Reported stolen'||borrowed?.taken?2:1;
  checks.close(worldTime);readers[s.site].flash(false);
  chase(level,s.lastPoint??player.position);
  // Send a second unit if the driver has fled on a confirmed stolen plate.
  if(level===2)dispatchPatrol(true);
  // Distant units keep driving in. Send an available local unit if none can arrive soon.
  if(!police.some(u=>u.car.visible&&available(u)&&u.car.position.distanceTo(lastSeen)<85)){
    const reserve=police.find(u=>!u.car.visible&&available(u));
    if(reserve)sendLocalUnit(reserve,lastSeen);
  }
  dispatchNotice(divisions[s.site]+' · '+s.id+' · '+(level===2?'Stolen vehicle · Backup requested':'Failed to stop · Patrol dispatched'),3);
}
function beginInspection(){
  const s=checks.current,id=s.site;
  releaseControls();v.set(0,0,0);steer=0;
  const yard=stationCompound(id);yard.enter(null,false);
  stationSet=inspectVehicle({compound:yard,model:carModel,driver:avatar,officer:yard.walker,click:soundHit,
    caseData:{reason:s.reason,damage:crashes.state(carModel)?.damage||0,bus:currentSpec().style==='bus',unauthorised:!!borrowed?.taken}});
  divisionView={id,inspection:true};
  get('stationTitle').textContent=divisions[id]+' · '+s.id+' · '+(s.reason==='Speed check'?Math.round(s.peak*3.6)+' km/h':s.reason||'Routine check');
  get('stationHud').hidden=false;document.body.classList.add('insideDivision','inspecting');
  write(get('stationExit'),'Drive away');
  get('stationAction').hidden=true;
  radio.play(audioContext,false);audioRoad?.update(null,false,false);
  if(engineGain)engineGain.gain.setTargetAtTime(0,audioContext.currentTime,.05);
}
function endInspection(surrender){
  const s=checks.current,flee=stationSet.abandon();
  stationSet.quiet();stationSet=divisionView=null;
  releaseControls();get('stationHud').hidden=true;write(get('stationExit'),'Leave station');
  document.body.classList.remove('insideDivision','inspecting');
  readers[s.site].flash(false);
  if(surrender){checks.close(worldTime);chase(2);endPursuit(true)}
  else if(flee)alertPatrol(s);
  else{checks.close(worldTime);dispatchNotice(s.id+' · Back on the road',2)}
}
// Curbside wayfinding for players approaching the division on foot.
const stationDoors=[spawn,marina].map((base,id)=>{
  let p;
  for(const ahead of [9,12,7,-8,-12,5]){
    for(const side of [5.2,-5.2,4.2,-4.2,3.2,-3.2]){
      const q=broadPoint(base,ahead,side);
      if(blocked(q.x,q.z,.76)||touchesCycle(q.x,q.z,.8,0))continue;
      p=q;break;
    }
    if(p)break;
  }
  p??=broadPoint(base,2,0);p.y=groundHeight(p.x,p.z);
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=128;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#132d33';ctx.fillRect(0,0,512,128);
  ctx.fillStyle='#ffd779';ctx.fillRect(0,0,10,128);
  ctx.textAlign='center';ctx.font='bold 39px Arial';ctx.fillText('POLICE',256,49);
  ctx.fillStyle='white';ctx.font='bold 32px Arial';ctx.fillText(divisions[id].toUpperCase()+' DIVISION',256,100);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  const sign=new T.Sprite(new T.SpriteMaterial({map}));
  sign.position.copy(p);sign.position.y+=2.49;sign.scale.set(2.8,.7,1);
  const ring=new T.Mesh(new T.RingGeometry(.83,.91,36),new T.MeshBasicMaterial({color:0xffcb68,side:T.DoubleSide}));
  ring.position.copy(p);ring.position.y+=.05;ring.rotation.x=-Math.PI/2;
  scene.add(sign,ring);return p;
});
let bookingRoom=null,custodyView=null;
function buildBookingRoom(){
  const room=new T.Scene(),lens=new T.PerspectiveCamera(44,1,.035,35);
  room.background=new T.Color(0x273537);
  room.add(new T.HemisphereLight(0xfff9ec,0x808a98,1.54));
  const bulb=new T.PointLight(0xffe2ae,24,8);
  bulb.position.set(1.4,2.85,1.33);room.add(bulb);
  const windowLight=new T.DirectionalLight(0xc8e9ff,1.65);
  windowLight.position.set(-4,2,-1);room.add(windowLight);
  const cube=new T.BoxGeometry(),mats=new Map();
  function box(x,y,z,w,h,d,c,parent=room){
    if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.71}));
    const mesh=new T.Mesh(cube,mats.get(c));
    mesh.position.set(x,y,z);mesh.scale.set(w,h,d);parent.add(mesh);return mesh;
  }
  const rail=0x213039,wood=0x75462d,wall=0xccc7ad;
  box(0,-.06,0,12,.12,12,0x827c71);
  for(let i=-5;i<6;i++){
    box(i,.001,0,.009,.004,12,0x524f48);
    box(0,.001,i,12,.004,.009,0x524f48);
  }
  box(0,1.95,-2.5,12,4,.15,wall);
  const stripe=box(0,.62,-2.4,12,1.24,.1,0x20483e);
  box(0,1.29,-2.4,12,.05,.1,rail);
  for(const x of [-4,4])box(x,1.9,0,.15,4,9,wall);
  box(0,3.54,0,10,.15,9,wall);
  box(0,3.41,.5,2.3,.09,.4,0xfffdeb);
  box(-2.52,2,-2.35,1.88,1.14,.08,0xb8dcde);
  for(let i=0;i<10;i++)box(-3.37+i*.19,2,-2.28,.032,1.23,.06,rail);
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=216;
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  const sign=new T.Mesh(new T.PlaneGeometry(3.36,.71),new T.MeshBasicMaterial({map}));
  sign.position.set(.25,2.34,-2.37);room.add(sign);
  function division(id){
    const ctx=canvas.getContext('2d');
    const tint=id?'#173f58':'#144536';
    stripe.material.color.set(tint);
    ctx.fillStyle=tint;ctx.fillRect(0,0,1024,216);
    ctx.fillStyle='#ffd183';ctx.textAlign='center';ctx.font='bold 43px sans-serif';
    ctx.fillText('L A G O S    /    P O L I C E',512,69);
    ctx.fillStyle='#fff';ctx.font='bold 76px sans-serif';
    ctx.fillText(divisions[id].toUpperCase()+' DIVISION',512,164);map.needsUpdate=true;
  }
  // Charge desk, register, terminal and files.
  box(2.54,.49,-.78,2.38,.98,.92,wood);box(2.54,1,-.78,2.5,.07,1.04,0x392b22);
  box(2.86,1.29,-.81,.74,.48,.07,rail);box(2.86,1.06,-.81,.14,.17,.13,rail);
  for(let i=0;i<5;i++)box(1.77+i*.015,1.056+i*.039,-.71,.52,.037,.33,i%2?0x927452:0xd6c699);
  const bench=new T.Group(),gate=new T.Group();
  room.add(bench,gate);
  box(0,.441,-.12,2.34,.092,.56,wood,bench);
  for(const x of [-.94,.94])box(x,.22,-.12,.08,.44,.47,rail,bench);
  for(let i=0;i<3;i++)box(0,.69+i*.16,-.4,2.33,.13,.064,wood,bench);
  for(let i=0;i<9;i++)box(-.78+.195*i,1.4,0,.038,2.8,.038,rail,gate);
  for(const y of [.08,1.16,2.73])box(0,y,0,1.68,.07,.065,rail,gate);
  box(.74,1.16,0,.16,.24,.09,rail,gate);
  gate.position.z=1.45;
  const officer=makeQuayOfficer();room.add(officer);
  const steel=new T.MeshStandardMaterial({color:0xb1c2ce,metalness:.48,roughness:.26});
  const rings=[-1,1].map(()=>{
    const ring=new T.Mesh(new T.TorusGeometry(.052,.011,10,26),steel);
    room.add(ring);return ring;
  });
  const chain=new T.Mesh(new T.CylinderGeometry(.009,.009,1,8),steel);room.add(chain);
  const shadow=makeContactShadow(.96,1.18,.58);shadow.position.y=.014;room.add(shadow);
  return {room,lens,division,bench,gate,officer,rings,chain};
}
function showCustody(resumed=false){
  const record=life.custody;
  mode='caught';releaseControls();accumulator=0;
  cockpit?.close();driverCamera=false;
  const set=bookingRoom??=buildBookingRoom();
  set.division(record.station);
  const officer=set.officer;
  set.room.add(avatar);releaseRider(avatar);
  avatar.visible=true;avatar.userData.fight=null;avatar.rotation.y=Math.PI;
  custodyView={record,t:resumed?4:0,exit:0,clicks:resumed?2:0,
    wrists:['L','R'].map(s=>avatar.getObjectByName('wrist'+s)),targets:[new T.Vector3(),new T.Vector3()]};
  officer.visible=true;officer.rotation.y=Math.PI;
  document.body.classList.add('inCustody');
  get('booking').hidden=false;
  get('division').textContent=divisions[record.station]+' Division';
  get('receipt').textContent=(record.surrender?'Surrendered':'Arrested')+' · Fine ₦'+record.fine+
    (record.seized?' · Recovered ₦'+record.seized:'')+' · −2 reputation';
  get('postBail').hidden=true;
  radio.play(audioContext,false);audioRoad?.update(null,false,false);
  if(engineGain)engineGain.gain.setTargetAtTime(0,audioContext.currentTime,.05);
}
function discharge(early){
  const c=custodyView;
  if(!c||c.t<4||c.exit||!life.discharge(early))return;
  c.exit=.001;
  get('postBail').hidden=true;
  soundHit(1300,.145,.36);persist();
}
get('postBail').onclick=()=>discharge(true);
function custodyFrame(dt){
  const c=custodyView,{room,lens,bench,gate,officer,rings,chain}=bookingRoom;
  const t=c.t+=dt,waiting=t>=4;
  if(waiting&&!c.exit&&!life.remaining)discharge(false);
  if(c.exit)c.exit+=dt;
  if(c.exit>1.75){
    setTask(avatar,null,0);setTask(officer,null,0);
    avatar.removeFromParent();custodyView=null;
    releaseControls();
    document.body.classList.remove('inCustody');get('booking').hidden=true;
    visitDivision(c.record.station,true);persist();return;
  }
  const bail=get('postBail');
  write(get('custodyStatus'),c.exit?'Released':waiting?'Detention · '+life.remaining+'s to release':t<2.6?'Being handcuffed':'Booking');
  if(waiting&&!c.exit){
    bail.hidden=false;bail.disabled=life.cash<life.bail;
    write(bail,(touchDevice.matches?'':'B · ')+'Post bail ₦'+life.bail+'  ·  Wallet ₦'+life.cash);
  }
  bench.visible=gate.visible=waiting;
  gate.position.x=1.77*ease(c.exit,0,.83);
  avatar.position.set(0,0,Math.max(0,c.exit-1)*1.42);
  officer.position.set(waiting?2.34:.045,0,waiting?-1.64:-.76);
  const rise=Math.max(1-ease(t,4,5.08),ease(c.exit,0,.96));
  setTask(avatar,waiting?{seated:true,rise,start:0}:{kind:'restrain',start:0},t);
  avatar.userData.animate(t,c.exit>1?1.42:0,dt,c.exit>1?'Walk':'Idle');
  roomFabric(dt,true);
  for(let i=0;i<2;i++){
    const point=c.targets[i],ring=rings[i];
    if(c.wrists[i])c.wrists[i].getWorldPosition(point);
    else point.set(i?.08:-.08,1,-.27);
    ring.visible=!waiting&&t>=1.84+i*.46&&!!c.wrists[i];
    ring.position.copy(point);ring.rotation.x=1.15;
    if(ring.visible&&c.clicks===i){soundHit(3700,.18,.11);c.clicks++;}
  }
  chain.visible=rings.every(r=>r.visible);
  if(chain.visible){
    const [a,b]=c.targets,dir=b.clone().sub(a);
    chain.position.copy(a).lerp(b,.5);chain.scale.y=dir.length();
    chain.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());
  }
  setTask(officer,waiting?{kind:'shop',wait:true,start:0}:{kind:'cuff',targets:c.targets,start:0},t);
  officer.userData.animate(t,0,dt,'Idle');
  lens.aspect=innerWidth/innerHeight;lens.updateProjectionMatrix();
  const u=ease(t,0,3.5);
  if(waiting){
    lens.position.set(1.22+Math.sin(t*.26)*.11,1.39,3.68);lens.lookAt(.54,.97,0);
  }else{
    lens.position.set(2.87-u*.82,1.54-u*.26,-1.22+u*.63);lens.lookAt(0,1.21,-.3);
  }
  renderer.setRenderTarget(null);renderer.clear();renderer.render(room,lens);
}
function endPursuit(surrender){
  if(mode!=='chase')return;
  const p=player.position,dist=b=>Math.hypot(p.x-b.x,p.z-b.z);
  life.book(driverId(),heat,surrender,Number(dist(marina)<dist(spawn)),closeReport(true),travel==='car'&&!borrowed?carIndex:null);
  stopChase();persist();showCustody();
}
function pursuit(dt,pos) {
  const state=wanted.s;
  const scan=(sightTimer-=dt)<=0;
  const actual=scan?suspect():null;
  if(scan){sightTimer=.16;inSight=false;}
  if(blockade&&(!available(blockade.unit)||!blockade.unit.car.visible||
    worldTime>=blockade.until||heat<2||bulletin.mode!=='car'||
    (lastSeen.x-blockade.x)*blockade.dx+(lastSeen.z-blockade.z)*blockade.dz>12)){
    blockade.unit.route=[];blockade.unit.wait=0;blockade=null;blockAt=worldTime+4;
  }
  if(scan&&state.stage==='search'&&worldTime>=sectorAt){
    sectorAt=worldTime+2.8;
    const claimed=new Set();
    // Keep the closest available patrol on the last confirmed location
    // until it has checked the approach. Other cars fan out immediately.
    let first=null;
    for(const u of police){
      if(!u.car.visible||u.detail||!available(u)||u===blockade?.unit)continue;
      if(!first||u.car.position.distanceToSquared(lastSeen)<first.car.position.distanceToSquared(lastSeen))first=u;
    }
    for(const [i,u] of police.entries()){
      if(!u.car.visible||!available(u)||u===blockade?.unit)continue;
      u.sector=null;
      if(u===first&&state.unseen<4.5&&u.car.position.distanceToSquared(lastSeen)>12**2){
        u.wait=0;continue;
      }
      for(let k=0;k<4;k++){
        const d=sector(bulletin,i+k,state.unseen);
        const id=nearestNode(lastSeen.x+d.x,lastSeen.z+d.z);
        if(claimed.has(id)||id<0)continue;
        claimed.add(id);u.sector=nodes[id];u.wait=0;break;
      }
    }
  }
  let distance=Infinity,arrest=false;
  let deployed=police.filter(u=>u.detail).length;
  for(const [i,unit] of police.entries()){
    if(!unit.car.visible||boarding?.record===unit)continue;
    if(unit.disabled>0){unit.disabled-=dt;unit.sight=false;continue;}
    if(unit.detail){
      const range=stepOfficer(unit,dt,pos,scan,actual);
      if(Number.isFinite(range)){
        inSight=true;distance=Math.min(distance,range);
        if(range<(travel==='car'?3.34:1.68)&&Math.abs(unit.driver.position.y-pos.y)<1.25)arrest=true;
      }
      continue;
    }
    if(!available(unit)){
      unit.sight=false;
      if(engineFailed(crashes.state(unit.car)))unit.actualSpeed=0;
      continue;
    }
    const at=unit.car.position;
    const gap=pos.distanceTo(at);
    if(scan){
      unit.sight=gap<44+heat*6&&identified(bulletin,actual,state.unseen,gap)&&clearLine(at,pos);
      if(unit.sight)inSight=true;
    }
    if(unit.sight)distance=Math.min(distance,gap);
    const approaching=unit.sight&&unit!==blockade?.unit&&deployed<2&&
      (travel==='foot'||v.length()<1.2)&&gap<(travel==='foot'?13:9)&&Math.abs(at.y-pos.y)<1.4;
    if(approaching){
      unit.braking=(unit.braking||0)+dt;
      if(unit.actualSpeed>.12&&gap>4){
        advancePatrol(unit,dt,lastSeen);continue;
      }
      if(unit.braking>=.38&&dismount(unit)){deployed++;unit.braking=0;continue;}
      if(unit.braking<.72)continue;
      unit.braking=0;
    }else unit.braking=0;
    if(travel!=='foot'&&!deployed&&canDetain(gap,unit.sight,unit.actualSpeed||0,at.y-pos.y))arrest=true;
    patrolGoal.copy(lastSeen);
    if(unit===blockade?.unit){
      if(holdBlock(unit,dt))continue;
      patrolGoal.set(blockade.x,groundHeight(blockade.x,blockade.z),blockade.z);
    }else if(state.stage==='search'){
      if(unit.sector)patrolGoal.set(unit.sector[0],0,unit.sector[1]);
    }else if(state.stage==='chase'&&i){
      const lead=i===1?.68:1.38;
      patrolGoal.x+=bulletin.vx*lead;
      patrolGoal.z+=bulletin.vz*lead;
    }
    advancePatrol(unit,dt,patrolGoal);
  }
  if(helicopter.visible){
    const angle=worldTime*.54;
    const goalX=lastSeen.x+Math.sin(angle)*50,goalZ=lastSeen.z+Math.cos(angle)*50;
    helicopter.position.x=T.MathUtils.damp(helicopter.position.x,goalX,1.05,dt);
    helicopter.position.z=T.MathUtils.damp(helicopter.position.z,goalZ,1.05,dt);
    helicopter.rotation.y=Math.atan2(helicopter.position.x-goalX,helicopter.position.z-goalZ);
    helicopter.userData.spin(worldTime);
    if(scan&&helicopter.position.distanceTo(pos)<58&&identified(bulletin,actual,state.unseen,0,true)&&
       !quay.indoor(pos.x,pos.z)&&clearLine(helicopter.position,pos))inSight=true;
  }
  const footGap=footResponse(dt,pos);
  if(Number.isFinite(footGap)){inSight=true;distance=Math.min(distance,footGap);}
  if(scan&&inSight){
    if(state.stage==='search'||actual.label!==bulletin.label)dispatchNotice('Visual confirmed · '+actual.label,2);
    lastSeen.copy(pos);bulletin=actual;sectorAt=0;
    if(heat>=2&&!blockade&&worldTime>=blockAt&&actual.mode==='car')planBlock();
  }
  if(worldTime>=backupAt&&state.stage!=='search'){
    backupAt=worldTime+3.5;
    dispatchPatrol(true);
  }
  const holding=state.hold;
  wanted.step(dt,{visible:inSight,near:arrest||footGap<1.85,stopped:v.length()<1.2&&!boarding});
  if(!holding&&state.hold)dispatchNotice(travel==='foot'?'Police · “Hands up! Stay there!”':'Police · “Switch off the engine!”',1.5);
  if(state.stage==='caught')return endPursuit(false);
  if(state.stage==='clear'){
    const shopCase=!!robbery;
    closeReport(false);
    stopChase();
    if(shopCase){dispatchNotice('Patrol lost · Shop temporarily suspended',3);return;}
    if(marinaJob.step||life.duty||district.local()||district.guide()||courseRide){
      boardingHint('Patrol lost');return;
    }
    mode='safeHouse';marker.visible=true;
    write(get('phase'),'PATROL LOST');write(get('objective'),'Reach the safe house');
    return;
  }
  if(state.level>heat)dispatchPatrol();
  if(state.level<heat){
    heat=state.level;
    if(heat<3)helicopter.visible=false;
    for(const unit of police.slice(heat+1)){
      if(unit.car.position.distanceTo(pos)>55&&unit!==boarding?.record){
        recallOfficer(unit);unit.car.visible=false;
      }
    }
  }
  if(!scan)return;
  const searching=state.stage==='search';
  write(get('phase'),(searching?'SEARCH  ':'PURSUIT  ')+stars(heat));
  write(get('objective'),state.hold?'Under arrest · '+Math.floor(state.hold/1.6*100)+'%':searching?'Searching · '+bulletin.label:blockade?.ready?'Roadblock · '+blockade.name:'Lose the patrol');
  write(get('detail'),state.hold?'Island phone · Surrender for half the fine':searching?
    Math.ceil(5.5+heat-state.unseen)+' s to reduce heat':inSight?(Number.isFinite(distance)?Math.round(distance)+' m from patrol':'Air patrol overhead'):'Responding to last report');
  get('progress').style.width=Math.round(state.progress*100)+'%';
}
let winded=false;
let railEnd=0;
function rideRail(from){
  const wait=railEnd===from?0:rideDuration;
  crossing={rail:true,from,start:player.position.clone(),elapsed:-wait};
  resetFootMotion();v.set(0,0,0);lookYaw=lookPitch=0;
  keys.clear();touchKeys.clear();
}
function railStep(dt){
  const c=crossing,t=c.elapsed+=dt;
  if(t<0){
    link.rail(railPose(1-c.from,t+rideDuration).x,0);
    avatar.userData.animate(worldTime,0,dt,'Idle');return;
  }
  const {x,walk,door}=railPose(c.from,t);
  link.rail(x,door);
  const out=t>rideDuration-1.2;
  const z=out?543:c.start.z;
  player.position.set(out?x:c.start.x+(x-c.start.x)*walk,.55+.555*walk,z+(539-z)*walk);
  yaw=out?Math.PI:walk===1?Math.PI/2*(c.from?-1:1):0;
  player.rotation.set(0,yaw,0);
  avatar.userData.animate(worldTime,walk<1?2.6:0,dt,walk<1?'Walk':'Idle');
  if(t>=rideDuration){
    railEnd=1-c.from;crossing=null;link.rail(x,0);keys.clear();touchKeys.clear();persist();
  }
}
function beginFerry(from){
  if(desk.pending||mode==='chase')return boardingHint('Ferry unavailable during police response');
  if(marketContact()?.dock!==from)return;
  ferrySeconds+=secondsToDock(ferrySeconds,from)+.01;
  quay.moveFerry(ferrySeconds);
  crossing={from,start:player.position.clone(),elapsed:0,exit:0};
  resetFootMotion();v.set(0,0,0);lookYaw=lookPitch=0;
}
function ferryStep(dt,tide){
  const c=crossing;
  c.elapsed+=dt;
  const arriving=tide.from!==c.from&&tide.docked;
  if(arriving)c.exit+=dt;
  const walkTime=1.6,leaving=c.elapsed<walkTime;
  const dir=c.from?0:Math.PI;
  const x=quay.boat.x;
  if(leaving){
    const t=c.elapsed/walkTime;
    const forward=Math.min(1,t*2);
    player.position.set(c.start.x+(x-c.start.x)*t,quayHeight,c.start.z+(tide.z-c.start.z)*forward);
    yaw=Math.atan2(c.start.x-x,forward<1?2*(c.start.z-tide.z):0);
  }else{
    player.position.set(x+(centerX-x)*Math.min(1,c.exit/walkTime),quayHeight,tide.z);
    yaw=arriving?Math.PI/2:dir;
  }
  const walking=leaving||arriving;
  avatar.userData.animate(worldTime,walking?2.2:0,dt,walking?'Walk':'Idle');
  if(c.exit>=walkTime){
    yaw=dir;save.quay=c.from===0;crossing=null;life.arrive();persist();
    keys.clear();touchKeys.clear();
  }
  player.rotation.set(0,yaw,0);
}
function activeNPCs(){
  const candidates=new Set(actors);
  for(const person of crowd)candidates.add(person.avatar);
  for(const local of quay.locals)candidates.add(local.avatar);
  let count=0;
  for(const actor of candidates){
    if(actor===tomi||actor===tare)continue;
    let node=actor;
    while(node&&node!==scene&&node.visible&&node!==player)node=node.parent;
    if(node===scene)count++;
  }
  return count;
}
let readyMs;
const trialDevice=deviceTest(profile,()=>({
  readyMs,heapMiB:performance.memory?.usedJSHeapSize/1048576||null,
  calls:renderer.info.render.calls,triangles:renderer.info.render.triangles,
  quality:graphics.quality||'auto',tier:pressure(),mobile,software,
  size:[renderer.domElement.width,renderer.domElement.height],shadows:renderer.shadowMap.enabled,
  travel,district:get('districtName').textContent,...renderer.info.memory
}));
const monitor=createMonitor(renderer,()=>({
  profile,compactAssets,quality:graphics.quality||'auto',tier:pressure(),shadows:renderer.shadowMap.enabled,
  effects:fullEffects(),software,mobile,travel,mode,district:get('districtName').textContent,
  tiles:blenderCity?.stream,sections:link.streaming,garageModels:personalCars.size,
  npcs:activeNPCs(),
  cars:traffic.filter(a=>a.car.visible&&!a.stationary).length
}));
// Graphics can be applied from the title before city assets finish loading.
if(get('perfToggle').checked)monitor.toggle(true);
addEventListener('displaysettings',()=>monitor.toggle(get('perfToggle').checked));
let conversation=null;
const subtitle=get('dialogue');
function updateConversation(dt,action=''){
  const actor=speech.hidden?null:talkingTo?.avatar;
  if(conversation&&(action||!actor||actor!==conversation.actor||conversation.line!==subtitle.textContent||conversation.listener!==avatar)){
    if(conversation.water){
      setTask(conversation.listener,null,worldTime);
      conversation.actor.userData.sale=null;
    }
    conversation.motion.stop();
    conversation=null;
  }
  if(actor&&!conversation){
    const line=subtitle.textContent;
    conversation={actor,line,listener:avatar,water:action==='water',elapsed:0,
      motion:exchange(actor,avatar,action==='water'?'Here you go.':line,talkingTo.bond?.status,action)};
  }
  const track=conversation?.motion.track;
  if(track?.greeting&&track.time<1.84){
    const p=player.position,q=actor.position,x=(p.x+q.x)/2,z=(p.z+q.z)/2;
    track.clear=p.distanceToSquared(q)<1.16&&!blocked(x,z,.12)&&!touchesCar(x,z,.13)&&!touchesCycle(x,z,.13)&&
      !crowd.some(n=>n!==talkingTo&&n.avatar.visible&&Math.hypot(n.avatar.position.x-x,n.avatar.position.z-z)<.38)&&
      !talkingTo.young&&!talkingTo.reacting&&v.length()<.18&&travel==='foot';
    if(track.contact&&(!track.clear||track.meet.distanceTo(p)>.57||track.meet.distanceTo(q)>.57))conversation.motion.stop();
  }
  if(conversation?.water){
    const t=(conversation.elapsed+=dt)-.58;
    const p=player.position,q=actor.position,x=(p.x+q.x)/2,z=(p.z+q.z)/2;
    if(t>=0&&conversation.pass==null){
      const d=p.distanceTo(q);
      conversation.pass=d>.76&&d<1.12&&Math.abs(p.y-q.y)<.14&&
        !blocked(x,z,.1)&&!touchesCar(x,z,.13)&&!touchesCycle(x,z,.13);
    }
    if(t>=0){
      const pass=conversation.pass&&t<1.45;
      actor.userData.sale=pass?{kind:'offer',peer:p,start:worldTime-t}:null;
      const sip=t-(conversation.pass?1.45:0);
      const plan=pass?{kind:'receive',peer:q,start:worldTime-t}:
        sip<2.8?{kind:'drink',paid:true,handoff:conversation.pass,start:worldTime-sip,end:worldTime-sip+2.8}:null;
      setTask(avatar,plan,worldTime);
      if(!plan)conversation.water=false;
    }
  }
  conversation?.motion.tick(dt);
}
function simulation(dt,poseDT=dt) {
  updateConversation(dt);
  const remote=performance.now()-lastPhone<380?phone:blank;
  const held=(a,b)=>Number(heldKey(a)||heldKey(b));
  const hand=Math.max(Number(heldKey('Space')),remote.hand);
  const gas=Math.max(held('KeyW','ArrowUp'),remote.gas);
  const brake=Math.max(held('KeyS','ArrowDown'),remote.brake);
  const input=T.MathUtils.clamp(held('KeyD','ArrowRight')-held('KeyA','ArrowLeft')+remote.steer+(travel==='foot'?0:stick.steer),-1,1);
  worldTime+=dt;
  if(Math.abs(player.position.x-centerX)<65&&Math.abs(player.position.z-shoreZ-30)<42)
    quay.shops.update(dt,save.minute,player.position,soundHit);
  if(life.district.records.owned&&!recordShopClosed())life.tradeTime(save.minute,dt);
  if(life.tickRun(dt))boardingHint("Time’s up · Return to your contact to try again");
  advanceWeather(weather,dt,afterRain?.007:.065,player.position.x,player.position.z,save.minute,flood.squall);
  flood.tick(dt,worldTime,player.position,v.length(),weather.rain,!brigade.active&&speech.hidden&&travel==='foot'&&canRespond());
  fightStep(dt,poseDT);
  ferrySeconds+=dt;
  let tide=quay.moveFerry(ferrySeconds);
  if(vessel&&(travel==='boat'||travel==='jetski')&&footprintsOverlap(quay.boat,footprint(player.position.x,player.position.z,yaw,vessel.halfWidth,vessel.halfLength))){
    ferrySeconds-=dt;tide=quay.moveFerry(ferrySeconds);
  }
  monitor.mark("otherSimulation");
  link.terminal.tick(dt,!!crossing?.flight);
  if(crossing?.shuttle)shuttleStep();
  else if(crossing?.flight){
    pilot.step(dt);syncFlight();
  }else if(crossing?.rail)railStep(dt);
  else if(crossing) ferryStep(dt,tide);
  else if(boarding) updateBoarding(dt);
  else if(travel==='foot') walk(dt,gas,brake,input,hand,poseDT);
  else if(onCycle()) rideCycle(dt,gas,brake,input,hand,poseDT);
  else if(!passengerExit&&(!fare||fare.phase==='drive'))drive(dt,gas,brake,input,hand,poseDT);
  monitor.mark("physics");
  if(!life.linkPaid&&travel==='car'&&!boarding&&!life.duty&&!marinaJob.step&&mode==='free'){
    linkStage=linkProgress(linkStage,player.position.x,player.position.z,v.length());
    if(linkStage===4&&life.payLink()){
      linkStage=0;completedJob('Palm Exchange delivery','₦300 paid · Explore Lekki');
    }
  }
  link.step(player.position,dt,life.district.lekki,worldTime);
  airportStep(dt,poseDT);tripStep(dt);
  life.activity(driverId(),travel,crossing?0:v.length(),dt);
  const energy=life.profile(driverId()).energy;
  winded=energy<=.001||winded&&energy<.24;
  const health=condition(avatar);
  health.controlled=true;health.energy=energy;
  const oldInjury=life.profile(driverId()).health.injury;
  // Coasting provides airflow without the effort of driving the pedals.
  const pedalling=travel==='bicycle'&&!boarding&&gas>0&&!brake&&!lift&&(!courseRide||courseRide.grounded);
  const exertionSpeed=pedalling?gas*(3.2+Math.min(2.8,v.length()*.30)):0;
  advanceBody(health,dt,travel==='foot'&&!crossing?v.length():exertionSpeed);
  life.recover(driverId(),health,dt,travel==='foot'?v.length():0);
  if(health.hurt>=.4&&oldInjury<.4&&mode==='free')dispatchNotice('Injured · Map → Call ambulance',4);
  if(travel==='foot'&&!crossing&&!boarding)breathing(health);
  monitor.mark("otherSimulation");
  tickCoasting(dt);
  updateAid(dt);
  fireStep(dt);
  reactions.update(dt,worldTime);
  crashes.update(dt,travel==='car'?vehicleFootprint(player.position.x,player.position.z,yaw,currentSpec().style):null,v,player.position.y);
  monitor.mark("physics");
  market?.update(dt,worldTime,save.minute,player.position,speech.hidden?null:talkingTo);
  social.update(dt,worldTime,player.position,speech.hidden?null:talkingTo,
    (x,z,r)=>blocked(x,z,r)||touchesCar(x,z,r)||touchesCycle(x,z,r));
  const updated=updateCrowd(crowd,worldTime,dt,(x,z,radius)=>blocked(x,z,radius)||touchesCar(x,z,radius)||touchesCycle(x,z,radius)||
    (travel==='foot'&&player.position.y<1.45&&touchesPlayer((px,pz)=>Math.hypot(px-x,pz-z)<radius+pedestrianRadius)),
  player.position,scanStreet(),groundHeight,save.minute,speech.hidden?null:talkingTo,software?87:150,weather.rain);
  monitor.mark("crowd");monitor.tick(updated);
  if(!speech.hidden&&talkingTo?.mind){
    if(talkingTo.reacting||travel!=='foot'||talkingTo.avatar.position.distanceTo(player.position)>5.4||
      ['flee','dodge'].includes(talkingTo.mind.activity))speech.hidden=true;
    if(!waterSale.hidden&&!waterAvailable(talkingTo))waterSale.hidden=true;
  }
  updateShots(scene,shots,dt,shotBlocked,impact=>{
    const hit=police.find(unit=>unit.car.visible&&carNear(unit.car,impact.x,impact.z,.06)&&circleTouches(carAt(unit.car,'police'),impact.x,impact.z,.06));
    if(!hit){
      if(touchesCar(impact.x,impact.z,.06)||touchesCycle(impact.x,impact.z,.06))return true;
      for(const p of crowd){
        const b=p.avatar.position;
        if(p.riding||!p.avatar.visible||p.reacting||Math.abs(impact.y-b.y-1.3)>.63||Math.hypot(b.x-impact.x,b.z-impact.z)>.39)continue;
        if(eligible(p))launchAway(p,4.2);
        return true;
      }
      return false;
    }
    hit.disabled=4;
    return true;
  });
  const pos=player.position;
  monitor.mark("otherSimulation");
  changeLights(worldTime);
  advanceTraffic(dt);
  updateRegister(dt);
  processCalls();
  scanRegistration(dt);
  roadRules(dt,hand);
  if(robbery&&!desk.pending&&mode==='free')chase(2,robbery.source);
  if(mode==='chase') pursuit(dt,pos);
  else patrolStreets(dt);
  monitor.mark('traffic');
  if(mode==='free'&&marinaJob.step==='bridge'&&travel==='car'&&v.length()<1.15&&pos.distanceToSquared(trial.finish)<7.3) {
    marinaEvent('car-parked');
  }
  if(mode==='safeHouse') {
    const remaining=pos.distanceTo(safeHouse);
    get('detail').textContent=Math.round(remaining)+' m to Eko Garage';
    if(remaining<5.1) {
      stopChase();
      completedJob('Getaway complete','Eko Garage reached · Patrol lost');
    }
  }
}
const map=get('map').getContext('2d');
let mapScale=.28;
const mapRadius=87;
function dot(x,z,color,size) {
  const dx=(x-player.position.x)*mapScale,dz=(z-player.position.z)*mapScale;
  const scale=Math.min(1,76/Math.max(Math.abs(dx),Math.abs(dz),1));
  map.fillStyle=color;
  map.beginPath();
  map.arc(mapRadius+dx*scale,mapRadius+dz*scale,size,0,Math.PI*2);
  map.fill();
}
// A 64 by 64 visitation grid occupies at most 4096 integers in local storage.
// Only the atlas is shaded. Navigation and the existing map shortcuts stay usable.
const veil=document.createElement('canvas');
veil.width=veil.height=512;
const fogInk=veil.getContext('2d');
fogInk.fillStyle='#071816da';fogInk.fillRect(0,0,512,512);
fogInk.globalCompositeOperation='destination-out';
function gridX(x){return Math.floor(64*(x-bounds[0])/(bounds[2]-bounds[0]));}
function gridZ(z){return Math.floor(64*(z-bounds[1])/(bounds[3]-bounds[1]));}
function reveal(id){
  const x=(id%64)*8+4,z=Math.floor(id/64)*8+4;
  const g=fogInk.createRadialGradient(x,z,20,x,z,41);
  g.addColorStop(0,'#000');g.addColorStop(1,'#0000');fogInk.fillStyle=g;
  fogInk.fillRect(x-42,z-42,84,84);
}
for(const id of life.districts)reveal(id);
function explore(){
  const x=gridX(player.position.x),z=gridZ(player.position.z);
  if(x>=0&&x<64&&z>=0&&z<64&&life.explore(z*64+x))reveal(z*64+x);
}
function discovered(x,z){
  const gx=gridX(x),gz=gridZ(z);
  for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){
    if(gx+i>=0&&gx+i<64&&i*i+j*j<=16&&life.districts.has((gz+j)*64+gx+i))return true;
  }
  return false;
}
const mapBackdrop=document.createElement('canvas');
mapBackdrop.width=1000;
mapBackdrop.height=900;
const mapInk=mapBackdrop.getContext('2d');
const mx=mapBackdrop.width/(bounds[2]-bounds[0]),mz=mapBackdrop.height/(bounds[3]-bounds[1]);
for(const [kind,,points,holes=[]] of spaces) {
  mapInk.fillStyle=kind==='water'?'#29474b':'#3c5139';
  mapInk.beginPath();
  for(const ring of [points,...holes]) {
    ring.forEach(([x,z],index)=>{
      if(index===0) mapInk.moveTo((x-bounds[0])*mx,(z-bounds[1])*mz);
      else mapInk.lineTo((x-bounds[0])*mx,(z-bounds[1])*mz);
    });
    mapInk.closePath();
  }
  mapInk.fill('evenodd');
}
mapInk.lineCap='round';
mapInk.lineJoin='round';
for(const [kind,,width,ids] of roads) {
  mapInk.strokeStyle=kind==='primary'?'#8f9b88':kind==='secondary'?'#727f70':'#58645b';
  mapInk.lineWidth=Math.max(1.2,width*.35);
  mapInk.beginPath();
  ids.forEach((id,index)=>{
    const [x,z]=nodes[id];
    if(index===0) mapInk.moveTo((x-bounds[0])*mx,(z-bounds[1])*mz);
    else mapInk.lineTo((x-bounds[0])*mx,(z-bounds[1])*mz);
  });
  mapInk.stroke();
}
paintBridge(mapInk,(x,z)=>[(x-bounds[0])*mx,(z-bounds[1])*mz]);
function drawQuay(ctx,point){
  ctx.save();
  const rect=(x,z,w,d,color)=>{
    const [u,v]=point(x,z),[a,b]=point(x+w,z+d);
    ctx.fillStyle=color;ctx.fillRect(u,v,a-u,b-v);
  };
  ctx.beginPath();ctx.moveTo(...point(centerX,249));ctx.lineTo(...point(centerX,376));
  ctx.strokeStyle='#81ddd3';ctx.lineWidth=1.7;ctx.setLineDash([4,5]);ctx.stroke();
  rect(centerX-43,shoreZ,86,54,'#636850');
  rect(stops.suite.x-9,shoreZ+40,18,12,'#198e82');
  rect(stops.mart.x-4.4,shoreZ+40,8.8,12,'#388465');
  rect(stops.records.x-4.4,shoreZ+40,8.8,12,'#be7644');
  for(const v of venues)rect(centerX+v.x-7,shoreZ+20,14,11,'#c19767');
  for(const d of docks)rect(centerX-2,d.z-6,4,15,'#d9b984');
  ctx.restore();
}
function drawLink(ctx,point){
  function area(x,z,w,d,color){
    const [a,b]=point(linkX+x,z),[c,e]=point(linkX+x+w,z+d);
    ctx.fillStyle=color;ctx.fillRect(a,b,c-a,e-b);
  }
  ctx.save();
  for(const [x,z,w,d] of ikejaLand)area(x-linkX-w/2,z-d/2,w,d,'#546059');
  area(-714-linkX,322,28,336,'#bcaf97');area(-700-linkX,572,71,16,'#bcaf97');
  area(-778-linkX,324,20,164,'#30383a');
  for(const a of addresses)area(a.x+Math.sign(a.x+700)*4-linkX-12,a.z-21,24,42,a.kind==='terminal'?'#247d88':a.kind==='hotel'?'#b26c46':'#526fa1');
  for(const job of runs)area(job.x-linkX-3,job.from.z-5,6,10,'#ffd865');
  for(const [x,z,w,d] of mainlandLand)area(x-linkX-w/2,z-d/2,w,d,'#826b51');
  area(-629-linkX,572,256,16,'#c1b493');
  area(-629-linkX,537,234,4,'#cb5436');
  for(const {x} of stopsML){
    area(x-linkX-8,541,16,6,'#f8d772');
    for(const k of [-1,1])area(x-linkX+(k<0?-46:6),554,40,6,'#286e57');
    for(let j=-2;j<=2;j++)area(x-linkX+21*j-8,601,16,22,'#433a35');
  }
  for(const p of projects)area(p.x-linkX-8,601,16,22,development[p.id].built===p.finish?'#109279':'#ffad39');
  for(const [x,z,w,d] of viLand)area(x-linkX-w/2,z-d/2,w,d,'#526764');
  area(-131-linkX,571,201,18,'#c1b493');
  for(const x of [-47,11])area(x-linkX-6,521,12,118,'#c1b493');
  for(const s of viSites)area(s.x-linkX-18,s.z<580?537:595,36,28,s.car!=null?'#346799':s.gain?'#b4763c':s.id==='pulse'?'#ad498c':'#304452');
  for(const [x,z,w,d] of ikoyiLand)area(x-linkX-w/2,z-d/2,w,d,w===3?'#dab278':'#456153');
  area(9,427,178,14,'#c1b493');
  for(const s of ikoyiSites)area(s.x-linkX-(s.hotel?14:11),s.hotel?398:448,s.hotel?28:22,s.hotel?21:18,s.hotel?'#236d69':'#b97e4c');
  area(-121,504,242,156,'#456153');
  area(-9,220,18,287,'#c1b493');
  for(const x of [-86,0,86])area(x-7,504,14,156,'#c1b493');
  for(const z of [521,580,643])area(-121,z-7,242,14,'#c1b493');
  for(const s of [-1,1])for(const x of [26,60,106])for(const z of [551,613]){
    const w=x===106?15:26;
    if(z===551&&x===60)area(s*57-16,532,32,38,'#986540');
    else area(s*x-w/2,z-16,w,32,z===613&&x===26?(s<0?'#087b69':'#b64e2c'):'#283c36');
  }
  ctx.restore();
}
drawLink(mapInk,(x,z)=>[(x-bounds[0])*mx,(z-bounds[1])*mz]);
drawQuay(mapInk,(x,z)=>[(x-bounds[0])*mx,(z-bounds[1])*mz]);
// One campaign, with free movement and optional detours between jobs.
const chapters={
  dispatch:['01   /   First shift','Kemi needs a car delivered to the landing. Get the papers at Old Marina and park in the gold bay for ₦250.','Return to dispatch'],
  market:['02   /   Fresh catch','Kemi knows a cook who needs a runner. Take the free ferry to Àjàlá Quay and speak to Sade in the red kitchen.','Travel to the ferry'],
  cloth:['03   /   After the Rain','Sade’s friend Bisi needs fabric delivered to Àdùké Textiles. Meet her beside your car on Broad Street.','Travel to Broad Street'],
  ride:['04   /   Harbour Drop','Bisi tipped you off about a downhill ride. Find the BMX at Harbour Lookout and clear the waterfront gap.','Travel to Harbour Lookout'],
  city:['Lagos Island','Your first shift is complete. Explore the city, take another delivery or beat your best time at the lookout.','Back to the city']
};
const waypoint=get('waypoint'),guideKey=get('guideKey'),projection=new T.Vector3();
const write=(el,copy)=>{if(el.textContent!==copy)el.textContent=copy;};
function missionMap(){
  const id=chapter(),canGuide=!life.duty&&!marinaJob.step&&!courseRide;
  const quest=canGuide&&district.quest();
  const pinned=canGuide&&district.pin&&stops[district.pin];
  const [title,description,action]=quest?[quest[1],quest[2],'Travel to the ferry stop']:chapters[id];
  write(get('storyTitle'),title);
  write(get('storyNote'),save.playerName+' · ₦'+life.cash.toLocaleString('en-NG')+'   —   '+
    (life.duty?'Finish Bisi’s delivery at Àdùké Textiles.':life.district.order?
      (life.district.order==='collect'?'Collect Kunle’s cooler from the blue stall.':'Carry the cooler to Sade’s Kitchen.'):description));
  const go=get('storyGo');
  go.hidden=mode==='chase'||!quest&&id==='city'&&!life.duty&&!life.district.order;
  go.textContent=life.duty||courseRide||marinaJob.step||id==='market'&&district.local()?'Continue mission':
    life.district.order||id==='market'&&save.quay?'Return to Àjàlá Quay':action;
  if(quest)go.textContent=district.local()?'Continue mission':action;
  if(pinned){
    write(get('storyTitle'),pinned.name);
    write(get('storyNote'),district.local()?'Follow your waypoint at Àjàlá Quay.':'Follow the marker to the Old Marina ferry stop.');
    go.hidden=false;go.textContent=district.local()?'Follow waypoint':'Travel to the ferry stop';
  }
  if(mode==='chase'||mode==='safeHouse'){
    write(get('storyTitle'),mode==='chase'?'Pursuit':'Patrol lost');
    write(get('storyNote'),mode==='chase'?'Lose the patrol or surrender through the island phone. Fast travel is unavailable.':'Reach Eko Garage for the getaway or return to your route.');
    go.hidden=true;
  }
  if(desk.pending){
    go.hidden=true;
    write(get('storyTitle'),'Police report in progress');
    write(get('storyNote'),'Close the map to continue. Travel is temporarily unavailable.');
  }
  go.onclick=()=>{
    streetMap.close();
    if(quest||pinned){if(!district.local())visitStop(false);return;}
    if(life.duty||courseRide||marinaJob.step||id==='market'&&district.local()){district.clear();return;}
    if(life.district.order)visitStop(true);
    else resumeJourney();
  };
  const locked=!!life.duty||!!boarding||desk.pending>0||mode==='chase';
  for(const button of streetMap.querySelectorAll('.places button'))button.disabled=locked;
  const busy=!canRespond()||!!brigade.active||!!flood.active;
  for(const p of projects){
    const button=get(p.id),s=development[p.id];
    button.disabled=busy;
    button.classList.toggle('openBranch',s.built===p.finish);
    write(button.querySelector('span'),development.parcel===p.id?'Delivery due · ₦'+p.fee:branchStatus(p));
  }
  get('respondFire').disabled=busy;
  get('respondFlood').disabled=busy||jobOpen('quay');
  get('workBoard').hidden=orders.quay<0&&orders.road<0;
  write(get('workDate'),'Public works  /  Day '+orders.day+' · '+clockText(save.minute));
  for(const [id,k] of [['workQuay','quay'],['workRoad','road']]){
    const button=get(id);
    button.hidden=orders[k]<0;
    button.disabled=busy;
    button.classList.toggle('finished',!jobOpen(k));
    write(button.querySelector('span'),jobStatus(k));
  }
  const care=life.profile(driverId()).health;
  get('callEMS').hidden=!care.injury||care.treated;
  for(const key of ['islandCare','viCare','callEMS'])get(key).disabled=!medicalAccess();
  write(get('careStatus'),care.injury?'Recovery '+Math.round(100*(1-care.injury))+'% · ₦'+(care.transport+care.care)+' due':
    care.transport+care.care?'Medical balance · ₦'+(care.transport+care.care):'Medical services');
  for(const [id,key] of ['visitCentral','visitPort'].entries()){
    get(key).disabled=locked||!!fare||!!courseRide||mode!=='free';
    write(get(key),divisions[id]+' Police'+(life.towTicket(id)?' · Impound':''));
  }
}
function storyDestination(){
  if(mode==='safeHouse')return safeHouse;
  if(life.duty)return travel==='foot'&&parked.visible?parked.position:bay.position;
  if(marinaJob.step==='car'&&office?.containsRoom(player.position.x,player.position.z))return trial.entry;
  if(marinaJob.step==='bridge'&&travel==='foot'&&parked.visible)return parked.position;
  if(marinaJob.step)return marinaDestination();
  if(fare)return curb(fare.job,true);
  if(crossing?.shuttle)return player.position;
  if(crossing?.flight){const [x,z]=flightTarget(pilot.state);return {x,z};}
  if(crossing?.rail)return stopsML[1-crossing.from];
  if(crossing)return docks[1-crossing.from];
  if(atLookout)return cycles.find(r=>r.course)?.model.position;
  if(linkDeck(player.position.x,player.position.z)&&district.lekkiGuide())return district.lekkiGuide();
  if(linkStage&&linkDeck(player.position.x,player.position.z))return lekkiDrop;
  if(district.guide())return district.guide();
  switch(chapter()){
    case 'dispatch':return trial.entry??trial.start;
    case 'market':return district.local()?stops.kitchen:stops.marina;
    case 'cloth':return bisi?.avatar.position;
    case 'ride':return cycles.find(r=>r.course)?.model.position;
  }
}
// Only the service lane jobs use these corners. Pick the next visible bend
// instead of pointing through the bank, a stall, or a locked shop shutter.
const alleyStops=new Set([stops.workBread,stops.workDrinks,stops.dyeRack,stops.fola,stops.efe,stops.flat,stops.studio,stops.records,stops.suite,stops.mart]);
const corner=(x,z)=>({x:centerX+x,z:shoreZ+z});
const lane=corner(0,33.2);
const promenade=corner(0,13.6);
const bends=[promenade,lane,corner(mart.x,38),corner(mart.x,41),corner(-31.85,38.2),corner(-31.85,41),corner(-27.7,37.5),corner(-18.2,33.2),corner(18.2,34),corner(18.2,39),corner(18.2,41)];
for(const side of [-1,1])for(const [x,z] of [[28.1,13.6],[28.1,29],[28.6,34.6],[22.95,29],[22.95,33.2],[22.95,18],[17,13.6]])
  bends.push(corner(side*x,z));
for(const shop of venues)bends.push(corner(shop.x,14),corner(shop.x,21));
let pathGoal,pathOrigin,pathNext,distances;
function cornerTo(goal){
  if(!alleyStops.has(goal)||!district.local())return goal;
  if(goal===stops.suite&&Math.abs(player.position.x-centerX)<3.6&&player.position.z<shoreZ+12)return promenade;
  const p=player.position;
  const distance=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
  if(goal===pathGoal&&distance(p,pathOrigin)<.65)return pathNext;
  pathOrigin={x:p.x,z:p.z};
  const visible=(a,b)=>{
    const n=Math.ceil(distance(a,b)/.42);
    for(let i=1;i<n;i++){
      const k=i/n;
      if(!quay.routeClear(a.x+(b.x-a.x)*k,a.z+(b.z-a.z)*k,.36))return false;
    }
    return true;
  };
  if(goal!==pathGoal){
    pathGoal=goal;
    distances=new Map([[goal,0]]);
    const unvisited=new Set([...bends,goal]);
    while(unvisited.size){
      let next,minimum=Infinity;
      for(const b of unvisited)if(distances.get(b)<minimum){minimum=distances.get(b);next=b;}
      if(!next)break;
      unvisited.delete(next);
      for(const b of unvisited){
        const cost=minimum+distance(next,b);
        if(cost<(distances.get(b)??Infinity)&&visible(next,b))distances.set(b,cost);
      }
    }
  }
  pathNext=goal;
  let best=Infinity;
  for(const [b,total] of distances){
    const d=distance(p,b);
    if(d+total<best&&d>.55&&visible(p,b)){
      pathNext=b;best=d+total;
      if(b===goal)break;
    }
  }
  return pathNext;
}
function pointTo(goal,height){
  if(!goal||boarding||!speech.hidden)return;
  const d=Math.hypot(goal.x-player.position.x,goal.z-player.position.z);
  if(d<.9||d>90)return;
  projection.set(goal.x,(goal.y??quayHeight)+height,goal.z).project(camera);
  if(projection.z<0||projection.z>1||Math.abs(projection.x)>.92||Math.abs(projection.y)>.86)return;
  waypoint.hidden=false;
  waypoint.style.left=(50+50*projection.x)+'%';
  waypoint.style.top=(50-50*projection.y)+'%';
}
function guideMission(){
  waypoint.hidden=guideKey.hidden=true;
  if(!active||photoMode||impactTrial||trafficTrial||mode!=='free')return;
  const onFoot=travel==='foot',p=player.position;
  const id=chapter(),goal=storyDestination(),place=marketContact();
  const dist=t=>Math.hypot(p.x-t.x,p.z-t.z);
  const objective=(tag,title,detail,progress=0)=>{
    write(get('phase'),tag);write(get('objective'),title);write(get('detail'),detail);
    get('progress').style.width=progress+'%';
  };
  const tip=(key,touch,copy)=>{
    if(boarding||!speech.hidden||district.dialog.open||!copy)return;
    if(mobile){
      if(key==='F')touch=get('touchUse').hidden?'Stick':get('touchUse').textContent;
      else if(key==='E')touch=get('touchTalk').textContent;
      else if(key==='M')touch='Minimap';
      else if(/^[WASD ]+$/.test(key)||key==='Shift + W'){
        touch=onFoot?'Stick':key==='S'?'Brake':touchGas.textContent;
        if(onFoot&&key==='W')touch='Stick ↑';
        if(onFoot&&key==='S')touch='Stick ↓';
        if(onFoot&&/Turn to|Turn towards/.test(copy))touch='Swipe';
      }
    }
    write(guideKey.firstElementChild,mobile?touch:key);write(guideKey.lastElementChild,copy);
    guideKey.hidden=false;
  };
  const mapTip=copy=>tip('M','Map',copy);
  if(crossing)return;
  if(completion){
    if(worldTime<completion.until){
      objective('MISSION COMPLETE',completion.name,completion.result,100);
      return;
    }
    completion=null;
  }
  if(linkDeck(p.x,p.z)&&!life.duty&&!marinaJob.step&&(travel==='car'||onFoot||onCycle())){
    const site=venueAt(p.x-linkX,p.z),route=district.lekkiGuide();
    if(inIkeja(p.x,p.z)||fare){
      const dest=airportGoal(),job=fare?.job||dest?.job;
      if(fare){
        const near=dist(dest)<7;
        const text=fare.phase==='drive'?(near?'Stop in the gold bay facing '+(job.dir<0?'north':'south'):Math.ceil(dist(dest))+' m · '+(fare.clean?'Clean bonus ₦60':'Base fare')):fare.phase==='approach'||fare.phase==='enter'?'Passenger boarding':'Passenger getting out';
        objective('AIRPORT   /   '+job.name.toUpperCase(),job.to.title,text);pointTo(dest,1.6);
      }else if(onFoot&&life.passenger.stage){
        const direction=dest.z<p.z?'north':'south';
        objective(ticketCode(life.passenger.from)+' · '+hallName[dest.i],dest.title,place===dest?dest.sub:Math.ceil(dist(dest))+' m '+direction+' · '+dest.sub);
        if(place===dest)tip('E',place.label,place.title);
        else if(place?.kind==='terminal')tip('E','Pass','Boarding pass');
      }else if(place){objective('IKEJA',place.title,place.sub);tip('E',place.label,place.title);}
      else if(onFoot||onCycle())objective('IKEJA',site||route?.name||'Airport Road',site?'Visit the front desk':route?Math.ceil(dist(route))+' m · '+(route.job?'Bring your personal car':'Walk to the front desk'):'Phone for directions · Drive your car to take fares');
      else if(job){
        objective('IKEJA   /   AIRPORT FARES',job.from.title+' pickup',borrowed?'Use your personal car':atCurb(job)?job.name+' → '+job.to.title:Math.ceil(dist(dest))+' m · Stop facing '+(job.dir<0?'north':'south')+' in the gold bay');
        if(nearestFare())tip('E','Pick up','Pick up '+job.name);
      }else objective('IKEJA',dest.title,Math.ceil(dist(dest))+' m · Walk to the desk');
      if(!fare&&dest)pointTo(dest,1.6);
      return;
    }
    if(mainlandDeck(p.x,p.z)){
      const dest=mainlandSites.find(s=>s.id===route?.id),tag=towns[Number(p.x< -514)].toUpperCase();
      if(place?.kind==='development'){
        const s=development[place.id],delivery=development.parcel===place.id;
        objective(tag,place.title,delivery?'Hand over supplies · ₦'+place.fee:branchStatus(place),100*s.built/place.finish);
        tip('E',place.label,delivery?'Deliver supplies':player.position.z>601?'Shop counter':'Branch information');
      }else if(place){objective(tag,place.title,place.kind==='rail'?'M1 · ₦10 per trip':place.goods||place.label);tip('E',place.label,place.title);}
      else if(dest){objective(tag,dest.title,Math.ceil(dist(dest))+' m · '+(Math.abs(dest.x-p.x)>80?'Take the M1 behind the stalls or drive':'Follow the marker'));pointTo(dest,1.6);}
      else if(site&&projects.some(p=>p.title===site))objective(tag,site,'Walk up to the main counter to shop');
      else objective(tag,site||'Market Road',site?'Visit the middle of the lounge':'Markets and M1 north · Flats south · Island phone for directions');
      return;
    }
    if(viDeck(p.x,p.z)){
      const dest=viSites.find(s=>s.id===route?.id);
      if(place){objective('VICTORIA ISLAND',place.title,place.sub);tip('E',place.label,place.title);}
      else if(dest){objective('VICTORIA ISLAND',dest.title,Math.ceil(dist(dest))+' m · '+(dest.id===life.district.vi.target?'Deliver the contract':'Enter from Exchange Boulevard'));pointTo(dest,1.6);}
      else objective('VICTORIA ISLAND',site||'Exchange Boulevard',site?'Walk up to the counter':'Courier jobs at Atlantic Exchange · Pulse VI opens at 20:00');
      return;
    }
    if(ikoyiDeck(p.x,p.z)){
      const dest=ikoyiSites.find(s=>s.id===route?.id);
      if(place){objective('IKOYI',place.title,place.label);tip('E',place.label,place.title);}
      else if(dest){objective('IKOYI',dest.title,Math.ceil(dist(dest))+' m · Enter from Hotel Row');pointTo(dest,1.6);}
      else objective('IKOYI   /   MARINA',site||'Hotel Row',site?'Walk to the reception desk':marinaAccess(life.district.ikoyi)?'Private piers south · Launch west, jet ski east':'Hotels north · Waterfront homes south · Both include marina access');
      return;
    }
    if(place?.label){
      objective('LEKKI   /   ADMIRALTY',place.title,site||'Estate entrance');tip('E',place.label,place.title);
    }else if(route&&p.z>504){
      objective('LEKKI   /   '+(life.district.lekki.order===route.id?'EMBER DELIVERY':'DIRECTIONS'),route.name,Math.ceil(dist(route))+' m · Follow the gold marker');
      pointTo(route,1.6);
    }else if(site){
      objective('LEKKI   /   ADMIRALTY',site,site==='Palm Exchange'?'Market Pantry and Adire Studio · Walk up to a counter':site==='Ember Grill'?'Visit the counter for meals and delivery work':'Walk to the centre of the lounge');
    }else if(linkStage&&!life.linkPaid){
      const d=dist(lekkiDrop);
      objective('LEKKI   /   ₦300 DELIVERY','Palm Exchange',onFoot?'Get back in the car':d<5?'Stop inside the gold circle':Math.ceil(d)+' m · Follow the boulevard and stop in the gold circle',Math.min(99,Math.max(0,(p.z-228)/3.76)));
      pointTo(lekkiDrop,1.35);
    }else objective('LAGOS   /   WATERFRONT',p.z>=504?'Lekki · Admiralty':'Lekki–Ikoyi Link Bridge',p.z>=504?'Open the Island phone → Lekki for shops and villas':'Lekki to the south · Island to the north');
    return;
  }
  if(courseRide||atLookout){
    if(!courseRide){
      pointTo(goal,1.45);tip('F','Use','Mount the BMX');
    }else if(courseResult==='missed')tip('F','Use','Return to the lookout');
    else tip('W','Go','Build speed for the jump');
    return;
  }
  if(marinaJob.step){
    const step=marinaJob.step,inside=office?.containsRoom(p.x,p.z);
    const tag='01   /   FIRST SHIFT';
    if(step==='talk'){
      const near=nearbyPerson()===trial.guide;
      objective(tag,'Meet Kemi',save.playerName+', Kemi needs a car delivered to the landing. The job pays ₦250.',0);
      if(near)tip('E','Talk','Speak to Kemi');
      else if(dist(trial.start)<1.2)tip('W','Go','Walk through the open door');
      else tip('W A S D','←  Go  →',inside?'Move closer to the counter':'Walk into the dispatch office');
      if(!near)pointTo(goal,inside?1.82:1.55);
    }else if(step==='papers'){
      objective(tag,'Take the papers',canTakePapers()?'The papers are right in front of you.':'Move up to the counter inside the office.',25);
      if(canTakePapers())tip('E','Collect','Pick up the papers');
      else {pointTo(goal,1.14);tip('A  D','←   →','Turn towards Kemi’s counter');}
    }else if(step==='car'){
      const near=!inside&&vehicleAtHand()?.model===carModel;
      objective(tag,'Get in the car',inside?'Go back through the open door. Your car is on the bridge.':'Walk to the marked car on the bridge.',50);
      pointTo(goal,inside?1.45:1.97);
      if(near)tip('F','Use','Enter the car');
      else if(inside){
        const delta=normalize(Math.atan2(p.x-goal.x,p.z-goal.z)-yaw-(mobile?lookYaw:0));
        if(Math.abs(delta)>2.58)tip('S','Back','Back out through the doorway');
        else if(Math.abs(delta)<.52)tip('W','Go','Walk out to the bridge');
        else tip(delta>0?'A':'D',delta>0?'←':'→','Turn towards the door');
      }else tip('W A D','← Go →','Move to the marked car');
    }else{
      const d=dist(trial.finish);
      objective(tag,onFoot?'Return to the car':'Park at the landing',onFoot?'Get back in to finish the delivery.':Math.ceil(d)+' m   ·   Stop inside the gold ring.',75);
      if(onFoot)tip('F','Use','Get back in');
      else if(d<9||v.length()>8)tip('S','Brake','Brake and come to a stop');
      else tip('W   A D','Go   ← →','Accelerate and steer');
      pointTo(goal,onFoot?2:1);
    }
    return;
  }
  if(life.duty){
    if(onFoot)tip('F','Use','Get back in your car');
    else if(dist(bay.position)<12)tip('S','Brake','Stop inside the ring');
    else tip('W  A D','Go   ← →','Follow the gold marker');
    pointTo(goal,onFoot?2:1.25);return;
  }
  if(quay.inSuite(p.x,p.z)&&!life.run){
    const h=life.district.suite;
    objective(h.owned?'YOUR HOME   /   ÀJÀLÁ':'OPEN HOUSE   /   ÀJÀLÁ','Eko House',
      listed(life.district,'suite')?'Rental · Manage on your phone':h.owned?'Furnish at the entrance · Sleep in the bedroom':'Free tour · ₦'+quote(life.district,'suite').toLocaleString('en-NG')+' to own · Enquire at the entrance');
    if(place)tip('E','Home',place.title);
    else pointTo(h.owned&&p.x>stops.suite.x+2?stops.suiteBed:stops.suite,1.4);
    return;
  }
  if(quay.inMart(p.x,p.z)&&!life.run){
    const count=life.district.basket.length;
    objective('ÀJÀLÁ   /   GROCERIES','Quay Fresh',!openAt(mart,save.minute)?'Closed until 07:00 · Exit through the front':
      count?'Basket × '+count+' · Pay Bisi at the back':'Drinks and snacks along both walls · Pay at the back');
    if(place)tip('E','Shop',place.title);
    else if(count)pointTo(stops.mart,1.4);
    return;
  }
  if(quay.inRecords(p.x,p.z)&&!life.run){
    const r=life.district.records,open=openAt(records,save.minute);
    objective(r.owned?'YOUR BUSINESS   /   ÀJÀLÁ':'ÀJÀLÁ   /   VINYL','Lagoon Records',
      !open?'Closed until 09:00. The door is open for you to leave.':
      r.owned?r.stock+' copies left · ₦'+r.till+' in the till':'Listen by the shelves or meet Dami at the counter.');
    if(place)tip('E','Talk',place.title);
    else if(open)pointTo(stops.records,1.5);
    return;
  }
  if(quay.inside(p.x,p.z)&&!life.run){
    objective('PALM COURT   /   03','Welcome home','Rest or choose your furnishings.');
    if(place?.id==='inside')tip('E','Home','Manage your flat');
    return;
  }
  const quest=district.quest();
  if(quest&&goal){
    const local=district.local();
    const atStop=place?.id===quest[0];
    const venue=local&&venues.find(v=>v.id===quest[0]);
    const shut=venue&&!openAt(venue,save.minute);
    objective('ÀJÀLÁ  /  '+quest[1].toUpperCase(),local?quest[2]:'Take the ferry to Àjàlá',
      shut?'Opens at '+venue.open+':00 · Wait at the door':Math.ceil(dist(goal))+' m  ·  '+(atStop?place.title:local?goal.name:'Old Marina ferry stop'));
    if(atStop||place?.dock===0)tip('E','Talk',place.title);
    else if(!local&&dist(goal)>100)mapTip('Travel to the ferry stop');
    else if(!onFoot)tip('F','Use','Stop and get out near the landing');
    else if(local&&p.z<shoreZ+20&&goal.z>shoreZ+28)tip('W A S D','Stick',goal.x>centerX?'Go around the east end of the shops':'Go around the west end of the shops');
    else tip('W A S D','Stick','Follow the gold marker');
    pointTo(cornerTo(goal),1.65);return;
  }
  // Show the market objective as soon as the passenger steps ashore.
  // The return boat is still available via the nearby interaction.
  if(place?.dock===1&&id==='market'&&!district.pin){
    objective('02   /   FRESH CATCH',life.district.order?goal.name:'Find Sade',
      life.district.order?'Follow the marker to finish your delivery.':'Walk along the jetty to the red kitchen.');
    tip('W','Go','Walk into the market');pointTo(goal,1.7);dot(goal.x,goal.z,'#ffe087',4);return;
  }
  if(district.pin||life.district.order||id==='market'&&district.local()||place?.dock!=null){
    if(place)tip('E',place.dock!=null?'Ferry':'Talk',place.title);
    else if(goal){
      if(dist(goal)>110)mapTip('Find the ferry stop');
      else if(!district.local())tip('Shift + W','Pace + Go','Follow the bridge to the ferry');
      else if(goal===stops.kitchen&&!quay.indoor(p.x,p.z))tip('W A S D','← Go →','Enter the red kitchen');
    }
    if(goal&&place?.dock==null)pointTo(cornerTo(goal),1.6);
    if(id==='market'&&district.local()&&!district.pin&&place?.dock==null){
      write(get('phase'),'02   /   FRESH CATCH');
      if(!life.district.order&&openAt(venues[0],save.minute)){
        write(get('objective'),'Find Sade');
        write(get('detail'),'Kemi sent you to the red kitchen. Ask Sade about a delivery.');
      }
    }
    return;
  }
  if(goal)dot(goal.x,goal.z,'#ffe087',4);
  if(id==='market'){
    objective('02   /   FRESH CATCH','Take the ferry','Sade has work for you at Àjàlá Quay. Board at Old Marina.');
    if(!onFoot&&dist(goal)>100)mapTip('Travel to the ferry stop');
    else if(!onFoot)tip('F','Use','Stop and get out by the landing');
    else if(dist(goal)>100)mapTip('Travel to the ferry stop');
    else tip('Shift + W','Pace + Go','Follow the bridge to the ferry');
    pointTo(goal,1.75);
  }else if(id==='cloth'){
    const near=goal&&dist(goal)<9;
    objective('03   /   AFTER THE RAIN',near?'Meet Bisi':'Head to Broad Street',
      near?'Ask Bisi about the fabric delivery.':'Sade’s friend Bisi is waiting for you on Broad Street.');
    if(!near)mapTip('Travel to Broad Street');
    else if(!onFoot)tip('F','Use','Step out beside Bisi');
    else {
      pointTo(goal,2.1);
      if(!parked.visible||parked.position.distanceTo(goal)>7)mapTip('Travel to Broad Street for your car');
      else if(nearbyPerson()===bisi)tip('E','Talk','Talk to Bisi');
      else tip('W A D','← Go →','Walk over to Bisi');
    }
  }else if(id==='ride'){
    objective('04   /   HARBOUR DROP','Head to the lookout','Bisi knows a downhill route. Find the BMX at Harbour Lookout.');
    mapTip('Travel to Harbour Lookout');
  }else if(id==='dispatch'){
    objective('01   /   FIRST SHIFT','Meet Kemi','The dispatch office is at Old Marina.');
    mapTip('Return to dispatch');
  }else if(!partnership||!bisi||dist(bisi.avatar.position)>9){
    if(life.district.orders&&!life.air.partner&&!district.pin&&!district.local())
      return objective('ÀJÀLÁ QUAY','A message from the quay','Open the island phone and choose Àjàlá Quay.');
    objective('LAGOS ISLAND','Make your own way','Open the phone for jobs or explore the island.');
  }
}

function ticketList(){
  const section=get('tickets'),list=get('ticketRows');
  section.hidden=!life.tickets.length;
  const due=life.tickets.reduce((sum,t)=>sum+t.fee,0);
  section.querySelector('summary').textContent='Traffic fines · ₦'+due+' outstanding';
  list.replaceChildren();
  for(const t of life.tickets){
    const row=document.createElement('div'),text=document.createElement('span'),pay=document.createElement('button');
    text.textContent=[offences[t.kind][0],t.plate,t.place,t.details].filter(Boolean).join(' · ');
    pay.textContent='Pay ₦'+t.fee;pay.disabled=life.cash<t.fee;
    pay.onclick=()=>{
      if(life.payTicket(t)){ticketList();missionMap();dispatchNotice('Fine paid · ₦'+t.fee,2.5)}
    };
    row.append(text,pay);list.append(row);
  }
}
function issueTicket(ticket){
  const fee=life.cite(ticket);
  if(ticket.kind==='reckless'&&mode==='free'&&!crossing)chase(1);
  dispatchNotice(offences[ticket.kind][0]+' · ₦'+fee+' · Map → Traffic fines',4);
}
function roadRules(dt,hand){
  if(parkingCar){
    const active=parkingCar===parked?parked.visible:parkingCar.parent===scene&&parkingCar.visible;
    const ticket=laws.parking(dt,active?parkingCar.position:null);
    if(!laws.parked)parkingCar=null;
    if(ticket)issueTicket(ticket);
  }
  if((travel!=='car'&&travel!=='motorbike')||boarding||crossing||mode==='caught'||impactTrial){
    laws.resetDrive();roadInfo=null;return;
  }
  const p=player.position,bike=travel==='motorbike',speed=v.length();
  const witness=speed>9&&(readers.some(r=>r.point.distanceToSquared(p)<28**2&&clearLine(r.point,p))||
    police.some(u=>u.car.visible&&u.occupied&&!u.disabled&&u.car.position.distanceToSquared(p)<38**2&&clearLine(u.car.position,p)));
  roadInfo=laws.drive({x:p.x,z:p.z,yaw,speed,vx:v.x,vz:v.z,hand,vi:viDeck(p.x,p.z),
    length:bike?1.26:carAt(player,currentSpec().style).l,time:worldTime,witness,
    plate:bike?'Motorbike':carModel.userData.registration},dt);
  if(roadInfo.ticket)issueTicket(roadInfo.ticket);
}
function showRoadLaw(){
  const el=get('roadLaw'),parking=laws.parked;
  el.hidden=!parking&&!roadInfo;
  if(el.hidden)return;
  const light=roadInfo?.light;
  const cue=parking?'Move car · '+Math.ceil(parking.remaining)+'s':
    light?light.color.toUpperCase()+' · '+Math.max(0,Math.round(light.gap))+' m':roadInfo.warning;
  el.dataset.light=parking||roadInfo?.warning?'amber':light?.color||'';
  write(el,[roadInfo?'Limit '+roadInfo.limit:'',cue].filter(Boolean).join('   /   '));
}

function openStreetMap(){
  ticketList();
  if(fare)return boardingHint('Finish the airport trip or reset to cancel');
  if(crossing||boarding)return;
  if(streetMap.open) return;
  keys.clear();
  const canvas=get('overview'),ctx=canvas.getContext('2d');
  const margin=24,w=canvas.width-2*margin,h=canvas.height-2*margin;
  const point=(x,z)=>[margin+(x-bounds[0])*w/(bounds[2]-bounds[0]),margin+(z-bounds[1])*h/(bounds[3]-bounds[1])];
  ctx.fillStyle='#263128';
  ctx.fillRect(0,0,canvas.width,canvas.height);
  explore();
  ctx.drawImage(mapBackdrop,margin,margin,w,h);
  paintBridge(ctx,point);
  ctx.drawImage(veil,margin,margin,w,h);
  const showers=weather.mode==='showers';
  get('explored').textContent=life.districts.size+(life.districts.size===1?' block visited   ·   ':' blocks visited   ·   ')+(showers?'Blue shading shows rain':'Explore to reveal landmarks');
  if(showers){
    ctx.fillStyle='#61b5ff';
    for(let i=0;i<64;i++)for(let j=0;j<64;j++){
      const rain=showerAt(bounds[0]+(i+.5)*(bounds[2]-bounds[0])/64,bounds[1]+(j+.5)*(bounds[3]-bounds[1])/64,save.minute);
      ctx.globalAlpha=rain*.46;
      ctx.fillRect(margin+i*w/64,margin+j*h/64,w/64+.15,h/64+.15);
    }
    ctx.globalAlpha=1;
  }
  if(forecourt&&discovered(forecourt.x,forecourt.z)){
    const [fx,fz]=point(forecourt.x,forecourt.z);
    ctx.font='bold 15px Arial';ctx.fillStyle='#89ece4';
    ctx.fillRect(fx-5,fz-5,10,10);ctx.fillText('FUEL',fx+9,fz-13);
    const [wx,wz]=point(works.origin.x,works.origin.z);ctx.fillStyle='#ffbd57';ctx.fillRect(wx-4,wz-4,8,8);ctx.fillText('REPAIR',wx-62,wz+21);
  }
  // Mark intact seating with a bench silhouette, keeping the roads legible.
  for(const p of panels)if(p.bench&&!p.broken){
    const [sx,sy]=point(p.x,p.z);
    ctx.fillStyle='#91e1e6';
    ctx.fillRect(sx-7,sy-5,14,4);ctx.fillRect(sx-8,sy,16,2);
    for(const side of [-6,4])ctx.fillRect(sx+side,sy+2,2,4);
  }
  drawLink(ctx,point);
  const [lx,lz]=point(linkX,582);
  ctx.font='bold 15px Arial';ctx.fillStyle='#ffdf91';ctx.fillText('LEKKI',lx+12,lz-10);
  drawQuay(ctx,point);
  const [qx,qz]=point(centerX+55,shoreZ+34);
  ctx.font='bold 16px Arial';ctx.fillStyle='#9eeee3';ctx.fillText('ÀJÀLÁ QUAY',qx,qz);
  const destination=storyDestination();
  if(destination) {
    const [dx,dz]=point(destination.x,destination.z);
    ctx.fillStyle='#ffe087';
    ctx.beginPath();
    ctx.arc(dx,dz,8,0,2*Math.PI);
    ctx.fill();
  }
  ctx.font='700 18px Arial';
  ctx.textBaseline='middle';
  ctx.lineWidth=5;
  ctx.strokeStyle='#263128';
  ctx.fillStyle='#e7e6d6';
  for(const [label,x,z] of overviewLabels) {
    if(!discovered(x,z))continue;
    const [px,pz]=point(x,z);
    ctx.strokeText(label,px,pz);
    ctx.fillText(label,px,pz);
  }
  if(party.point){
    const [cx,cz]=point(party.point.x,party.point.z);
    ctx.fillStyle='#67ffed';ctx.beginPath();ctx.arc(cx,cz,7,0,2*Math.PI);ctx.fill();
    ctx.fillText('CREW',cx+10,cz-12);
  }
  const [x,z]=point(player.position.x,player.position.z);
  ctx.fillStyle='#c1fa67';
  ctx.beginPath();
  ctx.arc(x,z,7,0,2*Math.PI);
  ctx.fill();
  missionMap();streetMap.showModal();
}
get('mapButton').onclick=openStreetMap;
get('closeMap').onclick=()=>streetMap.close();
let quayObjective=false;
function quayHud(){
  if(mode!=='free'||life.duty||marinaJob.step||courseRide){quayObjective=false;return;}
  const local=district.local();
  const place=marketContact();
  const target=district.guide()||(local&&!life.district.orders?stops.kitchen:null);
  if(!crossing&&!local&&!target&&place?.dock==null){
    if(quayObjective&&get('phase').textContent.startsWith('QUAY'))showFreeRoam();
    quayObjective=false;return;
  }
  quayObjective=true;
  let phase='QUAY   /   ÀJÀLÁ',objective='Explore the market',detail=touchDevice.matches?'Tap the phone for directions':'I · Phone and local directory',progress=0;
  if(crossing?.rail){
    const dest=stopsML[1-crossing.from],t=crossing.elapsed;
    phase='M1   /   MAINLAND';objective='To '+towns[dest.i];
    detail=t<0?'Shuttle arriving · '+Math.ceil(-t)+' s':t<1.5?'Boarding':t>13.5?'Arriving':'Next stop · '+dest.title;
    progress=Math.max(0,t/rideDuration);dot(dest.x,dest.z,'#ffe087',4);
  }else if(crossing){
    const dest=docks[1-crossing.from];
    phase='QUAY LINE   /   01';objective='To '+dest.name;
    detail=crossing.exit?'Stepping ashore':crossing.elapsed<1.6?'Boarding':'On the ferry';
    progress=1-Math.abs(dest.z-quay.boat.z)/127;
    dot(dest.x,dest.z,'#ffe087',4);
  }else if(place?.dock!=null){
    phase='QUAY LINE   /   01';objective=place.title;
    const eta=secondsToDock(ferrySeconds,place.dock);
    detail=(touchDevice.matches?'Ferry · ':'E · ')+(eta?'Wait and board   ·   '+Math.ceil(eta)+' s':'Board now   ·   Free');
  }else if(target){
    const d=Math.hypot(target.x-player.position.x,target.z-player.position.z);
    const task=district.tripTarget();
    const running=task&&target===stops[task];
    phase=running?'QUAY   /   FISH RUN   ·   ₦250':'QUAY   /   DIRECTIONS';
    objective=running?task==='catch'?'Collect the cooler':'Return to Sade':target.name;
    detail=Math.ceil(d)+' m   ·   '+(d<3&&place?(touchDevice.matches?'Tap Talk':'E · '+place.title):target===stops.kitchen?'Walk in and speak to Sade':target===stops.catch?'Find the blue canopy':target===stops.marina?'Old Marina ferry stop':'Follow the gold marker');
    const shop=target===stops.mart?mart:target===stops.records?records:venues.find(v=>stops[v.id]===target);
    if(shop&&!openAt(shop,save.minute)){
      detail=place?.id===shop.id?(touchDevice.matches?'Tap Talk to wait until opening':'E · Wait until opening'):'Opens at '+shop.open+':00   ·   Wait at the door';
    }
    progress=running&&task==='kitchen'?.5:0;
    const work=district.shiftGuide();
    if(work&&local&&target===stops[work.site]){
      phase='QUAY   /   '+work.title;objective=work.name;progress=work.progress;
      detail=Math.ceil(d)+' m · '+(place&&d<3?(touchDevice.matches?'Tap Talk':'E · '+place.title):work.detail);
    }
    const iconOffset=local&&target===stops.catch?4:local&&shop?-5:0;
    const bend=cornerTo(target);
    if(bend!==target){
      map.beginPath();map.moveTo(mapRadius,mapRadius);
      map.lineTo(mapRadius+(bend.x-player.position.x)*mapScale,mapRadius+(bend.z-player.position.z)*mapScale);
      map.strokeStyle='#ffe087';map.lineWidth=1.8;map.stroke();
      dot(bend.x,bend.z,'#ffe087',2.7);
    }
    dot(target.x,target.z+iconOffset,'#ffe087',3.6);
  }
  get('phase').textContent=phase;
  get('objective').textContent=objective;
  get('detail').textContent=detail;
  get('progress').style.width=(100*progress)+'%';
}
function floodHud(){
  const e=flood.active,p=player.position;
  if(!e||!flood.near(p)||mode!=='free'||crossing)return;
  const action=travel==='foot'?flood.action(p):'';
  const level=Math.round(100*flood.depth(p));
  const pump=e.age>=16&&!e.pumping;
  const target=pump?flood.pump:flood.shelter;
  const metres=Math.round(Math.hypot(p.x-target.x,p.z-target.z));
  write(get('phase'),'ÀJÀLÁ   /   '+(e.grid?'FLOOD RESPONSE':'POWER OUT')+'   ·   '+e.out+'/'+e.people.length+' SAFE');
  const title=e.returning?'Market reopening':e.cleared?'Restoring power':pump?'Start Pump 04':
    e.safe?'Draining the market':e.guided?'Keep the path clear':'Reach the green shelter';
  write(get('objective'),title);
  const detail=e.returning?'Keep clear of the fallen palm.':e.cleared?'Rescue crew at the damaged mast.':
    pump?'Orange pump · '+metres+' m':e.safe?'Pump running · '+Math.round(e.level*100)+' cm at the jetty':
    e.guided?'Rescue crew assisting Kunle.':'Muster point · '+metres+' m';
  write(get('detail'),(level>=4?level+' cm here · ':'')+detail);
  get('progress').style.width=(100*e.out/e.people.length)+'%';
  guideKey.hidden=waypoint.hidden=true;
  if((!e.cleared&&!e.safe)||pump)pointTo(target,pump?1.8:3.36);
  if(action){
    get('touchTalk').hidden=false;
    write(get('touchTalk'),action==='Call 112'?'112':action==='Start pump'?'Pump':'Guide');
    write(get('actionHint'),(mobile?'Tap ':'E · ')+action);
    if(!mobile){
      write(guideKey.firstElementChild,'E');write(guideKey.lastElementChild,action);guideKey.hidden=false;
    }
  }else if(p.z<shoreZ+20||shopAtPlayer()?.outage){
    get('touchTalk').hidden=true;write(get('actionHint'),level>19?'Deep water · Wading':shopAtPlayer()?.outage?'Power cut':'');
  }
}
function hud() {
  if(active)explore();
  get('speed').textContent=String(Math.round(v.length()*3.6)).padStart(3,'0');
  const atMarket=district.local()&&!crossing;
  const onLink=linkDeck(player.position.x,player.position.z);
  write(get('districtName'),onLink?(inIkeja(player.position.x,player.position.z)?'IKEJA, LAGOS':mainlandDeck(player.position.x,player.position.z)?towns[Number(player.position.x< -514)].toUpperCase()+', LAGOS':viDeck(player.position.x,player.position.z)?'VICTORIA ISLAND, LAGOS':ikoyiDeck(player.position.x,player.position.z)?'IKOYI, LAGOS':player.position.z>=504?'LEKKI, LAGOS':'LEKKI–IKOYI LINK BRIDGE'):atMarket?'ÀJÀLÁ QUAY, LAGOS':'LAGOS ISLAND, NIGERIA');
  mapScale=(crossing?.flight||crossing?.shuttle)?.17:onLink?.86:atMarket?2.05:crossing?.61:.28;
  map.fillStyle='#202e25';
  map.fillRect(0,0,174,174);
  map.drawImage(mapBackdrop,
    mapRadius+(bounds[0]-player.position.x)*mapScale,mapRadius+(bounds[1]-player.position.z)*mapScale,
    (bounds[2]-bounds[0])*mapScale,(bounds[3]-bounds[1])*mapScale);
  if(crossing?.shuttle){
    const {time,pose}=link.terminal;
    waypoint.hidden=guideKey.hidden=get('touchTalk').hidden=get('energy').hidden=true;
    pad.style.visibility='hidden';
    write(get('districtName'),'IKEJA  /  ISLAND SHUTTLE');
    write(get('phase'),ticketCode(crossing.from)+' · '+hallName[1-crossing.from]+' arrivals');
    write(get('objective'),pose.phase);
    write(get('detail'),time<12?'Loading bags · Doors close in '+Math.ceil(12-time)+' s':time>=arrival?'Follow the signs to baggage claim':Math.round(pose.h)+' m altitude · '+Math.ceil(arrival-time)+' s to stand');
    get('progress').style.width=(100*time/turnaround)+'%';
    write(get('rideMode'),'Island shuttle');write(get('actionHint'),'');
    dot(pose.x,pose.z,'#c1fa67',3);
    return;
  }
  if(crossing?.flight){
    const f=pilot.state,[x,z]=flightTarget(f);
    pilot.display(mobile||touchDevice.matches);
    write(get('districtName'),f.type==='jet'?'IKEJA  /  PASSENGER JET':'IKEJA  /  HELICOPTER');
    dot(x,z,'#ffce50',5);dot(f.x,f.z,'#c1fa67',3);
    return;
  }
  if(atMarket){
    const xy=(x,z)=>[mapRadius+(x-player.position.x)*mapScale,mapRadius+(z-player.position.z)*mapScale];
    drawQuay(map,xy);
    map.save();
    map.font='bold 8px Arial';map.textAlign='center';
    for(const [i,v] of venues.entries()){
      const [x,y]=xy(centerX+v.x,shoreZ+25);
      map.fillStyle=['#943e25','#174887','#054b47'][i];map.fillRect(x-14,y-11,28,22);
      map.fillStyle='#fff0cd';map.fillText(['FOOD','ADIRE','BANK'][i],x,y+3);
    }
    const [fx,fz]=xy(stops.catch.x,stops.catch.z);
    map.fillStyle='#0c4866';map.fillRect(fx-12,fz-9,24,14);
    map.fillStyle='#fff0cd';map.fillText('FISH',fx,fz+1);
    const [sx,sz]=xy(stops.stall.x,stops.stall.z);
    map.fillStyle=life.story.owned?'#116253':'#913a19';map.fillRect(sx-14,sz-9,28,14);
    map.fillStyle='#fff0cd';map.fillText(life.story.owned?'MINE':'STALL',sx,sz+1);
    for(const [key,title] of [['suite','EH'],['mart','QF'],['records','LP'],['flat','03'],['studio','FM'],['fola','F'],['efe','E']]){
      const [u,v]=xy(stops[key].x,stops[key].z);
      map.fillStyle='#173441';map.fillRect(u-8,v-5,16,11);
      map.fillStyle='#ffce80';map.fillText(title,u,v+3);
    }
    map.fillText('FERRY',...xy(centerX,shoreZ-12));
    map.restore();
  }
  if(party.point)dot(party.point.x,party.point.z,'#67ffed',4);
  if(mode==='safeHouse') dot(safeHouse.x,safeHouse.z,'#ffe087',4);
  if(mode==='free') {
    const goal=marinaDestination();
    if(goal) dot(goal.x,goal.z,'#ffe087',4);
  }
  for(const record of cycles) {
    if(record!==cycle&&record.model.position.distanceToSquared(player.position)<63**2)
      dot(record.model.position.x,record.model.position.z,'#a9d6e7',2.6);
  }
  document.body.classList.toggle("pursuitActive",mode==="chase");
  for(const {car} of police) if(car.visible) dot(car.position.x,car.position.z,mode==='chase'?'#ff775c':'#72caff',3.1);
  if(mode==='chase'&&wanted.s.stage==='search')dot(lastSeen.x,lastSeen.z,'#ffcf68',4);
  if(brigade.active){
    const e=brigade.active;
    dot(e.source.x,e.source.z,'#ff5530',4.6);
    if(brigade.engine?.visible)dot(brigade.engine.position.x,brigade.engine.position.z,'#73eafc',3.3);
  }
  if(flood.active){
    dot(flood.shelter.x,flood.shelter.z,'#6affb8',4.6);
    dot(flood.pump.x,flood.pump.z,'#ff9d30',3.7);
  }
  for(const p of projects)if(Math.abs(player.position.x-p.x)<130)dot(p.x,p.z,development[p.id].built===p.finish?'#67dfbd':'#ffad39',3.75);
  if(jobOpen('quay'))dot(centerX+11,shoreZ+13,'#ffad39',3.8);
  if(jobOpen('road'))dot(flood.road.x,flood.road.z,'#ffad39',3.8);
  if(flood.street.level>.08&&flood.road)dot(flood.road.x,flood.road.z,'#66ccff',4.3);
  for(const r of incidents.keys())dot(r.car.position.x,r.car.position.z,'#ff8437',4);
  if(truck?.root.visible)dot(truck.root.position.x,truck.root.position.z,'#75ebf4',3.5);
  if(blockade)dot(blockade.x,blockade.z,blockade.ready?'#ff3434':'#f7bd48',5);
  for(const u of police)if(u.detail&&u.driver.parent===scene)dot(u.driver.position.x,u.driver.position.z,'#ff995b',2.6);
  if(quayOfficer?.visible)dot(quayOfficer.position.x,quayOfficer.position.z,'#ff775c',3);
  if(helicopter.visible) dot(helicopter.position.x,helicopter.position.z,'#ffb68a',4.1);
  get('airSupport').hidden=!helicopter.visible;
  tripHud();quayHud();
  const airport=airportGoal();
  airportRing.visible=!!airport&&mode==='free'&&travel==='car'&&(!!fare||!!airport.job);
  if(airportRing.visible)airportRing.position.set(airport.x,.625,airport.z);
  if(onLink||fare){
    const dest=airport||district.lekkiGuide()||(linkStage?lekkiDrop:null);
    if(dest)dot(dest.x,dest.z,'#ffd865',4);
  }
  if(travel==='car')for(const site of readers)if(site.point.distanceTo(player.position)<130)dot(site.point.x,site.point.z,'#76beff',3);
  if(forecourt&&forecourt.distanceTo(player.position)<190)dot(forecourt.x,forecourt.z,'#89ece4',2.3);
  if(works&&works.origin.distanceTo(player.position)<190)dot(works.origin.x,works.origin.z,'#ffbd57',2.6);
  const servicing=atWorks(),fueling=atPumps();
  const canTalk=travel==='foot'&&!onFloor()&&!changingPose()&&nearbyPerson();
  const canCollect=canTakePapers();
  const nearby=travel==='foot'&&!boarding?vehicleAtHand():null;
  const carLocked=nearby?.model===homeCar&&dispatchLocksCar();
  const action=!nearby?'':isRoadCar(nearby.type)?
    (nearby.record?.occupied?'F · Take over '+fleetSpecs[nearby.type].name:!nearby.record&&dispatchLocksCar()?'Collect the dispatch papers first':'F · Enter '+(nearby.record?fleetSpecs[nearby.type].name:'car')):
    cycleSpecs[nearby.type]?'F · Mount '+cycleSpecs[nearby.type].name:'F · Board '+nearby.record.name;
  get('rideMode').textContent=boarding?'':travel==='car'?currentSpec().name:travel==='foot'?(onFloor()?(v.length()>.035?'Crawling':'Prone'):crouching?'Crouched':'On foot'):onCycle()?cycleSpecs[cycle.style].name:vessel.name;
  if(!touchDevice.matches)get('actionHint').textContent=travel==='foot'
    ?onFloor()?'L · Stand    /    Z · Crouch':clearanceHint>worldTime?'Need more room to lie down':changingPose()?''
    :[canCollect?'E · Collect dispatch papers':canTalk?'E · Talk to '+canTalk.name:'',action].filter(Boolean).join('  /  ')
    :'F · '+(onCycle()?(courseResult==='missed'?'Return to lookout':'Dismount'):travel==='car'?'Exit car':'Disembark near the bridge');
  else get('actionHint').textContent=clearanceHint>worldTime?'Need more room to lie down':
    carLocked?'Collect the dispatch papers first':'';
  if(fare)get('actionHint').textContent=worldTime<hintExpiry?accessHint:fare.job.name+' · '+fare.job.to.title;
  else if(boarding)get('actionHint').textContent=boarding.driver?'Taking over vehicle…':boarding.entering?'Getting in…':'Getting out…';
  else if(worldTime<hintExpiry)get('actionHint').textContent=accessHint;
  if(travel==='car'&&!borrowed&&!boarding){
    const fuel=life.car(carIndex).fuel;
    if(fuel<10)get('actionHint').textContent=(fuel?'Low fuel':'Tank empty')+(touchDevice.matches?' · Pause → Garage':' · G to refuel');
  }
  if(fueling&&worldTime>=hintExpiry)get('actionHint').textContent=v.length()>.45?'Lagoon Energy · Stop to refuel':touchDevice.matches?'Fuel · ₦25 / Pause → Garage for options':'E · Fill ₦25 / G · Fuel options';
  if(servicing)get('actionHint').textContent=!atBay()?'Stop inside Eko Motor Works':touchDevice.matches?'Tap Service':'E · Repair and paint';
  get('touchTalk').hidden=!servicing&&!fueling&&!canTalk&&!canCollect&&speech.hidden;
  const onFoot=travel==='foot';
  const energy=life.profile(driverId()).energy;
  const health=condition(avatar);
  const state=reactions.active.get(leadFall);
  const bodyLabel=state?(state.stage==='recover'?'Getting up':state.fall?'Down':'Off balance'):
    health.trip>0?'Stumbling':health.fatigue>.42&&!hands.ready?'Catching breath':health.hurt>.045?'Injured':winded||health.effort>.6&&v.length()<2?'Catching breath':'Stamina';
  get('energy').hidden=!onFoot||energy>=.995&&bodyLabel==='Stamina';
  if(onFoot)get('energy').textContent=(bodyLabel==='Stamina'?'':bodyLabel+' · ')+'Stamina '+Math.round(100*energy)+'%';
  if(!onFoot||crossing||boarding||crouching||onFloor())fightPad=false;
  get('touchFight').hidden=!onFoot;
  write(get('touchFight'),fightPad?'Move':onFloor()||crouching?'Stand':'Fight');
  get('combatButtons').hidden=!fightPad;
  get('combatInfo').hidden=!onFoot||!(hands.ready||fightPad||spar);
  write(get('touchPunch'),clinch?'Push':hands.parry?'Counter':hands.style===1?(hands.chain?'Hook':'Body'):'Punch');
  write(get('touchDodge'),clinch?'Trip':'Dodge');
  for(const id of ['touchFire','touchReload','touchStyle','touchBlock']){
    const button=get(id);
    const hidden=!!clinch||spar&&(id==='touchFire'||id==='touchReload');
    if(button.hidden!==hidden)button.hidden=hidden;
  }
  const opening=batonOwner&&defenders.get(batonOwner)?.exposed>worldTime&&inReach(player.position,yaw,batonOwner.avatar.position,1.43);
  const propReady=onFoot&&!spar&&!clinch&&!opening&&(fightPad||hands.ready)&&
    reachProp()&&!closestOpponent(.99);
  write(get('touchGrab'),clinch?'Let go':opening?'Disarm':propReady?'Push':'Grab');
  write(get('touchSpar'),spar?'End':'Spar');
  const tillTarget=registerTarget();
  get('touchSpar').hidden=!!clinch||!!tillTarget;
  get('touchRob').hidden=!tillTarget;

  write(get('touchStyle'),styles[hands.style]);
  write(get('combatInfo'),clinch?(touchDevice.matches?'Clinch':'K Push · O Trip · N Release'):hands.move==='reload'?'Reloading':hands.parry?'Counter now':hands.guard>.55?'Blocking':hands.move==='dodge'?'Dodge':
    hands.armed>.15?'Pistol · '+hands.ammo+' / 10':hands.stun?'Off balance':styles[hands.style]);
  if(!clinch&&opening)write(get('combatInfo'),touchDevice.matches?'Disarm now':'N · Disarm now');
  else if(propReady&&!hands.move&&!hands.stun&&hands.armed<.15&&!touchDevice.matches)write(get('combatInfo'),'N Push · K Strike');
  else if(!clinch&&spar)write(get('combatInfo'),styles[hands.style]+' · '+Math.ceil(roundEnds-worldTime)+'s · '+Math.round(100*(1-(hands.strain||0)))+'% balance');
  else if(!clinch&&defenders.size>1&&hands.ready)write(get('combatInfo'),defenders.size+' opponents · '+Math.round(100*(1-(hands.strain||0)))+'% balance');
  touchJump.hidden=fightPad;
  touchFootActions.hidden=!onFoot||fightPad;
  pad.style.visibility=crossing||boarding?'hidden':'';
  pad.classList.toggle('driving',!onFoot);
  get('touchHorn').hidden=travel!=='car';
  touchGas.hidden=touchBack.hidden=onFoot;
  write(touchGas,travel==='bicycle'?'Pedal':'Gas');
  write(get('stickLabel'),onFoot?(stick.amount?onFloor()?'Crawl':crouching?'Sneak':groundMotion(v.length()):'Move'):'Steer');
  const jumpLabel=onFoot?'Jump':onCycle()?'Hop':travel==='car'?'Drift':'Slow';
  const backLabel='Brake';
  if(touchJump.textContent!==jumpLabel) touchJump.textContent=jumpLabel;
  if(touchBack.textContent!==backLabel) touchBack.textContent=backLabel;
  if(!speech.hidden)write(speech.querySelector('small'),canCollect?(touchDevice.matches?'Tap Collect for the papers':'E · Collect the papers'):touchDevice.matches?'Tap Close':'E · Close');
  get('touchTalk').textContent=servicing?'Service':fueling?'Fuel':canCollect?'Collect':'Talk';
  const market=marketContact();
  if(market){
    if(market.id!=='listen'||worldTime>=hintExpiry)get('actionHint').textContent=(touchDevice.matches?'':'E · ')+market.title;
    get('touchTalk').hidden=false;
    get('touchTalk').textContent=market.kind==='terminal'&&life.passenger.stage?'Pass':market.label?market.label:market.dock!=null?'Ferry':market.id==='stall'?'Stall':market.id==='inside'?'Home':market.id==='flat'?'Flat':market.id==='studio'?'Mix':market.id==='suite'?'House':market.id==='suiteBed'?'Rest':market.id==='mart'?'Till':['drinks','snacks'].includes(market.id)?'Shop':market.id==='listen'?'Listen':'Talk';
  }
  const pickup=nearestFare();
  const circuit=shopSwitch();
  if(circuit){
    get('touchTalk').hidden=false;
    get('touchTalk').textContent='Lights';
    get('actionHint').textContent=(touchDevice.matches?'':'E · ')+(circuit.light?'Turn lights off':'Turn lights on');
  }
  if(!circuit&&!market&&onFoot&&speech.hidden&&worldTime>=hintExpiry&&
     quay.indoor(player.position.x,player.position.z)&&!hands.move&&reachProp()?.panel.chair){
    get('actionHint').textContent=touchDevice.matches?'Fight · Push chair':'N · Move chair';
  }
  if(pickup&&worldTime>=hintExpiry){
    get('touchTalk').hidden=false;get('touchTalk').textContent='Pick up';
    get('actionHint').textContent=(touchDevice.matches?'':'E · ')+'Pick up '+pickup.name;
  }
  if(tillTarget){
    const label=touchDevice.matches?'Fight → Hold Rob':'Hold 6 · Rob';
    get('actionHint').textContent=robbery?'Hold for cash · '+Math.min(99,Math.floor(100*robbery.time/4.2))+'%':
      demandTime?'Demanding cash · '+Math.floor(100*demandTime/.9)+'%':label+'   /   '+(touchDevice.matches?'Talk':'E · Talk');
  }else if(onFoot&&!circuit){
    const shop=shopAtPlayer();
    if(shop&&(robbery||life.shopHistory(shop.site.id).until>Date.now())){
      get('touchTalk').hidden=true;
      get('actionHint').textContent=robbery?'Security alarm · Police responding':'Service suspended · Police investigation';
    }
  }
  if(crossing){
    get('rideMode').textContent=crossing.rail?'M1 Shuttle':'Quay Line 01';
    get('actionHint').textContent='';get('touchTalk').hidden=true;
  }
  if(touchDevice.matches){
    const use=get('touchUse');
    use.hidden=!!fare||onFoot&&(!nearby||onFloor()||changingPose()||carLocked);
    write(use,onFoot?(nearby?.record?.occupied?'Take over':nearby&&isRoadCar(nearby.type)?'Enter':nearby&&cycleSpecs[nearby.type]?'Mount':'Board'):courseResult==='missed'?'Retry':'Exit');
    if(!speech.hidden&&!canCollect)write(get('touchTalk'),'Close');
  }
  const stationId=stationEntrance();
  if(stationId!==-1){
    get('touchTalk').hidden=false;write(get('touchTalk'),'Enter');
    write(get('actionHint'),(mobile?'':'E · ')+'Enter '+divisions[stationId]+' Division');
  }
  if(checks.current&&mode==='free'&&travel==='car'){
    const s=checks.current,stop=canInspect();
    if(stop){get('touchTalk').hidden=false;write(get('touchTalk'),'Check in')}
    const message=stop?(mobile?'Tap Check in':'E · Vehicle inspection'):s.reason?'Slow down and stop':'Optional inspection · Stop to check in';
    write(get('actionHint'),s.id+' · '+(s.reason?s.reason+' · ':'')+message);
  }
  const wear=travel==='car'?crashes.state(carModel):travel==='boat'?crashes.state(vessel.model):null;
  showRoadLaw();
  const status=get('condition');
  status.hidden=!wear;
  if(wear){
    const value=Math.max(1,Math.round(100*wear.damage));
    write(status,wearSummary(wear)+(engineFailed(wear)?(touchDevice.matches?' · Pause to reset':' · R reset'):''));
    status.classList.toggle('critical',value>60||wear.front>=.75||wear.rear>=.75);
  }
  get('speed').hidden=travel==='foot';
  get('speedUnit').hidden=travel==='foot';
  guideMission();
  floodHud();
  const workSite=onFoot&&!boarding&&!crossing&&!brigade.active&&speech.hidden&&repairs.nearby(player.position);
  if(workSite){
    get('touchTalk').hidden=false;write(get('touchTalk'),'Works');
    write(get('actionHint'),(mobile?'Tap Works':'E')+' · Read site notice');
  }
  const fire=brigade.active,alert=get('fireAlert');
  alert.hidden=!fire||player.position.distanceTo(fire.source)>70;
  if(!alert.hidden){
    const action=brigade.action(player.position);
    const count=fire.store?' · '+fire.out+'/'+fire.people.length+' safe':'';
    if(fire.store&&mode==='free'){
      write(get('phase'),'QUAY   /   FIRE & RESCUE');
      write(get('objective'),fire.packing?'Everyone safe':fire.guided?'Keep the entrance clear':fire.rescued?'Wait for the crew':'Help the evacuation');
      write(get('detail'),fire.packing?'The crew is packing up.':fire.guided||fire.rescued?'Stay outside the shop.':'Call out from outside the entrance.');
      get('progress').style.width=100*fire.out/fire.people.length+'%';
      waypoint.hidden=guideKey.hidden=true;
    }
    write(alert,(fire.danger||(fire.store?fire.site.name:'Vehicle fire'))+count+' · '+fire.phase);
    alert.classList.toggle('hazard',!!fire.danger);
    if(action){
      get('touchTalk').hidden=false;write(get('touchTalk'),action==='Call 112'?'112':'Guide');
      write(get('actionHint'),(mobile?'Tap ':'E · ')+action);
    }else if(shopAtPlayer()?.evacuating){
      write(get('actionHint'),'Evacuate · Front doors');get('touchTalk').hidden=true;
    }
  }
  map.fillStyle='#c1fa67';
  map.save();
  map.translate(mapRadius,mapRadius);
  map.rotate(-yaw);
  map.beginPath();
  map.moveTo(0,-6);
  map.lineTo(4.6,4.1);
  map.lineTo(0,2.2);
  map.lineTo(-4.6,4.1);
  map.closePath();
  map.fill();
  map.restore();
}
let previous=performance.now(),accumulator=0;
const tick=fixedStep;
function followTargets() {
  if(crossing?.shuttle){
    cameraAnchor.copy(player.position);
    const time=link.terminal.time;
    if(time<12||time>=arrival){
      cameraOffset.set(-724,5.3,388);aim.set(-736,3.3,366);
    }else{
      cameraOffset.set(19*Math.cos(yaw)+43*Math.sin(yaw),16,43*Math.cos(yaw)-19*Math.sin(yaw)).add(player.position);
      aim.copy(player.position);aim.y+=3;
    }
    return false;
  }
  if(crossing?.flight){
    const f=pilot.state,jet=f.type==='jet',r=jet?46:15;
    cameraAnchor.copy(player.position);
    cameraOffset.set(Math.sin(yaw)*r,jet?15:6.4,Math.cos(yaw)*r).add(player.position);
    aim.set(-Math.sin(yaw)*r*.3,jet?3:1,-Math.cos(yaw)*r*.3).add(player.position);
    return false;
  }
  const onFoot=travel==='foot';
  if(crossing?.rail){
    cameraAnchor.copy(player.position);cameraAnchor.z=541.05;cameraAnchor.y=2.2;
    aim.set(player.position.x,2.15,540);
    cameraOffset.set(player.position.x+(crossing.from?-4:4),3.35,551);
    return false;
  }
  if(crossing){
    cameraAnchor.copy(player.position);cameraAnchor.y+=1.16;
    aim.set(quay.boat.x,quayHeight+1,quay.boat.z);
    const distance=Math.max(1,Math.min(1.8,.98/camera.aspect));
    cameraOffset.set(-10,3.1,crossing.from?6:-6).applyAxisAngle(yAxis,lookYaw).multiplyScalar(zoom*distance).add(aim);
    return false;
  }
  const inShop=onFoot&&(quay.indoor(player.position.x,player.position.z)||venueAt(player.position.x-linkX,player.position.z));
  const indoors=onFoot&&(inShop||office?.containsRoom(player.position.x,player.position.z));
  const close=onFoot&&avatar===tare;
  const rolling=onFoot&&rollTime<rollDuration;
  const running=onFoot&&v.length()>2.4;
  const riding=onCycle();
  const chasing=travel==='car'&&!photoMode&&!boarding&&!passengerExit&&graphics.lens!==false&&!reducedVibration.matches;
  const speedBlend=chasing?T.MathUtils.smoothstep(v.length(),6,39):0;
  const viewYaw=yaw+lookYaw+speedBlend*steer*.063;
  if(passengerExit){
    cameraAnchor.copy(player.position);cameraAnchor.y+=1.21;
    aim.copy(player.localToWorld(new T.Vector3(.7,1,.12)));
    cameraOffset.copy(player.localToWorld(new T.Vector3(5.65,1.98,3.65)));
    return false;
  }
  if(boarding?.guestStart){
    cameraAnchor.copy(boarding.frame.position);cameraAnchor.y+=1.23;
    aim.copy(boarding.frame.localToWorld(new T.Vector3(0,1,.12)));
    cameraOffset.copy(boarding.frame.localToWorld(new T.Vector3(-.6,2.55,6.36)));
    return false;
  }
  if(boarding){
    const b=boarding;
    const focus=avatar.getObjectByName('spine03')?.getWorldPosition(cameraAnchor)??cameraAnchor.copy(b.frame.position);
    aim.copy(focus).lerp(b.frame.localToWorld(new T.Vector3(0,1,b.stand.z)),.34);
    cameraOffset.copy(b.frame.localToWorld(new T.Vector3(b.side*(b.car?4.65:3.65),b.boat?2.45:1.73,b.stand.z+(b.car?2.9:2.3))));
    return false;
  }
  if(photoMode) {
    cameraAnchor.copy(player.position);
    if(closePortrait) {
      avatar.getObjectByName('head')?.getWorldPosition(cameraAnchor);
      cameraAnchor.y-=.076;
    } else cameraAnchor.y+=onFoot?1.04-.76*downTime/downDuration:1.12;
    aim.copy(cameraAnchor);
    cameraOffset.set(0,0,closePortrait?1.08:onFoot?3.45:6.4)
      .applyAxisAngle(xAxis,lookPitch).applyAxisAngle(yAxis,viewYaw)
      .multiplyScalar(zoom).add(cameraAnchor);
    return indoors;
  }
  if(onFoot&&!indoors&&!speech.hidden&&talkingTo?.mind&&!orbitDrag&&v.length()<.4){
    // Keep the speaker in view even with a parked bus behind the player.
    const point=talkingTo.avatar.position;
    const dx=player.position.x-point.x,dz=player.position.z-point.z;
    const d=Math.max(.4,Math.hypot(dx,dz)),back=Math.min(2.55,d+.62)/d;
    cameraAnchor.copy(point);cameraAnchor.y+=1.51;
    aim.copy(point);aim.y+=1.24;
    cameraOffset.set(point.x+dx*back+.87*dz/d,point.y+1.62,point.z+dz*back-.87*dx/d);
    if(touchesCar(cameraOffset.x,cameraOffset.z,.24)||isCameraSolid(cameraOffset.x,cameraOffset.y,cameraOffset.z)){
      cameraOffset.x-=1.74*dz/d;cameraOffset.z+=1.74*dx/d;
    }
    return false;
  }
  cameraOffset.set(inShop?.52:indoors?.29:close?.58:onFoot?.55:0,inShop?1.95:indoors?1.73:rolling?1.59:close?2.02:onFoot?2.24:riding?2.55:4.15,inShop?2.48:indoors?1.95:close?(running||rolling?4.16:3.65):onFoot?4.04:riding?4.9+v.length()*.046:8.25+v.length()*.036).applyAxisAngle(xAxis,lookPitch).multiplyScalar(zoom).applyAxisAngle(yAxis,viewYaw);
  cameraAnchor.copy(player.position).y+=onFoot?1.42:1.16;
  cameraOffset.add(player.position);
  if(chasing){
    cameraOffset.y-=speedBlend*.74;
    cameraOffset.y+=inertia*.15;
  }
  if(works&&travel==='car'&&!photoMode){
    const nearRoof=Math.min(cameraOffset.distanceTo(works.origin),cameraOffset.distanceTo(forecourt),
      player.position.distanceTo(works.origin),player.position.distanceTo(forecourt));
    cameraOffset.y=Math.min(cameraOffset.y,2.76+1.6*T.MathUtils.smoothstep(nearRoof,8,14));
  }
  aim.set(0,onFoot?(helicopter.visible?1.95:1.16):(helicopter.visible?2.4:1.35),indoors?-.78:close?-1.68:onFoot?-2.2:riding?-3.9:-6.3).applyAxisAngle(yAxis,viewYaw).add(player.position);

  if(onFoot&&(crouching||onFloor())) {
    const drop=.35*Math.min(1,downTime/kneelDuration)+.62*Math.max(0,(downTime-kneelDuration)/proneDuration);
    cameraAnchor.y-=crouching?Math.max(.35,drop):drop;
    cameraOffset.y-=crouching?Math.max(.38,drop):drop;
    aim.y-=crouching?Math.max(.35,drop):drop;
  }
  if(leadFall.reacting){
    const hit=reactions.active.get(leadFall);
    if(hit?.fall){aim.y-=.63;cameraAnchor.y-=.54;cameraOffset.y-=hit.lift*.6}
  }
  if(close) {
    cameraOffset.y-=lift*.52;
    aim.y-=lift*.27;
  }
  if(indoors&&!orbitDrag&&Math.abs(lookYaw)<.1&&!speech.hidden&&get('speaker').textContent===trial.guide.name) {
    aim.copy(trial.guide.avatar.position).y+=1.35;
  }
  return indoors;
}
const recovery=get('recovery');
recovery.oncancel=e=>e.preventDefault();
get('recoverReload').onclick=()=>location.reload();
function interruptGame(crashed){
  if(fatal)return;
  fatal=crashed;
  graphicsLost=!fatal;
  if(active&&!fatal)persist();
  onInterruption();
  get('recoveryTitle').textContent=fatal?'Game interrupted':'Restoring graphics…';
  get('recoveryDetail').textContent=(fatal?'Reload to try again.':'Gameplay is paused and will resume when graphics return.')+
    (storageReady?' Reloading starts from your last save.':' Saving is unavailable. Reloading discards unsaved progress.');
  if(!recovery.open)recovery.showModal();
}
renderer.domElement.addEventListener('webglcontextlost',event=>{
  event.preventDefault();
  interruptGame(false);
});
renderer.domElement.addEventListener('webglcontextrestored',()=>{
  if(fatal||!graphicsLost)return;
  graphicsLost=false;
  previous=performance.now();
  accumulator=0;
  lastPhoto='';
  film(false);
  renderer.shadowMap.needsUpdate=true;
  recovery.close();
  onInterruption();
});
function frame(time){
  try{runFrame(time);}
  catch(error){
    console.error(error);
    if(graphicsLost||renderer.getContext().isContextLost()){
      if(!graphicsLost)interruptGame(false);
      requestAnimationFrame(frame);
    }else interruptGame(true);
  }
}
let pausedBackdrop='';
function runFrame(time) {
  const dt=Math.max(0,Math.min((time-previous)/1000,.15));
  previous=time;
  const stopped=controlsPaused();
  if(monitor.enabled||trialDevice.running){
    const playing=active&&!stopped&&!document.querySelector('dialog[open]')&&!photoMode&&mode!=='caught'&&mode!=='won';
    if(monitor.enabled)monitor.start(playing);
    trialDevice.update(time,playing);
  }
  if(stopped){pausedBackdrop='';resolution.reset();accumulator=0;requestAnimationFrame(frame);return;}
  // The property desk and clock are DOM overlays on a paused city. Reuse
  // the last background between changes, especially on software WebGL.
  if((district.dialog.open&&district.dialog.classList.contains('realty'))||clockDialog.open){
    const stamp=[innerWidth,innerHeight,save.minute,weatherLabel(weather),driverId(),graphicsLost].join('/');
    if(stamp===pausedBackdrop){requestAnimationFrame(frame);return}
    pausedBackdrop=stamp;
  }else pausedBackdrop='';
  if(divisionView){stationFrame(dt);requestAnimationFrame(frame);return;}
  if(custodyView){custodyFrame(dt);requestAnimationFrame(frame);return;}
  if(active&&!controls.open&&!district.dialog.open&&!photoMode&&!clockDialog.open&&!pairing.open&&!streetMap.open&&!garageDialog.open) {
    elapse(dt*timeScale/60);
    saveInterval+=dt;
    if(saveInterval>=25) persist();
  }
  if (active && !controls.open && !district.dialog.open && !photoMode && !pairing.open && !streetMap.open && !garageDialog.open && !clockDialog.open && mode!=='caught' && mode!=='won') {
    // Bound the distance a driver can travel before seeing the next frame.
    // Physics still runs in fixed steps, including through a rendering hitch.
    accumulator+=travel==='car'?Math.min(dt,.08333):dt;
    // Integrate every fixed physics tick, but solve the rig only once for
    // the pose the phone can actually display. Preserve elapsed animation time.
    let poseTime=0;
    while (accumulator>=tick) {
      poseTime+=tick;
      simulation(tick,mobile?(accumulator<2*tick?poseTime:0):tick);
      if(custodyView){requestAnimationFrame(frame);return;}
      accumulator-=tick;
    }
  } else if (mode==='caught' || mode==='won') {
    v.multiplyScalar(Math.exp(-4*dt));
  }
  monitor.mark("otherSimulation");
  if(intro.open&&!active) {requestAnimationFrame(frame);return;}
  // Photo mode freezes the world. Redraw only if the lens or viewport changes.
  if(photoMode){
    const lensState=[lookPitch,lookYaw,zoom,innerWidth,innerHeight,closePortrait].join('/');
    if(lastPhoto===lensState){requestAnimationFrame(frame);return;}
    lastPhoto=lensState;
  }
  const paused=photoMode||controls.open||district.dialog.open||clockDialog.open||pairing.open||streetMap.open||garageDialog.open;
  if(paused||!active||mode==='caught'||mode==='won')resolution.reset();
  else if(automatic()&&resolution.sample(dt))applyGraphics();
  const compact=compactView(),tier=pressure();
  const far=(crossing?.flight||crossing?.shuttle)?(compact?490:740):compact?(graphics.quality==='low'?118:mobile?(tier===3?124:160):tier===3?175:220):software?240:tier?350:475;
  crashes.trimEffects(player.position,far);
  if(camera.far!==far){camera.far=far;camera.updateProjectionMatrix();}
  const flash=Math.floor(time/135)%2===0;
  for(const {car,disabled} of police) {
    car.userData.red.visible=mode==='chase'&&disabled<=0&&flash;
    car.userData.blue.visible=mode==='chase'&&disabled<=0&&!flash;
  }
  quay.setRecords(life.district.records);
  quay.update(paused?0:dt,worldTime,save.minute,player.position,compact);
  growth.update(paused?0:dt,worldTime,compact);
  repairs.update(paused?0:dt,worldTime,save.minute,player.position,!!brigade.active);
  growth.carry(development.parcel&&travel==='foot'&&mainlandDeck(player.position.x,player.position.z)&&!crossing&&!boarding&&!hands.move&&!onFloor()?avatar:null);
  quay.carry(life.district.order==='return'&&travel==='foot'&&!boarding&&!crossing&&district.local()?avatar:null);
  weaponArt();if(!paused)batonStep(dt);
  const indoors=followTargets();
  const clearFog=(crossing?.flight||crossing?.shuttle)?.0026:compact?1.76/far:software?.0047:.0033;

  for(const group of [traffic,police])for(const r of group){
    if(r.occupied&&r.driver&&r.driver.parent===r.car&&boarding?.record!==r)r.driver.visible=r.car.visible&&r.car.position.distanceToSquared(player.position)<(compact?22:software?27:53)**2;
  }
  footShadow.visible=travel==='foot'&&!leadFall.reacting&&!boarding&&!crossing?.flight&&!crossing?.shuttle;
  if(footShadow.visible) {
    footShadow.position.copy(player.position).y+=.044-lift;
    footShadow.rotation.y=yaw;
    footShadow.scale.set(.94,1,onFloor()?1.22+1.17*downTime/downDuration:rollTime<rollDuration?1.84:1.15);
    footShadow.material.opacity=(renderer.shadowMap.enabled?.43:.61)*(1-.55*Math.min(lift,1));
  }
  const cameraBlocked=indoors&&office?.containsRoom(player.position.x,player.position.z)
    ?(x,y,z)=>!office.containsRoom(x,z)||isCameraSolid(x,y,z)
    :isCameraSolid;
  // Damp only the camera orbit on a moving deck. Carry the previous frame
  // with the ferry so tracking stays centred at low frame rates.
  if(crossing?.rail){
    const shift=player.position.x-(crossing.cameraX??player.position.x);
    cameraPosition.x+=shift;cameraAim.x+=shift;crossing.cameraX=player.position.x;
  }else if(crossing&&!crossing.flight&&!crossing.shuttle){
    const shift=quay.boat.z-(crossing.cameraZ??quay.boat.z);
    cameraPosition.z+=shift;cameraAim.z+=shift;
    crossing.cameraZ=quay.boat.z;
  }
  if(!crossing?.flight&&!crossing?.shuttle)cameraOffset.lerp(cameraAnchor,1-cameraClearance(cameraAnchor,cameraOffset,cameraBlocked));
  cameraPosition.lerp(cameraOffset,photoMode?1:1-Math.exp(-dt*6.8));
  // The damped camera can cross a nearby wall while the desired endpoint is clear.
  if(!crossing?.flight&&!crossing?.shuttle)cameraPosition.lerp(cameraAnchor,1-cameraClearance(cameraAnchor,cameraPosition,cameraBlocked));
  camera.position.copy(cameraPosition);
  const speedLensEnabled=graphics.lens!==false&&!reducedVibration.matches;
  const inMotion=active&&!paused&&!crossing&&!boarding&&!passengerExit&&mode!=='caught'&&mode!=='won'&&!reducedVibration.matches;
  const movement=inMotion&&speedLensEnabled;
  const fastView=speedLensEnabled&&travel==='foot'&&rollTime>=rollDuration?T.MathUtils.smoothstep(v.length(),3.7,6.7):0;
  const roadFov=travel==='car'&&!boarding&&speedLensEnabled?9*T.MathUtils.smoothstep(v.length(),5,41):0;
  const drivingView=driverCamera&&canDriveView();
  const driving=active&&canDriveView()&&mode!=='caught'&&mode!=='won';
  const remoteDrive=performance.now()-lastPhone<380?phone:blank;
  const speedAlong=-v.x*Math.sin(yaw)-v.z*Math.cos(yaw);
  const driveState=gearbox(paused?0:dt,driving?{
    style:currentSpec().style,speed:speedAlong,lateral:v.x*Math.cos(yaw)-v.z*Math.sin(yaw),
    gas:heldKey('KeyW')||heldKey('ArrowUp')?1:remoteDrive.gas,
    brake:heldKey('KeyS')||heldKey('ArrowDown')?1:remoteDrive.brake,
    hand:heldKey('Space')?1:remoteDrive.hand,wet:weather.wetness,
    dead:engineFailed(crashes.state(carModel))||(!borrowed&&life.car(carIndex).fuel===0)
  }:{});
  const pressed=driving&&!paused&&(hornTap||heldKey('KeyH'));
  hornTap=false;
  if(driveState&&!paused&&(driveState.pop||driveState.shift&&driveState.style==='bus')){
    const box=vehicleFootprint(player.position.x,player.position.z,yaw,driveState.style);
    crashes.exhaust(player,box.l,driveState.style);
  }
  if(pressed&&!hornHeld)reactToHorn(player);
  hornHeld=pressed;
  audioRoad?.update(paused?null:driveState,drivingView,pressed);
  const targetFov=drivingView?T.MathUtils.clamp(78-5*(camera.aspect-1.75),68,83):photoMode?(closePortrait?31:47):helicopter.visible?70:59+5*fastView+roadFov;
  const fov=(drivingView||photoMode)?targetFov:T.MathUtils.damp(camera.fov,targetFov,8,dt);
  const near=drivingView?(currentSpec().style==='supra'?.148:.193):.14;
  if(camera.near!==near||Math.abs(fov-camera.fov)>.025) {
    camera.near=near;
    camera.fov=fov;
    camera.updateProjectionMatrix();
  }
  const speaking=travel==='foot'&&!speech.hidden&&talkingTo?.avatar&&!orbitDrag&&v.length()<.4;
  const subject=speaking?aim:cameraAnchor;
  const eyePoint=drivingView?player.position:camera.position;
  const cover=overhead(eyePoint,indoors,cycling?.surface(eyePoint.x,eyePoint.z),works?.origin,forecourt,spawn.yaw);
  const lensState=tracking.step(dt,{
    mode:photoMode?'photo':drivingView?'driver':boarding?'board':travel,
    position:player.position,velocity:v,yaw,enabled:movement&&!speaking,
    focus:drivingView?22:camera.position.distanceTo(subject),cover,day:coast.sunlight.value,
    cockpit:drivingView,vehicle:travel!=='foot'
  });
  if(!orbitDrag&&!indoors&&Math.abs(lookYaw)<.5){
    aim.x+=lensState.leadX;aim.z+=lensState.leadZ;
  }
  cameraAim.lerp(aim,photoMode?1:1-Math.exp(-dt*(orbitDrag?14:7)));
  camera.lookAt(cameraAim);
  if(!reducedVibration.matches&&!photoMode&&travel==='foot'&&hands.kick>.005)camera.rotateX(hands.kick*.024);
  if(drivingView){
    cockpit??=createCockpit();
    cockpit.view(camera,carModel,{style:currentSpec().style,time:worldTime,speed:speedAlong,drive:driveState,
      top:currentSpec().top,minute:save.minute,fuel:borrowed?null:life.car(carIndex).fuel,
      failed:engineFailed(crashes.state(carModel)),brake:driveState?.braking,
      lights:lighting.headlightsOn,steer,inertia,yaw:lookYaw,pitch:lookPitch});
  }else cockpit?.close();
  if(movement){
    crashes.shake(camera,drivingView?.24:.65);
    camera.rotateX(lensState.pitch);
    camera.rotateZ(lensState.roll+lensState.sway);
    camera.translateY(lensState.rise);
  }
  if(driveState&&movement){
    const amount=drivingView?1:.38;
    camera.translateY(driveState.shake*amount);
    camera.translateZ(driveState.kick*amount);
  }
  streetChatter(paused||indoors||crossing);
  district.sceneFrame(camera,dt);
  waterClock.value=worldTime;
  setBreeze(worldTime,weather.rain,weather.wetness,player.position,travel==='foot'?.66:travel==='car'?1.63:1);
  const afloat=travel==='boat'||travel==='jetski'||!!(crossing&&!crossing.rail&&!crossing.shuttle&&!crossing.flight);
  const shore=afloat?0:shoreNear(player.position,worldTime);
  drift.update(worldTime,player.position,v,afloat,compact,!indoors&&!crossing?.flight&&(afloat||shore>0));
  const frustum=detailActors(camera,compact,photoMode,district.dialog.classList.contains('inScene'));
  party.update(time,dt,camera);
  const sceneryView=compact?frustum:null;
  blenderCity?.updateDetail(player.position,compact,v,sceneryView);
  updatePalms?.(compact,sceneryView);
  for(const {model,style} of cycles){
    const show=!compact||model.parent!==scene||model.position.distanceToSquared(camera.position)<(style==='bicycle'?52:75)**2;
    if(show!==model.userData.inRange){
      model.userData.inRange=show;
      model.traverse(o=>{if(o.isMesh)show?o.layers.enable(0):o.layers.disable(0);});
    }
  }
  for(const {car} of baseTraffic){
    car.userData.distant?.(car.parent===scene&&car.position.distanceToSquared(camera.position)>(compact?(tier===3?16:23):tier?36:48)**2);
  }
  const day=lighting.update(save.minute,player.position,camera,travel==='car'||travel==='motorbike',yaw,weather.rain,weather.mode==='showers',travel==='car'?{steer,pitch:player.rotation.x,speed:v.length(),style:currentSpec().style}:null);
  const moisture=weather.rain*.0067+weather.wetness*.00065;
  const seaMist=lighting.mist*(.0013+.0015*shore)*(1-weather.rain);
  scene.fog.density=T.MathUtils.damp(scene.fog.density,clearFog+moisture+seaMist,3,dt);
  const artStep=paused?0:dt,lamps=Math.max(1-day,weather.rain*.76);
  if(travel==='car')carModel.userData.weatherArt?.(artStep,worldTime,weather.rain,v.length(),true,lamps);
  if(parked.visible&&homeCar.parent===parked)
    homeCar.userData.weatherArt?.(artStep,worldTime,weather.rain,0,false,0);
  function cityAcoustics(){
    const {x,y,z}=player.position;
    return {x,y,z,minute:save.minute,rain:weather.rain,afloat,indoors,shore,
      traffic:Math.min(1,trafficDensity/3),stall:layout?.vendor,
      marina:afloat&&onBridge(x,z,10)?onBridge(x,z,5)?1:.48:0};
  }
  let trafficDensity=0,passing=null,nearest=33**2;
  for(const list of [traffic,police])for(const record of list){
    const car=record.car;
    if(!car?.visible||car.parent!==scene)continue;
    const range=car.position.distanceToSquared(camera.position);
    if(range<75**2&&record.actualSpeed>.5)trafficDensity+=1-range/(75**2);
    if(range<nearest&&record.actualSpeed>.5&&!record.stationary&&car!==carModel){
      nearest=range;passing=record;
    }
    if(range<(compact?19:35)**2)
      car.userData.weatherArt?.(artStep,worldTime,weather.rain,record.actualSpeed||0,!record.stationary,lamps);
  }
  audioRoad?.pass(active&&!paused&&!crossing&&!indoors?passing:null,camera.position,v,earAxis.set(1,0,0).applyQuaternion(camera.quaternion));
  const glint=soundscape?.frame(worldTime,active&&!paused&&!crossing?.flight?cityAcoustics:null,earAxis,crowd,!speech.hidden||!!boarding);
  if(glint&&!reducedVibration.matches)renderer.toneMappingExposure*=1+glint;
  renderer.toneMappingExposure*=(graphics.exposure??1)*lensState.gain;
  const roofed=overhead(player.position,indoors,cycling?.surface(player.position.x,player.position.z),works?.origin,forecourt,spawn.yaw)>.55;
  const inHall=Math.abs(player.position.x+666)<6.4&&hallZ.some(z=>Math.abs(player.position.z-z)<20);
  const sheltered=roofed||inHall||Math.abs(player.position.x-flood.shelter.x)<3.96&&Math.abs(player.position.z-flood.shelter.z)<1.62;
  weatherFx.update(photoMode?0:dt,worldTime,weather,camera,player.position,yaw,travel==='car',v.length(),
    sheltered,day,renderer.getPixelRatio(),audioContext,active,crowd,
    travel==='car'?{axles:carModel.userData.axles,speed:-v.x*Math.sin(yaw)-v.z*Math.cos(yaw),slip:v.x*Math.cos(yaw)-v.z*Math.sin(yaw)}:null);
  const roadCondition=weatherLabel(weather);
  const badge=get('roadWeather');
  badge.hidden=roadCondition==='Dry';
  const pooled=flood.streetDepth(player.position);
  const repairZone=(travel==='car'||!!cycle)&&repairs.zone(player.position.x,player.position.z)>.37;
  if(pooled>.03||repairZone)badge.hidden=false;
  const weatherCopy=pooled>.03?'Floodwater · '+Math.round(pooled*100)+' cm':
    repairZone?'Road works · Slow down':
    travel==='car'&&weather.wetness>.55?roadCondition+' · Reduced grip':roadCondition;
  if(badge.textContent!==weatherCopy) badge.textContent=weatherCopy;
  refreshClock();
  if (audioContext) {
    engine.frequency.setTargetAtTime(crossing?.flight?(pilot.state.type==='jet'?78+v.length()*2:28+Math.sin(worldTime*28)*3):39+v.length()*2.9,audioContext.currentTime,.1);
    engineGain.gain.setTargetAtTime(active && !photoMode && (crossing?.flight||crossing?.shuttle||(travel!=='foot'&&travel!=='car')) && travel!=='bicycle' && !pairing.open && !streetMap.open && !garageDialog.open && !clockDialog.open ? .024+v.length()*.0012:0,audioContext.currentTime,.1);
  }
  radio.play(audioContext,active&&!photoMode&&(travel==='car'||travel==='foot'||onCycle())&&!intro.open&&!pairing.open&&!document.hidden);
  const cyclingAudible=active&&!photoMode&&travel==='bicycle'&&!pairing.open&&!streetMap.open&&!garageDialog.open&&!clockDialog.open;
  bikeAudio.update(courseRide??{speed:v.length(),grounded:lift===0,impact:0},cyclingAudible);
  if(!photoMode&&!trial.guide.reacting&&(office||trial.group.visible)&&trial.guide.avatar.position.distanceToSquared(player.position)<115)
    trial.guide.avatar.userData.animate(worldTime,0,dt);
  hud();
  const marinaView=district.local()||!!crossing||travel==='boat'||travel==='jetski'||Math.hypot(player.position.x-marina.x,player.position.z-marina.z)<126;
  // The rider's mixer can be stationary for a whole journey. Advance the
  // outfit once per live frame, including the open-air speed of the vehicle.
  const suit=avatar.userData.muscles?.fabric;
  if(active&&!paused&&suit){
    const speed=v.length(),foot=travel==='foot',enclosed=travel==='car'||sheltered||!!crossing?.flight;
    // The other playable character rests off screen between switches.
    const resting=(avatar===tare?tomi:tare)?.userData.muscles?.fabric;
    if(resting?.ready)advanceFabric(resting,dt,atRest);
    airAtPlayer.position=player.position;
    airAtPlayer.shelter=enclosed;
    airAtPlayer.yaw=yaw;
    airAtPlayer.rain=weather.rain;
    airAtPlayer.airSpeed=foot||enclosed?0:Math.min(13,speed);
    airAtPlayer.splash=foot?Math.min(1,pooled*3.6+weather.wetness*Math.max(0,speed-.9)*.071):
      afloat?Math.min(.62,speed*.035):onCycle()?weather.wetness*Math.min(.53,speed*.049):0;
    const strideSpeed=walkSpeed<0?-speed:speed;
    updateFabric(avatar,dt,foot?strideSpeed:0,foot?walkTurn:steer,condition(avatar),avatar.userData.stride,
      foot?avatar.userData.motion:'Ride',avatar.userData.daily,airAtPlayer);
  }
  characterClimate(worldTime,travel==='foot'?v.length():onCycle()?v.length()*.6:0,life.profile(driverId()).energy,suit?.rain.value??0,scene.environmentIntensity*(indoors?.56:1));
  link.terminal.render(player.position,life.passenger,!!crossing?.shuttle);
  quay.cull(compact?frustum:null);
  link.update(player.position,compact,linkStage>0,worldTime,save.minute,compact?frustum:null,v,far);
  works?.update(player.position,worldTime,paused?0:dt);
  shadePedestrians(crowd,player.position,compact);
  illuminateShops?.(player.position);
  updateBirds(worldTime,photoMode?0:dt,player.position,v.length());
  const enhanced=fullEffects();
  const filmScale=tier?.82:.9;
  const roadMirror=weather.wetness>.07&&travel!=='boat'&&travel!=='jetski';
  const body=travel==='car'?player:parked.visible?parked:null;
  if(body){
    const p=body.position;
    coast.carPoint.value.set(p.x,p.y,p.z,body.rotation.y);

    coast.carTint.value.set(travel==='car'&&borrowed?0x526171:garage[carIndex].color);
  }else coast.carPoint.value.y=-100;
  monitor.beforeRender();
  try{
    if(drivingView)cockpit.reflect(renderer,scene,player,worldTime,compact||software);
    facadeRuns?.clip(sceneryView);
    if(!photoMode){
      const threshold=compact?8:15;
      for(const {car} of baseTraffic)if(car.parent===scene)vehicleDetail(car,camera,threshold);
      for(const {model} of vessels)vehicleDetail(model,camera,threshold+2);
      vehicleDetail(carModel,camera,threshold);
    }
    reflectLagoon((marinaView||roadMirror)&&!closePortrait&&(photoMode||enhanced),roadMirror,software?384:graphics.quality==='high'?896:tier?448:672);
    if(!film(enhanced&&!photoMode,coast,graphics.quality==='high'?.94:filmScale,weather.wetness,{
      dt:paused?0:dt,cut:lensState.cut,focus:lensState.focus,
      aperture:paused||graphics.focus===false||drivingView?0:speaking?1:boarding?.68:travel==='foot'?.24:.11,
      blur:inMotion&&graphics.blur!==false&&!speaking?(drivingView?.55:1):0
    }))renderView(closePortrait,cameraAim);
  }finally{facadeRuns?.restore();restoreVehicles();monitor.finish();}
  requestAnimationFrame(frame);
}
const party=crewClient({scene,player,leads:[tomi,tare],indices,cycling,
  identity:()=>({name:save.playerName,lead:driverId(),travel:(crossing?.flight||crossing?.shuttle)?'foot':crossing?.rail?'foot':crossing?'ferry':travel,yaw})});
function collectVI(site){
  const x=site.x+10,z=568,spec=garage[site.car];
  if(life.heldCar(site.car))return 'Vehicle held at '+divisions[life.heldCar(site.car).station]+' Division.';
  if(dispatchLocksCar()||life.duty||boarding||travel!=='foot'||mode!=='free')return 'Finish your active job first.';
  const visible=parked.visible;
  parked.visible=false;
  const clear=carCanMove(parked,spec.style,x,z,Math.PI);
  parked.visible=visible;
  if(!clear)return 'Collection bay occupied. Clear the gold bay and retry.';
  const result=life.trade('valet',site.id,save.minute,driverId());
  if(!result.ok)return result.message;
  coasting.delete(homeCar);
  parked.visible=true;parked.position.set(x,.55,z);parked.rotation.set(0,Math.PI,0);
  setCar(site.car);
  return spec.name+' ready outside. Turn left as you leave and look for the gold bay.';
}
const pilot=aviation(scene,cameraSolid,f=>life.settleFlight(f),endFlight);
function syncFlight(){
  const f=pilot.state;
  player.position.set(f.x,f.h+1,f.z);yaw=f.yaw;
  v.set(-Math.sin(yaw)*f.speed,f.climb,-Math.cos(yaw)*f.speed);
}
function rideShuttle(from){
  if(mode!=='free'||desk.pending||fare||travel!=='foot'||crossing||boarding||life.duty||marinaJob.step)return boardingHint('Finish the current job before boarding');
  if(life.passenger.stage!=='gate'||life.passenger.from!==from)return;
  releaseControls();audioOn();resetFootMotion();
  crossing={shuttle:true,from,start:player.position.clone(),yaw};
  player.visible=false;airportRing.visible=false;
  link.terminal.reset();shuttleStep();followTargets();
  cameraPosition.copy(cameraOffset);cameraAim.copy(aim);
}
function shuttleStep(){
  const {pose,time}=link.terminal;
  if(time>=turnaround-fixedStep)return endShuttle(true);
  player.position.set(pose.x,pose.h+1,pose.z);yaw=pose.yaw;
  v.set(-Math.sin(yaw)*pose.speed,0,-Math.cos(yaw)*pose.speed);
}
function endShuttle(arrived){
  const {from,start}=crossing;
  if(arrived&&life.ticket(from,'land')){
    player.position.set(-670,.58,hallZ[1-from]-6);yaw=0;
  }else{player.position.copy(start);yaw=crossing.yaw;}
  crossing=null;player.visible=true;player.rotation.set(0,yaw,0);v.set(0,0,0);
  releaseControls();followTargets();cameraPosition.copy(cameraOffset);cameraAim.copy(aim);
}
function fly(type){
  if(mode!=='free'||desk.pending||fare||travel!=='foot'||crossing||boarding||life.duty||marinaJob.step)return;
  releaseControls();audioOn();resetFootMotion();
  link.terminal.reset();
  crossing={flight:true,start:player.position.clone(),yaw};
  player.visible=false;airportRing.visible=false;
  pilot.start(type);syncFlight();followTargets();
  cameraPosition.copy(cameraOffset);cameraAim.copy(aim);
}
function endFlight(){
  if(!crossing?.flight)return;
  const start=crossing.start;
  yaw=crossing.yaw;crossing=null;pilot.stop();
  player.visible=true;player.position.copy(start);player.rotation.set(0,yaw,0);v.set(0,0,0);
  releaseControls();followTargets();cameraPosition.copy(cameraOffset);cameraAim.copy(aim);
}
function workSite(){
  const place=marketContact();
  if(!place||robbery)return;
  const store=shopAtPlayer();
  if(store&&(store.outage||store.evacuating||store.duration||store.history?.until>Date.now()||!openAt(store.site,save.minute)))return;
  if(!store&&!place.work)return;
  return place.id;
}
const district=districtPhone({workSite,growth,link,fly,rideShuttle,railAvailable:()=>!desk.pending&&mode==='free'&&!!marketContact(),rideRail,collectVI,startAudio:()=>{audioOn();return audioContext;},
  party,spinRecord:(preview=false)=>{
    audioOn();
    if(preview){radio.preview(audioContext);boardingHint('Lagoon Sessions · 12 second preview');}
    else radio.spinRecord();
  },playerName:()=>save.playerName,audio:()=>audioContext,reward:completedJob,
  pursuit:{active:()=>mode==='chase',fine:()=>Math.min(life.cash,25*heat),surrender:()=>endPursuit(true)},
  onStory:(action,amount)=>completedJob(action==='settle'?'The second copy':'Opening night','₦'+amount+' received'),
  get,life,quay,player,driverId,minute:()=>save.minute,seconds:()=>ferrySeconds,board:beginFerry,equip:changeOutfit,
  mission:()=>({title:mode==='chase'?'Pursuit':life.duty||marinaJob.step?chapters[chapter()][0]:
    stops[district.pin]?.name||district.quest()?.[1]||chapters[chapter()][0],open:()=>{district.dialog.close();openStreetMap();}}),
  onDelivery:()=>completedJob('Fresh catch','₦250 received'),
  showGuide:()=>{district.dialog.close();controls.showModal();},
  wait:n=>{elapse(dayMinute(n-save.minute));persist();quay.update(0,worldTime,n,player.position);},
  allowed:()=>active&&!photoMode&&!crossing&&!boarding&&!document.querySelector('dialog[open]'),
  onPause:()=>{keys.clear();touchKeys.clear();speech.hidden=true;}
});
reset();
readyMs=Math.round(performance.now());
get('start').disabled=false;
get('visitHarbour').hidden=!cycling;
get('visitMotorbike').hidden=!cycles.some(record=>record.style==='motorbike');
if(renderer.getContext().isContextLost())interruptGame(false);
requestAnimationFrame(frame);
