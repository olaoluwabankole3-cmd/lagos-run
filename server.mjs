import {worldIndex} from './public/world-index.mjs';
import {inbox} from "./npc-upload.mjs";
const npcInbox=inbox();
const carInbox=inbox(new URL('../car-inbox/',import.meta.url).pathname,'./public/cars/index.html');
import {crewRelay} from './crew.mjs';
import http from 'node:http';
import {gzipSync} from 'node:zlib';
import {launchPage,encodingFor,prepareAssets,sendAsset} from './delivery.mjs';
import {readFile} from 'node:fs/promises';
import {randomBytes} from 'node:crypto';
import {WebSocketServer, WebSocket} from 'ws';
import QRCode from 'qrcode';
// The optional local Blender review workspace is outside the game distribution.
async function serveReview(req,res){
  try{const review=await import('../lagos-blender/review.mjs');return review.serveReview(req,res);}
  catch{res.writeHead(404).end('Local review unavailable');}
}
import {serveUnrealApi,unrealPageHeaders} from './unreal/web.mjs';

const optimizedFleet=['camry','danfo','g63','range','boat'];
const files = new Map([
  ['/game.webmanifest',['public/game.webmanifest','application/manifest+json']],
  ['/lagos-run.svg',['public/lagos-run.svg','image/svg+xml']],
  ...[192,512].map(n=>['/lagos-'+n+'.png',['public/lagos-'+n+'.png','image/png']]),
  ...['actors','contact','groom',...optimizedFleet].map(id=>['/models/performance/'+id+'.bin',['public/models/performance/'+id+'.bin','application/octet-stream']]),
  ...['world-index.mjs','world-stream.mjs'].map(name=>['/'+name,['public/'+name,'text/javascript']]),
  ...['business.mjs','business-phone.js','careers.mjs','career-phone.js','credit.mjs','banking.mjs','bank-phone.js','property.mjs','property-phone.js','city-growth.mjs','growth-scene.js','public-works.mjs','public-works-scene.js','flood.mjs','flood-service.js','flood-scene.js','fire.mjs','fire-service.js','fire-effects.js'].map(name=>['/'+name,['public/'+name,'text/javascript']]),
  ['/care.mjs',['public/care.mjs','text/javascript']],
  ['/hospital.js',['public/hospital.js','text/javascript']],
  ['/incident.mjs',['public/incident.mjs','text/javascript']],
  ['/response.js',['public/response.js','text/javascript']],
  ['/traffic.mjs',['public/traffic.mjs','text/javascript']],
  ['/traffic-law.mjs',['public/traffic-law.mjs','text/javascript']],
  ['/signals.js',['public/signals.js','text/javascript']],
  ['/neighbours.mjs',['public/neighbours.mjs','text/javascript']],
  ...['market','storm','street','lagoon','night','yard','voices'].map(n=>['/ambience/'+n+'.mp3',['public/ambience/'+n+'.mp3','audio/mpeg']]),
  ...['breeze.mjs','flotsam.js','soundscape.mjs','street-voices.js','city-sound.js'].map(n=>['/'+n,['public/'+n,'text/javascript']]),
  ['/drivetrain.mjs',['public/drivetrain.mjs','text/javascript']],
  ['/road-audio.js',['public/road-audio.js','text/javascript']],
  ['/cockpit.js',['public/cockpit.js','text/javascript']],
  ['/glazing.js',['public/glazing.js','text/javascript']],
  ['/motoring.mjs',['public/motoring.mjs','text/javascript']],
  ['/fleet.js',['public/fleet.js','text/javascript']],
  ['/fleet',['public/cars/fleet.html','text/html; charset=utf-8']],
  ['/supra.js',['public/supra.js','text/javascript']],
  ['/cars/supra.png',['public/cars/supra.png','image/png']],
  ['/cast',['public/visuals/cast.html','text/html; charset=utf-8']],
  ['/friendships.mjs',['public/friendships.mjs','text/javascript']],
  ['/market.js',['public/market.js','text/javascript']],
  ['/daily.js',['public/daily.js','text/javascript']],
  ['/face.mjs',['public/face.mjs','text/javascript']],
  ['/portrait-detail.js',['public/portrait-detail.js','text/javascript']],
  ['/shoe-fit.mjs',['public/shoe-fit.mjs','text/javascript']],
  ['/hand-mesh.js',['public/hand-mesh.js','text/javascript']],
  ['/hands.js',['public/hands.js','text/javascript']],
  ['/fabric.mjs',['public/fabric.mjs','text/javascript']],
  ['/fabric-surface.js',['public/fabric-surface.js','text/javascript']],
  ['/body-motion.js',['public/body-motion.js','text/javascript']],
  ['/skin-field.js',['public/skin-field.js','text/javascript']],
  ['/groom.js',['public/groom.js','text/javascript']],
  ['/tare-race.mp3',['public/tare-race.mp3','audio/mpeg']],
  ['/tare',['public/visuals/tare.html','text/html; charset=utf-8']],
  ...['portrait','idle','run','ride','walk','back'].map(shot=>['/visuals/briggs-'+shot+'.jpg',['public/visuals/briggs-'+shot+'.jpg','image/jpeg']]),
  ['/visuals', ['public/visuals/index.html','text/html; charset=utf-8']],
  ...['tare','tomi','market','fola'].flatMap(shot=>['before','after'].map(pass=>{
    const path='/visuals/'+shot+'-'+pass+'.jpg';
    return [path,['public'+path,'image/jpeg']];
  })),
  ...['recovery.mjs','dead-air.mjs','air-scenes.js','crew.js','quay-stories.mjs','pursuit.mjs','inspection.mjs','inspection-view.js'].map(name=>['/'+name,['public/'+name,'text/javascript']]),
  ['/monitor.mjs', ['public/monitor.mjs', 'text/javascript']],
  ['/render-budget.js', ['public/render-budget.js', 'text/javascript']],
  ['/models/actor-lod.bin', ['public/models/actor-lod.bin', 'application/octet-stream']],
  ['/', ['public/index.html', 'text/html']],
  ['/harbour/audio.js', ['public/harbour-audio.js', 'text/javascript']],
  ['/harbour/ride.mjs', ['public/harbour-ride.mjs', 'text/javascript']],
  ['/harbour/obstacles.json', ['public/harbour-obstacles.json', 'application/json']],
  ['/harbour/course.json', ['public/harbour-course.json', 'application/json']],
  ['/controller', ['public/controller.html', 'text/html']],
  ['/unreal', ['public/unreal.html', 'text/html; charset=utf-8']],
  ['/unreal/preview.css', ['public/unreal.css', 'text/css']],
  ['/unreal/preview.js', ['public/unreal.js', 'text/javascript']],
  ['/updates', ['public/updates.html', 'text/html; charset=utf-8']],
  ['/updates/before.jpg', ['public/broad-before.jpg', 'image/jpeg']],
  ['/updates/current.jpg', ['public/broad-current.jpg', 'image/jpeg']],
  ['/touch.mjs', ['public/touch.mjs', 'text/javascript']],
  ['/style.css', ['public/style.css', 'text/css']],
  ['/playground.js', ['public/playground.js', 'text/javascript']],
  ['/impacts.mjs', ['public/impacts.mjs', 'text/javascript']],
  ['/crash-effects.js', ['public/crash-effects.js', 'text/javascript']],
  ['/crash-world.js', ['public/crash-world.js', 'text/javascript']],
  ['/collision.js', ['public/collision.js', 'text/javascript']],
  ['/water.js', ['public/water.js', 'text/javascript']],
  ['/watercraft-rig.json', ['public/watercraft-rig.json', 'application/json']],
  ['/locomotion.mjs', ['public/locomotion.mjs', 'text/javascript']],
  ['/lead-character.js', ['public/lead-character.js', 'text/javascript']],
  ['/blender-city.js', ['public/blender-city.js', 'text/javascript']],
  ['/loaders/GLTFLoader.js', ['node_modules/three/examples/jsm/loaders/GLTFLoader.js', 'text/javascript']],
  ['/utils/SkeletonUtils.js', ['node_modules/three/examples/jsm/utils/SkeletonUtils.js', 'text/javascript']],
  ['/utils/BufferGeometryUtils.js', ['node_modules/three/examples/jsm/utils/BufferGeometryUtils.js', 'text/javascript']],
  ['/meshopt_decoder.module.js', ['node_modules/three/examples/jsm/libs/meshopt_decoder.module.js', 'text/javascript']],
  ['/marina-office.json', ['public/marina-office.json', 'application/json']],
  ['/marina-office.mjs', ['public/marina-office.mjs', 'text/javascript']],
  ['/weather.mjs', ['public/weather.mjs', 'text/javascript']],
  ['/weather-effects.js', ['public/weather-effects.js', 'text/javascript']],
  ['/foundation.mjs', ['public/foundation.mjs', 'text/javascript']],
  ['/island.mjs', ['public/island.mjs', 'text/javascript']],
  ['/quay.mjs', ['public/quay.mjs', 'text/javascript']],
  ['/terminal.mjs',['public/terminal.mjs','text/javascript']],['/terminal.js',['public/terminal.js','text/javascript']],
  ['/flight.mjs',['public/flight.mjs','text/javascript']],['/flight.js',['public/flight.js','text/javascript']],
  ['/ikeja.mjs',['public/ikeja.mjs','text/javascript']],['/ikeja.js',['public/ikeja.js','text/javascript']],
  ['/mainland.mjs',['public/mainland.mjs','text/javascript']],['/mainland.js',['public/mainland.js','text/javascript']],
  ['/victoria.mjs',['public/victoria.mjs','text/javascript']],['/victoria.js',['public/victoria.js','text/javascript']],
  ['/lekki.js',['public/lekki.js','text/javascript']],['/lekki.mjs',['public/lekki.mjs','text/javascript']],
  ['/shop-life.js', ['public/shop-life.js', 'text/javascript']],
  ['/uniform.js', ['public/uniform.js','text/javascript']],
  ...['white_plaster_02', 'wood_table_001', 'brick_wall_005', 'interior_tiles', 'brown_floor_tiles'].map(name=>['/'+name+'.jpg',['public/'+name+'.jpg','image/jpeg']]),
  ['/compound.js', ['public/compound.js','text/javascript']],
  ['/division.js', ['public/division.js', 'text/javascript']],
  ['/interiors.js', ['public/interiors.js', 'text/javascript']],
  ['/quay.js', ['public/quay.js', 'text/javascript']],
  ['/district.js', ['public/district.js', 'text/javascript']],
  ['/daylight.js', ['public/daylight.js', 'text/javascript']],
  ['/lagos-sunset.webp', ['public/lagos-sunset.webp', 'image/webp']],
  ['/anton.ttf', ['public/anton.ttf', 'font/ttf']],
  ['/portrait.js', ['public/portrait.js', 'text/javascript']],
  ['/camera-rig.mjs', ['public/camera-rig.mjs', 'text/javascript']],
  ['/condition.mjs', ['public/condition.mjs', 'text/javascript']],
  ['/combat.mjs', ['public/combat.mjs', 'text/javascript']],
  ['/waterfront.js', ['public/waterfront.js', 'text/javascript']],
  ['/boot.js', ['public/boot.js', 'text/javascript']],
  ['/game.js', ['public/game.js', 'text/javascript']],
  ['/streets.js', ['public/streets.js', 'text/javascript']],
  ['/lagos-map.json', ['public/lagos-map.json', 'application/json']],
  ['/road-color.jpg', ['public/road-color.jpg', 'image/jpeg']],
  ['/road-normal.jpg', ['public/road-normal.jpg', 'image/jpeg']],
  ['/roofline.js', ['public/roofline.js', 'text/javascript']],
  ['/realism.js', ['public/realism.js', 'text/javascript']],
  ['/island-light.webp', ['public/island-light.webp', 'image/webp']],
  ['/walk-color.jpg', ['public/walk-color.jpg', 'image/jpeg']],
  ['/lagos-sky.hdr', ['public/lagos-sky.hdr', 'application/octet-stream']],
  ['/HDRLoader.js', ['node_modules/three/examples/jsm/loaders/HDRLoader.js', 'text/javascript']],
  ['/cycle-world.js', ['public/cycle-world.js', 'text/javascript']],
  ['/city.js', ['public/city.js', 'text/javascript']],
  ['/phone.js', ['public/phone.js', 'text/javascript']],
  ['/three.module.js', ['node_modules/three/build/three.module.js', 'text/javascript']],
  ['/three.core.js', ['node_modules/three/build/three.core.js', 'text/javascript']],
]);
const models = new Map([
  ...['mobile-tare','mobile-resident','mobile-core',...optimizedFleet.flatMap(id=>[id,'mobile-'+id])]
    .map(id=>['/models/performance/'+id+'.glb','public/models/performance/'+id+'.glb']),
  ...['core',...worldIndex.map(tile=>tile.id)].map(id=>['/models/world/'+id+'.glb','public/models/world/'+id+'.glb']),
  ...['range','camry','danfo','g63','boat'].map(id=>['/models/drive-'+id+'.glb','public/models/drive-'+id+'.glb']),
  ...['range','camry','danfo','g63','boat'].map(id=>['/models/'+id+'.glb','public/models/'+id+'.glb']),
  ...Array.from({length:10},(_,i)=>['/models/citizen-'+i+'.glb','public/models/citizen-'+i+'.glb']),
  ...Array.from({length:10},(_,i)=>['/models/lite-'+i+'.glb','public/models/lite-'+i+'.glb']),
  ['/models/harbour-course.glb', 'public/models/harbour-course.glb'],
  ['/models/harbour-bike.glb', 'public/models/harbour-bike.glb'],
  ['/models/lagos-island.glb', 'public/models/lagos-island.glb'],
  ['/models/marina.glb', 'public/models/marina.glb'],
  ['/models/broad-street.glb', 'public/models/broad-street.glb'],
  ['/models/tomi.glb', 'public/models/tomi.glb'],
  ['/models/resident.glb', 'public/models/resident.glb'],
  ['/models/tare.glb', 'public/models/tare.glb'],
]);
if(process.argv.includes('--static')){
  const {mkdir,copyFile,writeFile,cp}=await import('node:fs/promises');
  const {dirname}=await import('node:path');
  const assets=new Map(models);
  for(const [url,[path,type]] of files){
    if(!type.startsWith('text/html')&&!['visuals','updates','cars','unreal'].includes(url.split('/')[1]))assets.set(url,path);
  }
  for(const [url,path] of assets){
    await mkdir(dirname('dist'+url),{recursive:true});
    await copyFile(path,'dist'+url);
  }
  const {createHash}=await import('node:crypto');
  const hash=data=>createHash('sha256').update(data).digest('hex');
  await copyFile('public/offline-worker.js','dist/offline-worker.js');
  await copyFile('public/offline.js','dist/offline.js');
  const entries=[];
  for(const path of [...assets.keys(),'/offline.js']){
    const bytes=await readFile('dist'+path);
    entries.push([path,bytes.length,hash(bytes)]);
  }
  const bytes=entries.reduce((n,e)=>n+e[1],0);
  const template=await launchPage(new Map([...files].filter(([url])=>!url.startsWith('/unreal/'))),models);
  const release=hash(template+JSON.stringify(entries)).slice(0,20);
  const html=template.replace('<body class="game">','<body class="game" data-solo data-release="'+release+'">')
    .replace('<!--offline-size-->',Math.ceil((bytes+Buffer.byteLength(template)+512)/1e6)+' MB')
    .replace('</body>','<script type="module" src="/offline.js"></script></body>');
  await writeFile('dist/index.html',html);
  entries.push(['/',Buffer.byteLength(html),hash(html)]);
  await writeFile('dist/offline-list.json',JSON.stringify({release,bytes:bytes+Buffer.byteLength(html),files:entries}));
  // Standalone review clip. Keep it outside the offline game manifest.
  await copyFile('docs/greeting.mp4','dist/greeting.mp4');
  await copyFile('docs/daily-life.mp4','dist/daily-life.mp4');
  await copyFile('docs/market.mp4','dist/market.mp4');
  await copyFile('docs/friendships.mp4','dist/friendships.mp4');
  await copyFile('docs/rain.mp4','dist/rain.mp4');
  await copyFile('docs/motoring.mp4','dist/motoring.mp4');
  await copyFile('docs/cockpit.mp4','dist/cockpit.mp4');
  await copyFile('docs/engine-preview.mp3','dist/engine-preview.mp3');
  await copyFile('docs/city-sound.mp3','dist/city-sound.mp3');
  await copyFile('docs/environment.mp4','dist/environment.mp4');
  await copyFile('docs/recovery-motion.mp4','dist/recovery-motion.mp4');
  await copyFile('docs/combat.mp4','dist/combat.mp4');
  await copyFile('docs/clinch.mp4','dist/clinch.mp4');
  await copyFile('docs/group.mp4','dist/group.mp4');
  await copyFile('docs/aftermath.mp4','dist/aftermath.mp4');
  for(const shot of ['crew','road','roller','restored','open'])await copyFile('docs/rebuild-'+shot+'.jpg','dist/rebuild-'+shot+'.jpg');
  for(const shot of ['dashboard', 'interview', 'counter', 'employee', 'stock', 'payroll-touch', 'feedback-touch', 'profit', 'close', 'records', 'showroom-touch', 'shops'])await copyFile('docs/business-'+shot+'.jpg','dist/business-'+shot+'.jpg');
  for(const shot of ['vacancies', 'interview', 'contract-touch', 'team', 'ticket', 'promotion', 'salary', 'meeting', 'record'])await copyFile('docs/career-'+shot+'.jpg','dist/career-'+shot+'.jpg');
  for(const shot of ['home', 'home-touch', 'plan', 'score', 'notice', 'auction', 'sale'])await copyFile('docs/bank-'+shot+'.jpg','dist/bank-'+shot+'.jpg');
  for(const shot of ['market','lease','board','inside','retail','statement'])await copyFile('docs/property-'+shot+'.jpg','dist/property-'+shot+'.jpg');
  for(const shot of ['site','frame','shell','bakehouse','shelves','sports'])await copyFile('docs/growth-'+shot+'.jpg','dist/growth-'+shot+'.jpg');
  for(const shot of ['jetty','tree','quay','shelter','street'])await copyFile('docs/flood-'+shot+'.jpg','dist/flood-'+shot+'.jpg');
  for(const shot of ['crew','hose','road'])await copyFile('docs/fire-'+shot+'.jpg','dist/fire-'+shot+'.jpg');
  for(const shot of ['transfer','unload','care','ward','desk','entry'])await copyFile('docs/hospital-'+shot+'.jpg','dist/hospital-'+shot+'.jpg');
  for(const shot of ['paramedic','tow'])await copyFile('docs/incident-'+shot+'.jpg','dist/incident-'+shot+'.jpg');
  for(const shot of ['signal','tickets'])await copyFile('docs/traffic-'+shot+'.jpg','dist/traffic-'+shot+'.jpg');
  for(const shot of ['papers','search'])await copyFile('docs/inspection-'+shot+'.jpg','dist/inspection-'+shot+'.jpg');
  for(const shot of ['entry','reception','gate','interview','yard','central','central-desk','central-cells','broad-exterior','marina-exterior','broad-court','marina-court'])await copyFile('docs/station-'+shot+'.jpg','dist/station-'+shot+'.jpg');
  for(const shot of ['browse','cash','queue','shock','meal'])await copyFile('docs/shopping-'+shot+'.jpg','dist/shopping-'+shot+'.jpg');
  for(const shot of ['front','inside','dark'])await copyFile('docs/shop-'+shot+'.jpg','dist/shop-'+shot+'.jpg');
  await copyFile('docs/props.mp4','dist/props.mp4');
  await cp("docs/light","dist/light",{recursive:true});
  await cp("docs/realism","dist/realism",{recursive:true});
  await cp("docs/faces","dist/faces",{recursive:true});
  await copyFile('docs/tare-dialogue.mp4','dist/tare-dialogue.mp4');
  await copyFile('ASSET-LICENSES.md','dist/ASSET-LICENSES.txt');
  await copyFile('node_modules/three/LICENSE','dist/THREE-LICENSE.txt');
  process.exit(0);
}
if(process.argv.includes('--pack')){
  await prepareAssets([...files.values(),...[...models.values()].map(path=>[path,'model/gltf-binary'])]);
  console.log('Static assets ready');
  process.exit(0);
}
// Share the bounded hash scan and HTML compression across simultaneous visits.
let launch;
function landing(){
  if(!launch){
    launch=launchPage(files,models).then(html=>({raw:Buffer.from(html),gzip:gzipSync(html,{level:3})}));
    const clear=()=>{launch=null};
    launch.then(()=>setTimeout(clear,1000).unref(),clear);
  }
  return launch;
}
const rooms = new Map();
const send = (socket, data) => {
  if (socket?.readyState === WebSocket.OPEN) socket.send(JSON.stringify(data));
};
const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost');
    if(['/cars','/cars/','/cars/upload','/cars/list'].includes(url.pathname))return await carInbox(req,res,url);
    if(url.pathname==='/npc'||url.pathname.startsWith('/npc/'))return await npcInbox(req,res,url);
    if (url.pathname === '/harbour-drop') return res.writeHead(302,{Location:'/?start=harbour','Cache-Control':'no-store'}).end();
    if (url.pathname.startsWith('/unreal/api/')) return await serveUnrealApi(req,res,url.pathname);
    if (url.pathname === '/blender' || url.pathname.startsWith('/blender/') || url.pathname === '/characters/tomi' || url.pathname.startsWith('/characters/tomi/') || url.pathname === '/characters/tare' || url.pathname.startsWith('/characters/tare/')) return await serveReview(req,res);
    if(url.pathname==='/'){
      const page=await landing();
      const compress=encodingFor(req.headers['accept-encoding'],['gzip'])==='gzip';
      const body=compress?page.gzip:page.raw;
      return res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store',
        Vary:'Accept-Encoding','Content-Length':body.length,...(compress?{'Content-Encoding':'gzip'}:{})}).end(body);
    }
    const model = models.get(url.pathname);
    if(model)return await sendAsset(req,res,model,'model/gltf-binary');
    if (url.pathname === '/qr') {
      const value = url.searchParams.get('url');
      if (!value || value.length > 300) return res.writeHead(400).end();
      return res.writeHead(200, {'Content-Type': 'image/png'}).end(await QRCode.toBuffer(value, {width: 220, margin: 2}));
    }
    const asset = files.get(url.pathname);
    if (!asset) return res.writeHead(404).end();
    if(!asset[1].startsWith('text/html')&&url.pathname!=='/tare-race.mp3')return await sendAsset(req,res,...asset);
    const body = await readFile(new URL(asset[0], import.meta.url));
    if(url.pathname==='/tare-race.mp3'){
      const info={'Content-Type':'audio/mpeg','Accept-Ranges':'bytes','Cache-Control':'private, no-cache'};
      const match=/^bytes=(\d+)-(\d*)$/.exec(req.headers.range??'');
      if(match){
        const first=Number(match[1]),last=Math.min(body.length-1,Number(match[2]||body.length-1));
        if(first>last)return res.writeHead(416,{'Content-Range':'bytes */'+body.length}).end();
        return res.writeHead(206,{...info,'Content-Length':last-first+1,'Content-Range':'bytes '+first+'-'+last+'/'+body.length}).end(body.subarray(first,last+1));
      }
      return res.writeHead(200,{...info,'Content-Length':body.length}).end(body);
    }
    const headers=url.pathname==='/unreal'?unrealPageHeaders:{'Cache-Control':'no-store'};
    res.writeHead(200, {...headers,'Content-Type':asset[1]}).end(body);
  } catch {
    res.writeHead(500).end();
  }
});
const crew=crewRelay();
const sockets = new WebSocketServer({server, path:'/input', maxPayload: 512});
const zero = {type:'input', steer:0, gas:0, brake:0, hand:0};
sockets.on('connection', (socket, request) => {
  socket.on('error',()=>socket.terminate());
  const params = new URL(request.url, 'http://localhost').searchParams;
  if (params.get('role') === 'crew') return crew(socket,params);
  if (params.get('role') === 'game') {
    const code = randomBytes(6).toString('hex');
    const room = {game:socket, phone:null};
    rooms.set(code, room);
    send(socket, {type:'room', code});
    socket.on('close', () => {
      rooms.delete(code);
      room.phone?.close(1000, 'Game closed');
    });
    return;
  }
  const room = rooms.get(params.get('code'));
  if (!room || room.phone) {
    send(socket, {type:'unavailable'});
    socket.close();
    return;
  }
  room.phone = socket;
  send(socket, {type:'ready'});
  send(room.game, {type:'paired', connected:true});
  socket.on('message', raw => {
    try {
      const data = JSON.parse(raw);
      if(data.type==='action' && ['vehicle','talk','fire'].includes(data.action)) {
        send(room.game,{type:'action',action:data.action});
        return;
      }
      if (data.type !== 'input') return;
      const axis = (x, low) => Number.isFinite(x) ? Math.min(1, Math.max(low, x)) : 0;
      send(room.game, {...zero, steer:axis(data.steer,-1), gas:axis(data.gas,0), brake:axis(data.brake,0), hand:axis(data.hand,0)});
    } catch {}
  });
  socket.on('close', () => {
    room.phone = null;
    send(room.game, zero);
    send(room.game, {type:'paired', connected:false});
  });
});
server.listen(Number(process.env.PORT || 3000), '0.0.0.0', () => console.log('Lagos Run ready'));
