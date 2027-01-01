import * as THREE from 'three';
import { Water } from 'three/examples/jsm/objects/Water.js';
import { Sky } from 'three/examples/jsm/objects/Sky.js';

const daylight = {
  Morning: [12, .34, 0xffeebb, 0x0c1828],
  Midday: [45, .5, 0xffffff, 0x10243c],
  Golden: [4, .4, 0xff8833, 0x0e1c30],
  Dusk: [-1, .22, 0x995566, 0x050a14],
};

export function createDayOcean(waves: THREE.Texture) {
  const seaScene = new THREE.Scene();
  const fog = new THREE.FogExp2(0x0c1420, .001);
  seaScene.fog = fog;
  const camera = new THREE.PerspectiveCamera(55, 1, 1, 20000);
  camera.position.set(0, 30, 100);
  const sky = new Sky();
  sky.scale.setScalar(10000);
  const water = new Water(new THREE.PlaneGeometry(10000,10000), {
    textureWidth: 512, textureHeight: 512, waterNormals: waves, fog: true,
  });
  const surface = (water.material as THREE.ShaderMaterial).uniforms;
  water.rotation.x = -Math.PI/2;
  seaScene.add(water, sky, new THREE.AmbientLight(0xffffff, .7));
  const birds: {bird: THREE.Group; wingL: THREE.Line; wingR: THREE.Line; speed: number; flap: number}[] = [];

  // Soft Volumetric Clouds Group
  const cloudGroup = new THREE.Group();
  const cloudCanvas = document.createElement('canvas');
  cloudCanvas.width = 128;
  cloudCanvas.height = 128;
  const cloudCtx = cloudCanvas.getContext('2d');
  if (cloudCtx) {
    const grad = cloudCtx.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0, 'rgba(230, 230, 240, 0.7)');
    grad.addColorStop(0.5, 'rgba(180, 180, 190, 0.25)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    cloudCtx.fillStyle = grad;
    cloudCtx.fillRect(0, 0, 128, 128);
  }
  const cloudTexture = new THREE.CanvasTexture(cloudCanvas);
  const cloudMat = new THREE.PointsMaterial({
    size: 180,
    map: cloudTexture,
    transparent: true,
    opacity: 0.12,
    depthWrite: false
  });
  const cloudGeo = new THREE.BufferGeometry();
  const cloudPositions = new Float32Array(35 * 3);
  for(let i = 0; i < 35; i++) {
    cloudPositions[i*3] = (Math.random() - 0.5) * 1000;
    cloudPositions[i*3+1] = 70 + Math.random() * 30; // lower down
    cloudPositions[i*3+2] = -200 - Math.random() * 300;
  }
  cloudGeo.setAttribute('position', new THREE.BufferAttribute(cloudPositions, 3));
  const clouds = new THREE.Points(cloudGeo, cloudMat);
  cloudGroup.add(clouds);
  seaScene.add(cloudGroup);

  // Flying Birds Group
  const birdsGroup = new THREE.Group();
  for (let i = 0; i < 6; i++) {
    const bird = new THREE.Group();
    const wingL = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(-1.8, 0, 0), new THREE.Vector3(0, 0.6, 0)]),
      new THREE.LineBasicMaterial({ color: 0x111111 })
    );
    const wingR = new THREE.Line(
      new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0, 0.6, 0), new THREE.Vector3(1.8, 0, 0)]),
      new THREE.LineBasicMaterial({ color: 0x111111 })
    );
    bird.add(wingL);
    bird.add(wingR);
    bird.position.set(
      (Math.random() - 0.5) * 300,
      45 + Math.random() * 25,
      -80 - Math.random() * 120
    );
    birdsGroup.add(bird);
    birds.push({bird, wingL, wingR, speed: 5 + Math.random()*6, flap: 7 + Math.random()*3});
  }
  seaScene.add(birdsGroup);

  // Simple Ship
  const shipGroup = new THREE.Group();
  const hull = new THREE.Mesh(
    new THREE.BoxGeometry(15, 3, 4),
    new THREE.MeshStandardMaterial({ color: 0x2a1d0d })
  );
  hull.position.y = 1.5;
  const sail = new THREE.Mesh(
    new THREE.ConeGeometry(4, 15, 6),
    new THREE.MeshStandardMaterial({ color: 0xffffff, side: THREE.DoubleSide })
  );
  sail.position.y = 10;
  shipGroup.add(hull);
  shipGroup.add(sail);
  shipGroup.position.set(-200, 0, 0); // Brought closer
  seaScene.add(shipGroup);


  function draw(renderer: THREE.WebGLRenderer, mode: keyof typeof daylight, rain: boolean,
                time: number, drift: boolean, aspect: number) {
    const [elevation, exposure, light, sea] = daylight[mode];
    const sun = sky.material.uniforms.sunPosition.value;
    sun.setFromSphericalCoords(1, THREE.MathUtils.degToRad(90-elevation), Math.PI);
    sky.material.uniforms.turbidity.value = rain ? 25 : 10;
    sky.material.uniforms.rayleigh.value = rain ? .3 : 2;
    sky.material.uniforms.mieCoefficient.value = rain ? .05 : .005;
    surface.sunDirection.value.copy(sun);
    surface.sunColor.value.setHex(rain ? 0x444455 : light);
    surface.waterColor.value.setHex(rain ? 0x03060a : sea);
    surface.distortionScale.value = rain ? 6 : 3.7;
    surface.time.value = time;
    fog.density = rain ? .005 : .001;
    fog.color.setHex(rain ? 0x050a12 : 0x0c1420);
    renderer.toneMappingExposure = exposure;
    if (camera.aspect !== aspect) {
      camera.aspect = aspect;
      camera.updateProjectionMatrix();
    }
    camera.position.y = 30 + (drift ? Math.sin(time*.9)*1.5 : 0);
    cloudMat.color.setHex(rain ? 0x222228 : 0xffffff);
    cloudMat.opacity = rain ? .45 : .15;
    clouds.position.x = Math.sin(time*.022)*90;
    birdsGroup.visible = !rain;
    birds.forEach(({bird, wingL, wingR, speed, flap}, i) => {
      bird.position.x = (i*113+time*speed)%600-300;
      wingL.rotation.z = Math.sin(time*flap)*.45;
      wingR.rotation.z = -wingL.rotation.z;
    });
    shipGroup.position.set((time*6)%400-200, Math.sin(time*2)*.8, 0);
    shipGroup.rotation.z = Math.sin(time*1.2)*.05;
    renderer.render(seaScene, camera);
  }
  return { draw, dispose() {
    cloudTexture.dispose();
    seaScene.traverse(obj => {
      if (obj instanceof THREE.Mesh || obj instanceof THREE.Line || obj instanceof THREE.Points) {
        obj.geometry.dispose();
        obj.material.dispose();
      }
    });
  }};
}
