// SceneManager – renderer, rain, fog, bloom, game loop stub

import * as THREE from 'three';
import { StreetLamp } from './StreetLamp';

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

    // bloom postprocess not added here (would need EffectComposer)

    this.lamps = [];
    this.lastTime = 0;
    this.animate = this.animate.bind(this);
  }

  addLamp(position) {
    const lamp = new StreetLamp(this.scene, position);
    this.lamps.push(lamp);
    return lamp;
  }

  async animate(timestamp) {
    const dt = (timestamp - this.lastTime) / 1000;
    this.lastTime = timestamp;

    // player pos placeholder – replace with actual player position
    const playerPos = this.camera.position.clone();

    for (const lamp of this.lamps) {
      lamp.update(playerPos, dt);
    }

    this.renderer.render(this.scene, this.camera);
    requestAnimationFrame(this.animate);
  }

  start() {
    requestAnimationFrame(this.animate);
  }
}
