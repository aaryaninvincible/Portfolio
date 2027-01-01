import * as THREE from 'three';
import { createDayOcean } from './dayOcean';
import { nightFragment } from './nightOcean';

export type OceanState = {
  mode: 'Morning' | 'Midday' | 'Golden' | 'Dusk' | 'Night';
  rain: boolean;
  phase: number;
  drift: boolean;
  paused: boolean;
  visible: boolean;
};

export function createOcean(host: HTMLDivElement, initial: OceanState) {
  const renderer = new THREE.WebGLRenderer({ antialias: false, alpha: false });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  host.appendChild(renderer.domElement);
  let state = initial;
  let frame = 0;
  let last = 0;
  let time = 0;
  let disposed = false;
  const loader = new THREE.TextureLoader();
  const waves = loader.load('/waternormals.jpg', invalidate);
  waves.wrapS = waves.wrapT = THREE.RepeatWrapping;
  // NASA's Scientific Visualization Studio, CGI Moon Kit, LRO / LROC.
  // https://svs.gsfc.nasa.gov/4720/
  const moon = loader.load('/lunar-surface.jpg', invalidate);
  const uniforms = {
    lunarMap: { value: moon }, waves: { value: waves }, time: { value: 0 },
    aspect: { value: 1 }, heightPx: { value: 1 }, phase: { value: 0 },
    drift: { value: 1 }, storm: { value: 0 },
  };
  const night = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const material = new THREE.ShaderMaterial({
    uniforms, toneMapped: false, depthTest: false, depthWrite: false,
    vertexShader: 'varying vec2 vUv; void main(){vUv=uv; gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: nightFragment,
  });
  const screen = new THREE.PlaneGeometry(2, 2);
  night.add(new THREE.Mesh(screen, material));
  let day: ReturnType<typeof createDayOcean> | undefined;
  function draw(now: number) {
    frame = 0;
    if (disposed || !state.visible || document.hidden) return;
    if (!state.paused && last) time += Math.min((now-last)/1000,.08)*(state.rain ? 1.6 : 1);
    last = now;
    if (state.mode === 'Night') {
      uniforms.phase.value = state.phase;
      uniforms.storm.value = Number(state.rain);
      uniforms.time.value = time;
      uniforms.drift.value = Number(state.drift);
      renderer.render(night, camera);
    } else {
      day ??= createDayOcean(waves);
      day.draw(renderer, state.mode, state.rain, time, state.drift, uniforms.aspect.value);
    }
    if (!state.paused) frame = requestAnimationFrame(draw);
  }
  function invalidate() {
    last = 0;
    if (!disposed && !frame && state.visible && !document.hidden) frame = requestAnimationFrame(draw);
  }
  const resize = new ResizeObserver(() => {
    const {clientWidth: width, clientHeight: height} = host;
    if (!width || !height) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5, Math.sqrt(2300000 / (width*height))));
    renderer.setSize(width, height);
    uniforms.aspect.value = width / height;
    uniforms.heightPx.value = renderer.domElement.height;
    invalidate();
  });
  resize.observe(host);
  document.addEventListener('visibilitychange', invalidate);
  return {
    update(next: OceanState) { state = next; invalidate(); },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frame);
      resize.disconnect();
      document.removeEventListener('visibilitychange', invalidate);
      day?.dispose();
      screen.dispose();
      material.dispose();
      moon.dispose();
      waves.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
