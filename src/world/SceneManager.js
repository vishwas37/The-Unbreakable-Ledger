// SceneManager – renderer, rain, fog, bloom, game loop stub
import * as THREE from 'three';
import { StreetLamp } from './StreetLamp';
import { NavaSimaBuilder } from './NavaSimaBuilder';
import { KioskNode } from '../entities/KioskNode';
import { PatrolSUV } from '../entities/PatrolSUV';
import { ServerRack } from '../entities/ServerRack';
import AudioManager from '../utils/AudioManager';
import MinimalHUD from '../ui/MinimalHUD';

// ----------------------------------------------------
// Simple AABB collision helpers (no external physics engine)
// ----------------------------------------------------
class AABB {
  constructor(min, max) {
    this.min = min; // THREE.Vector3
    this.max = max;
  }
  containsPoint(p) {
    return p.x >= this.min.x && p.x <= this.max.x &&
           p.y >= this.min.y && p.y <= this.max.y &&
           p.z >= this.min.z && p.z <= this.max.z;
  }
  intersectsBox(boxMin, boxMax) {
    return this.min.x <= boxMax.x && this.max.x >= boxMin.x &&
           this.min.y <= boxMax.y && this.max.y >= boxMin.y &&
           this.min.z <= boxMax.z && this.max.z >= boxMin.z;
  }
}

