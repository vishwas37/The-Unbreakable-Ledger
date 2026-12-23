// AuditVision – toggleable hex/wattage shader & evidence raycaster
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/renderers/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/renderers/RenderPass.js';
import { ShaderPass } from 'three/examples/jsm/renderers/ShaderPass.js';

export class AuditVision {
  constructor(renderer, scene, camera) {
    this.enabled = false;
    this.lastToggle = 0;
    this.composer = new EffectComposer(renderer);
    this.composer.setSize(window.innerWidth, window.innerHeight);

    // Render pass
    this.renderPass = new RenderPass(scene, camera);
    this.composer.addPass(this.renderPass);

    // Custom shader pass that switches between normal and audit (hex/wattage) view
    const auditShader = {
      uniforms: {
        tDiffuse: { value: null },
        enableAudit: { value: 0 },
        auditColor: { value: new THREE.Color(0x0f0) } // green monochrome for audit
      },
      vertexShader: `
        varying vec2 vUv;
        void main() {
          vUv = uv;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }
      `,
      fragmentShader: `
        uniform sampler2D tDiffuse;
        uniform float enableAudit;
        uniform vec3 auditColor;
        varying vec2 vUv;
        void main() {
          vec4 color = texture2D(tDiffuse, vUv);
          if (enableAudit > 0.5) {
            // Simple audit view: desaturate and tint with auditColor
            float gray = dot(color.rgb, vec3(0.299, 0.587, 0.114));
            gl_FragColor = vec4(gray * auditColor, color.a);
          } else {
            gl_FragColor = color;
          }
        }
      `
    };

    this.auditPass = new ShaderPass(auditShader);
    this.auditPass.enabled = false;
    this.composer.addPass(this.auditPass);
  }

  toggle() {
    const now = Date.now();
    if (now - this.lastToggle < 200) return; // debounce
    this.enabled = !this.enabled;
    this.lastToggle = now;
    this.auditPass.uniforms.enableAudit.value = this.enabled ? 1.0 : 0.0;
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

  // call composer.render() in the main loop instead of renderer.render()
  render() {
    this.composer.render();
  }
}
