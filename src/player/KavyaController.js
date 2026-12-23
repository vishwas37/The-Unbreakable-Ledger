// KavyaController – WASD movement, sprint, crouch, flashlight

import * as THREE from 'three';

export class KavyaController {
  constructor(camera, scene) {
    this.camera = camera;
    this.scene = scene;
    this.speed = 3.0;
    this.sprintMultiplier = 1.8;
    this.isSprinting = false;
    this.isCrouching = false;

    this.keys = { KeyW: false, KeyA: false, KeyS: false, KeyD: false, ShiftLeft: false };
    this.mouseDelta = new THREE.Vector2();

    // flashlight
    this.flashlightOn = true;
    this.flashlight = new THREE.DirectionalLight(0xffffff, 1.2);
    this.flashlight.position.set(0, 0.2, 0);
    this.camera.add(this.flashlight);
    this.scene.add(this.camera);

    this.bindKeys();
  }

  bindKeys() {
    window.addEventListener('keydown', (e) => {
      if (e.code in this.keys) this.keys[e.code] = true;
      if (e.code === 'KeyF') this.toggleFlashlight();
      if (e.code === 'ShiftLeft') this.isSprinting = true;
      if (e.code === 'KeyC') this.isCrouching = true;
    });
    window.addEventListener('keyup', (e) => {
      if (e.code in this.keys) this.keys[e.code] = false;
      if (e.code === 'ShiftLeft') this.isSprinting = false;
      if (e.code === 'KeyC') this.isCrouching = false;
    });
    window.addEventListener('mousemove', (e) => {
      this.mouseDelta.set(e.movementX, e.movementY);
    });
  }

  toggleFlashlight() {
    this.flashlightOn = !this.flashlightOn;
    this.flashlight.intensity = this.flashlightOn ? 1.2 : 0;
  }

  update(delta) {
    const moveMult = this.isSprinting ? this.sprintMultiplier : 1;
    const crouchMult = this.isCrouching ? 0.6 : 1;
    const effectiveSpeed = this.speed * moveMult * crouchMult;

    const move = new THREE.Vector3();
    if (this.keys.KeyW) move.z -= 1;
    if (this.keys.KeyS) move.z += 1;
    if (this.keys.KeyA) move.x -= 1;
    if (this.keys.KeyD) move.x += 1;
    move.normalize();

    // camera-relative movement
    const camQuat = this.camera.quaternion.clone();
    const forward = new THREE.Vector3(0, 0, -1).applyQuaternion(camQuat);
    const right = new THREE.Vector3(1, 0, 0).applyQuaternion(camQuat);
    move.x = move.dot(right);
    move.z = move.dot(forward);

    move.multiplyScalar(effectiveSpeed * delta);
    move.y = 0; // keep on ground

    // simple collision check placeholder – would use Rapier or AABB
    this.camera.position.add(move);
  }
}
