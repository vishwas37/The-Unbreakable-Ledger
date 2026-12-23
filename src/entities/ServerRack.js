// ServerRack – Plot 9‑E concrete bunker rack with purge countdown,
// orange UPS master cable that can be yanked, and NVMe drive sleds.

export class ServerRack {
  constructor(scene, position) {
    this.position = position;
    this.purgeProgress = 0; // 0‑1, 1 = 100% purge
    this.cableUnplugged = false;

    // rack structure
    const geo = new THREE.BoxGeometry(3, 6, 3);
    const mat = new THREE.MeshStandardMaterial({ color: 0x222222 });
    this.rack = new THREE.Mesh(geo, mat);
    this.rack.position.copy(position);
    scene.add(this.rack);

    // orange UPS cable (cylinder) hanging
    const cableGeo = new THREE.CylinderGeometry(0.1, 0.1, 5, 8);
    const cableMat = new THREE.MeshStandardMaterial({ color: 0xffa500 });
    this.upsCable = new THREE.Mesh(cableGeo, cableMat);
    this.upsCable.position.set(position.x, position.y + 2, position.z);
    this.upsCable.rotation.x = Math.PI / 2;
    scene.add(this.upsCable);

    // two NVMe drive sleds (small boxes)
    for (let i = 0; i < 2; i++) {
      const sledGeo = new THREE.BoxGeometry(0.6, 0.3, 0.2);
      const sledMat = new THREE.MeshStandardMaterial({ color: 0x8b4513 });
      const sled = new THREE.Mesh(sledGeo, sledMat);
      sled.position.set(position.x - 0.5 + i * 1, position.y + 1, position.z);
      scene.add(sled);
    }
  }

  // Player holds E to yank cable – simple QTE
  async yankCable() {
    // simulate a short hold; in real game would check input duration
    await new Promise(resolve => setTimeout(resolve, 1500)); // 1.5 s hold
    this.cableUnplugged = true;
    this.upsCable.visible = false;
    console.log('UPS cable yanked – purge stopped');
  }

  update(delta) {
    // purge countdown logic – amber bar filling
    // Here we just increment a dummy progress for illustration
    this.purgeProgress = Math.min(1, this.purgeProgress + delta * 0.5);
    // In a full implementation, visual amber bar would reflect this value
  }
}
