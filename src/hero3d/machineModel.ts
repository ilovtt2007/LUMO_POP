import * as THREE from 'three';
import { MACHINE_3D_PALETTES, MachineColorKey, ProceduralTextures } from './materials';

export interface MachineColorMaterials {
  bodyMat: THREE.MeshStandardMaterial;
  bodyInnerMat: THREE.MeshStandardMaterial;
  baseMat: THREE.MeshStandardMaterial;
  tankCollarMat: THREE.MeshStandardMaterial;
  dripPlateMat: THREE.MeshStandardMaterial;
  dripBasinMat: THREE.MeshStandardMaterial;
  accentTrimMat: THREE.MeshStandardMaterial;
  goldMat: THREE.MeshStandardMaterial;
}

export interface BuiltMachine {
  group: THREE.Group;
  materials: MachineColorMaterials;
  dispose: () => void;
}

function createRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const r = Math.min(radius, width * 0.48, height * 0.48);
  const hw = width / 2;
  const hh = height / 2;
  const s = new THREE.Shape();
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return s;
}

export function buildLumoPopMachine(
  initialColor: MachineColorKey,
  textures: ProceduralTextures,
  isSoftwareGl: boolean
): BuiltMachine {
  const palette = MACHINE_3D_PALETTES[initialColor];
  const group = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const allMaterials: THREE.Material[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    geometries.push(g);
    return g;
  };
  const trackMat = <T extends THREE.Material>(m: T): T => {
    allMaterials.push(m);
    return m;
  };

  // Core dynamic PBR materials (MeshPhysicalMaterial extends MeshStandardMaterial for lerpColors compatibility)
  const bodyMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: palette.body,
      roughness: 0.50,
      roughnessMap: textures.polymerGrainRoughness,
      bumpMap: textures.polymerGrainBump,
      bumpScale: 0.0024,
      metalness: 0.02,
      clearcoat: 0.26,
      clearcoatRoughness: 0.38,
      reflectivity: 0.55,
      envMapIntensity: 1.08,
    })
  );

  const bodyInnerMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: palette.bodyInner,
      roughness: 0.54,
      roughnessMap: textures.polymerGrainRoughness,
      bumpMap: textures.polymerGrainBump,
      bumpScale: 0.0024,
      metalness: 0.02,
      clearcoat: 0.20,
      clearcoatRoughness: 0.42,
      envMapIntensity: 1.02,
    })
  );

  const baseMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: palette.base,
      roughness: 0.52,
      roughnessMap: textures.polymerGrainRoughness,
      bumpMap: textures.polymerGrainBump,
      bumpScale: 0.0025,
      metalness: 0.03,
      clearcoat: 0.22,
      clearcoatRoughness: 0.40,
      envMapIntensity: 1.05,
    })
  );

  const tankCollarMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: palette.tankCollar,
      roughness: 0.48,
      roughnessMap: textures.polymerGrainRoughness,
      bumpMap: textures.polymerGrainBump,
      bumpScale: 0.0022,
      metalness: 0.03,
      clearcoat: 0.26,
      clearcoatRoughness: 0.36,
      envMapIntensity: 1.08,
    })
  );

  const dripPlateMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: palette.dripPlate,
      map: textures.dripGridMap,
      bumpMap: textures.dripGridBump,
      bumpScale: 0.012,
      roughness: 0.28,
      roughnessMap: textures.brushedMetalRoughness,
      metalness: 0.68,
      clearcoat: 0.25,
      clearcoatRoughness: 0.22,
      envMapIntensity: 1.32,
    })
  );

  const dripBasinMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: palette.dripBasin,
      roughness: 0.62,
      roughnessMap: textures.polymerGrainRoughness,
      bumpMap: textures.polymerGrainBump,
      bumpScale: 0.002,
      metalness: 0.06,
      clearcoat: 0.12,
      clearcoatRoughness: 0.48,
      envMapIntensity: 0.95,
    })
  );

  const accentTrimMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: palette.accentTrim,
      roughness: 0.24,
      roughnessMap: textures.brushedMetalRoughness,
      bumpMap: textures.brushedMetalBump,
      bumpScale: 0.004,
      metalness: 0.92,
      clearcoat: 0.35,
      clearcoatRoughness: 0.20,
      envMapIntensity: 1.48,
    })
  );

  const goldMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: palette.goldMetal,
      roughness: 0.22,
      roughnessMap: textures.brushedMetalRoughness,
      bumpMap: textures.brushedMetalBump,
      bumpScale: 0.004,
      metalness: 0.94,
      clearcoat: 0.38,
      clearcoatRoughness: 0.18,
      envMapIntensity: 1.52,
    })
  );

  const darkChromeMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: '#3C3A38',
      roughness: 0.15,
      metalness: 0.86,
      clearcoat: 0.65,
      clearcoatRoughness: 0.12,
      envMapIntensity: 1.45,
    })
  );

  const seamShadowMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#191716',
      roughness: 0.85,
      metalness: 0.05,
    })
  );

  const rubberFootMat = trackMat(
    new THREE.MeshStandardMaterial({
      color: '#1D1A18',
      roughness: 0.90,
      metalness: 0.02,
    })
  );

  const glassMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: '#F8FCFE',
      roughness: 0.05,
      metalness: 0.0,
      transmission: isSoftwareGl ? 0 : 0.90,
      transparent: true,
      opacity: isSoftwareGl ? 0.36 : 0.94,
      ior: 1.52,
      reflectivity: 0.96,
      thickness: 0.26,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04,
      envMapIntensity: 1.72,
      depthWrite: false,
    })
  );

  const tankGlassMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: '#F2F9FB',
      roughness: 0.07,
      metalness: 0.0,
      transmission: isSoftwareGl ? 0 : 0.86,
      transparent: true,
      opacity: isSoftwareGl ? 0.32 : 0.90,
      ior: 1.50,
      reflectivity: 0.94,
      thickness: 0.22,
      clearcoat: 1.0,
      clearcoatRoughness: 0.05,
      envMapIntensity: 1.65,
      depthWrite: false,
    })
  );

  const waterMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: '#D5E9F1',
      roughness: 0.08,
      metalness: 0.0,
      transparent: true,
      opacity: 0.40,
      ior: 1.333,
      reflectivity: 0.85,
      envMapIntensity: 1.35,
      depthWrite: false,
    })
  );

  const waterMeniscusMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: '#EAF6FA',
      roughness: 0.04,
      metalness: 0.0,
      transparent: true,
      opacity: 0.65,
      ior: 1.333,
      clearcoat: 1.0,
      envMapIntensity: 1.75,
      depthWrite: false,
    })
  );

  const espressoMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      color: '#241108',
      roughness: 0.16,
      metalness: 0.02,
      clearcoat: 0.45,
      clearcoatRoughness: 0.18,
    })
  );

  const cremaMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: textures.cremaMap,
      bumpMap: textures.cremaBump,
      bumpScale: 0.008,
      roughness: 0.42,
      metalness: 0.0,
      clearcoat: 0.36,
      clearcoatRoughness: 0.32,
      envMapIntensity: 1.05,
    })
  );

  const nameplateMat = trackMat(
    new THREE.MeshPhysicalMaterial({
      map: textures.nameplateMap,
      transparent: true,
      opacity: 0.88,
      roughness: 0.35,
      metalness: 0.28,
      clearcoat: 0.2,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    })
  );

  // 1. Rubber Feet on underside (grounded at y = 0)
  const footGeo = trackGeo(new THREE.CylinderGeometry(0.054, 0.062, 0.032, 24));
  const footCoords: [number, number][] = [
    [-0.45, -0.82],
    [0.45, -0.82],
    [-0.45, 0.72],
    [0.45, 0.72],
    [0.24, -0.96],
  ];
  footCoords.forEach(([fx, fz]) => {
    const foot = new THREE.Mesh(footGeo, rubberFootMat);
    foot.position.set(fx, 0.016, fz);
    foot.castShadow = true;
    foot.receiveShadow = true;
    group.add(foot);
  });

  // 2. Stepped Base Plinth (extends back under tank and forward under cup)
  const baseShape = createRoundedRectShape(1.18, 1.98, 0.16);
  const baseGeo = trackGeo(
    new THREE.ExtrudeGeometry(baseShape, {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.03,
      bevelSegments: 6,
      curveSegments: 24,
    })
  );
  baseGeo.rotateX(-Math.PI / 2);
  const baseMesh = new THREE.Mesh(baseGeo, baseMat);
  baseMesh.position.set(0, 0.05, -0.06);
  baseMesh.castShadow = true;
  baseMesh.receiveShadow = true;
  group.add(baseMesh);

  // Subtle base trim step around front/side edge
  const baseStepShape = createRoundedRectShape(1.08, 1.72, 0.14);
  const baseStepGeo = trackGeo(
    new THREE.ExtrudeGeometry(baseStepShape, {
      depth: 0.04,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.015,
      bevelSegments: 4,
      curveSegments: 20,
    })
  );
  baseStepGeo.rotateX(-Math.PI / 2);
  const baseStepMesh = new THREE.Mesh(baseStepGeo, bodyInnerMat);
  baseStepMesh.position.set(0, 0.21, -0.08);
  baseStepMesh.castShadow = true;
  baseStepMesh.receiveShadow = true;
  group.add(baseStepMesh);

  // 3. Main Vertical Spine Tower
  const towerShape = createRoundedRectShape(1.02, 0.80, 0.15);
  const towerGeo = trackGeo(
    new THREE.ExtrudeGeometry(towerShape, {
      depth: 2.18,
      bevelEnabled: true,
      bevelThickness: 0.06,
      bevelSize: 0.055,
      bevelSegments: 7,
      curveSegments: 24,
    })
  );
  towerGeo.rotateX(-Math.PI / 2);
  const towerMesh = new THREE.Mesh(towerGeo, bodyMat);
  towerMesh.position.set(0, 0.25, -0.10);
  towerMesh.castShadow = true;
  towerMesh.receiveShadow = true;
  group.add(towerMesh);

  // Front & Rear Stepped Panel Frames (characteristic recessed silhouette)
  const panelShape = createRoundedRectShape(0.76, 1.94, 0.10);
  const panelGeo = trackGeo(
    new THREE.ExtrudeGeometry(panelShape, {
      depth: 0.03,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.015,
      bevelSegments: 4,
      curveSegments: 20,
    })
  );
  const frontPanel = new THREE.Mesh(panelGeo, bodyInnerMat);
  frontPanel.position.set(0, 1.36, 0.335);
  frontPanel.castShadow = true;
  frontPanel.receiveShadow = true;
  group.add(frontPanel);

  const rearPanel = new THREE.Mesh(panelGeo, bodyInnerMat);
  rearPanel.position.set(0, 1.36, -0.565);
  rearPanel.castShadow = true;
  rearPanel.receiveShadow = true;
  group.add(rearPanel);

  // Embossed Nameplate on Front Face
  const namePlaneGeo = trackGeo(new THREE.PlaneGeometry(0.58, 0.14));
  const namePlane = new THREE.Mesh(namePlaneGeo, nameplateMat);
  namePlane.position.set(0, 1.38, 0.382);
  group.add(namePlane);

  // Subtle recessed dark gasket seam under top capsule lid for physical assembly realism
  const topSeamShape = createRoundedRectShape(0.86, 0.74, 0.16);
  const topSeamGeo = trackGeo(
    new THREE.ExtrudeGeometry(topSeamShape, {
      depth: 0.016,
      bevelEnabled: false,
      curveSegments: 20,
    })
  );
  topSeamGeo.rotateX(-Math.PI / 2);
  const topSeamMesh = new THREE.Mesh(topSeamGeo, seamShadowMat);
  topSeamMesh.position.set(0, 2.475, -0.10);
  group.add(topSeamMesh);

  // 4. Top Brushed Chrome Capsule Lid & Smoked Lever Cap
  const topPlateShape = createRoundedRectShape(0.84, 0.72, 0.16);
  const topPlateGeo = trackGeo(
    new THREE.ExtrudeGeometry(topPlateShape, {
      depth: 0.05,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.025,
      bevelSegments: 5,
      curveSegments: 22,
    })
  );
  topPlateGeo.rotateX(-Math.PI / 2);
  const topPlateMesh = new THREE.Mesh(topPlateGeo, accentTrimMat);
  topPlateMesh.position.set(0, 2.49, -0.10);
  topPlateMesh.castShadow = true;
  topPlateMesh.receiveShadow = true;
  group.add(topPlateMesh);

  // Smoked curved lever grip cap sitting on front-top of lid
  const leverShape = createRoundedRectShape(0.56, 0.46, 0.15);
  const leverGeo = trackGeo(
    new THREE.ExtrudeGeometry(leverShape, {
      depth: 0.06,
      bevelEnabled: true,
      bevelThickness: 0.035,
      bevelSize: 0.03,
      bevelSegments: 6,
      curveSegments: 22,
    })
  );
  leverGeo.rotateX(-Math.PI / 2);
  const leverMesh = new THREE.Mesh(leverGeo, darkChromeMat);
  leverMesh.position.set(0, 2.57, -0.02);
  leverMesh.castShadow = true;
  leverMesh.receiveShadow = true;
  group.add(leverMesh);

  // 5. Front Brew Head Protrusion (slight left offset x = -0.14 matching reference)
  const headX = -0.14;
  const brewHeadShape = createRoundedRectShape(0.52, 0.48, 0.11);
  const brewHeadGeo = trackGeo(
    new THREE.ExtrudeGeometry(brewHeadShape, {
      depth: 0.36,
      bevelEnabled: true,
      bevelThickness: 0.04,
      bevelSize: 0.035,
      bevelSegments: 6,
      curveSegments: 20,
    })
  );
  const brewHeadMesh = new THREE.Mesh(brewHeadGeo, bodyMat);
  brewHeadMesh.position.set(headX, 2.13, 0.28);
  brewHeadMesh.castShadow = true;
  brewHeadMesh.receiveShadow = true;
  group.add(brewHeadMesh);

  // Silver accent inlay band on brew head (visible in top view)
  const headBandShape = createRoundedRectShape(0.20, 0.48, 0.04);
  const headBandGeo = trackGeo(
    new THREE.ExtrudeGeometry(headBandShape, {
      depth: 0.35,
      bevelEnabled: true,
      bevelThickness: 0.015,
      bevelSize: 0.015,
      bevelSegments: 4,
      curveSegments: 16,
    })
  );
  const headBandMesh = new THREE.Mesh(headBandGeo, accentTrimMat);
  headBandMesh.position.set(headX + 0.14, 2.14, 0.28);
  headBandMesh.castShadow = true;
  headBandMesh.receiveShadow = true;
  group.add(headBandMesh);

  // Recessed Circular Dial Bezel + Dark Seam Ring + Champagne-Gold Brew Knob
  const bezelGeo = trackGeo(new THREE.CylinderGeometry(0.145, 0.155, 0.035, 48));
  bezelGeo.rotateX(Math.PI / 2);
  const bezelMesh = new THREE.Mesh(bezelGeo, accentTrimMat);
  bezelMesh.position.set(headX, 2.18, 0.675);
  bezelMesh.castShadow = true;
  bezelMesh.receiveShadow = true;
  group.add(bezelMesh);

  const dialGapGeo = trackGeo(new THREE.TorusGeometry(0.118, 0.006, 12, 48));
  const dialGapMesh = new THREE.Mesh(dialGapGeo, seamShadowMat);
  dialGapMesh.position.set(headX, 2.18, 0.692);
  group.add(dialGapMesh);

  const dialPoints = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.115, 0),
    new THREE.Vector2(0.115, 0.055),
    new THREE.Vector2(0.098, 0.072),
    new THREE.Vector2(0, 0.072),
  ];
  const dialGeo = trackGeo(new THREE.LatheGeometry(dialPoints, 48));
  dialGeo.rotateX(Math.PI / 2);
  const dialMesh = new THREE.Mesh(dialGeo, goldMat);
  dialMesh.position.set(headX, 2.18, 0.68);
  dialMesh.castShadow = true;
  dialMesh.receiveShadow = true;
  group.add(dialMesh);

  // Fine Dial Face Chamfer Ring
  const dialFaceRingGeo = trackGeo(new THREE.TorusGeometry(0.092, 0.0035, 10, 48));
  const dialFaceRing = new THREE.Mesh(dialFaceRingGeo, seamShadowMat);
  dialFaceRing.position.set(headX, 2.18, 0.752);
  group.add(dialFaceRing);

  // Thin Horizontal 15s Indicator Bar under Dial
  const barGeo = trackGeo(new THREE.BoxGeometry(0.15, 0.024, 0.024));
  const barMesh = new THREE.Mesh(barGeo, accentTrimMat);
  barMesh.position.set(headX, 1.98, 0.678);
  barMesh.castShadow = true;
  group.add(barMesh);

  // Stepped Metallic & Gold Extraction Nozzle
  const nozzlePoints = [
    new THREE.Vector2(0, 0.20),
    new THREE.Vector2(0.125, 0.20),
    new THREE.Vector2(0.125, 0.09),
    new THREE.Vector2(0.092, 0.085),
    new THREE.Vector2(0.092, 0.035),
    new THREE.Vector2(0.065, 0.035),
    new THREE.Vector2(0.065, 0),
    new THREE.Vector2(0, 0),
  ];
  const nozzleGeo = trackGeo(new THREE.LatheGeometry(nozzlePoints, 40));
  const nozzleUpper = new THREE.Mesh(nozzleGeo, accentTrimMat);
  nozzleUpper.position.set(headX, 1.66, 0.54);
  nozzleUpper.castShadow = true;
  nozzleUpper.receiveShadow = true;
  group.add(nozzleUpper);

  const nozzleTipGeo = trackGeo(new THREE.CylinderGeometry(0.052, 0.044, 0.05, 36));
  const nozzleTip = new THREE.Mesh(nozzleTipGeo, goldMat);
  nozzleTip.position.set(headX, 1.635, 0.54);
  nozzleTip.castShadow = true;
  group.add(nozzleTip);

  // 6. Cantilevered Dark Charcoal Drip Tray + Perforated Drip Plate
  const trayShape = createRoundedRectShape(0.78, 0.72, 0.14);
  const trayGeo = trackGeo(
    new THREE.ExtrudeGeometry(trayShape, {
      depth: 0.14,
      bevelEnabled: true,
      bevelThickness: 0.03,
      bevelSize: 0.025,
      bevelSegments: 5,
      curveSegments: 20,
    })
  );
  trayGeo.rotateX(-Math.PI / 2);
  const trayBasin = new THREE.Mesh(trayGeo, dripBasinMat);
  trayBasin.position.set(headX + 0.02, 0.36, 0.63);
  trayBasin.castShadow = true;
  trayBasin.receiveShadow = true;
  group.add(trayBasin);

  // Perforated Drip Plate sitting cleanly atop the basin
  const plateGeo = trackGeo(new THREE.BoxGeometry(0.72, 0.026, 0.64));
  const dripPlate = new THREE.Mesh(plateGeo, dripPlateMat);
  dripPlate.position.set(headX + 0.02, 0.538, 0.63);
  dripPlate.castShadow = true;
  dripPlate.receiveShadow = true;
  group.add(dripPlate);

  // 7. Espresso Glass Cup, Liquid, Crema, Handle & Outer Cradle Ring
  const cupGroup = new THREE.Group();
  cupGroup.position.set(headX, 0.551, 0.60);

  // Cup lathe profile (rounded tapered espresso glass)
  const cupProfile = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.11, 0),
    new THREE.Vector2(0.165, 0.06),
    new THREE.Vector2(0.215, 0.24),
    new THREE.Vector2(0.235, 0.49),
    new THREE.Vector2(0.238, 0.53),
    new THREE.Vector2(0.214, 0.53),
    new THREE.Vector2(0.192, 0.25),
    new THREE.Vector2(0.145, 0.09),
    new THREE.Vector2(0.08, 0.05),
    new THREE.Vector2(0, 0.05),
  ];
  const cupGeo = trackGeo(new THREE.LatheGeometry(cupProfile, 48));
  const cupMesh = new THREE.Mesh(cupGeo, glassMat);
  cupMesh.renderOrder = 3;
  cupMesh.castShadow = true;
  cupGroup.add(cupMesh);

  // Espresso Liquid inside cup
  const liquidProfile = [
    new THREE.Vector2(0, 0.055),
    new THREE.Vector2(0.135, 0.085),
    new THREE.Vector2(0.186, 0.25),
    new THREE.Vector2(0.198, 0.36),
    new THREE.Vector2(0, 0.36),
  ];
  const liquidGeo = trackGeo(new THREE.LatheGeometry(liquidProfile, 44));
  const liquidMesh = new THREE.Mesh(liquidGeo, espressoMat);
  cupGroup.add(liquidMesh);

  // Golden Crema Layer on top of Espresso
  const cremaGeo = trackGeo(new THREE.CylinderGeometry(0.205, 0.198, 0.045, 44));
  const cremaMesh = new THREE.Mesh(cremaGeo, cremaMat);
  cremaMesh.position.y = 0.382;
  cremaMesh.receiveShadow = true;
  cupGroup.add(cremaMesh);

  // Curved Cup Handle on +X side
  const handleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.215, 0.42, 0),
    new THREE.Vector3(0.355, 0.40, 0),
    new THREE.Vector3(0.365, 0.26, 0),
    new THREE.Vector3(0.295, 0.17, 0),
    new THREE.Vector3(0.185, 0.16, 0),
  ]);
  const handleGeo = trackGeo(new THREE.TubeGeometry(handleCurve, 32, 0.025, 16, false));
  const handleMesh = new THREE.Mesh(handleGeo, glassMat);
  handleMesh.renderOrder = 3;
  cupGroup.add(handleMesh);

  // Sleek U-shaped Metal Cup Cradle Frame
  const cradleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.245, 0.48, 0),
    new THREE.Vector3(-0.245, 0.14, 0),
    new THREE.Vector3(-0.14, 0.015, 0),
    new THREE.Vector3(0.14, 0.015, 0),
    new THREE.Vector3(0.245, 0.14, 0),
    new THREE.Vector3(0.245, 0.20, 0),
  ]);
  const cradleGeo = trackGeo(new THREE.TubeGeometry(cradleCurve, 36, 0.016, 14, false));
  const cradleMesh = new THREE.Mesh(cradleGeo, accentTrimMat);
  cradleMesh.castShadow = true;
  cupGroup.add(cradleMesh);

  group.add(cupGroup);

  // 8. Rear Transparent Cylindrical Water Tank (offset to rear-right x = +0.26, z = -0.68)
  const tankX = 0.26;
  const tankZ = -0.68;

  // Lower Docking Collar
  const collarGeo = trackGeo(new THREE.CylinderGeometry(0.265, 0.275, 0.26, 48));
  const collarMesh = new THREE.Mesh(collarGeo, tankCollarMat);
  collarMesh.position.set(tankX, 0.34, tankZ);
  collarMesh.castShadow = true;
  collarMesh.receiveShadow = true;
  group.add(collarMesh);

  // Clear Cylindrical Reservoir
  const tankBodyGeo = trackGeo(new THREE.CylinderGeometry(0.252, 0.252, 1.56, 48, 1, false));
  const tankBodyMesh = new THREE.Mesh(tankBodyGeo, tankGlassMat);
  tankBodyMesh.position.set(tankX, 1.25, tankZ);
  tankBodyMesh.renderOrder = 2;
  tankBodyMesh.castShadow = true;
  group.add(tankBodyMesh);

  // Translucent Water Column Inside + Glossy Top Water Meniscus Ring
  const waterGeo = trackGeo(new THREE.CylinderGeometry(0.222, 0.222, 1.06, 44));
  const waterMesh = new THREE.Mesh(waterGeo, waterMat);
  waterMesh.position.set(tankX, 1.01, tankZ);
  waterMesh.renderOrder = 1;
  group.add(waterMesh);

  const meniscusGeo = trackGeo(new THREE.TorusGeometry(0.214, 0.008, 12, 44));
  meniscusGeo.rotateX(Math.PI / 2);
  const meniscusMesh = new THREE.Mesh(meniscusGeo, waterMeniscusMat);
  meniscusMesh.position.set(tankX, 1.54, tankZ);
  meniscusMesh.renderOrder = 1;
  group.add(meniscusMesh);

  // Vertical Support Ribs along Water Tank
  const ribGeo = trackGeo(new THREE.BoxGeometry(0.055, 1.52, 0.07));
  const ribRight = new THREE.Mesh(ribGeo, tankCollarMat);
  ribRight.position.set(tankX + 0.23, 1.24, tankZ);
  ribRight.castShadow = true;
  group.add(ribRight);

  const ribLeft = new THREE.Mesh(ribGeo, tankCollarMat);
  ribLeft.position.set(tankX - 0.23, 1.24, tankZ);
  ribLeft.castShadow = true;
  group.add(ribLeft);

  // Water Tank Top Lid Cap
  const tankLidGeo = trackGeo(new THREE.CylinderGeometry(0.245, 0.268, 0.09, 48));
  const tankLidMesh = new THREE.Mesh(tankLidGeo, tankCollarMat);
  tankLidMesh.position.set(tankX, 2.06, tankZ);
  tankLidMesh.castShadow = true;
  tankLidMesh.receiveShadow = true;
  group.add(tankLidMesh);

  const tankCapGeo = trackGeo(new THREE.CylinderGeometry(0.18, 0.22, 0.05, 44));
  const tankCapMesh = new THREE.Mesh(tankCapGeo, accentTrimMat);
  tankCapMesh.position.set(tankX, 2.12, tankZ);
  tankCapMesh.castShadow = true;
  group.add(tankCapMesh);

  // Center the model slightly on Z so turntable orbit feels balanced around the middle
  group.position.set(0, -1.32, 0.05);

  return {
    group,
    materials: {
      bodyMat,
      bodyInnerMat,
      baseMat,
      tankCollarMat,
      dripPlateMat,
      dripBasinMat,
      accentTrimMat,
      goldMat,
    },
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      allMaterials.forEach((m) => m.dispose());
    },
  };
}
