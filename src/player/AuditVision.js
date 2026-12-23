// AuditVision – toggleable hex/wattage shader & evidence raycaster

export class AuditVision {
  constructor() {
    this.enabled = false;
    this.lastToggle = 0;
  }

  toggle() {
    const now = Date.now();
    if (now - this.lastToggle < 200) return; // debounce
    this.enabled = !this.enabled;
    this.lastToggle = now;
    // here we would swap materials / add shader passes
    console.log('Audit Vision', this.enabled ? 'ON' : 'OFF');
  }

  // example: raycast to reveal evidence
  raycast(ray, objects) {
    if (!this.enabled) return null;
    for (const obj of objects) {
      const intersect = obj.geometry.intersectRay(ray);
      if (intersect) return obj;
    }
    return null;
  }
}
