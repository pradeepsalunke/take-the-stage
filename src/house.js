// The house, drawn like an architect's scale model: white terraces, 6,000 ink figures, one microphone.
// 45 blocks (15 wedges x 3 tiers) stand for the campuses. Gold means "being heard".
import * as THREE from 'three'
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js'

export const SEATS = 6000
const WEDGES = 15, SPAN = 2.64, R0 = 14, HIST = 40
const PAPER = new THREE.Color('#f8f8f8'), INK = new THREE.Color('#2b2b2b'), GOLD = new THREE.Color('#ffb800')
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
const rowY = (r) => 0.1 + r * 0.2 + r * r * 0.0022
const tierOf = (r) => (r < 22 ? 0 : r < 40 ? 1 : 2)
const rowR = (r) => R0 + r * 0.95 + tierOf(r) * 1.9

// p: camera, t: target, s: where the target sits on screen as a fraction off centre, [desktop, mobile]
const VIEWS = {
  intro: { p: [46, 60, 92], t: [0, 0, -31], s: [[0.25, 0.02], [0, -0.2]] },
  student: { p: [9, 8.5, 25], t: [0, 4, -14], s: [[0.24, 0.02], [0, -0.17]] },
  college: { p: [0, 186, 6], t: [0, 0, -33], s: [[0.27, 0.02], [0, -0.21]] },
  company: { p: [-20, 17, -50], t: [0, 1.5, -2], s: [[0.23, 0.0], [0, -0.18]] },
  founder: { p: [30, 6.5, 13], t: [0, 3.5, -8], s: [[0.27, 0.03], [0, -0.18]] },
  setup: { p: [34, 30, 62], t: [0, 0, -20], s: [[0.24, 0.08], [0, -0.24]] },
  arena: { p: [0, 10.5, 33], t: [0, 9.5, -30], s: [[0, 0.03], [0, 0.04]] },
  bow: { p: [6, 24, 58], t: [0, 2, -28], s: [[0.24, 0.05], [0, -0.17]] },
}

function seatData() {
  let seed = 7
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
  const pos = [], info = []
  let r = 0
  const wedge = SPAN / WEDGES
  while (pos.length / 3 < SEATS) {
    const R = rowR(r), n = Math.floor((wedge * R - 0.85) / 0.76)
    for (let w = 0; w < WEDGES; w++) for (let i = 0; i < n; i++) {
      if (pos.length / 3 >= SEATS) break
      const a = -SPAN / 2 + (w + 0.5) * wedge + ((i - (n - 1) / 2) * 0.76) / R
      pos.push(Math.sin(a) * R, rowY(r), -Math.cos(a) * R)
      info.push(-a, rnd(), tierOf(r) * WEDGES + w, 0)
    }
    r++
  }
  for (let i = 0; i < SEATS; i++) {
    const d = Math.hypot(pos[i * 3], pos[i * 3 + 2])
    info[i * 4 + 3] = 0.05 + 0.95 * Math.min(1, ((d - R0) / (rowR(r - 1) - R0)) * 0.72 + rnd() * 0.28)
  }
  return { pos: new Float32Array(pos), info: new Float32Array(info), rows: r }
}

const COMMON = `
  attribute vec3 iPos; attribute vec4 iInfo;
  uniform float uTime,uArrive,uAttn,uCheer,uBlock,uBlockAmt,uFogN,uFogF; uniform float uHist[${HIST}];
  float heard(float d){ float x=clamp((d-12.)/1.7,0.,${HIST - 2}.); int i=int(x); return mix(uHist[i],uHist[i+1],fract(x)); }
  float here(){ return smoothstep(iInfo.w-.045,iInfo.w+.045,uArrive*1.05); }
  float block(){ return (1.-step(.5,abs(iInfo.z-uBlock)))*uBlockAmt; }
  float cheer(float d){ return uCheer*smoothstep(.35,1.,.5+.5*sin(d*.42-uTime*4.6)); }`

