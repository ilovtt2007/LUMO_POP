import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import {
  MACHINE_3D_PALETTES,
  MachineColorKey,
  createProceduralTextures,
} from './hero3d/materials';
import { buildLumoPopMachine } from './hero3d/machineModel';

const DEFAULT_CAM_POS = new THREE.Vector3(3.25, 1.05, 4.30);
const DEFAULT_TARGET = new THREE.Vector3(0, -0.01, 0);

/**
 * Builds a commercial photography studio lighting box for PMREMGenerator.
 * High-contrast dark room walls paired with crisp warm/cool vertical softbox strips
 * produce authentic product photography reflections on chrome, brushed metal, glass, and satin ABS.
 */
function buildStudioSoftboxScene(): { scene: THREE.Scene; dispose: () => void } {
  const studio = new THREE.Scene();
  const geos: THREE.BufferGeometry[] = [];
  const mats: THREE.Material[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geos.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    mats.push(m);
    return m;
  };

  // Neutral dark studio enclosure for realistic dark-to-bright specular roll-off
  const roomGeo = trackGeo(new THREE.BoxGeometry(24, 18, 24));
  const roomMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: '#191A1D',
      side: THREE.BackSide,
    })
  );
  studio.add(new THREE.Mesh(roomGeo, roomMat));

  // Subtle warm studio cyclorama bounce floor
  const floorGeo = trackGeo(new THREE.PlaneGeometry(22, 22));
  const floorMat = trackMat(
    new THREE.MeshBasicMaterial({
      color: '#46433E',
    })
  );
  const floorMesh = new THREE.Mesh(floorGeo, floorMat);
  floorMesh.rotation.x = -Math.PI / 2;
  floorMesh.position.y = -5.5;
  studio.add(floorMesh);

  const addSoftbox = (
    w: number,
    h: number,
    color: string,
    intensity: number,
    pos: [number, number, number],
    lookAt: [number, number, number] = [0, 0, 0]
  ) => {
    const geo = trackGeo(new THREE.PlaneGeometry(w, h));
    const mat = trackMat(
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(color).multiplyScalar(intensity),
        side: THREE.DoubleSide,
      })
    );
    const panel = new THREE.Mesh(geo, mat);
    panel.position.set(pos[0], pos[1], pos[2]);
    panel.lookAt(lookAt[0], lookAt[1], lookAt[2]);
    studio.add(panel);
  };

  // Primary warm-white vertical key softbox strip (front-right)
  addSoftbox(2.8, 7.6, '#FFF9F0', 5.2, [6.5, 2.2, 5.2]);
  // Crisp cool-white fill strip (front-left) for crisp glass & bevel highlights
  addSoftbox(2.2, 6.8, '#EDF3FF', 3.6, [-6.8, 1.8, 4.0]);
  // Overhead diffused studio boom softbox
  addSoftbox(5.8, 4.4, '#FFFFFF', 4.4, [0.4, 7.8, 0.8]);
  // Rear-left cool rim strip for silhouette separation
  addSoftbox(1.6, 6.4, '#DCE7FA', 4.8, [-5.6, 2.6, -6.2]);
  // Rear-right accent strip (lights water tank & brushed chrome)
  addSoftbox(1.5, 6.2, '#FFF2E0', 4.0, [5.8, 2.2, -5.8]);
  // Mid-height front soft bounce card
  addSoftbox(4.2, 1.6, '#E8E4DC', 1.8, [0, -1.6, 7.4]);

  return {
    scene: studio,
    dispose: () => {
      geos.forEach((g) => g.dispose());
      mats.forEach((m) => m.dispose());
    },
  };
}

