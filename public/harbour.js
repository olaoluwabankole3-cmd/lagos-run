import * as T from 'three';
import { GLTFLoader } from '/loaders/GLTFLoader.js';
import { MeshoptDecoder } from '/meshopt_decoder.module.js';
import { HDRLoader } from '/HDRLoader.js';
import { createRideAudio } from '/harbour/audio.js';
import { createRide, deckAt, fixedStep, grade, stepRide } from '/harbour/ride.mjs';

const element = id => document.getElementById(id);
const start = element('start');
const overlay = element('overlay');
const hud = element('hud');
const touch = element('touch');
const restart = element('restart');
const sound = element('sound');
const mobile = matchMedia('(pointer:coarse)').matches;
const canvas = document.createElement('canvas');
const gl = canvas.getContext('webgl2', { antialias: !mobile, powerPreference: 'high-performance' });

function makeWater() {
  const material = new T.ShaderMaterial({
    uniforms: { time: { value: 0 } },
    vertexShader: `
      varying vec3 worldPoint;
      void main() {
        vec4 p = modelMatrix * vec4(position, 1.0);
        worldPoint = p.xyz;
        gl_Position = projectionMatrix * viewMatrix * p;
      }`,
    fragmentShader: `
      varying vec3 worldPoint;
      uniform float time;
      vec2 wave(vec2 p, vec2 d, float scale, float a, float rate) {
        return d * (a * cos(dot(p,d) * scale + time * rate));
      }
      void main() {
        vec2 p = worldPoint.xz;
        p += .42 * vec2(sin(p.y * .57 + p.x * .29 + time * .27), cos(p.x * .36 - p.y * .83 - time * .23));
        vec3 direction = cameraPosition - worldPoint;
        float range = length(direction);
        vec3 eye = direction / range;
        vec2 drift = wave(p, vec2(.78,.63), .67, .048, .57) +
                     wave(p, vec2(.28,-.96), 1.29, .059, -.82) +
                     wave(p, vec2(-.81,.59), 2.47, .024, 1.11);
        drift += exp(-range * .026) * (wave(p, vec2(.59,.81), 6.27, .095, 1.43) +
                 wave(p, vec2(-.92,.39), 10.31, .041, -.75));
        vec3 normal = normalize(vec3(-drift.x,1.,-drift.y));
        vec3 reflected = reflect(-eye,normal);
        float horizon = clamp(reflected.y,0.,1.);
        float fresnel = .055 + .68 * pow(1. - max(0.,dot(eye,normal)), 4.);
        vec3 sky = mix(vec3(.46,.58,.64), vec3(.29,.47,.62), sqrt(horizon));
        vec3 blue = mix(vec3(.017,.082,.105), vec3(.032,.143,.143), .5+.5*sin(p.x*.037+p.y*.029));
        vec3 sunlight = normalize(vec3(-.43,.76,-.43));
        float sparkle = pow(max(0.,dot(reflected,sunlight)),145.);
        vec3 shade = mix(blue,sky,fresnel) + vec3(.94,.59,.34) * sparkle * .64;
        shade = mix(shade,vec3(.43,.59,.63),1.-exp(-range*.0009));
        gl_FragColor = vec4(shade, 1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  });
  const surface = new T.Mesh(new T.PlaneGeometry(4200, 4200), material);
  surface.rotation.x = -Math.PI * .5;
  surface.position.y = -.19;
  return surface;
}

function makeDeck(course, colorMap, normalMap) {
  const positions = [];
  const uv = [];
  const indices = [];
  for (const section of course.sections) {
    const { from, to, start_z: startHeight, end_z: endHeight, half_width: width } = section;
    const block = positions.length / 3;
    for (const [x, y, z] of [[from,startHeight,-width],[from,startHeight,width],[to,endHeight,-width],[to,endHeight,width]]) {
      positions.push(x, y + .026, z);
      uv.push(x * .34, z * .34);
    }
    indices.push(block, block + 1, block + 2, block + 1, block + 3, block + 2);
  }
  const geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const material = new T.MeshStandardMaterial({
    color: colorMap ? 0xbfc0b8 : 0x424746,
    map: colorMap, normalMap, normalScale: new T.Vector2(.34, .34), roughness: .91,
  });
  const surface = new T.Mesh(geometry, material);
  surface.receiveShadow = true;
  return surface;
}

async function run() {
  if (!gl) throw new Error('A browser with WebGL 2 is required to ride.');
  const renderer = new T.WebGLRenderer({ canvas, context: gl });
  const extension = gl.getExtension('WEBGL_debug_renderer_info');
  const software = Boolean(extension && /swiftshader|llvmpipe|softpipe/i.test(gl.getParameter(extension.UNMASKED_RENDERER_WEBGL)));
  renderer.setPixelRatio(software ? .70 : Math.min(devicePixelRatio, mobile ? 1.15 : 1.55));
  renderer.setSize(innerWidth, innerHeight);
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.09;
  renderer.shadowMap.enabled = !software;
  renderer.shadowMap.type = T.PCFShadowMap;
  const scene = new T.Scene();
  scene.background = new T.Color(0xa6b9c4);
  scene.fog = new T.FogExp2(0xb2c1cb, .00175);
  const sun = new T.DirectionalLight(0xffdfb1, 2.55);
  const hemi = new T.HemisphereLight(0xfff2dd, 0x62706b, 1.85);
  sun.castShadow = true;
  sun.shadow.mapSize.set(mobile ? 768 : 1536, mobile ? 768 : 1536);
  Object.assign(sun.shadow.camera, { left: -27, right: 27, top: 27, bottom: -27, near: 1, far: 109 });
  sun.shadow.normalBias = .035;
  sun.shadow.bias = -.00014;
  scene.add(hemi, sun, sun.target);
  const water = makeWater();
  scene.add(water);

  const camera = new T.PerspectiveCamera(60, innerWidth / innerHeight, .14, 1650);
  const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
  const [{ scene: city }, { scene: rig, animations }, course, sky, roadColor, roadNormal] = await Promise.all([
    loader.loadAsync('/models/harbour-environment.glb'),
    loader.loadAsync('/models/harbour-bike.glb'),
    fetch('/harbour/course.json').then(response => {
      if (!response.ok) throw new Error('The course data could not be loaded.');
      return response.json();
    }),
    new HDRLoader().loadAsync('/lagos-sky.hdr').catch(() => null),
    new T.TextureLoader().loadAsync('/road-color.jpg').catch(() => null),
    new T.TextureLoader().loadAsync('/road-normal.jpg').catch(() => null),
  ]);
  if (sky) {
    sky.mapping = T.EquirectangularReflectionMapping;
    scene.background = sky;
    scene.backgroundIntensity = .75;
    scene.backgroundRotation.y = -.32;
    if (!software) {
      scene.environment = sky;
      scene.environmentIntensity = .39;
      scene.environmentRotation.y = -.32;
    }
  }
  if (roadColor && roadNormal) {
    roadColor.colorSpace = T.SRGBColorSpace;
    for (const map of [roadColor, roadNormal]) {
      map.wrapS = map.wrapT = T.RepeatWrapping;
      map.anisotropy = Math.min(6, renderer.capabilities.getMaxAnisotropy());
    }
  }
  city.traverse(object => {
    if (!object.isMesh) return;
    object.receiveShadow = true;
    const materials = Array.isArray(object.material) ? object.material : [object.material];
    object.castShadow = materials.some(material => /masonry|infill|canopy|marine green|roof/i.test(material.name));
    if (materials.every(material => material.name === 'Worn charcoal asphalt')) object.visible = false;
    if (materials.every(material => /Warm (white|yellow) road paint/.test(material.name))) object.position.y += .026;
  });
  rig.traverse(object => {
    if (object.isMesh) object.castShadow = true;
    if (object.isSkinnedMesh) object.frustumCulled = false;
  });
  if (animations.length !== 1) throw new Error('The bicycle is missing its riding animation.');
  const pedalMixer = new T.AnimationMixer(rig);
  pedalMixer.clipAction(animations[0]).play();
  const pedalCycle = animations[0].duration;
  let pedalPosition = 0;
  pedalMixer.setTime(pedalPosition);

  const wheels = [];
  rig.traverse(object => { if (/^BMX.*wheel_spin/.test(object.name)) wheels.push(object); });
  const rider = new T.Group();
  rider.rotation.order = 'YXZ';
  rider.add(rig);
  scene.add(city, rider, makeDeck(course, roadColor, roadNormal));
  element('stage').replaceChildren(canvas);

  // A small contact shadow reads clearly even on devices with dynamic shadows disabled.
  const contact = new T.Mesh(new T.PlaneGeometry(1.66, .73), new T.ShaderMaterial({
    transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1,
    uniforms: { alpha: { value: .28 } },
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec2 v;uniform float alpha;void main(){float r=length((v-.5)*2.);gl_FragColor=vec4(.019,.021,.015,alpha*(1.-smoothstep(.06,1.,r)));}',
  }));
  contact.rotation.order = 'YXZ';
  scene.add(contact);

  const audio = createRideAudio();
  let bike = createRide(course);
  let screen = 'intro';
  let accumulator = 0;
  let pitch = 0;
  let roll = 0;
  let yaw = 0;
  let frameTime = performance.now();
  let hudAt = 0;
  let hop = false;
  const keys = new Set();
  const pointers = new Map();
  const bindings = new Map([
    ['KeyW', 'throttle'], ['ArrowUp', 'throttle'], ['KeyS', 'brake'], ['ArrowDown', 'brake'],
    ['KeyA', 'left'], ['ArrowLeft', 'left'], ['KeyD', 'right'], ['ArrowRight', 'right'],
    ['Space', 'hop'],
  ]);
  const down = control => [...keys].some(key => bindings.get(key) === control) || [...pointers.values()].includes(control);
  const wanted = new T.Vector3();
  const focus = new T.Vector3();
  const cameraTarget = new T.Vector3();
  const splash = new T.Group();
  const droplets = new T.InstancedMesh(new T.IcosahedronGeometry(.038, 0), new T.MeshBasicMaterial({ color: 0xc9e6dc }), 26);
  splash.add(droplets);
  scene.add(splash);
  splash.visible = false;
  const dropMatrix = new T.Matrix4();
  let splashTime = -1;
  const spray = Array.from({ length: droplets.count }, (_, i) => ({
    angle: i * 2.39996, spread: .6 + (i % 7) * .24, up: 1.6 + (i % 9) * .29,
  }));

  function resize() {
    camera.aspect = innerWidth / innerHeight;
    camera.fov = camera.aspect < 1 ? 69 : 59;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
  }
  addEventListener('resize', resize);
  resize();

  function reset() {
    try { audio.start(); } catch { /* The ride remains playable without sound. */ }
    bike = createRide(course);
    pitch = roll = yaw = accumulator = pedalPosition = 0;
    hop = false;
    splashTime = -1;
    splash.visible = false;
    screen = 'riding';
    overlay.hidden = true;
    hud.hidden = restart.hidden = sound.hidden = false;
    touch.hidden = !mobile;
    camera.position.set(bike.x - 4.8, bike.z + 2.45, 1.42);
    focus.set(bike.x + 4.2, bike.z + 1.04, 0);
    element('status').textContent = 'Ride started.';
    updateHud();
  }

  function finish() {
    screen = bike.state;
    const success = screen === 'finished';
    element('location').textContent = success ? 'Lagos Island · Finish' : 'Lagos Island · Harbour Drop';
    element('title').textContent = success ? 'Ride complete' : 'Try the run again';
    element('description').textContent = success
      ? `You cleared the harbour gap and reached the street in ${bike.time.toFixed(2)} seconds.`
      : bike.x < 99 ? 'Hold Pedal through the descent and keep the bike centred as you leave the ramp.' : 'Keep the bike inside the lane as you run down to the finish arch.';
    start.textContent = 'Ride again';
    element('status').textContent = success ? 'Course completed.' : 'Ride ended. Restart to try again.';
    if (!success && bike.z < .20) {
      splash.position.set(bike.x, -.15, -bike.y);
      splashTime = 0;
      splash.visible = true;
      window.setTimeout(() => { if (screen === 'missed') overlay.hidden = false; }, 550);
    } else overlay.hidden = false;
    hud.hidden = touch.hidden = true;
  }

  function updateHud() {
    element('speed').textContent = String(Math.round(bike.speed * 3.6)).padStart(2, '0');
    element('goal').textContent = !bike.grounded ? 'Line up the landing' :
      bike.landedGap ? 'Reach the street finish' : bike.x > 76 ? 'Keep straight across the gap' : 'Build speed for the gap';
    element('distance').textContent = `${Math.max(0, Math.ceil(course.finish_x - bike.x))} m to finish`;
    element('clock').textContent = `${bike.time.toFixed(1)} s`;
    element('progress').style.width = `${Math.max(0, Math.min(100, bike.x / course.finish_x * 100))}%`;
  }

  function animate(now) {
    const dt = Math.min((now - frameTime) / 1000, .10);
    frameTime = now;
    water.material.uniforms.time.value = now / 1000;
    if (screen === 'riding') {
      const input = {
        throttle: +down('throttle'), brake: +down('brake'),
        steer: +down('right') - +down('left'), hop: false,
      };
      accumulator += dt;
      while (accumulator >= fixedStep && bike.state === 'riding') {
        input.hop = hop;
        stepRide(course, bike, input);
        hop = false;
        accumulator -= fixedStep;
      }
      if (bike.state !== 'riding') finish();
      if (now > hudAt) {
        updateHud();
        hudAt = now + 65;
      }
    }
    if (splashTime >= 0) {
      splashTime += dt;
      splash.visible = splashTime < .9;
      for (let i = 0; i < droplets.count; i++) {
        const drop = spray[i];
        dropMatrix.makeTranslation(
          Math.cos(drop.angle) * drop.spread * splashTime,
          Math.max(-.15, drop.up * splashTime - 4.9 * splashTime ** 2),
          Math.sin(drop.angle) * drop.spread * splashTime,
        );
        droplets.setMatrixAt(i, dropMatrix);
      }
      droplets.instanceMatrix.needsUpdate = true;
    }
    const deck = deckAt(course, bike.x);
    const lean = bike.grounded && deck ? Math.atan(grade(deck)) : T.MathUtils.clamp(bike.vertical * .045, -.34, .20);
    pitch = T.MathUtils.damp(pitch, lean, 9, dt);
    roll = T.MathUtils.damp(roll, -bike.sideSpeed * .083, 10, dt);
    yaw = T.MathUtils.damp(yaw, Math.atan2(bike.sideSpeed, Math.max(3, bike.speed)), 11, dt);
    rider.position.set(bike.x, bike.z, -bike.y);
    rider.rotation.set(roll, yaw, pitch, 'YXZ');
    for (const wheel of wheels) wheel.rotation.z = -bike.distance / .338;
    if (screen === 'riding' && bike.grounded && down('throttle') && !down('brake')) {
      pedalPosition = (pedalPosition + dt * pedalCycle * Math.min(1.75, .55 + bike.speed * .082)) % pedalCycle;
    }
    pedalMixer.setTime(pedalPosition);

    contact.visible = bike.grounded && Boolean(deck);
    contact.position.copy(rider.position);
    contact.position.y += .026;
    contact.rotation.set(-Math.PI / 2, 0, 0);
    contact.rotateOnWorldAxis(slopeAxis, pitch);

    cameraTarget.set(bike.x + 3.85, bike.z + 1.06 - bike.impact * .09, -bike.y - bike.sideSpeed * .22);
    const compact = camera.aspect < 1;
    if (screen === 'intro') {
      wanted.set(bike.x - 8.1, bike.z + 4.65, compact ? 3.9 : 7.1);
      cameraTarget.set(12.8, bike.z -.6, -1.4);
    } else {
      wanted.set(bike.x - 4.8 - bike.speed * .062, bike.z + 2.38 + bike.speed * .042, -bike.y + (compact ? .88 : 1.42));
    }
    camera.position.lerp(wanted, 1 - Math.exp(-dt * 9.4));
    focus.lerp(cameraTarget, 1 - Math.exp(-dt * 8));
    camera.lookAt(focus);
    sun.target.position.set(bike.x, bike.z - 4, -bike.y);
    sun.position.copy(sun.target.position).add(lightOffset);
    audio.update(bike, screen === 'riding');
    renderer.render(scene, camera);
  }

  start.addEventListener('click', reset);
  restart.addEventListener('click', reset);
  sound.addEventListener('click', () => {
    const muted = sound.getAttribute('aria-pressed') !== 'true';
    sound.setAttribute('aria-pressed', String(muted));
    sound.textContent = muted ? 'Sound off' : 'Sound on';
    audio.mute(muted);
  });
  addEventListener('keydown', event => {
    if (event.code === 'KeyR' && screen !== 'intro') {
      reset();
      return;
    }
    if (screen !== 'riding' || !bindings.has(event.code)) return;
    event.preventDefault();
    keys.add(event.code);
    if (event.code === 'Space' && !event.repeat) hop = true;
  });
  addEventListener('keyup', event => keys.delete(event.code));
  addEventListener('blur', () => {
    keys.clear();
    pointers.clear();
    hop = false;
    for (const button of touch.querySelectorAll('button')) button.setAttribute('aria-pressed', 'false');
  });
  for (const button of touch.querySelectorAll('button')) {
    const control = button.dataset.control;
    button.addEventListener('pointerdown', event => {
      event.preventDefault();
      button.setPointerCapture(event.pointerId);
      pointers.set(event.pointerId, control);
      button.setAttribute('aria-pressed', 'true');
      if (control === 'hop') hop = true;
    });
    const release = event => {
      pointers.delete(event.pointerId);
      if (![...pointers.values()].includes(control)) button.setAttribute('aria-pressed', 'false');
    };
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) button.addEventListener(type, release);
  }
  const lightOffset = new T.Vector3(-32, 52, -27);
  const slopeAxis = new T.Vector3(0, 0, 1);
  camera.position.set(bike.x - 8.1, bike.z + 4.65, camera.aspect < 1 ? 3.9 : 7.1);
  focus.set(12.8, bike.z -.6, -1.4);
  start.disabled = false;
  start.textContent = 'Start ride';
  renderer.setAnimationLoop(animate);
}

run().catch(error => {
  console.error(error);
  element('description').textContent = gl
    ? 'The ride could not load. Refresh the page or return to the city.'
    : 'This browser needs WebGL 2 to run Harbour Drop.';
  start.textContent = 'Ride unavailable';
});
