import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { buildSystem, systemList } from './systems.js?v=52';
import { getLang, setLang, t } from './i18n.js?v=52';

let list = systemList();
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const state = { playing: !reduced, syncing: false, focusing: false };
const views = [];
const $ = (sel) => document.querySelector(sel);

function themeColors() {
  return { clear: 0x0b0e0b, fog: 0x0b0e0b };
}

function makeView(canvas, overlay, initialId) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(themeColors().fog, 24, 42);
  scene.add(new THREE.AmbientLight(0xffffff, 0.62));
  const key = new THREE.DirectionalLight(0xffffff, 1.25);
  key.position.set(4, 10, 8);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xb7d7a8, 0.28);
  fill.position.set(-6, 3, -4);
  scene.add(fill);
  const grid = new THREE.GridHelper(16, 16, 0x2c3828, 0x1a2218);
  grid.position.y = -0.05;
  scene.add(grid);
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 80);
  camera.position.set(0.55, 5.4, 16.4);
  const controls = new OrbitControls(camera, canvas);
  controls.target.set(0, 3.05, 0.75);
  controls.enableDamping = true;
  controls.maxDistance = 24;
  controls.minDistance = 3.2;
  controls.update();
  const view = { canvas, overlay, renderer, scene, camera, controls, grid, model: null, labels: [], picked: null, scale: '1024' };
  mount(view, initialId, { scale: '1024' });
  controls.addEventListener('start', () => { view.picked = null; });
  controls.addEventListener('change', () => syncFrom(view));
  canvas.addEventListener('pointerdown', (event) => pick(view, event));
  return view;
}

function mount(view, id, opts = {}) {
  if (view.model) {
    view.scene.remove(view.model.root);
    view.model.materials.forEach((m) => m.dispose());
    view.model.root.traverse((obj) => { if (obj.geometry) obj.geometry.dispose(); });
    view.labels.forEach((label) => label.el.remove());
    for (const particle of view.particles || []) {
      view.scene.remove(particle);
      particle.geometry.dispose();
      particle.material.dispose();
    }
  }
  const model = buildSystem(id, { scale: opts.scale || view.scale || '1024' });
  view.scale = model.scale || view.scale || '1024';
  view.scene.add(model.root);
  view.model = model;
  view.labels = model.labels.map((label) => {
    const el = document.createElement('div');
    el.className = `tag ${label.kind}`;
    el.textContent = label.text;
    view.overlay.appendChild(el);
    return { ...label, el };
  });
  view.particles = model.links.filter((link) => link.flow).map((link, i) => {
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.055, 12, 8),
      new THREE.MeshBasicMaterial({ color: 0xf4ffe8 }),
    );
    mesh.userData = { link, phase: i * 0.17 };
    view.scene.add(mesh);
    return mesh;
  });
  view.picked = null;
}

function syncFrom(source) {
  if (state.syncing || state.focusing) return;
  state.syncing = true;
  const offset = source.camera.position.clone().sub(source.controls.target);
  for (const view of views) {
    if (view === source) continue;
    view.controls.target.copy(source.controls.target);
    view.camera.position.copy(view.controls.target).add(offset);
    view.controls.update();
  }
  state.syncing = false;
}

function pick(view, event) {
  const rect = view.canvas.getBoundingClientRect();
  const x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
  const y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  const ray = new THREE.Raycaster();
  ray.setFromCamera({ x, y }, view.camera);
  const hit = ray.intersectObjects(view.model.root.children, false).find((item) => item.object.userData.title);
  if (!hit) return;
  view.picked = hit.object;
  const chip = view.canvas.parentElement.querySelector('.chip');
  chip.hidden = false;
  chip.querySelector('strong').textContent = hit.object.userData.title;
  chip.querySelector('span').textContent = hit.object.userData.blurb;
  state.focusing = true;
  const fromT = view.controls.target.clone();
  const fromP = view.camera.position.clone();
  const toT = hit.object.position.clone();
  const toP = toT.clone().add(new THREE.Vector3(1.6, 1.3, 4.2));
  const start = performance.now();
  function step(now) {
    const t = Math.min(1, (now - start) / 700);
    const s = t * t * (3 - 2 * t);
    view.controls.target.lerpVectors(fromT, toT, s);
    view.camera.position.lerpVectors(fromP, toP, s);
    view.controls.update();
    if (t < 1) requestAnimationFrame(step);
    else state.focusing = false;
  }
  requestAnimationFrame(step);
}

