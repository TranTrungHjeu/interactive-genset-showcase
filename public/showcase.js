import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { MODELS, PARTS, FLOW } from "./genset-data.js";
import { icon, mountIcons } from "./icons.js";

const $ = (s) => document.querySelector(s);
const canvas = $("#scene");
const viewport = $("#viewport");
const hotspotsLayer = $("#hotspots");

if (!canvas || !window.WebGLRenderingContext) {
  $("#fallback")?.classList.remove("hidden");
  throw new Error("WebGL không khả dụng");
}
mountIcons(document);

// ---------- Renderer / Scene / Camera ----------
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x141c28);
scene.fog = new THREE.Fog(0x141c28, 20, 48);

const camera = new THREE.PerspectiveCamera(45, 1.6, 0.1, 200);

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.minDistance = 2.0;
controls.maxDistance = 16;
controls.maxPolarAngle = Math.PI * 0.55;
controls.autoRotate = true;
controls.autoRotateSpeed = 0.9;

// ---------- Lights ----------
scene.add(new THREE.HemisphereLight(0xdfeaff, 0x2a2113, 1.0));
const sun = new THREE.DirectionalLight(0xfff2dd, 2.6);
sun.position.set(6, 10, 5);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.camera.left = -6; sun.shadow.camera.right = 6;
sun.shadow.camera.top = 6; sun.shadow.camera.bottom = -6;
scene.add(sun);
const fill = new THREE.DirectionalLight(0x9db8ff, 0.8);
fill.position.set(-7, 4, -6);
scene.add(fill);
const rim = new THREE.DirectionalLight(0xffd9a0, 0.6);
rim.position.set(-2, 3, 8);
scene.add(rim);

// ---------- Floor ----------
const floor = new THREE.Mesh(
  new THREE.CircleGeometry(10, 56),
  new THREE.MeshStandardMaterial({ color: 0x1c2635, roughness: 0.95, metalness: 0.05 })
);
floor.rotation.x = -Math.PI / 2;
floor.receiveShadow = true;
scene.add(floor);
const grid = new THREE.PolarGridHelper(10, 12, 8, 56, 0x33507a, 0x22354f);
grid.position.y = 0.01;
scene.add(grid);

// ---------- Helpers ----------
const partById = new Map(PARTS.map((p) => [p.id, p]));
const partIdx = new Map(PARTS.map((p, i) => [p.id, i]));

// ---------- State ----------
let currentModelDef = MODELS[0];
let gensetRoot = null;
let modelBox = null;            // Box3 sau chuẩn hoá
let modelSize = new THREE.Vector3(3.8, 1.6, 1.6);
let selectedPartId = null;
let engineOn = false;
let engineSpeed = 0;
let flowIndex = -1;
let flowTimer = null;
let showHotspots = true;
let fanRef = null, copperRef = null, screenRef = null;
let camAnim = null;             // {fromPos,toPos,fromTg,toTg,t,dur}
let nodeMounts = {};            // partId -> [Object3D] từ nodeMap của file

// ---------- Normalise model: scale ~3.8, tâm ngang, đế chạm đất ----------
// Trả về {size, center} trong không gian world (đã chuẩn hoá).
function normalizeModel(root, targetLen = 3.8) {
  const pre = new THREE.Box3().setFromObject(root);
  const size = pre.getSize(new THREE.Vector3());
  const maxDim = Math.max(size.x, size.y, size.z) || 1;
  const s = targetLen / maxDim;
  root.scale.multiplyScalar(s);
  root.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(root);
  const c = box.getCenter(new THREE.Vector3());
  root.position.x -= c.x;
  root.position.z -= c.z;
  root.position.y -= box.min.y;
  root.updateMatrixWorld(true);
  const finalBox = new THREE.Box3().setFromObject(root);
  return { box: finalBox, size: finalBox.getSize(new THREE.Vector3()) };
}

function disposeObject(o) {
  if (o.geometry) o.geometry.dispose();
  if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) => { m?.map?.dispose?.(); m?.dispose?.(); });
  o.children?.slice().forEach(disposeObject);
}

