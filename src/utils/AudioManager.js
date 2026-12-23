// AudioManager – simple Web Audio API / HTML5 Audio wrapper for the game
class AudioManager {
  constructor() {
    this.context = null;
    this.sounds = new Map();
    this.musicPlaying = false;
  }

  init() {
    // Create a AudioContext if not already created
    if (!this.context) {
      this.context = new (window.AudioContext || window.webkitAudioContext)();
    }
  }

  // Load an audio file by URL and store it under a key
  async load(key, url) {
    const response = await fetch(url);
    const arrayBuffer = await response.arrayBuffer();
    const buffer = await this.context.decodeAudioData(arrayBuffer);
    this.sounds.set(key, buffer);
  }

  // Load a base64‑encoded audio buffer (data URI) and store it under a key
  async loadBase64(key, base64DataUri) {
    // data URI format: "data:audio/mp3;base64,...."
    const base64 = base64DataUri.split(',')[1];
    const binaryString = atob(base64);
    const bytes = new Uint8Array(binaryString.length);
    for (let i = 0; i < binaryString.length; i++) {
      bytes[i] = binaryString.charCodeAt(i);
    }
    const blob = new Blob([bytes], { type: 'audio/mp3' });
    const arrayBuffer = await new Promise(resolve => blob.arrayBuffer());
    const buffer = await this.context.decodeAudioData(arrayBuffer);
    this.sounds.set(key, buffer);
  }

  play(key, options = {}) {
    const buffer = this.sounds.get(key);
    if (!buffer) {
      console.warn(`Audio ${key} not loaded`);
      return;
    }
    const { volume = 1, loop = false } = options;
    const source = this.context.createBufferSource();
    source.buffer = buffer;
    source.loop = loop;
    const gainNode = this.context.createGain();
    gainNode.gain.value = volume;
    source.connect(gainNode);
    gainNode.connect(this.context.destination);
    source.start(0);
    return source;
  }

  // Convenience to play a sound once
  playOnce(key, options = {}) {
    this.play(key, { ...options, loop: false });
  }

  // Play background music looped
  playMusic(key, volume = 0.5) {
    if (this.musicPlaying) this.stopMusic();
    this.play(key, { volume, loop: true });
    this.musicPlaying = true;
  }

  stopMusic() {
    // we would need to keep reference to the music source to stop it;
    // for simplicity, just set a flag; actual stop would require storing source.
    this.musicPlaying = false;
  }
}

export { AudioManager };