function resize() {
  for (const view of views) {
    const rect = view.canvas.getBoundingClientRect();
    view.renderer.setSize(rect.width, rect.height, false);
    view.camera.aspect = rect.width / Math.max(rect.height, 1);
    view.camera.updateProjectionMatrix();
  }
}

function placeLabels() {
  for (const view of views) {
    const rect = view.canvas.getBoundingClientRect();
    for (const label of view.labels) {
      const p = label.pos.clone().project(view.camera);
      const visible = p.z < 1 && Math.abs(p.x) < 1.08 && Math.abs(p.y) < 1.08;
      label.el.style.opacity = visible ? '1' : '0';
      label.el.style.transform = `translate(-50%, -50%) translate(${(p.x * 0.5 + 0.5) * rect.width}px, ${(-p.y * 0.5 + 0.5) * rect.height}px)`;
    }
  }
}

function applyTheme() {
  const colors = themeColors();
  for (const view of views) {
    view.renderer.setClearColor(colors.clear, 1);
    view.scene.fog.color.set(colors.fog);
  }
}

function showCap(view) {
  const cap = view.canvas.parentElement.querySelector('.view-cap');
  cap.querySelector('strong').textContent = view.model.name;
  cap.querySelector('span').textContent = view.model.tagline;
}

function fillSources() {
  const html = views.map((view) => {
    const m = view.model;
    const links = m.sources.map((src) => `<p><a href="${src.url}" target="_blank" rel="noopener">${src.title} ↗</a><br>${src.note}</p>`).join('');
    const notes = m.notes.map((note) => `<p>${note}</p>`).join('');
    return `<h3>${m.name}</h3><p>${m.summary}</p>${links}${notes}`;
  }).join('');
  $('#source-content').innerHTML = `<p>${t('sourceIntro')}</p>${html}`;
}

function applyChrome() {
  document.documentElement.lang = getLang() === 'en' ? 'en' : 'zh-CN';
  document.title = t('title');
  document.querySelector('meta[name="description"]').setAttribute('content', t('description'));
  const brand = document.querySelector('.brand');
  brand.title = t('github');
  brand.setAttribute('aria-label', t('github'));
  document.querySelector('h1').textContent = t('title');
  $('#home').textContent = t('overview');
  $('#sources').textContent = t('sources');
  $('#lang').textContent = t('langSwitch');
  $('#lang').setAttribute('aria-label', t('langAria'));
  document.querySelectorAll('.chip button').forEach((button) => {
    button.setAttribute('aria-label', t('closeChip'));
  });
  $('#play').textContent = state.playing ? t('pause') : t('play');
  $('#play').setAttribute('aria-label', state.playing ? t('pauseAria') : t('playAria'));
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    el.textContent = t(el.dataset.i18n);
  });
  const selects = document.querySelectorAll('.arch');
  selects[0].setAttribute('aria-label', t('leftTopo'));
  selects[1].setAttribute('aria-label', t('rightTopo'));
  document.querySelectorAll('.a5-scale').forEach((select, index) => {
    select.setAttribute('aria-label', `${index === 0 ? t('leftTopo') : t('rightTopo')} · ${t('a5Scale')}`);
    select.options[0].textContent = t('a5Scale64');
    select.options[1].textContent = t('a5Scale1024');
  });
  document.querySelector('#source-dialog h2').textContent = t('sourceTitle');
  $('#close-sources').setAttribute('aria-label', t('close'));
}

function refreshViewChrome(view, select) {
  select.innerHTML = list.map((item) => `<option value="${item.id}">${item.short}</option>`).join('');
  select.value = view.model.id;
  const tab = select.parentElement.querySelector('.tab');
  tab.querySelector('strong').textContent = view.model.name;
  tab.querySelector('em').textContent = view.model.tagline;
  const scaleSelect = select.parentElement.querySelector('.a5-scale');
  const showScale = view.model.id === 'a5-950';
  scaleSelect.hidden = !showScale;
  if (showScale) scaleSelect.value = view.scale || '1024';
  view.canvas.parentElement.querySelector('.chip').hidden = true;
  showCap(view);
}

