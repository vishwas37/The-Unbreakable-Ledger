// PatrolSUV – Nair’s white Directorate SUV with headlight sweep and RF Jammer aura

export class PatrolSUV {
  constructor(scene, startPos) {
    this.scene = scene;
    this.position = startPos.clone();
    this.speed = 4; // units per second
    this.direction = new THREE.Vector3(1, 0, 0); // moving +X

    // SUV body
    const geometry = new THREE.BoxGeometry(3, 1.5, 1.2);
    const material = new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.4, roughness: 0.6 });
    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.position.copy(this.position);
    this.scene.add(this.mesh);

    // headlights
    const headlightGeo = new THREE.SphereGeometry(0.2, 16, 16);
    const headlightMat = new THREE.MeshStandardMaterial({ color: 0xffffee, emissive: 0xffffee });
    this.leftHeadlight = new THREE.Mesh(headlightGeo, headlightMat);
    this.leftHeadlight.position.set(-1, 0.6, 0.5);
    this.mesh.add(this.leftHeadlight);
    this.rightHeadlight = new THREE.Mesh(headlightGeo, headlightMat);
    this.rightHeadlight.position.set(1, 0.6, 0.5);
    this.mesh.add(this.rightHeadlight);

    // RF Jammer aura (visualize as a subtle shader parameter – placeholder)
    this.jammerAlpha = 0;
  }

  update(delta, playerPos) {
    // move SUV
    this.position.addScaledVector(this.direction, this.speed * delta);
    this.mesh.position.copy(this.position);

    // headlight sweep – pulse intensity
    const pulse = Math.abs(Math.sin(this.position.x * 0.5));
    this.leftHeadlight.intensity = 2 + pulse * 2;
    this.rightHeadlight.intensity = this.leftHeadlight.intensity;

    // RF jammer effect on player HUD – placeholder
    this.jammerAlpha = THREE.MathUtils.lerp(this.jammerAlpha, 0.3, 0.1 * delta);
  }

  getJamSignalFactor() {
    // return 0‑1 factor representing signal drop
    return this.jammerAlpha;
  }
}
