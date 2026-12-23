// NavaSimaBuilder – constructs the four atmospheric zones
// Import lamp placement, terrain, kiosks, etc.

import * as THREE from 'three';
import { StreetLamp } from './StreetLamp';

export class NavaSimaBuilder {
  constructor(scene) {
    this.scene = scene;
    this.lamps = [];
  }

  // Sector 4 Boulevard – six streetlamps
  buildSector4() {
    const positions = [
      { x: -10, z: -5 },
      { x: -5, z: -5 },
      { x: 0, z: -5 },
      { x: 5, z: -5 },
      { x: 10, z: -5 },
      { x: 15, z: -5 },
    ];
    for (const pos of positions) {
      const lamp = new StreetLamp(this.scene, pos);
      this.lamps.push(lamp);
    }
  }

  // Node 412 corridor – single lamp plus blue tin hoarding placeholder
  buildNode412() {
    // lamp at Node 412 position
    const nodePos = { x: 0, z: 0 };
    const lamp = new StreetLamp(this.scene, nodePos);
    this.lamps.push(lamp);

    // placeholder for corrugated blue tin hoarding
    const hoardingGeo = new THREE.PlaneGeometry(20, 10);
    const hoardingMat = new THREE.MeshStandardMaterial({ color: 0x0000aa, side: THREE.DoubleSide });
    const hoarding = new THREE.Mesh(hoardingGeo, hoardingMat);
    hoarding.position.set(0, 5, 0);
    hoarding.rotation.x = -Math.PI / 2;
    this.scene.add(hoarding);
  }

  // Plot 9-E – service spine and server rack placeholder
  buildPlot9E() {
    // ground marker
    const groundGeo = new THREE.BoxGeometry(20, 0.1, 20);
    const groundMat = new THREE.MeshStandardMaterial({ color: 0x2b2b2b });
    const ground = new THREE.Mesh(groundGeo, groundMat);
    ground.position.set(0, -0.05, 0);
    this.scene.add(ground);

    // server rack simple box
    const rackGeo = new THREE.BoxGeometry(4, 8, 4);
    const rackMat = new THREE.MeshStandardMaterial({ color: 0x111111 });
    const rack = new THREE.Mesh(rackGeo, rackMat);
    rack.position.set(0, 4, 0);
    this.scene.add(rack);

    // orange UPS cable placeholder (cylinder)
    const cableGeo = new THREE.CylinderGeometry(0.1, 0.1, 6, 8);
    const cableMat = new THREE.MeshStandardMaterial({ color: 0xffa500 });
    const cable = new THREE.Mesh(cableGeo, cableMat);
    cable.position.set(0, 3, 0);
    cable.rotation.x = Math.PI / 2;
    this.scene.add(cable);
  }

  // Highway Escape – high-level placeholder
  buildHighwayEscape() {
    // placeholder for future nodes
  }

  init() {
    this.buildSector4();
    this.buildNode412();
    this.buildPlot9E();
    this.buildHighwayEscape();
  }
}