// ----------------------------------------------------
export class SceneManager {
  constructor() {
    this.renderer = new THREE.WebGLRenderer({ antialias: true });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(window.devicePixelRatio);
    document.body.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
    this.camera.position.set(0, 1.6, 5);

    // simple fog for night atmosphere
    this.scene.fog = new THREE.Fog(0x05050f, 10, 50);

    // ---- Ground: wet granite floor ----
    const groundGeo = new THREE.PlaneGeometry(200, 200);
    const groundMat = new THREE.MeshStandardMaterial({
      color: 0x2b2b2b,
      roughness: 0.9,
      metalness: 0.1,
      side: THREE.DoubleSide
    });
    this.ground = new THREE.Mesh(groundGeo, groundMat);
    this.ground.rotation.x = -Math.PI / 2;
    this.ground.position.y = 0;
    this.scene.add(this.ground);

    // ---- Hemisphere light for sky feel ----
    const hemiLight = new THREE.HemisphereLight(0x88c0d0, 0x444444, 1.2);
    this.scene.add(hemiLight);
    // ---- Ambient light ----
    const ambientLight = new THREE.AmbientLight(0x333333, 0.6);
    this.scene.add(ambientLight);

    // ---- Build the four atmospheric zones ----
    this.builder = new NavaSimaBuilder(this.scene);
    this.builder.init();

    // ---- Place specific entities ----
    // Node 412 kiosk at origin
    this.kiosk = new KioskNode(this.scene, new THREE.Vector3(0, 0, 0));

    // Patrol SUV starting left of the scene, moving right
    this.suv = new PatrolSUV(this.scene, new THREE.Vector3(-20, 0, 0));

    // Plot 9‑E server rack
    this.serverRack = new ServerRack(this.scene, new THREE.Vector3(0, -2, 0));

    // ---- Reactive streetlamps (12 in Sector 4) ----
    this.lamps = [];
    const lampPositions = [
      { x: -12, z: -5 },
      { x: -9, z: -5 },
      { x: -6, z: -5 },
      { x: -3, z: -5 },
      { x: 0, z: -5 },
      { x: 3, z: -5 },
      { x: 6, z: -5 },
      { x: 9, z: -5 },
      { x: 12, z: -5 },
      { x: 15, z: -5 },
      { x: 18, z: -5 },
      { x: 21, z: -5 },
    ];
    for (const pos of lampPositions) {
      const lamp = new StreetLamp(this.scene, pos);
      this.lamps.push(lamp);
    }

    // ---- Simple buildings / signage along the boulevard ----
    const buildingColors = [0x333333, 0x2a2a2a, 0x444444];
    const buildingPositions = [
      { x: -10, z: -2 },
      { x: -4, z: -2 },
      { x: 4, z: -2 },
      { x: 10, z: -2 },
    ];
    this.buildings = [];
    for (const bp of buildingPositions) {
      const w = 5, h = 8, d = 4;
      const boxGeo = new THREE.BoxGeometry(w, h, d);
      const boxMat = new THREE.MeshStandardMaterial({ color: buildingColors[Math.floor(Math.random() * buildingColors.length)] });
      const box = new THREE.Mesh(boxGeo, boxMat);
      box.position.set(bp.x, h / 2, bp.z);
      box.rotation.y = Math.random() * Math.PI / 2;
      this.scene.add(box);
      // create AABB for collision
      const boxMin = new THREE.Vector3(bp.x - w / 2, 0, bp.z - d / 2);
      const boxMax = new THREE.Vector3(bp.x + w / 2, h, bp.z + d / 2);
      this.buildings.push(new AABB(boxMin, boxMax));
    }

    // ---- Simple trees (cylinders with green material) ----
    const treePositions = [
      { x: -11, z: -3 },
      { x: -7, z: -3 },
      { x: -1, z: -3 },
      { x: 5, z: -3 },
      { x: 9, z: -3 },
    ];
    const treeTrunkGeo = new THREE.CylinderGeometry(0.2, 0.4, 2, 8);
    const treeLeafGeo = new THREE.SphereGeometry(0.8, 12, 12);
    const treeTrunkMat = new THREE.MeshStandardMaterial({ color: 0x8b5a2b });
    const treeLeafMat = new THREE.MeshStandardMaterial({ color: 0x228b22, roughness: 0.7 });
    this.trees = [];
    for (const tp of treePositions) {
      const trunk = new THREE.Mesh(treeTrunkGeo, treeTrunkMat);
      trunk.position.set(tp.x, 1, tp.z);
      this.scene.add(trunk);
      const leaves = new THREE.Mesh(treeLeafGeo, treeLeafMat);
      leaves.position.set(tp.x, 2.5, tp.z);
      this.scene.add(leaves);
      // rough AABB for trunk+leaves
      this.trees.push(new AABB(
        new THREE.Vector3(tp.x - 0.6, 0, tp.z - 0.6),
        new THREE.Vector3(tp.x + 0.6, 3.5, tp.z + 0.6)
      ));
    }

    // ---- Audio ----
    this.audio = new AudioManager();
    this.audio.init();
    this.audio.load('alarm', 'https://example.com/sounds/alarm.mp3');
    this.audio.load('suv_whine', 'https://example.com/sounds/suv_whine.mp3');
    this.audio.load('cable_yank', 'https://example.com/sounds/cable_yank.mp3');
    this.audio.load('kiosk_click', 'https://example.com/sounds/kiosk_click.mp3');

    // ---- Input handling ----
    this.cableYankHeld = false;
    this.cableYankStart = 0;
    window.addEventListener('keydown', (e) => {
      if (e.code === 'KeyE') {
        this.kiosk.triggerAlarm();
        this.audio.playOnce('kiosk_click');
        this.cableYankHeld = true;
        this.cableYankStart = performance.now();
      }
    });
    window.addEventListener('keyup', (e) => {
      if (e.code === 'KeyE') {
        this.cableYankHeld = false;
      }
    });

    // ---- HUD ----
    this.hud = new MinimalHUD();
    this.hud.render(); // initial render

    // ---- Clock for 09:00 AM bond signing ----
    this.bondSigningTime = new Date();
    this.bondSigningTime.setHours(9, 0, 0, 0); // today at 09:00
    this.highwayEscapeActive = false;

    this.lastTime = 0;
    this.animate = this.animate.bind(this);
  }

  // ----------------------------------------------------
  // Simple camera collision with ground and static AABBs
  // ----------------------------------------------------
  constrainCamera(cameraPos, dt) {
    // keep camera above ground
    if (cameraPos.y < 0.5) cameraPos.y = 0.5;

    // check buildings AABBs
    for (const box of this.buildings) {
      if (box.containsPoint(cameraPos)) {
        // push camera out along the nearest axis
        cameraPos.y = box.max.y + 0.1;
        break;
      }
    }
    // trees AABBs
    for (const box of this.trees) {
      if (box.containsPoint(cameraPos)) {
        cameraPos.y = box.max.y + 0.1;
        break;
      }
    }
    return cameraPos;
  }