function detectSoftwareGl(): boolean {
  try {
    const probe = document.createElement('canvas');
    const gl = probe.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function initHero3D(): void {
  const stageEl = document.getElementById('hero-3d-stage');
  const viewportEl = document.getElementById('hero-3d-viewport');
  const captionEl = document.getElementById('hero-3d-caption');
  const resetBtn = document.getElementById('reset-3d-view-btn');

  if (!stageEl || !viewportEl) return;

  const isSoftwareGl = detectSoftwareGl();

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    alpha: true,
    powerPreference: 'high-performance',
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.style.display = 'block';
  renderer.domElement.style.width = '100%';
  renderer.domElement.style.height = '100%';
  renderer.domElement.style.touchAction = 'pan-y';
  viewportEl.appendChild(renderer.domElement);

  const scene = new THREE.Scene();

  // Commercial studio softbox environment reflection map
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const studioRig = buildStudioSoftboxScene();
  const envRenderTarget = pmremGenerator.fromScene(studioRig.scene, 0.025);
  scene.environment = envRenderTarget.texture;
  studioRig.dispose();
  pmremGenerator.dispose();

  const initWidth = Math.max(viewportEl.clientWidth, 160);
  const initHeight = Math.max(viewportEl.clientHeight, 200);
  renderer.setSize(initWidth, initHeight, false);

  const initAspect = initWidth / initHeight;
  const baseFov = initAspect < 0.85 ? Math.min(52, 35 / (initAspect / 0.85)) : 35;
  const camera = new THREE.PerspectiveCamera(baseFov, initAspect, 0.1, 40);
  camera.position.copy(DEFAULT_CAM_POS);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.copy(DEFAULT_TARGET);
  controls.enableRotate = true;
  controls.enableZoom = false;
  controls.enablePan = false;
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.07;
  controls.minDistance = 5.15;
  controls.maxDistance = 5.85;
  controls.minPolarAngle = 0.30;
  controls.maxPolarAngle = Math.PI * 0.56;
  controls.autoRotate = !isSoftwareGl;
  controls.autoRotateSpeed = 1.1;
  controls.update();

  // Re-apply after OrbitControls constructor (which forces touchAction = 'none')
  renderer.domElement.style.touchAction = 'pan-y';

  // Commercial Product Photography Studio Lighting Rig
  const hemiLight = new THREE.HemisphereLight('#FFFFFF', '#B9B1A6', 0.72);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight('#FFFBF4', 2.25);
  keyLight.position.set(3.4, 5.6, 4.1);
  keyLight.castShadow = !isSoftwareGl;
  keyLight.shadow.mapSize.width = 2048;
  keyLight.shadow.mapSize.height = 2048;
  keyLight.shadow.camera.near = 0.5;
  keyLight.shadow.camera.far = 15;
  const d = 1.9;
  keyLight.shadow.camera.left = -d;
  keyLight.shadow.camera.right = d;
  keyLight.shadow.camera.top = d;
  keyLight.shadow.camera.bottom = -d;
  keyLight.shadow.radius = 2.5;
  keyLight.shadow.bias = -0.00035;
  keyLight.shadow.normalBias = 0.015;
  scene.add(keyLight);

  const fillLight = new THREE.DirectionalLight('#EDF2FA', 0.65);
  fillLight.position.set(-3.8, 2.2, 2.6);
  scene.add(fillLight);

  const rimLight = new THREE.DirectionalLight('#E2EAFA', 1.15);
  rimLight.position.set(-3.4, 3.0, -3.6);
  scene.add(rimLight);

  // Procedural Textures & Machine Model
  const maxAniso = renderer.capabilities.getMaxAnisotropy();
  const textures = createProceduralTextures(maxAniso);
  let activeColorKey: MachineColorKey = 'white';
  const machine = buildLumoPopMachine(activeColorKey, textures, isSoftwareGl);
  scene.add(machine.group);

  // Layered Contact AO + Real Directional Ground Shadow Catcher (Machine feet sit at y = -1.32)
  const shadowPlaneGeo = new THREE.PlaneGeometry(2.5, 3.0);
  const shadowPlaneMat = new THREE.MeshBasicMaterial({
    map: textures.contactShadowMap,
    transparent: true,
    opacity: 0.48,
    depthWrite: false,
  });
  const shadowPlane = new THREE.Mesh(shadowPlaneGeo, shadowPlaneMat);
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.set(0, -1.323, 0.02);
  scene.add(shadowPlane);

  const shadowCatcherGeo = new THREE.PlaneGeometry(5.5, 5.5);
  const shadowCatcherMat = new THREE.ShadowMaterial({
    opacity: 0.16,
  });
  const shadowCatcher = new THREE.Mesh(shadowCatcherGeo, shadowCatcherMat);
  shadowCatcher.rotation.x = -Math.PI / 2;
  shadowCatcher.position.set(0, -1.326, 0.02);
  shadowCatcher.receiveShadow = true;
  scene.add(shadowCatcher);

  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }

  // Start & target colors for synchronized smooth interpolation across all parts
  const startColors = {
    body: new THREE.Color(MACHINE_3D_PALETTES[activeColorKey].body),
    bodyInner: new THREE.Color(MACHINE_3D_PALETTES[activeColorKey].bodyInner),
    base: new THREE.Color(MACHINE_3D_PALETTES[activeColorKey].base),
    tankCollar: new THREE.Color(MACHINE_3D_PALETTES[activeColorKey].tankCollar),
    dripPlate: new THREE.Color(MACHINE_3D_PALETTES[activeColorKey].dripPlate),
    dripBasin: new THREE.Color(MACHINE_3D_PALETTES[activeColorKey].dripBasin),
    accentTrim: new THREE.Color(MACHINE_3D_PALETTES[activeColorKey].accentTrim),
    goldMetal: new THREE.Color(MACHINE_3D_PALETTES[activeColorKey].goldMetal),
  };

  const targetColors = {
    body: new THREE.Color(MACHINE_3D_PALETTES[activeColorKey].body),
    bodyInner: new THREE.Color(MACHINE_3D_PALETTES[activeColorKey].bodyInner),
    base: new THREE.Color(MACHINE_3D_PALETTES[activeColorKey].base),
    tankCollar: new THREE.Color(MACHINE_3D_PALETTES[activeColorKey].tankCollar),
    dripPlate: new THREE.Color(MACHINE_3D_PALETTES[activeColorKey].dripPlate),
    dripBasin: new THREE.Color(MACHINE_3D_PALETTES[activeColorKey].dripBasin),
    accentTrim: new THREE.Color(MACHINE_3D_PALETTES[activeColorKey].accentTrim),
    goldMetal: new THREE.Color(MACHINE_3D_PALETTES[activeColorKey].goldMetal),
  };

  const COLOR_TRANSITION_DURATION = 0.45;
  let colorTransitionProgress = 1;
  let colorTransitionActive = false;
  let cameraResetActive = false;

  // Rendering / pacing helpers
  let frameId = 0;
  let renderBusy = false;
  let renderDirty = false;
  let lastTime = performance.now();

  function afterDraw(cb: () => void): void {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    if (!gl || typeof gl.fenceSync !== 'function') {
      frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
      if (state === gl.UNSIGNALED) {
        frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        frameId = window.setTimeout(cb, 80);
      }
    };
    frameId = window.setTimeout(poll, 5);
  }

  function renderFrame(): void {
    if (renderBusy) {
      renderDirty = true;
      return;
    }
    renderBusy = true;

    frameId = requestAnimationFrame((now) => {
      renderDirty = false;
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (colorTransitionActive) {
        colorTransitionProgress = Math.min(
          1,
          colorTransitionProgress + dt / COLOR_TRANSITION_DURATION
        );
        const eased = 1 - Math.pow(1 - colorTransitionProgress, 3);
        const m = machine.materials;
        m.bodyMat.color.lerpColors(startColors.body, targetColors.body, eased);
        m.bodyInnerMat.color.lerpColors(startColors.bodyInner, targetColors.bodyInner, eased);
        m.baseMat.color.lerpColors(startColors.base, targetColors.base, eased);
        m.tankCollarMat.color.lerpColors(startColors.tankCollar, targetColors.tankCollar, eased);
        m.dripPlateMat.color.lerpColors(startColors.dripPlate, targetColors.dripPlate, eased);
        m.dripBasinMat.color.lerpColors(startColors.dripBasin, targetColors.dripBasin, eased);
        m.accentTrimMat.color.lerpColors(startColors.accentTrim, targetColors.accentTrim, eased);
        m.goldMat.color.lerpColors(startColors.goldMetal, targetColors.goldMetal, eased);
        if (colorTransitionProgress >= 1) {
          colorTransitionActive = false;
        }
      }

      if (cameraResetActive) {
        const alpha = 1 - Math.exp(-7 * dt);
        camera.position.lerp(DEFAULT_CAM_POS, alpha);
        controls.target.lerp(DEFAULT_TARGET, alpha);
        if (
          camera.position.distanceTo(DEFAULT_CAM_POS) < 0.015 &&
          controls.target.distanceTo(DEFAULT_TARGET) < 0.01
        ) {
          camera.position.copy(DEFAULT_CAM_POS);
          controls.target.copy(DEFAULT_TARGET);
          cameraResetActive = false;
        }
      }

      controls.update();
      renderer.render(scene, camera);

      const finish = () => {
        renderBusy = false;
        const keepGoing =
          controls.autoRotate || colorTransitionActive || cameraResetActive || renderDirty;
        if (keepGoing) {
          renderFrame();
        }
      };

      if (isSoftwareGl) {
        afterDraw(finish);
      } else {
        finish();
      }
    });
  }

  controls.addEventListener('start', () => {
    cameraResetActive = false;
    controls.autoRotate = false;
  });

  controls.addEventListener('change', () => {
    renderFrame();
  });

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      if (isSoftwareGl) {
        camera.position.copy(DEFAULT_CAM_POS);
        controls.target.copy(DEFAULT_TARGET);
        controls.update();
      } else {
        cameraResetActive = true;
        controls.autoRotate = true;
      }
      renderFrame();
    });
  }

  // Sync machine color from Hero color picker / Modal / Reset
  function applyPalette(colorKey: MachineColorKey): void {
    const palette = MACHINE_3D_PALETTES[colorKey];
    if (!palette || !stageEl) return;
    activeColorKey = colorKey;
    stageEl.style.background = palette.stageBg;
    if (captionEl) {
      captionEl.textContent = `${palette.label} · 드래그하여 360° 회전`;
    }

    const m = machine.materials;
    startColors.body.copy(m.bodyMat.color);
    startColors.bodyInner.copy(m.bodyInnerMat.color);
    startColors.base.copy(m.baseMat.color);
    startColors.tankCollar.copy(m.tankCollarMat.color);
    startColors.dripPlate.copy(m.dripPlateMat.color);
    startColors.dripBasin.copy(m.dripBasinMat.color);
    startColors.accentTrim.copy(m.accentTrimMat.color);
    startColors.goldMetal.copy(m.goldMat.color);

    targetColors.body.set(palette.body);
    targetColors.bodyInner.set(palette.bodyInner);
    targetColors.base.set(palette.base);
    targetColors.tankCollar.set(palette.tankCollar);
    targetColors.dripPlate.set(palette.dripPlate);
    targetColors.dripBasin.set(palette.dripBasin);
    targetColors.accentTrim.set(palette.accentTrim);
    targetColors.goldMetal.set(palette.goldMetal);

    if (isSoftwareGl) {
      m.bodyMat.color.copy(targetColors.body);
      m.bodyInnerMat.color.copy(targetColors.bodyInner);
      m.baseMat.color.copy(targetColors.base);
      m.tankCollarMat.color.copy(targetColors.tankCollar);
      m.dripPlateMat.color.copy(targetColors.dripPlate);
      m.dripBasinMat.color.copy(targetColors.dripBasin);
      m.accentTrimMat.color.copy(targetColors.accentTrim);
      m.goldMat.color.copy(targetColors.goldMetal);
      colorTransitionProgress = 1;
      colorTransitionActive = false;
    } else {
      lastTime = performance.now();
      colorTransitionProgress = 0;
      colorTransitionActive = true;
    }

    renderFrame();
  }

  window.addEventListener('lumopop:color-change', (ev: Event) => {
    const customEv = ev as CustomEvent<{ colorKey?: MachineColorKey }>;
    if (customEv.detail?.colorKey) {
      applyPalette(customEv.detail.colorKey);
    }
  });

  // Responsive ResizeObserver
  const resizeObserver = new ResizeObserver((entries) => {
    const entry = entries[0];
    if (!entry) return;
    const w = Math.max(Math.floor(entry.contentRect.width), 120);
    const h = Math.max(Math.floor(entry.contentRect.height), 160);
    const aspect = w / h;
    camera.fov = aspect < 0.85 ? Math.min(52, 35 / (aspect / 0.85)) : 35;
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h, false);
    renderFrame();
  });
  resizeObserver.observe(viewportEl);

  // Initial render
  renderFrame();

  // Clean disposal on page unload
  window.addEventListener('beforeunload', () => {
    cancelAnimationFrame(frameId);
    clearTimeout(frameId);
    resizeObserver.disconnect();
    controls.dispose();
    machine.dispose();
    shadowPlaneGeo.dispose();
    shadowPlaneMat.dispose();
    shadowCatcherGeo.dispose();
    shadowCatcherMat.dispose();
    textures.dripGridMap.dispose();
    textures.dripGridBump.dispose();
    textures.cremaMap.dispose();
    textures.cremaBump.dispose();
    textures.nameplateMap.dispose();
    textures.contactShadowMap.dispose();
    textures.brushedMetalRoughness.dispose();
    textures.brushedMetalBump.dispose();
    textures.polymerGrainRoughness.dispose();
    textures.polymerGrainBump.dispose();
    envRenderTarget.dispose();
    renderer.dispose();
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initHero3D);
} else {
  initHero3D();
}