function frameModel(animateCam = false) {
  if (!modelBox) return;
  const size = modelBox.getSize(new THREE.Vector3());
  const center = modelBox.getCenter(new THREE.Vector3());
  const dist = Math.max(size.length() * 1.05, 5.2);
  const toPos = new THREE.Vector3(center.x + dist * 0.66, center.y + dist * 0.52, center.z + dist * 0.66);
  const toTg = new THREE.Vector3(center.x, Math.max(center.y, 0.55), center.z);
  if (animateCam) animateCamera(toPos, toTg);
  else { camera.position.copy(toPos); controls.target.copy(toTg); controls.update(); }
}
function resetView() { frameModel(true); }

function animateCamera(toPos, toTg, dur = 0.9) {
  camAnim = {
    fromPos: camera.position.clone(), toPos: toPos.clone(),
    fromTg: controls.target.clone(), toTg: toTg.clone(),
    t: 0, dur,
  };
  controls.autoRotate = false;
  $("#btn-rotate")?.setAttribute("aria-pressed", "false");
}

// Camera bay tới điểm neo của một bộ phận
function focusHotspot(partId) {
  const hs = (currentModelDef.hotspots || []).find((h) => h.part === partId);
  if (!hs) return;
  const target = new THREE.Vector3(...hs.at);
  // hướng nhìn: từ phía trước-phải-trên điểm neo
  const dir = new THREE.Vector3(0.85, 0.45, 1.15).normalize();
  const dist = 3.1;
  const pos = target.clone().addScaledVector(dir, dist);
  pos.y = Math.max(pos.y, 0.7);
  animateCamera(pos, target, 1.0);
}

// ---------- Load model thật ----------
async function loadCurrentModel() {
  $("#loading").textContent = `Đang tải model: ${currentModelDef.source}…`;
  $("#loading").classList.remove("hidden");

  if (gensetRoot) { scene.remove(gensetRoot); gensetRoot.traverse(disposeObject); }
  clearHotspotEls();
  gensetRoot = null; modelBox = null; fanRef = copperRef = screenRef = null;
  nodeMounts = {}; selectedPartId = null;

  const t0 = performance.now();
  try {
    const gltf = await new GLTFLoader().loadAsync(currentModelDef.glb);
    gensetRoot = gltf.scene;
    gensetRoot.traverse((o) => {
      if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; }
      if (o.name === "fan") fanRef = o;
      if (o.name === "copperCore") copperRef = o;
      if (o.name === "screen") screenRef = o;
    });
    // nhận diện node thật theo nodeMap (VD portable: dial/switch/toggle -> panel)
    if (currentModelDef.nodeMap) {
      for (const [partId, names] of Object.entries(currentModelDef.nodeMap)) {
        nodeMounts[partId] = [];
        gensetRoot.traverse((o) => { if (names.includes(o.name)) nodeMounts[partId].push(o); });
      }
    }
    scene.add(gensetRoot);
    const n = normalizeModel(gensetRoot, 3.8);
    modelBox = n.box; modelSize = n.size;
    console.info(`[showcase] ${currentModelDef.id} tải xong trong ${Math.round(performance.now() - t0)}ms, size=`, modelSize.toArray().map(v => +v.toFixed(2)).join(", "));
  } catch (e) {
    console.error("Không tải được model .glb:", e);
    $("#loading").textContent = "Không tải được file model. Kiểm tra đường dẫn trong genset-data.js.";
    return;
  }
  $("#loading").classList.add("hidden");
  frameModel(false);
  buildHotspots();
  renderPartListForModel();
}

