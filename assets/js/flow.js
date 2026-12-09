/* Webfile – flowing brand gradient (WebGL) for sections with [data-flow].
   Two soft wave shapes (Navy over Royal) traced from the reference sketch. The waves change shape over time
   (standing waves, no sideways sliding, no mouse interaction). Pauses off screen. Falls back to the CSS gradient without WebGL. */
(() => {
  'use strict';
  const hosts = document.querySelectorAll('[data-flow]');
  if (!hosts.length) return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const FRAG = `
precision highp float;
uniform vec2 r; uniform float t; uniform float v;
const vec3 C0=vec3(.008,.012,.047);   // midnight #02030C
const vec3 C1=vec3(.027,.063,.42);    // navy     #07106B
const vec3 C2=vec3(.039,.208,.851);   // royal    #0A35D9
const vec3 C3=vec3(0.,.40,1.);        // electric #0066FF
// asymmetric bump: slow rise on the left (sl), sharp fall on the right (sr)
float bump(float x,float c,float sl,float sr){ float s=x<c?sl:sr; float d=(x-c)/s; return exp(-d*d); }
float g(float x,float c,float s){ float d=(x-c)/s; return exp(-d*d); }
void main(){
  vec2 uv=gl_FragCoord.xy/r;                       // x 0..1 left->right, y 0..1 bottom->top
  // Narrow screens show a centre slice of the design instead of squeezing the whole wave into the width
  float f=clamp((r.x/r.y)/1.6,.42,1.);
  float x=.56+(uv.x-.5)*f, y=uv.y;
  float T=t*5.;   // motion speed
  // Motion = shape change, not sideways drift: standing waves whose heights rise and fall
  // at different rhythms, so the crests swell, flatten and fold like liquid.
  float sway=.045*sin(x*3.1+.8)*sin(T*.13)
            +.032*sin(x*5.7+2.1)*sin(T*.093+1.7)
            +.020*sin(x*9.3+.4)*sin(T*.171+.6)
            +.012*sin(x*14.+1.9)*sin(T*.23+2.4);
  float sway2=.035*sin(x*4.2+2.6)*sin(T*.11+.9)
             +.024*sin(x*7.4+.3)*sin(T*.147+2.2)
             +.013*sin(x*12.5+1.1)*sin(T*.2+.4);
  // UPPER WAVE (from the sketch): high on the far left, dips, rises to a peak centre-right,
  // drops sharply, then climbs again on the right. Peak height and width breathe.
  float pk=.30+.08*sin(T*.07)+.03*sin(T*.19+1.);
  float cA=.30+.03*sin(T*.05+2.) + pk*bump(x,.62+.012*sin(T*.06),.17+.035*sin(T*.083+1.),.065+.02*sin(T*.12)) + (.19+.06*sin(T*.09+.5))*g(x,1.0,.13) + (.17+.06*sin(T*.075+2.8))*g(x,0.0,.11) + sway;
  // LOWER WAVE: a hump in the lower middle that settles off to the right
  float pk2=.25+.07*sin(T*.085+1.)+.025*sin(T*.21);
  float cB=.05+.025*sin(T*.065+.4) + pk2*bump(x,.55+.015*sin(T*.05+2.),.12+.03*sin(T*.1+2.),.05+.015*sin(T*.14+1.)) + (.06+.04*sin(T*.11+1.5))*g(x,.88,.13) + sway2;
  // soft fills below each curve (feathered edges, never a hard line)
  float fA=smoothstep(cA+.40,cA-.46,y);
  float fB=smoothstep(cB+.34,cB-.40,y);
  // a faint lit crest along each wave so the shape reads
  float rA=exp(-pow((y-cA)/.24,2.));
  float rB=exp(-pow((y-cB)/.20,2.));
  vec3 col=C0;
  vec3 cAcol=mix(C1*1.05, C2*.62, .55*g(x,.62,.16+.04*sin(T*.07))+.25*g(x,.05,.14));   // brighter navy-royal near the peak
  col=mix(col, cAcol, fA*.92);                           // navy body of the upper wave
  col+=C2*rA*.10*v;                                        // soft crest light (upper)
  vec3 cBcol=mix(C2*.72, C3*.85, .45*g(x,.53,.11+.03*sin(T*.09+1.))) ;                    // a lighter electric pocket in the hump
  cBcol=mix(cBcol, C1*1.2, .35*g(x,.88,.14));                            // deeper towards the right
  col=mix(col, cBcol, fB*.85*v);                          // royal body of the lower wave
  col+=C3*rB*.08*v;                                        // soft crest light (lower)
  // gentle depth: a little more light inside the shapes towards the centre-bottom
  col+=C2*.10*g(x,.55,.35)*g(y,.0,.35)*v;
  // static dither (fixed per pixel) to avoid banding
  float d=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);
  col+=(d-.5)/255.;
  gl_FragColor=vec4(col,1.);
}`;

  hosts.forEach(host => {
    const cv = document.createElement('canvas');
    cv.className = 'flow';
    cv.setAttribute('aria-hidden', 'true');
    const gl = cv.getContext('webgl', { antialias: false, alpha: false, premultipliedAlpha: false, powerPreference: 'low-power' });
    if (!gl) return;                                   // CSS gradient stays as fallback
    const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return gl.getShaderParameter(s, gl.COMPILE_STATUS) ? s : null; };
    const vs = sh(gl.VERTEX_SHADER, VERT), fs = sh(gl.FRAGMENT_SHADER, FRAG);
    if (!vs || !fs) return;
    const pr = gl.createProgram(); gl.attachShader(pr, vs); gl.attachShader(pr, fs); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
    gl.useProgram(pr);
    const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const uR = gl.getUniformLocation(pr, 'r'), uT = gl.getUniformLocation(pr, 't'), uV = gl.getUniformLocation(pr, 'v');
    gl.uniform1f(uV, parseFloat(host.dataset.flow) || 1);

    const layer = host.querySelector('.mesh') || host;
    layer.prepend(cv);
    host.classList.add('has-flow');

    const SCALE = 0.5;                                  // render at half resolution (it is all soft gradient)
    const size = () => {
      const w = Math.max(1, Math.round(host.clientWidth * SCALE)), h = Math.max(1, Math.round(host.clientHeight * SCALE));
      if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); gl.uniform2f(uR, w, h); }
    };
    let raf = 0, visible = false, t0 = performance.now();
    const draw = now => {
      size();
      gl.uniform1f(uT, (now - t0) / 1000);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    const loop = now => {
      draw(now);
      raf = visible && !document.hidden ? requestAnimationFrame(loop) : 0;
    };
    const start = () => { if (!raf) raf = requestAnimationFrame(loop); };
    if (reduce) { requestAnimationFrame(draw); addEventListener('resize', () => requestAnimationFrame(draw)); return; }
    new IntersectionObserver(es => { visible = es[0].isIntersecting; if (visible) start(); }, { rootMargin: '100px' }).observe(host);
    document.addEventListener('visibilitychange', () => { if (!document.hidden && visible) start(); });
    addEventListener('resize', () => draw(performance.now()));
  });
})();