function switchLanguage() {
  setLang(getLang() === 'en' ? 'zh' : 'en');
  list = systemList();
  applyChrome();
  for (const [index, view] of views.entries()) {
    mount(view, view.model.id, { scale: view.scale });
    refreshViewChrome(view, document.querySelectorAll('.arch')[index]);
  }
  fillSources();
}

function pointOnLink(link, u) {
  const points = link.points && link.points.length > 1 ? link.points : [link.a, link.b];
  if (points.length === 2) return points[0].clone().lerp(points[1], u);
  const lengths = [];
  let total = 0;
  for (let i = 1; i < points.length; i++) {
    const len = points[i - 1].distanceTo(points[i]);
    lengths.push(len);
    total += len;
  }
  let dist = u * total;
  for (let i = 0; i < lengths.length; i++) {
    if (dist <= lengths[i] || i === lengths.length - 1) {
      const local = lengths[i] < 1e-6 ? 0 : Math.min(1, dist / lengths[i]);
      return points[i].clone().lerp(points[i + 1], local);
    }
    dist -= lengths[i];
  }
  return points[points.length - 1].clone();
}

function frame(now) {
  const t = now * 0.001;
  if (state.playing) {
    for (const view of views) {
      for (const particle of view.particles || []) {
        const { link, phase } = particle.userData;
        const u = (t * 0.22 + phase) % 1;
        particle.position.copy(pointOnLink(link, u));
      }
      view.controls.update();
    }
  }
  placeLabels();
  for (const view of views) view.renderer.render(view.scene, view.camera);
  requestAnimationFrame(frame);
}

function overview() {
  state.focusing = true;
  const jobs = views.map((view) => {
    const fromT = view.controls.target.clone();
    const fromP = view.camera.position.clone();
    return { view, fromT, fromP, toT: new THREE.Vector3(0, 3.05, 0.75), toP: new THREE.Vector3(0.55, 5.4, 16.4) };
  });
  const start = performance.now();
  function step(now) {
    const t = Math.min(1, (now - start) / 800);
    const s = t * t * (3 - 2 * t);
    for (const job of jobs) {
      job.view.controls.target.lerpVectors(job.fromT, job.toT, s);
      job.view.camera.position.lerpVectors(job.fromP, job.toP, s);
      job.view.controls.update();
      job.view.canvas.parentElement.querySelector('.chip').hidden = true;
      job.view.picked = null;
    }
    if (t < 1) requestAnimationFrame(step);
    else state.focusing = false;
  }
  requestAnimationFrame(step);
}

applyChrome();
views.push(makeView($('#c0'), $('#o0'), 'a5-950'));
views.push(makeView($('#c1'), $('#o1'), 'dgx-h200'));
for (const [index, view] of views.entries()) {
  const select = document.querySelectorAll('.arch')[index];
  select.onchange = () => {
    mount(view, select.value, { scale: view.scale });
    refreshViewChrome(view, select);
    fillSources();
  };
  const scaleSelect = select.parentElement.querySelector('.a5-scale');
  scaleSelect.onchange = () => {
    view.scale = scaleSelect.value;
    mount(view, 'a5-950', { scale: view.scale });
    refreshViewChrome(view, select);
    fillSources();
  };
  refreshViewChrome(view, select);
}
applyTheme();
fillSources();
resize();
addEventListener('resize', resize);
$('#home').onclick = overview;
$('#play').onclick = () => {
  state.playing = !state.playing;
  $('#play').textContent = state.playing ? t('pause') : t('play');
  $('#play').setAttribute('aria-label', state.playing ? t('pauseAria') : t('playAria'));
};
$('#sources').onclick = () => $('#source-dialog').showModal();
$('#close-sources').onclick = () => $('#source-dialog').close();
$('#lang').onclick = switchLanguage;
document.querySelectorAll('.chip button').forEach((button) => {
  button.onclick = () => { button.parentElement.hidden = true; };
});
requestAnimationFrame(frame);
