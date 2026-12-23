// Energy Grid tracker for streetlamp wattage (40W/110W) and ghost trails

export class EnergyGrid {
  constructor() {
    this.lamps = new Map(); // position -> {wattage, detected}
  }

  addLamp(id, position) {
    this.lamps.set(id, { position, wattage: 40, detected: false });
  }

  update(playerPos, dt) {
    for (const [id, lamp] of this.lamps) {
      const dist = lamp.position.distanceTo(playerPos);
      const detected = dist < 6.5;
      // lerp wattage and color
      lamp.wattage = Math.round(
        lamp.wattage * 0.9 + (detected ? 110 : 40) * 0.1
      );
      lamp.detected = detected;
    }
  }
}