// ---------- Hotspots (điểm neo thông tin trên máy) ----------
let hotspotEls = []; // {partId, el, vec3(Vector3 world), anchor(Object3D|null)}
function clearHotspotEls() {
  hotspotEls = [];
  hotspotsLayer.innerHTML = "";
}
function buildHotspots() {
  clearHotspotEls();
  const list = currentModelDef.hotspots || [];
  list.forEach((hs) => {
    const p = partById.get(hs.part);
    if (!p) return;
    const el = document.createElement("button");
    el.className = "hotspot";
    el.type = "button";
    el.dataset.part = hs.part;
    el.title = p.name;
    el.setAttribute("aria-label", p.name);
    el.innerHTML = `<span class="hotspot-pin">${icon(p.icon, 15)}</span><span class="hotspot-num">${partIdx.get(hs.part) + 1}</span>`;
    el.onclick = () => { selectPart(hs.part); focusHotspot(hs.part); };
    hotspotsLayer.appendChild(el);
    hotspotEls.push({ partId: hs.part, el, vec: new THREE.Vector3(...hs.at) });
  });
  updateHotspotVisibility();
}
function updateHotspotVisibility() {
  hotspotsLayer.classList.toggle("hidden", !showHotspots);
}
const projV = new THREE.Vector3();
function projectHotspots(dt) {
  if (!showHotspots || !hotspotEls.length) return;
  const w = viewport.clientWidth, h = viewport.clientHeight;
  for (const hs of hotspotEls) {
    projV.copy(hs.vec).project(camera);
    const behind = projV.z > 1 || projV.z < -1;
    const x = (projV.x * 0.5 + 0.5) * w;
    const y = (-projV.y * 0.5 + 0.5) * h;
    const offscreen = behind || x < -40 || x > w + 40 || y < -40 || y > h + 40;
    hs.el.style.opacity = offscreen ? "0" : "1";
    hs.el.style.pointerEvents = offscreen ? "none" : "auto";
    hs.el.style.transform = `translate(-50%,-100%) translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;
    hs.el.classList.toggle("active", hs.partId === selectedPartId);
    hs.el.classList.toggle("pulse", hs.partId === selectedPartId);
  }
}

// ---------- Outline highlight một bộ phận ----------
let outlineBox = null;
function clearHighlight() {
  if (outlineBox) { scene.remove(outlineBox); outlineBox.geometry.dispose(); outlineBox = null; }
}
function highlightAtPoint(vec) {
  clearHighlight();
  if (!vec) return;
  const s = Math.max(modelSize.x, modelSize.y, modelSize.z) * 0.16;
  outlineBox = new THREE.Mesh(
    new THREE.BoxGeometry(s, s, s),
    new THREE.MeshBasicMaterial({ color: 0xf5a623, wireframe: true, transparent: true, opacity: 0.95 })
  );
  outlineBox.position.copy(vec);
  outlineBox.userData.isHighlight = true;
  scene.add(outlineBox);
}
function highlightPart(partId) {
  const mounts = nodeMounts[partId];
  if (mounts && mounts.length) {
    clearHighlight();
    const b = new THREE.Box3();
    mounts.forEach((m) => b.union(new THREE.Box3().setFromObject(m)));
    if (!b.isEmpty()) {
      const size = b.getSize(new THREE.Vector3()).add(new THREE.Vector3(0.1, 0.1, 0.1));
      const c = b.getCenter(new THREE.Vector3());
      outlineBox = new THREE.Mesh(new THREE.BoxGeometry(size.x, size.y, size.z),
        new THREE.MeshBasicMaterial({ color: 0xf5a623, wireframe: true, transparent: true, opacity: 0.95 }));
      outlineBox.position.copy(c);
      scene.add(outlineBox);
      return;
    }
  }
  const hs = (currentModelDef.hotspots || []).find((h) => h.part === partId);
  if (hs) highlightAtPoint(new THREE.Vector3(...hs.at));
}

// ---------- Selection ----------
function selectPart(id) {
  selectedPartId = id;
  renderPartListForModel();
  document.querySelectorAll(".flow-step").forEach((el, i) => el.classList.toggle("active", FLOW[i]?.part === id));
  const detail = $("#part-detail");
  if (!id || !partById.has(id)) {
    clearHighlight();
    detail.innerHTML = `<p class="muted">Chọn một bộ phận ở danh sách bên trên hoặc bấm vào điểm neo trên mô hình 3D để xem công dụng, vị trí và mẹo sử dụng.</p>`;
    return;
  }
  const p = partById.get(id);
  detail.innerHTML = `
    <h3><span class="ic-wrap">${icon(p.icon, 20)}</span> ${p.name}</h3>
    <p>${p.desc}</p>
    <h4 class="tips-title">Mẹo cho người mua / vận hành</h4>
    <ul class="tips">${p.tips.map((t) => `<li>${t}</li>`).join("")}</ul>`;
  highlightPart(id);
}

// ---------- UI: danh sách mẫu ----------
function renderModelList() {
  const el = $("#model-list");
  el.innerHTML = "";
  MODELS.forEach((m) => {
    const b = document.createElement("button");
    b.className = "model-item" + (m.id === currentModelDef.id ? " active" : "");
    b.innerHTML = `<strong>${m.name}</strong><span>${m.sub} · ${m.tag}</span><span class="file-line">${icon("info", 13)} ${m.fileInfo}</span>`;
    b.onclick = async () => {
      if (m.id === currentModelDef.id) return;
      stopFlow();
      setEngine(false);
      currentModelDef = m;
      renderModelList(); renderSpecs();
      $("#model-source").textContent = `Nguồn: ${m.source}. File Sketchfab gốc là một khối liền nên thông tin bộ phận gắn bằng điểm neo theo vị trí thực tế trên máy.`;
      $("#file-info").textContent = m.fileInfo;
      selectPart(null);
      await loadCurrentModel();
    };
    el.appendChild(b);
  });
}
function renderSpecs() {
  $("#p-price").textContent = currentModelDef.price;
  $("#specs").innerHTML = Object.entries(currentModelDef.specs)
    .map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join("");
}

// ---------- UI: danh sách bộ phận (chỉ hiện bộ phận mẫu này có điểm neo/node) ----------
function availableParts() {
  const ids = new Set();
  (currentModelDef.hotspots || []).forEach((h) => ids.add(h.part));
  Object.keys(currentModelDef.nodeMap || {}).forEach((k) => ids.add(k));
  return PARTS.filter((p) => ids.has(p.id));
}
function renderPartListForModel() {
  const el = $("#part-list");
  el.innerHTML = "";
  const parts = availableParts();
  if (!parts.length) { el.innerHTML = `<p class="muted">Mẫu này chưa có điểm neo bộ phận.</p>`; return; }
  parts.forEach((p) => {
    const b = document.createElement("button");
    b.className = "part-item" + (p.id === selectedPartId ? " active" : "");
    b.dataset.part = p.id;
    const hasNode = (nodeMounts[p.id] || []).length > 0;
    b.innerHTML = `<span class="ic">${icon(p.icon, 17)}</span><span>${p.name}</span><small>${hasNode ? "Node thật trong file" : "Điểm neo " + (partIdx.get(p.id) + 1)}</small>`;
    b.onclick = () => { selectPart(p.id); focusHotspot(p.id); };
    el.appendChild(b);
  });
}

// ---------- Flow (luồng hoạt động) ----------
function renderFlowSteps() {
  const el = $("#flow-steps");
  el.innerHTML = "";
  FLOW.forEach((s, i) => {
    const b = document.createElement("button");
    b.className = "flow-step" + (i === flowIndex ? " active" : i < flowIndex ? " done" : "");
    const p = partById.get(s.part);
    b.innerHTML = `<b><span class="step-num">${i + 1}</span> ${s.title}</b><span>${p ? p.name : ""}</span>`;
    b.onclick = () => { stopFlow(true); goFlow(i); };
    el.appendChild(b);
  });
}
function goFlow(i) {
  flowIndex = Math.max(0, Math.min(i, FLOW.length - 1));
  const step = FLOW[flowIndex];
  const p = partById.get(step.part);
  $("#flow-banner").innerHTML = `${icon(p?.icon || "info", 16)} <span>Bước ${flowIndex + 1}/${FLOW.length}: ${step.title} — ${p?.name ?? ""}</span>`;
  $("#flow-banner").classList.remove("hidden");
  $("#flow-text").innerHTML = `<b>${step.title}:</b> ${step.text}`;
  $("#flow-controls").classList.remove("hidden");
  renderFlowSteps();
  selectPart(step.part);
  if (step.part) focusHotspot(step.part);
  if (step.part === "engine" || step.part === "alternator") setEngine(true);
}
function startFlow() {
  stopFlow(true);
  goFlow(0);
  $("#btn-flow").querySelector("span:last-child").textContent = "Đang chạy luồng…";
  flowTimer = setInterval(() => {
    if (flowIndex >= FLOW.length - 1) { stopFlow(); return; }
    goFlow(flowIndex + 1);
  }, 4500);
}
function stopFlow(keepIndex = false) {
  if (flowTimer) clearInterval(flowTimer);
  flowTimer = null;
  const lbl = $("#btn-flow").querySelector("span:last-child");
  if (lbl) lbl.textContent = "Chạy luồng hoạt động";
  if (!keepIndex) {
    flowIndex = -1;
    $("#flow-banner").classList.add("hidden");
    $("#flow-controls").classList.add("hidden");
    $("#flow-text").innerHTML = `Bấm <b>“Chạy luồng hoạt động”</b> để xem máy vận hành từng bước, camera sẽ tự di chuyển tới từng bộ phận.`;
    renderFlowSteps();
  }
}

// ---------- Engine on/off ----------
function setEngine(on) {
  engineOn = on;
  const btn = $("#btn-engine");
  btn.classList.toggle("active", on);
  btn.querySelector("span:last-child").textContent = on ? "Tắt máy" : "Nổ máy";
  $("#engine-readout").classList.toggle("hidden", !on);
  if (on) $("#engine-readout-text").textContent = "Máy đang chạy · điện áp/tần số ổn định theo thông số trên nhãn máy";
}

// ---------- Toolbar ----------
$("#btn-home").onclick = resetView;
$("#btn-engine").onclick = () => setEngine(!engineOn);
$("#btn-rotate").onclick = (e) => {
  controls.autoRotate = !controls.autoRotate;
  e.currentTarget.setAttribute("aria-pressed", String(controls.autoRotate));
};
$("#btn-hotspots").onclick = (e) => {
  showHotspots = !showHotspots;
  e.currentTarget.setAttribute("aria-pressed", String(showHotspots));
  updateHotspotVisibility();
};
$("#btn-flow").onclick = () => (flowTimer ? stopFlow() : startFlow());
$("#flow-stop").onclick = () => stopFlow();
$("#flow-next").onclick = () => { stopFlow(true); goFlow(flowIndex + 1); };
$("#flow-prev").onclick = () => { stopFlow(true); goFlow(flowIndex - 1); };
$("#btn-quote").onclick = () => $("#quote-done").classList.remove("hidden");
canvas.addEventListener("pointerdown", () => { if (controls.autoRotate) { controls.autoRotate = false; $("#btn-rotate").setAttribute("aria-pressed", "false"); } });

// ---------- Animation ----------
const clock = new THREE.Clock();
const easeInOut = (t) => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);
  const t = clock.elapsedTime;

  // camera animation (bay tới bộ phận)
  if (camAnim) {
    camAnim.t += dt;
    const k = easeInOut(Math.min(1, camAnim.t / camAnim.dur));
    camera.position.lerpVectors(camAnim.fromPos, camAnim.toPos, k);
    controls.target.lerpVectors(camAnim.fromTg, camAnim.toTg, k);
    if (camAnim.t >= camAnim.dur) camAnim = null;
  }

  // nổ máy: rung nhẹ + hiệu ứng nếu file có node fan/copper/screen
  engineSpeed += ((engineOn ? 1 : 0) - engineSpeed) * Math.min(1, dt * 1.6);
  if (gensetRoot) {
    gensetRoot.position.y = Math.sin(t * 55) * 0.004 * engineSpeed;
    gensetRoot.rotation.z = Math.sin(t * 47) * 0.0012 * engineSpeed;
  }
  if (fanRef) fanRef.rotation.x += dt * 14 * engineSpeed;
  if (copperRef && copperRef.material?.emissive) copperRef.material.emissive.setHex(engineSpeed > 0.3 ? 0x331a00 : 0x000000);
  if (screenRef && screenRef.material?.emissive) {
    screenRef.material.emissive.setHex(engineOn ? 0x0a3d2e : 0x000000);
    screenRef.material.emissiveIntensity = engineOn ? 0.9 + Math.sin(t * 3) * 0.15 : 0;
  }
  if (outlineBox) { const s = 1 + Math.sin(t * 5) * 0.03; outlineBox.scale.setScalar(s); }

  controls.update();
  renderer.render(scene, camera);
  projectHotspots(dt);
}

// ---------- Resize ----------
function resize() {
  const w = viewport.clientWidth;
  const h = canvas.clientHeight || 520;
  if (!w) return;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(viewport);

// ---------- Init ----------
renderModelList();
renderSpecs();
$("#file-info").textContent = currentModelDef.fileInfo;
$("#model-source").textContent = `Nguồn: ${currentModelDef.source}. File Sketchfab gốc là một khối liền nên thông tin bộ phận gắn bằng điểm neo theo vị trí thực tế trên máy.`;
renderFlowSteps();
resize();
await loadCurrentModel();
animate();
