// A keyboard with one key for each language. Keys go down when their letter is typed.
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'

export async function keyboard(canvas, codes, letters, { onPress, onHover }) {
  await Promise.allSettled([document.fonts.load('700 90px Alexandria', 'Aأ'), ...codes.map((c) => document.fonts.load('700 90px Keys', letters[c]))])
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap
  const scene = new THREE.Scene(), camera = new THREE.PerspectiveCamera(26, 1, 1, 200), board = new THREE.Group()
  scene.add(board, new THREE.HemisphereLight(0xffffff, 0xb9a44a, 1.7))
  const sun = new THREE.DirectionalLight(0xffffff, 2.3); sun.position.set(-7, 15, 5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 5; sun.shadow.bias = -0.0006
  Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 40 }); scene.add(sun)
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(90, 90), new THREE.ShadowMaterial({ opacity: 0.2 })); floor.rotation.x = -Math.PI / 2; floor.position.y = -0.36; floor.receiveShadow = true; board.add(floor)

  const cap = new RoundedBoxGeometry(0.94, 0.66, 0.94, 5, 0.13), at = cap.attributes.position
  for (let i = 0; i < at.count; i++) { const k = 1 - 0.2 * ((at.getY(i) + 0.33) / 0.66); at.setX(i, at.getX(i) * k); at.setZ(i, at.getZ(i) * k - 0.03 * (1 - k)) }
  const face = new THREE.PlaneGeometry(0.62, 0.62).rotateX(-Math.PI / 2)
  const draw = (text) => {
    const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = 160
    let size = 108; g.textAlign = 'center'; g.fillStyle = '#fff'
    const font = () => { g.font = `700 ${size}px Keys, Alexandria, Plex, sans-serif` }
    font(); let m = g.measureText(text)
    const wide = Math.max(m.width, m.actualBoundingBoxAscent + m.actualBoundingBoxDescent); if (wide > 128) { size *= 128 / wide; font(); m = g.measureText(text) }
    g.fillText(text, 80, 80 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2)
    const t = new THREE.CanvasTexture(c); t.anisotropy = 8; return t
  }
  const keys = codes.map((code) => {
    const body = new THREE.Mesh(cap, new THREE.MeshStandardMaterial({ roughness: 0.62 })); body.castShadow = body.receiveShadow = true; body.userData.code = code
    const legend = new THREE.Mesh(face, new THREE.MeshBasicMaterial({ map: draw(letters[code]), transparent: true, depthWrite: false })); legend.position.y = 0.336; body.add(legend); board.add(body)
    return { code, body, legend, down: 0, speed: 0, on: false, tint: 0 }
  })
  let colors
  const theme = () => { const s = getComputedStyle(document.documentElement), probe = document.createElement('i'); document.body.append(probe); const c = (n) => { probe.style.color = `var(${n})`; return new THREE.Color().setStyle(getComputedStyle(probe).color) }; colors = { cap: c('--cap'), capOn: c('--cap-on'), legend: c('--legend'), legendOn: c('--legend-on') }; probe.remove(); void s; paint(true) }
  const paint = (all) => { for (const k of keys) if (all || k.moving) { k.body.material.color.lerpColors(colors.cap, colors.capOn, k.tint); k.legend.material.color.lerpColors(colors.legend, colors.legendOn, k.tint) } }

  let columns = 0
  const layout = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return
    const next = w / h > 1.5 ? 15 : 9
    if (next !== columns) { columns = next; const rows = Math.ceil(keys.length / columns); keys.forEach((k, i) => { const row = Math.floor(i / columns), inRow = Math.min(columns, keys.length - row * columns); k.body.position.x = i % columns - (inRow - 1) / 2; k.body.position.z = row - (rows - 1) / 2 }) }
    renderer.setSize(w, h, false); camera.aspect = w / h
    // Step back until every corner of the board is in the picture, in width and in height.
    const wide = columns === 15, tilt = wide ? 0.86 : 1.02, aim = wide ? 0.1 : 0.35, sin = Math.sin(tilt), cos = Math.cos(tilt)
    const half = Math.tan(THREE.MathUtils.degToRad(13)), deep = Math.ceil(keys.length / columns) / 2
    let d = 0
    for (const z of [-deep - aim, deep - aim]) for (const y of [-0.36, 0.43]) d = Math.max(d, y * sin + z * cos + Math.max((columns / 2 + 0.1) / half / camera.aspect, Math.abs(y * cos - z * sin) / half / 0.9))
    camera.position.set(0, sin * d, cos * d + aim); camera.lookAt(0, 0, aim); camera.updateProjectionMatrix()
  }
  const still = matchMedia('(prefers-reduced-motion: reduce)'), ray = new THREE.Raycaster(), pointer = new THREE.Vector2(), lean = { x: 0, y: 0 }
  let hover = null, visible = true, last = 0, frame = 0
  const step = (time) => {
    frame = 0; const dt = Math.min((time - last) / 1000 || 0.016, 0.033); last = time
    for (const k of keys) {
      const goal = k.on ? -0.27 : k === hover ? 0.1 : 0
      if (still.matches) { k.down = goal; k.tint = k.on ? 1 : 0; k.moving = true } else { k.speed += ((goal - k.down) * 420 - k.speed * 24) * dt; k.down += k.speed * dt; const t = k.on ? 1 : 0; k.moving = Math.abs(t - k.tint) > 0.002; k.tint += (t - k.tint) * Math.min(1, dt * 16) }
      k.body.position.y = k.down + (still.matches ? 0 : Math.sin(time / 1100 + k.body.position.x * 0.55 + k.body.position.z * 0.8) * 0.035)
    }
    if (!still.matches) { board.rotation.y += (lean.x * 0.07 - board.rotation.y) * 0.06; board.rotation.x += (lean.y * 0.04 - board.rotation.x) * 0.06 }
    paint(); renderer.render(scene, camera); if (!still.matches) wake()
  }
  const wake = () => { if (visible && !document.hidden && !frame) frame = requestAnimationFrame(step) }
  const pick = (e) => { const r = canvas.getBoundingClientRect(); pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2); ray.setFromCamera(pointer, camera); const hit = ray.intersectObjects(keys.map((k) => k.body), false)[0]; return hit ? keys.find((k) => k.body === hit.object) : null }
  canvas.addEventListener('pointermove', (e) => { const k = pick(e); if (k !== hover) { hover = k; canvas.style.cursor = k ? 'pointer' : ''; onHover(k?.code) } wake() })
  canvas.addEventListener('pointerleave', () => { hover = null; onHover(); wake() })
  canvas.addEventListener('click', (e) => { const k = pick(e); if (k) onPress(k.code) })
  addEventListener('pointermove', (e) => { lean.x = (e.clientX / innerWidth) * 2 - 1; lean.y = (e.clientY / innerHeight) * 2 - 1 }, { passive: true })
  const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; wake() }); seen.observe(canvas)
  const sized = new ResizeObserver(() => { layout(); wake() }); sized.observe(canvas)
  document.addEventListener('visibilitychange', wake)
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => { theme(); wake() })
  const themed = new MutationObserver(() => { theme(); wake() }); themed.observe(document.documentElement, { attributeFilter: ['data-theme'] })
  layout(); theme(); wake()
  return { press(on) { for (const k of keys) k.on = on.has(k.code); wake() } }
}
