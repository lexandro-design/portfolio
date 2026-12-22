/**
 * Кадр ролика сложен по высоте: сверху цвет (две трети), снизу карта глубины (треть),
 * белое ближе. У вырезанной сцены (CUT) части стоят в ряд по ширине: половина цвет, 5/16
 * прозрачность (цвет на неё уже умножен), 3/16 глубина. Пола в кадре нет, есть только тени:
 * фоном служит сама тема. Для каждой точки идём от ближнего слоя к дальнему и берём первый,
 * который её закрывает: так ближние предметы честно перекрывают дальние. У вырезанной
 * сцены попадание уточняется делением пополам: шаг в 1/28 глубины сдвигал край на 4 точки волной
 */
const VERT = 'attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x,-a.y)*.5+.5;gl_Position=vec4(a,0.,1.);}'
const FRAG = `precision highp float;
varying vec2 v;uniform sampler2D t;uniform vec4 fit;uniform vec2 m;
#ifdef CUT
float deep(vec2 p){p=clamp(p,.003,.997);return texture2D(t,vec2(.8125+p.x*.1875,p.y)).r;}
vec3 tone(vec2 p){return texture2D(t,vec2(min(p.x,.999)*.5,p.y)).rgb;}
#else
float deep(vec2 p){p=clamp(p,.002,.998);return texture2D(t,vec2(p.x,(2.+p.y)/3.)).r;}
vec3 tone(vec2 p){return texture2D(t,vec2(p.x,p.y*2./3.)).rgb;}
#endif
void main(){
  vec2 p=v*fit.xy+fit.zw;
  float z=1.,dz=1./28.,gap=0.;vec2 q=p;
  for(int i=0;i<29;i++){
    q=p+m*(z-.55);float d=deep(q)-z;
#ifdef CUT
    if(d>=0.){float n=z,f=z+dz;for(int j=0;j<6;j++){float c=(n+f)*.5;if(deep(p+m*(c-.55))>=c)n=c;else f=c;}q=p+m*(n-.55);break;}
#else
    if(d>=0.){float k=d/max(d-gap,.0001);q=p+m*(z+dz*clamp(k,0.,1.)-.55);break;}
#endif
    gap=d;z-=dz;
  }
  q=clamp(q,.001,.997);
  vec3 c=tone(q);
#ifdef CUT
  float a=smoothstep(.012,.99,texture2D(t,vec2(.5+.3125*clamp(q.x,.002,.998),q.y)).r);
  c*=step(.004,a);gl_FragColor=vec4(c,max(a,max(c.r,max(c.g,c.b))));
#else
  gl_FragColor=vec4(c,1.);
#endif
}`

/** Пропорции снятого кадра */
const RATIO = 1536 / 1080
/** Наибольший сдвиг ближнего слоя, доля ширины кадра */
const SHIFT = 0.055

type View = { w: number; h: number; focus: number; zoom: number }

export function loadWorld(canvas: HTMLCanvasElement, cut = false) {
  const gl = canvas.getContext('webgl', { alpha: cut, antialias: false, depth: false, powerPreference: 'high-performance' })
  if (!gl) return null
  const program = gl.createProgram()
  for (const [type, code] of [
    [gl.VERTEX_SHADER, VERT],
    [gl.FRAGMENT_SHADER, (cut ? '#define CUT\n' : '') + FRAG],
  ] as const) {
    const shader = gl.createShader(type)
    if (!shader) return null
    gl.shaderSource(shader, code)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null
  gl.useProgram(program)
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0)
  gl.bindAttribLocation(program, 0, 'a')
  gl.vertexAttribPointer(gl.getAttribLocation(program, 'a'), 2, gl.FLOAT, false, 0, 0)
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  for (const [key, value] of [
    [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
    [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
    [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
  ])
    gl.texParameteri(gl.TEXTURE_2D, key, value)
  const fit = gl.getUniformLocation(program, 'fit')
  const move = gl.getUniformLocation(program, 'm')

  /** x и y от -1 до 1: откуда смотрим. frame — новый кадр ролика, если он сменился */
  return (frame: HTMLVideoElement | null, x: number, y: number, { w, h, focus, zoom }: View) => {
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w
      canvas.height = h
      gl.viewport(0, 0, w, h)
    }
    if (frame) gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, frame)
    // Кадр закрывает холст целиком, лишнее уходит за край вокруг точки focus
    const wide = w / h / RATIO
    const sx = Math.min(1, wide) / zoom
    const sy = Math.min(1, 1 / wide) / zoom
    gl.uniform4f(fit, sx, sy, (1 - sx) * (wide < 1 ? focus : 0.5), (1 - sy) / 2)
    gl.uniform2f(move, x * SHIFT, y * SHIFT * 0.6)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
}
