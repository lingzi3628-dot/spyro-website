import * as THREE from 'three';

const canvas = document.getElementById('hero3d');
const hero = canvas && canvas.closest('.hero');

if (canvas && hero) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const accent = new THREE.Color('#d97757');

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
  camera.position.z = 6;

  const group = new THREE.Group();
  scene.add(group);

  // Outer wireframe shell
  const shell = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.8, 1),
    new THREE.MeshBasicMaterial({ color: accent, wireframe: true, transparent: true, opacity: 0.22 })
  );
  group.add(shell);

  // Inner core
  const core = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.52, 2),
    new THREE.MeshBasicMaterial({ color: accent, wireframe: true, transparent: true, opacity: 0.5 })
  );
  group.add(core);

  // Floating particle field
  const COUNT = 520;
  const positions = new Float32Array(COUNT * 3);
  for (let i = 0; i < COUNT; i++) {
    const r = 2.3 + Math.random() * 3;
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    positions[i * 3] = r * Math.sin(phi) * Math.cos(theta);
    positions[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta) * 0.65;
    positions[i * 3 + 2] = r * Math.cos(phi);
  }
  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const particles = new THREE.Points(
    particleGeo,
    new THREE.PointsMaterial({ color: accent, size: 0.035, transparent: true, opacity: 0.55 })
  );
  group.add(particles);

  function resize() {
    const w = canvas.clientWidth || hero.clientWidth;
    const h = canvas.clientHeight || hero.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();

  // Pointer parallax
  let px = 0, py = 0;
  hero.addEventListener('pointermove', (e) => {
    const r = hero.getBoundingClientRect();
    px = ((e.clientX - r.left) / r.width - 0.5) * 2;
    py = ((e.clientY - r.top) / r.height - 0.5) * 2;
  }, { passive: true });

  let visible = true;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }).observe(hero);
  }

  let ry = 0, rx = 0;
  const clock = new THREE.Clock();
  let raf = 0;

  function frame() {
    raf = requestAnimationFrame(frame);
    if (!visible || document.hidden) return;
    const t = clock.getElapsedTime();
    ry += (px * 0.5 - ry) * 0.05;
    rx += (py * 0.3 - rx) * 0.05;
    group.rotation.y = t * 0.12 + ry;
    group.rotation.x = rx + Math.sin(t * 0.3) * 0.06;
    core.rotation.x = t * 0.45;
    core.rotation.y = t * 0.6;
    particles.rotation.y = -t * 0.05;
    group.position.y = Math.sin(t * 0.6) * 0.08 - (window.scrollY || 0) * 0.0012;
    renderer.render(scene, camera);
  }

  if (reduce) {
    renderer.render(scene, camera);
  } else {
    frame();
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) clock.getDelta();
    });
  }

  window.addEventListener('resize', resize);

  window.addEventListener('pagehide', () => {
    cancelAnimationFrame(raf);
    renderer.dispose();
  });
}
