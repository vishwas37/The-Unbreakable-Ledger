// CameraRig – smooth over‑the‑third‑person camera following Kavya

import * as THREE from 'three';

export class CameraRig {
  constructor(camera, target) {
    this.camera = camera;
    this.target = target; // e.g., Kavya's torso mesh
    this.offset = new THREE.Vector3(0, 1.6, -5);
    this.yaw = 0;
    this.pitch = 0;
    this.distance = 5;

    this.camera.position.copy(this.target.position).add(this.offset);
    this.camera.lookAt(this.target.position);
  }

  update(delta) {
    // mouse control of yaw/pitch (simple)
    this.yaw += this.mouseDelta.x * 0.005;
    this.pitch -= this.mouseDelta.y * 0.005;
    this.pitch = Math.max(-Math.PI / 2, Math.min(Math.PI / 2, this.pitch));

    const targetPos = this.target.position.clone();
    const offset = new THREE.Vector3()
      .setDistance(this.distance)
      .setYaw(this.yaw)
      .setPitch(this.pitch)
      .add(targetPos);

    this.camera.position.lerp(offset, 0.1);
    this.camera.lookAt(targetPos);
    this.mouseDelta.set(0, 0);
  }
}

// extend THREE.Vector3 with helper methods if needed
THREE.Vector3.prototype.setYaw = function (yaw) {
  const c = Math.cos(yaw);
  const s = Math.sin(yaw);
  this.x = c;
  this.z = s;
  return this;
};

THREE.Vector3.prototype.setPitch = function (pitch) {
  const c = Math.cos(pitch);
  const s = Math.sin(pitch);
  this.y = s;
  this.z *= c;
  return this;
};
