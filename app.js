/* Theme toggle */
const root = document.documentElement;
const themeToggle = document.getElementById('themeToggle');
const themeIcon = document.getElementById('themeIcon');
const openSidebarBtn = document.getElementById('openSidebar');
const collapseSidebarBtn = document.getElementById('collapseSidebar');
const sidebar = document.getElementById('sidebar');

function setTheme(next) {
  if (next === 'light') {
    root.classList.add('light');
    themeIcon.className = 'ri-moon-line';
    localStorage.setItem('theme', 'light');
  } else {
    root.classList.remove('light');
    themeIcon.className = 'ri-sun-line';
    localStorage.setItem('theme', 'dark');
  }
}

const storedTheme = localStorage.getItem('theme');
setTheme(storedTheme || 'dark');

themeToggle?.addEventListener('click', () => {
  const isLight = root.classList.contains('light');
  setTheme(isLight ? 'dark' : 'light');
});

openSidebarBtn?.addEventListener('click', () => sidebar.classList.add('open'));
collapseSidebarBtn?.addEventListener('click', () => sidebar.classList.remove('open'));

/* Year */
document.getElementById('year').textContent = new Date().getFullYear();

/* 3D tilt on hover */
const tiltElements = document.querySelectorAll('.tilt');
tiltElements.forEach((el) => {
  const damp = 12;
  let currentX = 0;
  let currentY = 0;
  let raf = 0;

  function update() {
    el.style.transform = `perspective(800px) rotateX(${currentY}deg) rotateY(${currentX}deg)`;
    raf = 0;
  }

  el.addEventListener('mousemove', (e) => {
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const rx = ((y - rect.height / 2) / rect.height) * -damp;
    const ry = ((x - rect.width / 2) / rect.width) * damp;
    currentX = ry;
    currentY = rx;
    if (!raf) raf = requestAnimationFrame(update);
  });
  el.addEventListener('mouseleave', () => {
    currentX = 0;
    currentY = 0;
    if (!raf) raf = requestAnimationFrame(update);
  });
});

/* Charts */
const revenueCtx = document.getElementById('revenueChart');
const userCtx = document.getElementById('userChart');

if (revenueCtx) {
  new Chart(revenueCtx, {
    type: 'line',
    data: {
      labels: ['W1','W2','W3','W4','W5','W6','W7','W8','W9','W10','W11','W12'],
      datasets: [
        {
          label: 'Revenue',
          data: [120, 140, 130, 160, 180, 175, 210, 240, 230, 260, 270, 310],
          borderColor: '#7c5cff',
          backgroundColor: 'rgba(124,92,255,0.18)',
          tension: 0.35,
          fill: true,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: { grid: { color: 'rgba(255,255,255,0.06)' } },
        y: { grid: { color: 'rgba(255,255,255,0.06)' } },
      },
      plugins: {
        legend: { labels: { color: getComputedStyle(document.documentElement).getPropertyValue('--muted') } },
        tooltip: { enabled: true },
      },
    },
  });
}

if (userCtx) {
  new Chart(userCtx, {
    type: 'bar',
    data: {
      labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug'],
      datasets: [
        {
          label: 'New Users',
          data: [800, 950, 1100, 1000, 1300, 1500, 1700, 2000],
          backgroundColor: 'rgba(45,212,191,0.3)',
          borderColor: '#2dd4bf',
          borderWidth: 1.5,
          borderRadius: 8,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        x: { grid: { color: 'rgba(255,255,255,0.06)' } },
        y: { grid: { color: 'rgba(255,255,255,0.06)' } },
      },
      plugins: {
        legend: { labels: { color: getComputedStyle(document.documentElement).getPropertyValue('--muted') } },
      },
    },
  });
}

/* Three.js animated background */
const canvas = document.getElementById('bg-canvas');
if (canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, window.innerWidth / window.innerHeight, 0.1, 1000);
  camera.position.z = 22;

  function resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setSize(w, h, false);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener('resize', resize);

  // Particles
  const count = 600;
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i += 1) {
    positions[i * 3 + 0] = (Math.random() - 0.5) * 60; // x
    positions[i * 3 + 1] = (Math.random() - 0.5) * 40; // y
    positions[i * 3 + 2] = (Math.random() - 0.5) * 40; // z
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const material = new THREE.PointsMaterial({ color: 0x7c5cff, size: 0.05, transparent: true, opacity: 0.9 });
  const points = new THREE.Points(geometry, material);
  scene.add(points);

  // Wireframe orb
  const orb = new THREE.Mesh(
    new THREE.IcosahedronGeometry(8, 1),
    new THREE.MeshBasicMaterial({ color: 0x2dd4bf, wireframe: true, transparent: true, opacity: 0.2 })
  );
  scene.add(orb);

  // Subtle gradient plane for depth
  const planeGeo = new THREE.PlaneGeometry(200, 200, 1, 1);
  const planeMat = new THREE.MeshBasicMaterial({ color: 0x0b0f1a, transparent: true, opacity: 0.7 });
  const plane = new THREE.Mesh(planeGeo, planeMat);
  plane.position.z = -30;
  scene.add(plane);

  let t = 0;
  function animate() {
    requestAnimationFrame(animate);
    t += 0.0035;
    points.rotation.y += 0.0009;
    points.rotation.x += 0.0005;
    orb.rotation.y -= 0.0012;
    orb.rotation.x += 0.0008;

    const pos = geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const ix = i * 3 + 0;
      const iy = i * 3 + 1;
      const iz = i * 3 + 2;
      const ox = pos.array[ix];
      const oy = pos.array[iy];
      const oz = pos.array[iz];
      pos.array[iy] = oy + Math.sin(t + ox * 0.03 + oz * 0.04) * 0.005;
    }
    pos.needsUpdate = true;

    renderer.render(scene, camera);
  }
  animate();
}


