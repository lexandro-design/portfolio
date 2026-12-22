/** Модель Змея: сетка, линейные добавки (дыхание, взгляд, рык) и 16 кадров огня. Собирается вне репозитория скриптом из модели игры */
type Part = { k: string; t: 'i16' | 'i8' | 'u8' | 'u32'; s: number; c: number; n: number; o: number; b: number }
type Meta = { n: number; parts: Part[]; org: [number, number, number][]; fn: number; ff: number }
type Data = Int16Array | Int8Array | Uint8Array | Uint32Array

/** Обратно к верно лежащим числам: в файле компоненты плоскостями, соседи записаны разностью */
function unpack(raw: Uint8Array, p: Part): Data {
  const size = { i16: 2, i8: 1, u8: 1, u32: 4 }[p.t]
  const Out = { i16: Int16Array, i8: Int8Array, u8: Uint8Array, u32: Uint32Array }[p.t]
  const total = p.n * p.c
  const pad = size === 1 ? p.c + (p.c % 4 ? 4 - (p.c % 4) : 0) : size === 2 ? p.c + (p.c % 2) : p.c
  const out = new Out(p.n * pad)
  for (let c = 0; c < p.c; c++) {
    let v = 0
    for (let i = 0; i < p.n; i++) {
      const at = c * p.n + i
      let d = 0
      for (let b = 0; b < size; b++) d |= raw[p.o + b * total + at] << (8 * b)
      v += d
      out[i * pad + c] = v
    }
  }
  return out
}

const TOON = `
  const vec3 L = vec3(-.5011, -.5649, .6560);
  const vec3 H = vec3(-.2688, -.8139, .5154);
  const vec3 R = vec3(.8666, .3791, .3250);
  vec3 srgb(vec3 c) { return mix(c * 12.92, 1.055 * pow(max(c, 0.), vec3(1. / 2.4)) - .055, step(.0031308, c)); }
  vec3 lin(vec3 c) { return mix(c / 12.92, pow((c + .055) / 1.055, vec3(2.4)), step(.04045, c)); }
`
const VS = `
  attribute vec3 a, bc, bs, lx, ly, ro, inh, nr; attribute vec4 col; attribute vec2 ao;
  uniform float S[7]; uniform vec4 w; uniform vec2 cs, yaw, k; uniform vec4 fit; uniform float hull, still;
  varying vec3 N; varying vec4 C; varying float O;
  void main() {
    N = normalize(nr);
    vec3 p = a * S[0] + (bc * S[1] * cs.x + bs * S[2] * cs.y) * w.w + lx * S[3] * w.x + ly * S[4] * w.y + ro * S[5] * k.x + inh * S[6] * k.y + N * hull;
    p.xy = mat2(yaw.x, yaw.y, -yaw.y, yaw.x) * p.xy; N.xy = mat2(yaw.x, yaw.y, -yaw.y, yaw.x) * N.xy;
    float y = p.y * .2419 + (p.z - fit.w) * .9703, d = -p.y * .9703 + (p.z - fit.w) * .2419, q = 1. - d / 17.;
    gl_Position = vec4((p.x + fit.z * q) * fit.x, y * fit.y, -d * .1 * q, q);
    if (hull > 0. && ao.y < .5) gl_Position = vec4(2., 2., 2., 1.);
    C = col; O = ao.x;
  }`
