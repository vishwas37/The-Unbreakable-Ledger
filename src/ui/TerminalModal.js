// TerminalModal – clean monochrome audit screen for raw block logs

export class TerminalModal {
  constructor() {
    this.visible = false;
  }

  toggle() {
    this.visible = !this.visible;
    const modal = document.getElementById('audit-terminal');
    if (modal) modal.style.display = this.visible ? 'block' : 'none';
  }

  render(blocks) {
    // blocks is an array of raw hex logs
    const container = document.getElementById('audit-terminal') || this._createContainer();
    container.innerHTML = '';
    blocks.forEach((b, i) => {
      const line = document.createElement('div');
      line.textContent = `[${i}] ${b}`;
      line.style.color = '#0f0';
      line.style.fontFamily = 'monospace';
      container.appendChild(line);
    });
  }

  _createContainer() {
    const div = document.createElement('div');
    div.id = 'audit-terminal';
    Object.assign(div.style, {
      position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
      background: 'rgba(0,0,0,0.8)', color: '#0f0', fontFamily: 'monospace',
      padding: '1rem', boxSizing: 'border-box', overflow: 'auto', display: 'none'
    });
    document.body.appendChild(div);
    return div;
  }
}
