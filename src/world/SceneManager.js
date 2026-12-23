// SceneManager – renderer, rain, fog, bloom, game loop stub
import * as THREE from 'three';
import { StreetLamp } from './StreetLamp';
import { NavaSimaBuilder } from './NavaSimaBuilder';
import { KioskNode } from '../entities/KioskNode';
import { PatrolSUV } from '../entities/PatrolSUV';
import { ServerRack } from '../entities/ServerRack';
import AudioManager from '../utils/AudioManager';
import MinimalHUD from '../ui/MinimalHUD';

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

    // rain particles placeholder
    this.rain = new THREE.Group();
    this.scene.add(this.rain);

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

    // ---- Reactive streetlamps (6 in Sector 4) ----
    this.lamps = [];
    const lampPositions = [
      { x: -10, z: -5 },
      { x: -5, z: -5 },
      { x: 0, z: -5 },
      { x: 5, z: -5 },
      { x: 10, z: -5 },
      { x: 15, z: -5 },
    ];
    for (const pos of lampPositions) {
      const lamp = new StreetLamp(this.scene, pos);
      this.lamps.push(lamp);
    }

    // ---- Audio ----
    this.audio = new AudioManager();
    this.audio.init();
    // Load placeholder sounds (replace with actual URLs or base64 data)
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

    this.lastTime = 0;
    this.animate = this.animate.bind(this);
  }

  async animate(timestamp) {
    const dt = (timestamp - this.lastTime) / 1000;
    this.lastTime = timestamp;

    // player pos – use camera position as stand‑in
    const playerPos = this.camera.position.clone();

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
    const rainAttr = this.rain.geometry.attributes.position;
    for (let i = 0; i < 200; i++) {
      let y = rainAttr.getY(i);
      y -= dt * 20; // fall speed
      if (y < 0) y = 30;
      rainAttr.setY(i, y);
    }
    rainAttr.needsUpdate = true;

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

    this.renderer.render(this.scene, this.camera);
    requestAnimationFrame(this.animate);
  }

  start() {
    requestAnimationFrame(this.animate);
  }
}