export function createHouse(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  renderer.setClearColor(PAPER)
  const scene = new THREE.Scene()
  scene.fog = new THREE.Fog(PAPER, 100, 300)
  const cam = new THREE.PerspectiveCamera(28, 1, 1, 500)
  const S = seatData()
  const U = {
    uTime: { value: 0 }, uArrive: { value: 0 }, uAttn: { value: 1 }, uCheer: { value: 0 }, uBlock: { value: 22 }, uBlockAmt: { value: 0 },
    uHist: { value: new Float32Array(HIST) }, uPaper: { value: PAPER }, uInk: { value: INK }, uGold: { value: GOLD }, uFogN: { value: 100 }, uFogF: { value: 300 },
  }
  const instanced = (geo) => {
    const g = new THREE.InstancedBufferGeometry()
    g.index = geo.index
    for (const k in geo.attributes) g.setAttribute(k, geo.attributes[k])
    g.setAttribute('iPos', new THREE.InstancedBufferAttribute(S.pos, 3)); g.setAttribute('iInfo', new THREE.InstancedBufferAttribute(S.info, 4))
    g.instanceCount = SEATS
    return g
  }
  const add = (geo, mat, order = 0) => { const m = new THREE.Mesh(geo, mat); m.frustumCulled = false; m.renderOrder = order; scene.add(m); return m }

  // seat marks and soft contact shadows in one pass
  add(instanced(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)), new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false,
    vertexShader: `${COMMON} varying vec2 vP; varying float vH,vB; void main(){ vP=uv-.5; vH=here(); vB=block();
      vec3 w=iPos+position*vec3(1.05,1.,.86)+vec3(.12*vH,.03,.1*vH); gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,
    fragmentShader: `varying vec2 vP; varying float vH,vB; uniform vec3 uGold; void main(){ float d=length(vP);
      float mark=smoothstep(.2,.16,d)*.2*(1.-vH); float sh=pow(1.-smoothstep(0.,.5,d),1.6)*.42*vH;
      gl_FragColor=vec4(mix(vec3(0.),uGold*.25,vB),max(mark,sh)); }`,
  }), 1)

  // figures: a tapered body and a head, like the people in an architect's model
  const bare = (g) => { g.deleteAttribute('uv'); return g }
  const figure = mergeGeometries([bare(new THREE.CylinderGeometry(0.14, 0.235, 0.98, 9, 1, true).translate(0, 0.49, 0)), bare(new THREE.SphereGeometry(0.175, 9, 7).translate(0, 1.2, 0))])
  add(instanced(figure), new THREE.ShaderMaterial({
    uniforms: U,
    vertexShader: `${COMMON} varying vec3 vN; varying float vG,vFog,vS,vA;
    void main(){ float h=here(),s=iInfo.y,d=length(iPos.xz); vec3 p=position; float hd=heard(d),ch=cheer(d+s*1.5),b=block();
      float size=.92+s*.2; p.y*=size*(1.+hd*.35);
      float lean=(1.-uAttn)*(s-.5)*.62+sin(uTime*(.5+s*.4)+s*40.)*.015; p.x+=p.y*lean; p.z+=p.y*(1.-uAttn)*(fract(s*7.)-.5)*.4;
      p.y+=hd*.25+ch*(.5+.4*s); p*=h;
      vN=normal; vS=s; vA=uAttn; vG=clamp(hd*1.5*(.55+.45*s)+ch*(.35+.65*step(.45,fract(s*11.)))+b*.95,0.,1.);
      vec4 mv=viewMatrix*vec4(p+iPos,1.); vFog=smoothstep(uFogN,uFogF,-mv.z); gl_Position=projectionMatrix*mv; }`,
    fragmentShader: `varying vec3 vN; varying float vG,vFog,vS,vA; uniform vec3 uPaper,uInk,uGold;
    void main(){ vec3 n=normalize(vN); float l=.5+.5*dot(n,normalize(vec3(-.55,.75,.4)));
      vec3 ink=uInk*(.45+vS*.9); ink=mix(ink+.16,ink,vA); vec3 c=mix(ink*(.4+l*1.5),uGold*(.66+l*.42),smoothstep(.18,.55,vG));
      gl_FragColor=vec4(mix(c,uPaper,vFog),1.);
      #include <colorspace_fragment>
    }`,
  }))

  // terraces, stage and floor
  const white = new THREE.MeshLambertMaterial({ color: '#f1f1f1', side: THREE.DoubleSide })
  const prof = [new THREE.Vector2(rowR(0) - 0.6, -0.5)]
  for (let r = 0; r < S.rows; r++) { const R = rowR(r) - 0.48, gap = r + 1 < S.rows ? rowR(r + 1) - rowR(r) : 1.2; prof.push(new THREE.Vector2(R, rowY(r)), new THREE.Vector2(R + gap - 0.02, rowY(r))) }
  const end = prof.at(-1).x; prof.push(new THREE.Vector2(end, -0.5))
  const bowl = new THREE.LatheGeometry(prof, 150, Math.PI - SPAN / 2 - 0.012, SPAN + 0.024).toNonIndexed(); bowl.computeVertexNormals()
  scene.add(new THREE.Mesh(bowl, white))
  // the two cut faces of the model
  const shape = new THREE.Shape([...prof, new THREE.Vector2(rowR(0) - 0.6, -0.5)])
  for (const side of [-1, 1]) { const m = new THREE.Mesh(new THREE.ShapeGeometry(shape), white); m.rotation.y = Math.PI / 2 - side * (SPAN / 2 + 0.012); scene.add(m) }
  scene.add(new THREE.Mesh(new THREE.CylinderGeometry(10.6, 10.6, 1.1, 128).translate(0, 0.05, 0), white))
  const soft = (r, a) => new THREE.Mesh(new THREE.CircleGeometry(r, 64).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, uniforms: { uA: { value: a } }, vertexShader: 'varying vec2 v; void main(){ v=uv-.5; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'varying vec2 v; uniform float uA; void main(){ float d=1.-smoothstep(0.,.5,length(v)); gl_FragColor=vec4(vec3(0.),uA*d*d*(3.-2.*d)); }',
  }))
  const under = soft(20, 0.3); under.position.set(2, -0.5, 2); scene.add(under)
  const micShade = soft(3.4, 0.4); micShade.position.set(0.6, 0.63, 0.5); scene.add(micShade)

  // the microphone, oversized on purpose: it is the subject of the model
  const mic = new THREE.Group(); mic.scale.setScalar(3.1); mic.position.y = 0.6; scene.add(mic)
  const black = new THREE.MeshStandardMaterial({ color: '#141414', roughness: 0.42, metalness: 0.2 })
  const steel = new THREE.MeshStandardMaterial({ color: '#6e6e6e', roughness: 0.3, metalness: 0.5 })
  const gold = new THREE.MeshStandardMaterial({ color: GOLD, roughness: 0.38, metalness: 0.1 })
  const put = (to, g, m) => to.add(new THREE.Mesh(g, m))
  put(mic, new THREE.CylinderGeometry(0.33, 0.36, 0.045, 64).translate(0, 0.022, 0), black)
  put(mic, new THREE.CylinderGeometry(0.016, 0.016, 1.5, 16).translate(0, 0.77, 0), black)
  const top = new THREE.Group(); top.position.y = 1.54; top.rotation.x = 0.62; mic.add(top)
  put(top, new THREE.CylinderGeometry(0.046, 0.028, 0.32, 32).translate(0, 0.08, 0), black)
  put(top, new THREE.CylinderGeometry(0.074, 0.05, 0.05, 32).translate(0, 0.262, 0), gold)
  put(top, new THREE.SphereGeometry(0.094, 40, 28).translate(0, 0.35, 0), steel)

  scene.add(new THREE.HemisphereLight('#ffffff', '#d9d9d9', 2.1))
  const sun = new THREE.DirectionalLight('#ffffff', 1.25); sun.position.set(-55, 75, 40); scene.add(sun)

  const now = { p: new THREE.Vector3(), t: new THREE.Vector3(), s: [0, 0] }, to = { p: new THREE.Vector3(), t: new THREE.Vector3(), s: [0, 0] }
  const api = { arrive: 0, attn: 1, cheer: 0, level: 0, onFrame: null }
  let view = 'intro', lvl = 0, histT = 0, last = 0, visible = true, blockT = 0, slow = 0, dpr = Math.min(devicePixelRatio, 2), W = 1, H = 1
  api.setView = (v, instant) => {
    view = v; const V = VIEWS[v], small = cam.aspect < 1
    to.t.fromArray(V.t); to.p.fromArray(V.p); to.s = V.s[small ? 1 : 0]
    if (small) to.p.sub(to.t).multiplyScalar(v === 'arena' || v === 'student' || v === 'founder' ? 1.15 : 1.3).add(to.t)
    if (instant || reduced) { now.p.copy(to.p); now.t.copy(to.t); now.s = [...to.s] }
  }
  const resize = () => {
    W = canvas.clientWidth || innerWidth; H = canvas.clientHeight || innerHeight
    renderer.setPixelRatio(dpr); renderer.setSize(W, H, false); cam.aspect = W / H; cam.fov = cam.aspect < 1 ? 38 : 28; api.setView(view)
  }
  function step(dt) {
    const k = (s) => 1 - Math.exp(-dt * s)
    U.uTime.value += reduced ? 0 : dt
    U.uArrive.value += (api.arrive - U.uArrive.value) * k(3); U.uAttn.value += (api.attn - U.uAttn.value) * k(1.8); U.uCheer.value += (api.cheer - U.uCheer.value) * k(2.4)
    lvl += (api.level - lvl) * k(16); histT += dt
    const h = U.uHist.value; h[0] = lvl
    while (histT > 0.03) { histT -= 0.03; for (let i = HIST - 1; i > 0; i--) h[i] = h[i - 1] * 0.988 }
    U.uBlockAmt.value += ((view === 'college' ? 1 : 0) - U.uBlockAmt.value) * k(3)
    if (view === 'college') { blockT += dt; if (blockT > 1.1) { blockT = 0; U.uBlock.value = (U.uBlock.value + 17) % 45 } }
    now.p.lerp(to.p, k(1.9)); now.t.lerp(to.t, k(1.9)); for (const i of [0, 1]) now.s[i] += (to.s[i] - now.s[i]) * k(1.9)
    cam.position.copy(now.p)
    if (!reduced) cam.position.x += Math.sin(U.uTime.value * 0.22) * now.p.distanceTo(now.t) * 0.006
    cam.lookAt(now.t); const d = now.p.distanceTo(now.t)
    scene.fog.near = U.uFogN.value = 45 + d * 0.75; scene.fog.far = U.uFogF.value = 150 + d * 1.35
    cam.setViewOffset(W, H, -now.s[0] * W, -now.s[1] * H, W, H)
  }
  function loop(ms) {
    requestAnimationFrame(loop)
    if (!visible || document.hidden) { last = ms; return }
    const raw = (ms - last) / 1000; last = ms
    // stay well above 24 fps: lower the resolution when several frames in a row take over 1/30 s
    slow = raw > 0.034 && raw < 0.3 ? slow + 1 : Math.max(0, slow - 1)
    if (slow > 24 && dpr > 0.8) { dpr = Math.max(0.75, dpr * 0.72); slow = 0; resize() }
    const dt = Math.min(raw, 0.1); api.onFrame?.(dt); step(dt); renderer.render(scene, cam)
  }
  api.inHouse = () => { let n = 0; const a = U.uArrive.value * 1.05; for (let i = 0; i < SEATS; i++) if (S.info[i * 4 + 3] <= a) n++; return n }
  api.tick = (sec) => { for (let i = 0; i < sec * 60; i++) { api.onFrame?.(1 / 60); step(1 / 60) } renderer.render(scene, cam) }
  api.info = renderer.info
  resize(); api.setView('intro', true)
  new ResizeObserver(resize).observe(canvas)
  new IntersectionObserver(([e]) => { visible = e.isIntersecting }).observe(canvas)
  requestAnimationFrame(loop)
  return api
}
