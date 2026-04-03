/**
 * hero-webgl.js — Three.js flowing mesh background for the Hero section
 *
 * Creates an animated dark geometric wave plane that reacts
 * very subtly to the user's cursor position.
 */

(function () {
  'use strict';

  const canvas = document.getElementById('heroCanvas');
  if (!canvas || typeof THREE === 'undefined') return;

  // ── Scene setup ──────────────────────────────────────────
  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.setClearColor(0x000000, 0);

  const scene  = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 100);
  camera.position.set(0, 0, 4);

  // ── Geometry: subdivided plane ────────────────────────────
  const geometry = new THREE.PlaneGeometry(10, 10, 80, 80);
  const material = new THREE.MeshStandardMaterial({
    color:      0x0a3b2c,
    wireframe:  true,
    opacity:    0.25,
    transparent: true,
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.rotation.x = -Math.PI * 0.4;
  scene.add(mesh);

  // Ambient + subtle directional light
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.15);
  scene.add(ambientLight);

  const dirLight = new THREE.DirectionalLight(0x1a7058, 0.8);
  dirLight.position.set(2, 4, 3);
  scene.add(dirLight);

  // ── Mouse tracking ────────────────────────────────────────
  const mouse = { x: 0, y: 0 };
  const target = { x: 0, y: 0 };

  window.addEventListener('mousemove', function (e) {
    mouse.x = (e.clientX / window.innerWidth  - 0.5) * 0.6;
    mouse.y = (e.clientY / window.innerHeight - 0.5) * 0.3;
  });

  // ── Resize handler ────────────────────────────────────────
  function resize() {
    const w = canvas.parentElement.offsetWidth  || window.innerWidth;
    const h = canvas.parentElement.offsetHeight || window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  resize();
  window.addEventListener('resize', resize);

  // ── Wave animation ────────────────────────────────────────
  const positions  = geometry.attributes.position;
  const vertexCount = positions.count;

  let clock = 0;

  function animate() {
    requestAnimationFrame(animate);
    clock += 0.006;

    // Animate vertices as sine wave
    for (let i = 0; i < vertexCount; i++) {
      const x = positions.getX(i);
      const y = positions.getY(i);
      const wave = Math.sin(x * 0.8 + clock) * 0.18
                 + Math.sin(y * 0.6 + clock * 0.7) * 0.12
                 + Math.cos((x + y) * 0.5 + clock * 0.5) * 0.08;
      positions.setZ(i, wave);
    }
    positions.needsUpdate = true;
    geometry.computeVertexNormals();

    // Smooth camera drift toward mouse
    target.x += (mouse.x - target.x) * 0.04;
    target.y += (mouse.y - target.y) * 0.04;
    camera.position.x = target.x * 0.5;
    camera.position.y = target.y * 0.3;
    camera.lookAt(0, 0, 0);

    // Slow mesh rotation
    mesh.rotation.z = clock * 0.03;

    renderer.render(scene, camera);
  }

  animate();
})();