  // ----------------------------------------------------
  // initialise GLTF higher‑poly models (placeholder URLs)
  // ----------------------------------------------------
  async loadGLTFModels() {
    // load three GLTF loader from CDN
    const { GLTFLoader } = await import('three/examples/jsm/loaders/GLTFLoader.js');
    const loader = new GLTFLoader();

    // Kiosk model at origin (replace URL with real glTF later)
    this.kioskGLTF = await loader.loadAsync('https://example.com/models/kiosk.glb');
    this.kioskGLTF.scene.position.set(0, 0, 0);
    this.scene.add(this.kioskGLTF.scene);

    // SUV model at start position
    this.suvGLTF = await loader.loadAsync('https://example.com/models/suv.glb');
    this.suvGLTF.scene.position.set(-20, 0, 0);
    this.suvGLTF.scene.scale.set(0.5, 0.5, 0.5);
    this.scene.add(this.suvGLTF.scene);

    // Server rack model at Plot 9‑E
    this.serverGLTF = await loader.loadAsync('https://example.com/models/server_rack.glb');
    this.serverGLTF.scene.position.set(0, -2, 0);
    this.serverGLTF.scene.scale.set(0.8, 0.8, 0.8);
    this.scene.add(this.serverGLTF.scene);
  }

  // ----------------------------------------------------
  // animate loop
  // ----------------------------------------------------
  async animate(timestamp) {
    const dt = (timestamp - this.lastTime) / 1000;
    this.lastTime = timestamp;

    // player pos – use camera position as stand‑in
    const playerPos = this.camera.position.clone();

    // ---- constrain camera with simple AABB collisions ----
    const constrainedPos = this.constrainCamera(playerPos, dt);
    this.camera.position.copy(constrainedPos);

    // update streetlamps
    for (const lamp of this.lamps) {
      lamp.update(playerPos, dt);
    }

    // update kiosk countdown
    this.kiosk.update(dt);

    // update SUV (move + headlight pulse + jammer effect)
    this.suv.update(dt, playerPos);

    // update server rack purge progress
    this.serverRack.update(dt);

    // simple rain fall (offset positions each frame)
    if (this.rain) {
      const rainAttr = this.rain.geometry.attributes.position;
      for (let i = 0; i < 200; i++) {
        let y = rainAttr.getY(i);
        y -= dt * 20;
        if (y < 0) y = 30;
        rainAttr.setY(i, y);
      }
      rainAttr.needsUpdate = true;
    }

    // handle UPS cable yank QTE (hold E for 1.5 s)
    if (this.cableYankHeld && performance.now() - this.cableYankStart > 1500) {
      await this.serverRack.yankCable();
      this.audio.playOnce('cable_yank');
      this.cableYankHeld = false;
    }

    // play SUV whine while SUV is within audible range (simple distance check)
    const suvDist = playerPos.distanceTo(this.suv.mesh.position);
    if (suvDist < 30) {
      this.audio.playOnce('suv_whine', { loop: true });
    }

    // update HUD signal bars based on SUV jammer factor
    const jamFactor = this.suv.getJamSignalFactor(); // 0‑1
    // map to 0‑3 bars (inverse: higher jam = fewer bars)
    const bars = Math.max(0, Math.min(3, 3 - Math.floor(jamFactor * 3)));
    this.hud.setSignalBars(bars);

    // ---- Highway‑escape climax logic ----
    // if not yet active, check countdown to 09:00 AM today
    if (!this.highwayEscapeActive) {
      const now = new Date();
      const timeToSigning = this.bondSigningTime - now;
      // if we are past 09:00 AM, start the escape
      if (timeToSigning <= 0) {
        this.highwayEscapeActive = true;
        this.hud.setQuorum(22, 42); // show current before lock
        // trigger the quorum lock after a short display
        setTimeout(() => this.finalizeQuorumLock(), 3000);
      } else {
        // display remaining time in minutes (optional)
        const mins = Math.ceil(timeToSigning / 60000);
        this.hud.setQuorum(22, 42);
      }
    }

    this.renderer.render(this.scene, this.camera);
    requestAnimationFrame(this.animate);
  }

  // ----------------------------------------------------
  // finalize the 42‑node quorum lock for the finale
  // ----------------------------------------------------
  finalizeQuorumLock() {
    // set the permanent crimson lock: 26/42
    this.hud.setQuorum(26, 42);
    // optionally change sky colour or flash the lamps to crimson
    for (const lamp of this.lamps) {
      const targetColor = new THREE.Color(0xf4f8ff);
      const targetWattage = 110;
      lamp.light.color.copy(targetColor);
      lamp.light.intensity = 3.4;
      lamp.wattage = targetWattage;
    }
    // show a simple alert (could be a UI modal)
    alert('Sovereign Bond Signing Locked – 26/42 nodes permanent crimson!');
  }

  start() {
    // first, load the higher‑poly glTF models
    this.loadGLTFModels().then(() => {
      // after models are loaded, start the animation loop
      requestAnimationFrame(this.animate);
    });
  }
}