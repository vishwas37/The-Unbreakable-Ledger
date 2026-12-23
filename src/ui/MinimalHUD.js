// MinimalHUD – signal bars (jammer drop), quorum counter (18/42 -> 26/42)

export class MinimalHUD {
  constructor() {
    this.signalBars = 3; // 0‑3
    this.quorumCurrent = 18;
    this.quorumTarget = 26;
  }

  // Call when RF jammer affects HUD
  setSignalBars(bars) {
    this.signalBars = Math.max(0, Math.min(3, bars));
    // update DOM or three.js overlay
    console.log('Signal bars', this.signalBars);
  }

  setQuorum(current, target = this.quorumTarget) {
    this.quorumCurrent = current;
    this.quorumTarget = target;
    console.log(`Quorum: ${current}/${target}`);
  }

  // Render as HTML overlay (placeholder)
  render() {
    // In a real project this would write to the DOM or a Three.js Sprite
    const html = `
      <div style="position:fixed;top:10px;right:10px;color:#fff;font-family:sans-serif;">
        <div>Signal: ${'⬤'.repeat(this.signalBars)}${'◯'.repeat(3-this.signalBars)}</div>
        <div>Quorum: ${this.quorumCurrent}/${this.quorumTarget}</div>
      </div>
    `;
    document.body.innerHTML += html;
  }
}
