// KioskNode – Node 412 monolith with panic bar, shatterable quartz pad,
// optical thumb‑ scanner and 90‑second countdown.

export class KioskNode {
  constructor(scene, position) {
    this.position = position;
    this.alarmActive = false;
    this.countdown = 90; // seconds

    // base monolith
    const geometry = new THREE.CylinderGeometry(1, 1.5, 3, 32);
    const material = new THREE.MeshStandardMaterial({ color: 0x1e90ff });
    this.mesh = new THREE.Mesh(geometry, material);
    this.mesh.position.copy(position);
    scene.add(this.mesh);

    // quartz pad on top
    const quartzGeo = new THREE.PlaneGeometry(1.2, 0.8);
    const quartzMat = new THREE.MeshStandardMaterial({ color: 0xffeebb, metalness: 0.2, roughness: 0.8 });
    this.quartzPad = new THREE.Mesh(quartzGeo, quartzMat);
    this.quartzPad.position.set(0, 1.7, 0);
    this.mesh.add(this.quartzPad);

    // panic bar (interactive)
    const barGeo = new THREE.BoxGeometry(0.5, 0.2, 0.2);
    const barMat = new THREE.MeshStandardMaterial({ color: 0xff0000 });
    this.panicBar = new THREE.Mesh(barGeo, barMat);
    this.panicBar.position.set(0, 0.3, -1.2);
    this.mesh.add(this.panicBar);

    // optical scanner placeholder
    const scannerGeo = new THREE.SphereGeometry(0.2, 16, 16);
    const scannerMat = new THREE.MeshStandardMaterial({ color: 0x00ff00 });
    this.opticalScanner = new THREE.Mesh(scannerGeo, scannerMat);
    this.opticalScanner.position.set(0, 0.1, 1.0);
    this.mesh.add(this.opticalScanner);
  }

  triggerAlarm() {
    this.alarmActive = true;
    this.countdown = 90;
    console.log('Alarm triggered – 90‑second countdown started');
  }

  update(delta) {
    if (this.alarmActive) {
      this.countdown -= delta;
      if (this.countdown <= 0) {
        console.log('Countdown expired – lock engaged');
        this.alarmActive = false;
      }
    }
  }
}