const FS = `
  precision highp float; varying vec3 N; varying vec4 C; varying float O; uniform float hull, heat;
  ${TOON}
  void main() {
    if (hull > 0.) { gl_FragColor = vec4(.1098, .0627, .1882, 1.); return; }
    vec3 n = normalize(N), c = lin(C.rgb);
    float li = dot(n, L) + smoothstep(.15, .85, O) * .75 - .62;
    float s1 = smoothstep(-.12, .02, li), s2 = smoothstep(.52, .66, li);
    float sp = smoothstep(.976, .988, dot(n, H)) * smoothstep(.94, .99, C.a);
    float rm = smoothstep(.62, .70, dot(n, R)) * (1. - smoothstep(.50, .62, dot(n, vec3(0., -.9703, .2419)))) * smoothstep(.87, .92, C.a);
    vec3 hi = c * vec3(1.25, 1.22, 1.1), g = vec3(1., .95, .7), sc = 1. - (1. - g) * (1. - hi);
    hi = mix(hi, (1. - hi) * g * hi + hi * sc, .30);
    vec3 x = mix(c * vec3(.36, .27, .58), c, s1);
    x = mix(x, hi, s2); x = mix(x, vec3(.42, 1., .86), rm * .75); x = mix(x, vec3(1.), sp * .62);
    x = mix(c, x, C.a);
    x += c * vec3(1., .42, .1) * heat * smoothstep(.1, .9, -n.y) * C.a;
    gl_FragColor = vec4(srgb(clamp(x, 0., 1.)), 1.);
  }`
const FVS = `
  attribute vec3 a; attribute vec3 col; attribute vec3 org;
  uniform float s, on; uniform vec2 yaw; uniform vec4 fit; varying vec3 C;
  void main() {
    vec3 p = org + (a * s - org) * on;
    p.xy = mat2(yaw.x, yaw.y, -yaw.y, yaw.x) * p.xy;
    float y = p.y * .2419 + (p.z - fit.w) * .9703, d = -p.y * .9703 + (p.z - fit.w) * .2419, q = 1. - d / 17.;
    gl_Position = vec4((p.x + fit.z * q) * fit.x, y * fit.y, -d * .1 * q, q); C = col;
  }`
const FFS = `precision mediump float; varying vec3 C; void main() { gl_FragColor = vec4(C, 1.); }`

export type Pose = { t: number; yaw: number; look: [number, number]; roar: number; inhale: number; fire: number; frame: number }
export type Fit = { /** ширина и высота видимого поля в единицах модели */ w: number; h: number; /** сдвиг вправо и высота центра */ x: number; z: number }

