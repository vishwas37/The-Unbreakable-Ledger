// Reactive 4,000K StreetLamp for Nava-Sima
// Three.js SpotLight with color/wattage lerp based on player distance

import * as THREE from 'three';

export class StreetLamp {
  constructor(scene, position) {
    this.wattage = 40;
    this.position = position;
    this.light = new THREE.SpotLight(0xffb347, 1.2, 22, Math.PI / 4, 0.6);
    this.light.position.set(position.x, 7, position.z);
    this.light.target.position.set(position.x, 0, position.z);
    scene.add(this.light, this.light.target);
  }

  update(playerPos, dt) {
    const dist = this.position.distanceTo(playerPos);
    const detected = dist < 6.5;

    const targetColor = detected ? new THREE.Color(0xf4f8ff) : new THREE.Color(0xffb347);
    const targetWattage = detected ? 110 : 40;

    this.light.color.lerp(targetColor, dt * 6);
    this.light.intensity = THREE.MathUtils.lerp(this.light.intensity, detected ? 3.4 : 1.2, dt * 6);
    this.wattage = THREE.MathUtils.lerp(this.wattage, targetWattage, dt * 5);

    return { detected, wattage: Math.round(this.wattage) };
  }
}