/** Собирает модель на холсте. Возвращает кадр по позе или null, если браузер не тянет */
export async function loadZmey(canvas: HTMLCanvasElement, src: string, signal: AbortSignal) {
  if (typeof DecompressionStream === 'undefined') return null
  const res = await fetch(src, { signal })
  if (!res.ok || !res.body) return null
  const raw = new Uint8Array(await new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())
  const len = new DataView(raw.buffer).getUint32(0, true)
  const meta = JSON.parse(new TextDecoder().decode(raw.subarray(4, 4 + len))) as Meta
  const body = raw.subarray(4 + len)
  const gl = canvas.getContext('webgl', { antialias: true, alpha: true, premultipliedAlpha: true })
  if (!gl || !gl.getExtension('OES_element_index_uint') || signal.aborted) return null

  const program = (vs: string, fs: string) => {
    const p = gl.createProgram()
    for (const [type, text] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]] as const) {
      const s = gl.createShader(type)
      if (!s) return null
      gl.shaderSource(s, text)
      gl.compileShader(s)
      gl.attachShader(p, s)
    }
    gl.linkProgram(p)
    return gl.getProgramParameter(p, gl.LINK_STATUS) ? p : null
  }
  const main = program(VS, FS)
  const flame = program(FVS, FFS)
  if (!main || !flame) return null

  const part = Object.fromEntries(meta.parts.map((p) => [p.k, p]))
  const buffer = (data: Data | Float32Array, target: number = gl.ARRAY_BUFFER) => {
    const b = gl.createBuffer()
    gl.bindBuffer(target, b)
    gl.bufferData(target, data, gl.STATIC_DRAW)
    return b
  }
  const attr = (k: string) => {
    const p = part[k]
    const type = { i16: gl.SHORT, i8: gl.BYTE, u8: gl.UNSIGNED_BYTE, u32: gl.UNSIGNED_INT }[p.t]
    const stride = p.t === 'i16' ? (p.c + (p.c % 2)) * 2 : Math.ceil(p.c / 4) * 4
    return { b: buffer(unpack(body, p)), size: p.c, type, norm: p.t === 'u8', stride }
  }
  const sets = ['a', 'bc', 'bs', 'lx', 'ly', 'ro', 'in', 'nr', 'col', 'ao'].map((k) => ({ name: k === 'in' ? 'inh' : k, ...attr(k) }))
  const index = buffer(unpack(body, part.ix), gl.ELEMENT_ARRAY_BUFFER)
  const fv = attr('fv')
  const fc = attr('fc')
  const per = meta.fn / meta.org.length
  const org = new Float32Array(meta.fn * 3)
  for (let i = 0; i < meta.fn; i++) org.set(meta.org[Math.floor(i / per)], i * 3)
  const fo = buffer(org)
  const fx = buffer(unpack(body, part.fx), gl.ELEMENT_ARRAY_BUFFER)
  const at = (p: WebGLProgram, name: string) => gl.getUniformLocation(p, name)
  const bind = (p: WebGLProgram, name: string, b: WebGLBuffer | null, size: number, type: number, norm: boolean, stride: number, offset = 0) => {
    const l = gl.getAttribLocation(p, name)
    if (l < 0) return
    gl.bindBuffer(gl.ARRAY_BUFFER, b)
    gl.enableVertexAttribArray(l)
    gl.vertexAttribPointer(l, size, type, norm, stride, offset)
  }
  const free = () => {
    for (let i = 0; i < 12; i++) gl.disableVertexAttribArray(i)
  }

  return (p: Pose, f: Fit) => {
    const yaw: [number, number] = [Math.cos(p.yaw), Math.sin(p.yaw)]
    const fit: [number, number, number, number] = [2 / f.w, 2 / f.h, f.x, f.z]
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    gl.enable(gl.DEPTH_TEST)
    free()
    gl.useProgram(main)
    for (const s of sets) bind(main, s.name, s.b, s.size, s.type, s.norm, s.stride)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, index)
    gl.uniform1fv(at(main, 'S'), ['a', 'bc', 'bs', 'lx', 'ly', 'ro', 'in'].map((k) => part[k].s))
    gl.uniform4f(at(main, 'w'), p.look[0], p.look[1], 0, 1 - 0.7 * Math.max(p.roar, p.inhale))
    gl.uniform2f(at(main, 'cs'), Math.cos(p.t), Math.sin(p.t))
    gl.uniform2fv(at(main, 'yaw'), yaw)
    gl.uniform2f(at(main, 'k'), p.roar, p.inhale)
    gl.uniform4fv(at(main, 'fit'), fit)
    gl.uniform1f(at(main, 'heat'), p.fire * 0.55)
    const hull = at(main, 'hull')
    // Сначала сама модель, потом контур: вывернутая наизнанку оболочка чуть толще
    gl.disable(gl.CULL_FACE)
    gl.uniform1f(hull, 0)
    gl.drawElements(gl.TRIANGLES, part.ix.n, gl.UNSIGNED_INT, 0)
    gl.enable(gl.CULL_FACE)
    gl.cullFace(gl.FRONT)
    gl.uniform1f(hull, 0.02)
    gl.drawElements(gl.TRIANGLES, part.ix.n, gl.UNSIGNED_INT, 0)
    gl.disable(gl.CULL_FACE)
    if (p.fire > 0.01) {
      free()
      gl.useProgram(flame)
      bind(flame, 'a', fv.b, 3, fv.type, false, fv.stride, (p.frame % meta.ff) * meta.fn * fv.stride)
      bind(flame, 'col', fc.b, 3, fc.type, true, fc.stride)
      bind(flame, 'org', fo, 3, gl.FLOAT, false, 0)
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, fx)
      gl.uniform1f(at(flame, 's'), part.fv.s)
      gl.uniform1f(at(flame, 'on'), p.fire)
      gl.uniform2fv(at(flame, 'yaw'), yaw)
      gl.uniform4fv(at(flame, 'fit'), fit)
      gl.drawElements(gl.TRIANGLES, part.fx.n, gl.UNSIGNED_INT, 0)
    }
  }
}
